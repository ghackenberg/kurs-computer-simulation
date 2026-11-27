const fs = require('fs');
const path = require('path');

function escapeXml(unsafe) {
  if (typeof unsafe !== 'string') return '';
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function stripHtmlAndMath(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/<(?:\/?(?:p|strong|b|em|i|code|pre|br|ul|ol|li))\b[^>]*>/gi, '')
    .replace(/\\\(|\\\)/g, '')
    .replace(/\$/g, '')
    .replace(/`/g, '')
    .replace(/\*\*/g, '')
    .trim();
}

/**
 * Konvertiert HTML / Moodle-MathJax in sauberes Markdown (für den Export von Test_01..10.md)
 */
function toMarkdownText(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/<AllowUnsafeBlocks>true<\/AllowUnsafeBlocks>/g, '`<AllowUnsafeBlocks>true</AllowUnsafeBlocks>`')
    .replace(/\\\[([\s\S]*?)\\\]/g, '\n\n$$$$$1$$$$\n\n')
    .replace(/\\\(([\s\S]*?)\\\)/g, '$$$1$$')
    .replace(/<pre><code[^>]*>([\s\S]*?)<\/code><\/pre>/gi, (_, code) => {
      const unescaped = code.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
      return `\n\`\`\`csharp\n${unescaped.trim()}\n\`\`\`\n`;
    })
    .replace(/<code>([\s\S]*?)<\/code>/gi, (_, code) => {
      const unescaped = code.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
      return `\`${unescaped}\``;
    })
    .replace(/<strong>([\s\S]*?)<\/strong>/gi, '**$1**')
    .replace(/<b>([\s\S]*?)<\/b>/gi, '**$1**')
    .replace(/<em>([\s\S]*?)<\/em>/gi, '*$1*')
    .replace(/<i>([\s\S]*?)<\/i>/gi, '*$1*')
    .replace(/<br\s*\/?>/gi, '  \n')
    .replace(/<\/p>\s*<p>/gi, '\n\n')
    .replace(/<p>/gi, '')
    .replace(/<\/p>/gi, '\n')
    .replace(/<ul>/gi, '\n')
    .replace(/<\/ul>/gi, '\n')
    .replace(/<ol>/gi, '\n')
    .replace(/<\/ol>/gi, '\n')
    .replace(/<li>([\s\S]*?)<\/li>/gi, (_, item) => `* ${item.trim()}\n`)
    .replace(/&rarr;/g, '→')
    .replace(/&larr;/g, '←')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/[ \t]+\n/g, '  \n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const ALLOWED_HTML_TAGS = new Set([
  'p',
  'br',
  'strong',
  'em',
  'b',
  'i',
  'code',
  'pre',
  'ul',
  'ol',
  'li'
]);

const CLOZE_BLOCK_RE = /\{[0-9]*:(?:NUMERICAL|MULTICHOICE(?:_[A-Z]+)?|SHORTANSWER(?:_C)?|SAC|MC[HSV]*|NM|SA):[^}]*\}/g;

const EXPECTED_TEST_IDS = [
  'Test_01_Vorbereitung',
  'Test_02_Vorbereitung',
  'Test_03_Vorbereitung',
  'Test_04_Pruefung',
  'Test_05_Pruefung',
  'Test_06_Pruefung',
  'Test_07_Pruefung',
  'Test_08_Pruefung',
  'Test_09_Pruefung',
  'Test_10_Pruefung'
];

function escapeStrayTags(str) {
  let s = str;
  let prev;
  let guard = 0;
  do {
    prev = s;
    s = s.replace(/<(\/?)([A-Za-z][A-Za-z0-9_]*)([^<>\n]*)>/g, (full, slash, tagName, rest) => {
      if (ALLOWED_HTML_TAGS.has(tagName.toLowerCase()) && /^\s*\/?$/.test(rest)) {
        return full;
      }
      return `&lt;${slash}${tagName}${rest}&gt;`;
    });
    guard += 1;
  } while (s !== prev && guard < 5);
  return s;
}

/**
 * Konvertiert Inline-Markdown (Code, Bold, Italic, Math) in Moodle-HTML mit MathJax \(...\)
 */
function inlineMdToHtml(str) {
  if (typeof str !== 'string') return '';

  // 1. Cloze-Blöcke maskieren, damit weder Math/Italic noch Escaping ihre Syntax verändern
  const clozeBlocks = [];
  let s = str.replace(CLOZE_BLOCK_RE, match => {
    clozeBlocks.push(match);
    return `\x00CLOZE${clozeBlocks.length - 1}\x00`;
  });

  // 2. Inline-Code-Spans maskieren und XML/HTML-Sonderzeichen darin escapen
  const codeSpans = [];
  s = s.replace(/`([^`\n]+)`/g, (_, code) => {
    const escaped = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    codeSpans.push(`<code>${escaped}</code>`);
    return `\x00CODE${codeSpans.length - 1}\x00`;
  });

  // 3. Display & inline math -> Moodle MathJax (maskieren, damit * oder < im LaTeX geschützt bleiben)
  const mathSpans = [];
  s = s
    .replace(/\$\$([\s\S]*?)\$\$/g, (_, math) => {
      mathSpans.push(`\\[${math}\\]`);
      return `\x00MATH${mathSpans.length - 1}\x00`;
    })
    .replace(/(?<!\\)\$([^\$\n]+?)(?<!\\)\$/g, (_, math) => {
      mathSpans.push(`\\(${math}\\)`);
      return `\x00MATH${mathSpans.length - 1}\x00`;
    });

  // 4. Bold & CommonMark-gehärtetes Italic (schützt Multiplikationen wie 0.5 * dt, J^T*J, 3*s)
  s = s
    .replace(/\*\*([^\*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(?<=^|[\s(„"'>–—\-])\*(?!\s)([^\*\n]+?)(?<!\s)\*(?=$|[\s.,;:!?)"“'<\-–—])/g, '<em>$1</em>');

  // 5. Stray Nicht-HTML-Tags (z. B. C#-Generics <T>, <Random>) außerhalb erlaubter HTML-Tags escapen
  s = escapeStrayTags(s);

  // 6. Maskierte Blöcke in umgekehrter Reihenfolge wiederherstellen
  s = s
    .replace(/\x00MATH(\d+)\x00/g, (_, idx) => mathSpans[Number(idx)])
    .replace(/\x00CODE(\d+)\x00/g, (_, idx) => codeSpans[Number(idx)])
    .replace(/\x00CLOZE(\d+)\x00/g, (_, idx) => clozeBlocks[Number(idx)]);
  return s;
}

/**
 * Konvertiert mehrzeiliges Markdown (Absätze, Codeblöcke, Listen, Math) in Moodle-HTML
 */
function blockMdToHtml(md) {
  if (typeof md !== 'string') return '';
  const trimmed = md.trim();
  if (!trimmed) return '';

  const codeBlocks = [];
  let s = trimmed.replace(/```(?:[a-zA-Z0-9_-]+)?\r?\n([\s\S]*?)```/g, (_, code) => {
    const escaped = code.trimEnd().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    codeBlocks.push(`<pre><code>${escaped}</code></pre>`);
    return `\n\n\x00BLOCKCODE${codeBlocks.length - 1}\x00\n\n`;
  });

  const blocks = s.split(/\r?\n\r?\n+/);
  const htmlBlocks = blocks.map(b => {
    const blk = b.trim();
    if (!blk) return '';
    const codeMatch = blk.match(/^\x00BLOCKCODE(\d+)\x00$/);
    if (codeMatch) {
      return codeBlocks[Number(codeMatch[1])];
    }
    const lines = blk.split(/\r?\n/);
    if (lines.every(l => /^\*\s+/.test(l.trim()))) {
      const items = lines.map(l => `  <li>${inlineMdToHtml(l.trim().replace(/^\*\s+/, ''))}</li>`).join('\n');
      return `<ul>\n${items}\n</ul>`;
    }
    if (lines.every(l => /^\d+\.\s+/.test(l.trim()))) {
      const items = lines.map(l => `  <li>${inlineMdToHtml(l.trim().replace(/^\d+\.\s+/, ''))}</li>`).join('\n');
      return `<ol>\n${items}\n</ol>`;
    }
    const joined = lines.map(l => inlineMdToHtml(l.replace(/\s{2,}$/, ''))).join('<br>');
    return `<p>${joined}</p>`;
  }).filter(Boolean);

  return htmlBlocks.join('');
}

function assertNoXmlControlChars(str, contextLabel) {
  if (typeof str !== 'string') return;
  const match = str.match(/[\x00-\x08\x0B\x0C\x0E-\x1F]/);
  if (match) {
    const code = match[0].charCodeAt(0);
    throw new Error(
      `[${contextLabel}] Ungültiges XML-Steuerzeichen (ASCII ${code} / 0x${code.toString(16)}) gefunden!`
    );
  }
}

function checkRenderedHtmlSafety(html, contextLabel) {
  if (typeof html !== 'string') return;
  if (html.includes(']]>')) {
    throw new Error(`[${contextLabel}] Ungültige CDATA-Schlusssequenz "]]>" gefunden!`);
  }

  const clozeBlocks = html.match(CLOZE_BLOCK_RE) || [];
  for (const blk of clozeBlocks) {
    const innerTag = blk.match(/<(\/?)([A-Za-z][A-Za-z0-9_]*)([^<>\n]*)>/);
    if (innerTag) {
      throw new Error(
        `[${contextLabel}] Cloze-Block enthält unerlaubtes HTML/Tag "${innerTag[0]}": ${blk}`
      );
    }
  }

  const withoutCloze = html.replace(CLOZE_BLOCK_RE, '');
  const tagRe = /<(\/?)([A-Za-z][A-Za-z0-9_]*)([^<>\n]*)>/g;
  let m;
  while ((m = tagRe.exec(withoutCloze)) !== null) {
    const [, , tagName, rest] = m;
    if (!ALLOWED_HTML_TAGS.has(tagName.toLowerCase()) || !/^\s*\/?$/.test(rest)) {
      throw new Error(
        `[${contextLabel}] Unescapetes Nicht-HTML-Tag "${m[0]}" im HTML/CDATA gefunden!`
      );
    }
  }
}

function validateInteractiveSlotsAndGroups(q, items, kindLabel, testId) {
  const slotMatches = [...q.text.matchAll(/\[\[(\d+)\]\]/g)].map(m => Number(m[1]));
  if (slotMatches.length < 2) {
    throw new Error(`[${testId} - ${q.id}] ${kindLabel} benötigt mindestens 2 Lücken [[1]], [[2]], ...!`);
  }
  const maxSlot = Math.max(...slotMatches);
  for (let s = 1; s <= maxSlot; s += 1) {
    if (!slotMatches.includes(s)) {
      throw new Error(`[${testId} - ${q.id}] ${kindLabel} Lücken-Nummerierung nicht sequentiell: [[${s}]] fehlt!`);
    }
  }
  if (items.length < maxSlot) {
    throw new Error(
      `[${testId} - ${q.id}] ${kindLabel} hat ${maxSlot} Lücken im Text, aber nur ${items.length} Bausteine!`
    );
  }

  const usedGroups = new Set();
  for (let s = 1; s <= maxSlot; s += 1) {
    usedGroups.add(items[s - 1].group || 1);
  }
  const byGroup = new Map();
  items.forEach((item, idx) => {
    const grp = item.group || 1;
    if (!byGroup.has(grp)) byGroup.set(grp, []);
    byGroup.get(grp).push({ idx: idx + 1, text: String(item.text || '').trim() });
  });

  for (const [grp, entries] of byGroup.entries()) {
    if (usedGroups.has(grp) && entries.length < 2) {
      throw new Error(
        `[${testId} - ${q.id}] ${kindLabel} Gruppe ${grp} benötigt mindestens 2 Optionen (gefunden: ${entries.length})!`
      );
    }
    const seen = new Set();
    for (const entry of entries) {
      if (!entry.text) {
        throw new Error(`[${testId} - ${q.id}] ${kindLabel} Option [[${entry.idx}]] ist leer!`);
      }
      if (seen.has(entry.text)) {
        throw new Error(
          `[${testId} - ${q.id}] ${kindLabel} Gruppe ${grp} enthält doppelte Option "${entry.text}"!`
        );
      }
      seen.add(entry.text);
    }
  }
}

/**
 * Validiert alle 10 Tests eines Quiz sowie README/Dateinamen/Typ-Mix/HTML-Sicherheit
 */
function validateQuizData(quizMeta, tests, options = {}) {
  if (!quizMeta || !quizMeta.quizId || !quizMeta.quizId.trim()) {
    throw new Error('Ungültige quizMeta: quizId fehlt!');
  }

  if (options.readmeRaw !== undefined) {
    const exportMatch = options.readmeRaw.match(/\*\*Export-XML:\*\*\s*`([^`]+)`/);
    const expectedExport = `../Moodle/${quizMeta.quizId}.xml`;
    if (!exportMatch || exportMatch[1].trim() !== expectedExport) {
      throw new Error(
        `[${quizMeta.quizId}] README.md Export-XML muss "${expectedExport}" sein (gefunden: ${exportMatch ? exportMatch[1] : 'fehlt'})!`
      );
    }
    for (const expectedId of EXPECTED_TEST_IDS) {
      const linkRe = new RegExp(`\\(\\./${expectedId}\\.md\\)`);
      if (!linkRe.test(options.readmeRaw)) {
        throw new Error(`[${quizMeta.quizId}] README.md verlinkt "./${expectedId}.md" nicht!`);
      }
    }
  }

  if (options.testFiles !== undefined) {
    const expectedFiles = EXPECTED_TEST_IDS.map(id => `${id}.md`);
    if (
      options.testFiles.length !== expectedFiles.length ||
      expectedFiles.some((f, idx) => options.testFiles[idx] !== f)
    ) {
      throw new Error(
        `[${quizMeta.quizId}] Erwartet exakt die 10 Test-Dateien (${expectedFiles.join(', ')}), gefunden: ${options.testFiles.join(', ')}`
      );
    }
  }

  if (tests.length !== 10) {
    throw new Error(`[${quizMeta.quizId}] Erwartet 10 Tests, gefunden: ${tests.length}`);
  }

  const seenTestIds = new Set();
  const seenCategories = new Set();
  const seenQuestionIds = new Set();
  let practiceCount = 0;
  let examCount = 0;

  tests.forEach((test, tIdx) => {
    const expectedTestId = EXPECTED_TEST_IDS[tIdx];
    const expectedIsPractice = tIdx < 3;
    if (test.id !== expectedTestId) {
      throw new Error(
        `[${quizMeta.quizId}] Test #${tIdx + 1}: Erwartet Test-ID "${expectedTestId}", gefunden: "${test.id}"!`
      );
    }
    if (test._fileName && test._fileName !== `${test.id}.md`) {
      throw new Error(
        `[${quizMeta.quizId}] Dateiname "${test._fileName}" stimmt nicht mit Test-ID "${test.id}" überein!`
      );
    }
    if (!test.title || !test.title.trim()) {
      throw new Error(`[${test.id}] Test-Titel fehlt!`);
    }
    if (seenTestIds.has(test.id)) {
      throw new Error(`[${quizMeta.quizId}] Doppelte Test-ID "${test.id}"!`);
    }
    seenTestIds.add(test.id);

    if (Boolean(test.isPractice) !== expectedIsPractice) {
      throw new Error(
        `[${test.id}] Erwartet Status "${expectedIsPractice ? 'Vorbereitung' : 'Prüfung'}", gefunden: ${test.isPractice ? 'Vorbereitung' : 'Prüfung'}!`
      );
    }
    if (test.isPractice) practiceCount += 1;
    else examCount += 1;

    const expectedCategory = `$course$/${quizMeta.quizId}/${test.id}`;
    if (test.category !== expectedCategory) {
      throw new Error(
        `[${test.id}] Erwartet Kategorie "${expectedCategory}", gefunden: "${test.category}"!`
      );
    }
    if (seenCategories.has(test.category)) {
      throw new Error(`[${quizMeta.quizId}] Doppelte Kategorie "${test.category}"!`);
    }
    seenCategories.add(test.category);

    if (test.questions.length !== 8) {
      throw new Error(`[${test.id}] Erwartet 8 Fragen, gefunden: ${test.questions.length}`);
    }

    const typeCounts = {
      cloze: 0,
      numerical: 0,
      gapselect: 0,
      ddwtos: 0,
      matching: 0,
      multichoice: 0,
      mcSingle: 0
    };

    let totalPoints = 0;
    test.questions.forEach(q => {
      if (!q.id || !q.id.trim() || !q.title || !q.title.trim()) {
        throw new Error(`[${test.id}] Frage ohne gültige ID oder Titel gefunden!`);
      }
      if (seenQuestionIds.has(q.id)) {
        throw new Error(`[${quizMeta.quizId}] Doppelte Fragen-ID "${q.id}" über das Quiz hinweg!`);
      }
      seenQuestionIds.add(q.id);

      if (!q.text || !q.text.trim()) {
        throw new Error(`[${test.id} - ${q.id}] Fragetext ist leer!`);
      }

      const grade = parseFloat(q.grade);
      if (!Number.isFinite(grade) || grade <= 0) {
        throw new Error(`[${test.id} - ${q.id}] Ungültige Punktezahl: ${q.grade}`);
      }
      totalPoints += grade;

      assertNoXmlControlChars(q.title, `${test.id} - ${q.id} title`);
      assertNoXmlControlChars(q.text, `${test.id} - ${q.id} text`);
      assertNoXmlControlChars(q.generalFeedback, `${test.id} - ${q.id} generalFeedback`);

      if (!q.generalFeedback || q.generalFeedback.trim().length < 20) {
        throw new Error(`[${test.id} - ${q.id}] Fehlendes oder zu kurzes generalFeedback!`);
      }

      checkRenderedHtmlSafety(blockMdToHtml(q.text), `${test.id} - ${q.id} questiontext`);
      checkRenderedHtmlSafety(blockMdToHtml(q.generalFeedback), `${test.id} - ${q.id} generalfeedback`);

      if (q.type === 'cloze') {
        typeCounts.cloze += 1;
        const clozeMatches = q.text.match(CLOZE_BLOCK_RE) || [];
        if (clozeMatches.length < 2) {
          throw new Error(
            `[${test.id} - ${q.id}] cloze benötigt mindestens 2 eingebettete Teilfragen (gefunden: ${clozeMatches.length})!`
          );
        }
        const remainder = q.text.replace(CLOZE_BLOCK_RE, '');
        if (/\{[0-9]*:[A-Z_]+:/.test(remainder)) {
          throw new Error(`[${test.id} - ${q.id}] Ungültiger oder ungeschlossener Cloze-Block in Fragetext!`);
        }
        clozeMatches.forEach((blk, bIdx) => {
          if (!/(?:=|%100%)/.test(blk) || !/#/.test(blk)) {
            throw new Error(
              `[${test.id} - ${q.id}] Cloze-Teilfrage #${bIdx + 1} benötigt volle Lösung (= oder %100%) und Feedback (#)!`
            );
          }
          if (/^\{[0-9]*:(?:NUMERICAL|NM):/.test(blk)) {
            const inner = blk.replace(/^\{[0-9]*:(?:NUMERICAL|NM):/, '').replace(/\}$/, '');
            const entries = inner.split('~');
            entries.forEach((ent, eIdx) => {
              const valStr = ent.replace(/^%[^%]+%/, '').replace(/^=/, '').split(/[:#]/)[0];
              if (!Number.isFinite(parseFloat(valStr))) {
                throw new Error(
                  `[${test.id} - ${q.id}] Cloze-Teilfrage #${bIdx + 1} Antwort #${eIdx + 1} hat keinen gültigen Zahlenwert ("${valStr}")!`
                );
              }
            });
          }
        });
      } else if (q.type === 'multichoice') {
        typeCounts.multichoice += 1;
        if (q.single !== false) typeCounts.mcSingle += 1;

        if (!q.answers || q.answers.length !== 4) {
          throw new Error(`[${test.id} - ${q.id}] multichoice benötigt exakt 4 Antwortoptionen!`);
        }
        const lengths = q.answers.map(a => stripHtmlAndMath(a.text).length);
        const minLen = Math.min(...lengths);
        const maxLen = Math.max(...lengths);
        if (minLen <= 0) {
          throw new Error(`[${test.id} - ${q.id}] multichoice enthält eine leere Antwortoption!`);
        }
        const ratio = (maxLen - minLen) / minLen;
        if (ratio > 0.25) {
          throw new Error(
            `[${test.id} - ${q.id}] Längen-Symmetrie verletzt: min=${minLen}, max=${maxLen}, Abweichung=${(ratio * 100).toFixed(1)}% (> 25.0%)!\n` +
            q.answers.map((a, i) => `  Opt ${i + 1} (${lengths[i]} chars): ${stripHtmlAndMath(a.text)}`).join('\n')
          );
        }
        if (q.single !== false) {
          const c100 = q.answers.filter(a => a.fraction === 100).length;
          const c0 = q.answers.filter(a => a.fraction === 0).length;
          if (c100 !== 1 || c0 !== 3) {
            throw new Error(
              `[${test.id} - ${q.id}] Single-Choice benötigt exakt 1x 100% und 3x 0% (gefunden: ${q.answers.map(a => a.fraction).join(', ')})!`
            );
          }
        } else {
          const posSum = q.answers.filter(a => a.fraction > 0).reduce((s, a) => s + a.fraction, 0);
          const negSum = q.answers.filter(a => a.fraction < 0).reduce((s, a) => s + a.fraction, 0);
          if (posSum !== 100 || negSum !== -100) {
            throw new Error(
              `[${test.id} - ${q.id}] Multiple-Select benötigt +100% und -100% Summe (gefunden: +${posSum}% / ${negSum}%)!`
            );
          }
        }
        q.answers.forEach((a, aIdx) => {
          if (!a.feedback || a.feedback.trim().length < 10) {
            throw new Error(`[${test.id} - ${q.id}] Option ${aIdx + 1} hat kein spezifisches Feedback!`);
          }
          checkRenderedHtmlSafety(inlineMdToHtml(a.text), `${test.id} - ${q.id} option ${aIdx + 1}`);
          checkRenderedHtmlSafety(inlineMdToHtml(a.feedback), `${test.id} - ${q.id} option ${aIdx + 1} feedback`);
        });
      } else if (q.type === 'numerical') {
        typeCounts.numerical += 1;
        if (!q.answers || q.answers.length < 1) {
          throw new Error(`[${test.id} - ${q.id}] numerical benötigt mindestens 1 Antwort!`);
        }
        if (!q.answers.some(a => a.fraction === 100)) {
          throw new Error(`[${test.id} - ${q.id}] numerical benötigt mindestens eine 100%-Antwort!`);
        }
        if (!q.answers.some(a => a.fraction === 50)) {
          throw new Error(`[${test.id} - ${q.id}] numerical benötigt mindestens eine 50%-Teilpunkte-Antwort!`);
        }
        q.answers.forEach((a, aIdx) => {
          if (!Number.isFinite(a.value) || !Number.isFinite(a.tolerance) || a.tolerance < 0) {
            throw new Error(`[${test.id} - ${q.id}] Numerische Antwort ${aIdx + 1} hat ungültigen Wert/Toleranz!`);
          }
          if (!a.feedback || a.feedback.trim().length < 10) {
            throw new Error(`[${test.id} - ${q.id}] Numerische Antwort ${aIdx + 1} hat kein Feedback!`);
          }
          checkRenderedHtmlSafety(inlineMdToHtml(a.feedback), `${test.id} - ${q.id} numerical feedback ${aIdx + 1}`);
        });
      } else if (q.type === 'gapselect') {
        typeCounts.gapselect += 1;
        if (!q.choices || q.choices.length < 4) {
          throw new Error(`[${test.id} - ${q.id}] gapselect benötigt Auswahloptionen (choices)!`);
        }
        validateInteractiveSlotsAndGroups(q, q.choices, 'gapselect', test.id);
        q.choices.forEach((ch, cIdx) => {
          if (String(ch.text).includes(']]>')) {
            throw new Error(`[${test.id} - ${q.id}] gapselect Option ${cIdx + 1} enthält "]]>"!`);
          }
          const rawTag = String(ch.text).match(/<(\/?)([A-Za-z][A-Za-z0-9_]*)([^<>\n]*)>/);
          if (rawTag) {
            throw new Error(`[${test.id} - ${q.id}] gapselect Option ${cIdx + 1} enthält rohes Tag "${rawTag[0]}"!`);
          }
        });
      } else if (q.type === 'ddwtos') {
        typeCounts.ddwtos += 1;
        if (!q.dragboxes || q.dragboxes.length < 3) {
          throw new Error(`[${test.id} - ${q.id}] ddwtos benötigt dragboxes!`);
        }
        validateInteractiveSlotsAndGroups(q, q.dragboxes, 'ddwtos', test.id);
        q.dragboxes.forEach((db, dIdx) => {
          checkRenderedHtmlSafety(inlineMdToHtml(db.text), `${test.id} - ${q.id} dragbox ${dIdx + 1}`);
        });
      } else if (q.type === 'matching') {
        typeCounts.matching += 1;
        if (!q.subquestions || q.subquestions.length < 5) {
          throw new Error(`[${test.id} - ${q.id}] matching benötigt mind. 4 Paare + 1 Überhang-Distraktor!`);
        }
        const pairs = q.subquestions.filter(sq => sq.text && sq.text.trim().length > 0 && sq.answer && sq.answer.trim().length > 0);
        const distractors = q.subquestions.filter(sq => (!sq.text || sq.text.trim().length === 0) && sq.answer && sq.answer.trim().length > 0);
        if (pairs.length < 4 || distractors.length < 1) {
          throw new Error(
            `[${test.id} - ${q.id}] matching benötigt mind. 4 Paare und 1 Überhang-Distraktor (gefunden: ${pairs.length} Paare, ${distractors.length} Distraktoren)!`
          );
        }
        const ansSeen = new Set();
        q.subquestions.forEach((sq, sIdx) => {
          const ansTrim = (sq.answer || '').trim();
          if (!ansTrim) {
            throw new Error(`[${test.id} - ${q.id}] matching Zeile ${sIdx + 1} hat leere Antwort!`);
          }
          if (ansSeen.has(ansTrim)) {
            throw new Error(`[${test.id} - ${q.id}] matching enthält doppelte Antwort "${ansTrim}"!`);
          }
          ansSeen.add(ansTrim);
          if (sq.text) {
            checkRenderedHtmlSafety(inlineMdToHtml(sq.text), `${test.id} - ${q.id} matching stem ${sIdx + 1}`);
          }
          checkRenderedHtmlSafety(inlineMdToHtml(sq.answer), `${test.id} - ${q.id} matching answer ${sIdx + 1}`);
        });
      } else {
        throw new Error(`[${test.id} - ${q.id}] Unbekannter Fragetyp: ${q.type}`);
      }
    });

    if (
      typeCounts.cloze < 1 ||
      typeCounts.numerical < 2 ||
      typeCounts.gapselect + typeCounts.ddwtos < 1 ||
      typeCounts.matching + typeCounts.ddwtos < 1 ||
      typeCounts.multichoice < 2 ||
      typeCounts.mcSingle < 1
    ) {
      throw new Error(
        `[${test.id}] Fragetypen-Mix unvollständig: ${JSON.stringify(typeCounts)}`
      );
    }

    if (Math.abs(totalPoints - 10.0) > 1e-4) {
      throw new Error(`[${test.id}] Punktesumme ist ${totalPoints.toFixed(2)} statt 10.00!`);
    }
  });

  if (practiceCount !== 3 || examCount !== 7) {
    throw new Error(
      `[${quizMeta.quizId}] Erwartet 3 Vorbereitungstests und 7 Prüfungstests, gefunden: ${practiceCount} Vorbereitung / ${examCount} Prüfung!`
    );
  }
}

function buildQuestionXml(q, idx) {
  const grade = parseFloat(q.grade || 1.0).toFixed(7);
  const correctFb = '<p>Richtig! Ausgezeichnete ingenieurwissenschaftliche Analyse.</p>';
  const partialFb = '<p>Teilweise richtig. Prüfen Sie die verbleibenden Teilaspekte anhand der Musterherleitung.</p>';
  const incorrectFb = '<p>Leider nicht korrekt. Studieren Sie das detaillierte Feedback und die Musterherleitung.</p>';

  const questionHtml = blockMdToHtml(q.text);
  const generalFbHtml = blockMdToHtml(q.generalFeedback);

  let xml = `  <!-- Question ${idx + 1}: ${escapeXml(q.title)} (${q.type}, ${grade} Pkt.) -->\n`;

  if (q.type === 'cloze') {
    xml += `  <question type="cloze">\n`;
    xml += `    <name>\n      <text>${escapeXml(q.id)}: ${escapeXml(q.title)}</text>\n    </name>\n`;
    xml += `    <questiontext format="html">\n      <text><![CDATA[${questionHtml}]]></text>\n    </questiontext>\n`;
    xml += `    <generalfeedback format="html">\n      <text><![CDATA[${generalFbHtml}]]></text>\n    </generalfeedback>\n`;
    xml += `    <penalty>0.3333333</penalty>\n`;
    xml += `    <hidden>0</hidden>\n`;
    xml += `    <idnumber>${escapeXml(q.id)}</idnumber>\n`;
    xml += `  </question>\n\n`;
    return xml;
  }

  xml += `  <question type="${q.type}">\n`;
  xml += `    <name>\n      <text>${escapeXml(q.id)}: ${escapeXml(q.title)}</text>\n    </name>\n`;
  xml += `    <questiontext format="html">\n      <text><![CDATA[${questionHtml}]]></text>\n    </questiontext>\n`;
  xml += `    <generalfeedback format="html">\n      <text><![CDATA[${generalFbHtml}]]></text>\n    </generalfeedback>\n`;
  xml += `    <defaultgrade>${grade}</defaultgrade>\n`;
  xml += `    <penalty>0.3333333</penalty>\n`;
  xml += `    <hidden>0</hidden>\n`;
  xml += `    <idnumber>${escapeXml(q.id)}</idnumber>\n`;

  if (q.type === 'numerical') {
    q.answers.forEach(ans => {
      xml += `    <answer fraction="${ans.fraction}" format="moodle_auto_format">\n`;
      xml += `      <text>${ans.value}</text>\n`;
      xml += `      <feedback format="html">\n        <text><![CDATA[<p>${inlineMdToHtml(ans.feedback)}</p>]]></text>\n      </feedback>\n`;
      xml += `      <tolerance>${ans.tolerance !== undefined ? ans.tolerance : 0}</tolerance>\n`;
      xml += `    </answer>\n`;
    });
    xml += `    <unitgradingtype>0</unitgradingtype>\n`;
    xml += `    <unitpenalty>0.1000000</unitpenalty>\n`;
    xml += `    <showunits>3</showunits>\n`;
    xml += `    <unitsleft>0</unitsleft>\n`;
  } else if (q.type === 'multichoice') {
    const isSingle = q.single !== false;
    xml += `    <single>${isSingle ? 'true' : 'false'}</single>\n`;
    xml += `    <shuffleanswers>true</shuffleanswers>\n`;
    xml += `    <answernumbering>abc</answernumbering>\n`;
    xml += `    <showstandardinstruction>0</showstandardinstruction>\n`;
    xml += `    <correctfeedback format="html">\n      <text><![CDATA[${correctFb}]]></text>\n    </correctfeedback>\n`;
    xml += `    <partiallycorrectfeedback format="html">\n      <text><![CDATA[${partialFb}]]></text>\n    </partiallycorrectfeedback>\n`;
    xml += `    <incorrectfeedback format="html">\n      <text><![CDATA[${incorrectFb}]]></text>\n    </incorrectfeedback>\n`;
    xml += `    <shownumcorrect/>\n`;
    q.answers.forEach(ans => {
      xml += `    <answer fraction="${ans.fraction}" format="html">\n`;
      xml += `      <text><![CDATA[${inlineMdToHtml(ans.text)}]]></text>\n`;
      xml += `      <feedback format="html">\n        <text><![CDATA[<p>${inlineMdToHtml(ans.feedback)}</p>]]></text>\n      </feedback>\n`;
      xml += `    </answer>\n`;
    });
  } else if (q.type === 'gapselect') {
    xml += `    <shuffleanswers>1</shuffleanswers>\n`;
    xml += `    <correctfeedback format="html">\n      <text><![CDATA[${correctFb}]]></text>\n    </correctfeedback>\n`;
    xml += `    <partiallycorrectfeedback format="html">\n      <text><![CDATA[${partialFb}]]></text>\n    </partiallycorrectfeedback>\n`;
    xml += `    <incorrectfeedback format="html">\n      <text><![CDATA[${incorrectFb}]]></text>\n    </incorrectfeedback>\n`;
    xml += `    <shownumcorrect/>\n`;
    q.choices.forEach(ch => {
      xml += `    <selectoption>\n`;
      xml += `      <text><![CDATA[${ch.text}]]></text>\n`;
      xml += `      <group>${ch.group || 1}</group>\n`;
      xml += `    </selectoption>\n`;
    });
  } else if (q.type === 'ddwtos') {
    xml += `    <shuffleanswers>1</shuffleanswers>\n`;
    xml += `    <correctfeedback format="html">\n      <text><![CDATA[${correctFb}]]></text>\n    </correctfeedback>\n`;
    xml += `    <partiallycorrectfeedback format="html">\n      <text><![CDATA[${partialFb}]]></text>\n    </partiallycorrectfeedback>\n`;
    xml += `    <incorrectfeedback format="html">\n      <text><![CDATA[${incorrectFb}]]></text>\n    </incorrectfeedback>\n`;
    xml += `    <shownumcorrect/>\n`;
    q.dragboxes.forEach(db => {
      xml += `    <dragbox>\n`;
      xml += `      <text><![CDATA[${inlineMdToHtml(db.text)}]]></text>\n`;
      xml += `      <group>${db.group || 1}</group>\n`;
      xml += `    </dragbox>\n`;
    });
  } else if (q.type === 'matching') {
    xml += `    <shuffleanswers>true</shuffleanswers>\n`;
    xml += `    <correctfeedback format="html">\n      <text><![CDATA[${correctFb}]]></text>\n    </correctfeedback>\n`;
    xml += `    <partiallycorrectfeedback format="html">\n      <text><![CDATA[${partialFb}]]></text>\n    </partiallycorrectfeedback>\n`;
    xml += `    <incorrectfeedback format="html">\n      <text><![CDATA[${incorrectFb}]]></text>\n    </incorrectfeedback>\n`;
    xml += `    <shownumcorrect/>\n`;
    q.subquestions.forEach(sq => {
      xml += `    <subquestion format="html">\n`;
      xml += `      <text><![CDATA[${sq.text ? inlineMdToHtml(sq.text) : ''}]]></text>\n`;
      xml += `      <answer>\n        <text><![CDATA[${inlineMdToHtml(sq.answer)}]]></text>\n      </answer>\n`;
      xml += `    </subquestion>\n`;
    });
  }

  xml += `  </question>\n\n`;
  return xml;
}

function buildMasterXml(tests) {
  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n`;
  tests.forEach(test => {
    xml += `  <!-- ========================================================= -->\n`;
    xml += `  <!-- ${escapeXml(test.title)} -->\n`;
    xml += `  <!-- ========================================================= -->\n`;
    xml += `  <question type="category">\n`;
    xml += `    <category>\n      <text>${test.category}</text>\n    </category>\n`;
    xml += `    <info format="html">\n      <text><![CDATA[<p>${test.title}</p>]]></text>\n    </info>\n`;
    xml += `  </question>\n\n`;
    test.questions.forEach((q, idx) => {
      xml += buildQuestionXml(q, idx);
    });
  });
  xml += `</quiz>\n`;
  return xml;
}

/**
 * Schreibt ein Quiz als modulare Markdown-Dateien (README.md + Test_01..10.md) in quizDir
 */
function writeQuizMarkdownFolder(quizDir, quizMeta, testsData) {
  fs.mkdirSync(quizDir, { recursive: true });
  const exportXmlName = `${quizMeta.quizId}.xml`;

  let readme = `# ${quizMeta.title}\n\n`;
  readme += `**Quiz-ID:** \`${quizMeta.quizId}\`  \n`;
  readme += `**Export-XML:** \`../Moodle/${exportXmlName}\`  \n`;
  readme += `**Prüfungszeitpunkt:** ${quizMeta.terminInfo}  \n`;
  readme += `**Stoffabgrenzung (Rückwärts-Kausalität):** ${quizMeta.coveredChapters}  \n`;
  readme += `**Kausalitäts-Sperre:** ${quizMeta.tabooTopics}\n\n---\n\n`;
  readme += `## Übersicht der 10 Test-Varianten\n\n`;
  readme += `| Datei | Status | Q1 (\`cloze\`, 2,0 P.) | Q2 (\`numerical\`, 1,5 P.) | Q3 (\`numerical\` Code, 1,5 P.) | Q4 (\`gapselect\` C#, 1,0 P.) | Q5 (\`matching\`/\`ddwtos\`, 1,0 P.) |\n`;
  readme += `| :--- | :--- | :--- | :--- | :--- | :--- | :--- |\n`;

  testsData.forEach(t => {
    const status = t.isPractice ? '🟢 Vorbereitung' : '🔴 **Prüfung**';
    const sums = t.questions.slice(0, 5).map(q => toMarkdownText(q.shortSummary || q.title));
    readme += `| [\`${t.id}.md\`](./${t.id}.md) | ${status} | ${sums.join(' | ')} |\n`;
  });

  fs.writeFileSync(path.join(quizDir, 'README.md'), readme, 'utf8');

  testsData.forEach(test => {
    let md = `# ${test.title}\n\n`;
    md += `**Test-ID:** \`${test.id}\`  \n`;
    md += `**Kategorie:** \`${test.category}\`  \n`;
    md += `**Status:** ${test.isPractice ? '🟢 Vorbereitungstest (Freigegeben zum Üben)' : '🔴 Prüfungstest (Klausurpool)'}\n\n---\n\n`;

    test.questions.forEach((q, qIdx) => {
      md += `## Frage ${qIdx + 1} [${q.id}]: ${toMarkdownText(q.title)} *(${q.type}, ${parseFloat(q.grade || 1.0).toFixed(1)} Pkt.)*\n\n`;
      md += `${toMarkdownText(q.text)}\n\n`;

      if (q.type === 'multichoice') {
        md += `**Antwortoptionen (${q.single !== false ? 'Single-Choice' : 'Multiple-Select'}):**\n`;
        q.answers.forEach(a => {
          const mark = a.fraction > 0 ? `[x] **(${a.fraction}%)**` : `[ ] (${a.fraction}%)`;
          md += `* ${mark} ${toMarkdownText(a.text)}\n  * *Feedback:* ${toMarkdownText(a.feedback)}\n`;
        });
      } else if (q.type === 'numerical') {
        md += `**Automatische Bewertung & Teilpunkte (\`numerical\`):**\n`;
        q.answers.forEach(a => {
          md += `* **Wert \`${a.value}\` (± \`${a.tolerance || 0}\`) → ${a.fraction}%:** ${toMarkdownText(a.feedback)}\n`;
        });
      } else if (q.type === 'gapselect') {
        md += `**Dropdown-Optionen (\`gapselect\`):**\n`;
        q.choices.forEach((ch, cIdx) => {
          md += `* \`[[${cIdx + 1}]]\` (Gruppe ${ch.group}): \`${ch.text}\`\n`;
        });
      } else if (q.type === 'ddwtos') {
        md += `**Drag-and-Drop-Bausteine (\`ddwtos\`):**\n`;
        q.dragboxes.forEach((db, dIdx) => {
          md += `* \`[[${dIdx + 1}]]\` (Gruppe ${db.group || 1}): \`${toMarkdownText(db.text)}\`\n`;
        });
      } else if (q.type === 'matching') {
        md += `**Zuordnungspaare & Überhang-Distraktoren (\`matching\`):**\n`;
        q.subquestions.forEach(sq => {
          if (sq.text) {
            md += `* ${toMarkdownText(sq.text)} $\\to$ **${toMarkdownText(sq.answer)}**\n`;
          } else {
            md += `* *(Überhang-Distraktor)* $\\to$ ${toMarkdownText(sq.answer)}\n`;
          }
        });
      }

      md += `\n**Musterherleitung & Gesamt-Feedback:**\n\n${toMarkdownText(q.generalFeedback)}\n\n---\n\n`;
    });

    fs.writeFileSync(path.join(quizDir, `${test.id}.md`), md.trim() + '\n', 'utf8');
  });
}

function parseOptionItemsBlock(blockText, kindLabel, testId, qId) {
  const items = [];
  const itemRegex = /^\*\s+`\[\[(\d+)\]\]` \(Gruppe (\d+)\): `(.*)`$/gm;
  let m;
  while ((m = itemRegex.exec(blockText)) !== null) {
    const slotNum = parseInt(m[1], 10);
    if (slotNum !== items.length + 1) {
      throw new Error(
        `[${testId} - ${qId}] ${kindLabel} Listen-Nummerierung erwartet [[${items.length + 1}]], gefunden [[${slotNum}]]!`
      );
    }
    items.push({
      group: parseInt(m[2], 10),
      text: m[3]
    });
  }
  const residual = blockText.replace(itemRegex, '').trim();
  if (residual.length > 0) {
    throw new Error(`[${testId} - ${qId}] Unparsbare Zeilen im ${kindLabel}-Block:\n${residual}`);
  }
  return items;
}

/**
 * Parst eine einzelne Test_XX_*.md Datei zurück in ein Test-Objekt
 */
function parseTestMarkdownFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  const titleMatch = raw.match(/^#\s+(.+)$/m);
  const idMatch = raw.match(/\*\*Test-ID:\*\*\s*`([^`]+)`/);
  const catMatch = raw.match(/\*\*Kategorie:\*\*\s*`([^`]+)`/);
  const statusMatch = raw.match(/\*\*Status:\*\*\s*(.+)$/m);

  if (!titleMatch || !idMatch || !catMatch || !statusMatch) {
    throw new Error(`Ungültiger Header (Titel/Test-ID/Kategorie/Status) in ${filePath}`);
  }

  const test = {
    id: idMatch[1].trim(),
    title: titleMatch[1].trim(),
    category: catMatch[1].trim(),
    isPractice: statusMatch[1].includes('Vorbereitung'),
    _fileName: path.basename(filePath),
    questions: []
  };

  const qNumMatches = [...raw.matchAll(/\n## Frage (\d+)\s+/g)];
  qNumMatches.forEach((m, idx) => {
    const num = parseInt(m[1], 10);
    if (num !== idx + 1) {
      throw new Error(`[${test.id}] Erwartet "## Frage ${idx + 1}", gefunden "## Frage ${num}"!`);
    }
  });

  // Split by "## Frage "
  const parts = raw.split(/\n## Frage \d+\s+/);
  for (let i = 1; i < parts.length; i++) {
    const block = parts[i];
    const headerLineEnd = block.indexOf('\n');
    if (headerLineEnd === -1) {
      throw new Error(`[${test.id}] Unvollständiger Fragenblock bei Frage ${i}!`);
    }
    const headerLine = block.slice(0, headerLineEnd).trim();
    const hMatch = headerLine.match(/^\[([^\]]+)\]:\s*(.+?)\s*\*\(([a-z]+),\s*([0-9.]+)\s*Pkt\.\)\*$/);
    if (!hMatch) {
      throw new Error(`[${test.id}] Ungültiger Fragen-Header: "${headerLine}"`);
    }

    const q = {
      id: hMatch[1].trim(),
      title: hMatch[2].trim(),
      type: hMatch[3].trim(),
      grade: parseFloat(hMatch[4])
    };

    const body = block.slice(headerLineEnd + 1).replace(/\n---\s*$/, '').trim();
    const fbSplit = body.split(/\n\*\*Musterherleitung & Gesamt-Feedback:\*\*\n+/);
    if (fbSplit.length !== 2) {
      throw new Error(`[${test.id} - ${q.id}] Abschnitt "**Musterherleitung & Gesamt-Feedback:**" fehlt!`);
    }

    q.generalFeedback = fbSplit[1].trim();
    const mainPart = fbSplit[0].trim();

    if (q.type === 'cloze') {
      q.text = mainPart;
    } else if (q.type === 'multichoice') {
      const mcSplit = mainPart.split(/\n\*\*Antwortoptionen \((Single-Choice|Multiple-Select)\):\*\*\n+/);
      if (mcSplit.length !== 3) {
        throw new Error(`[${test.id} - ${q.id}] Antwortoptionen-Block fehlt!`);
      }
      q.text = mcSplit[0].trim();
      q.single = mcSplit[1].trim() === 'Single-Choice';
      q.answers = [];
      const optRegex = /^\*\s+\[[x ]\]\s+(?:\*\*\(([+-]?\d+)%\)\*\*|\(([+-]?\d+)%\))\s+(.+)\n\s+\*\s+\*Feedback:\*\s+(.+)$/gm;
      let m;
      while ((m = optRegex.exec(mcSplit[2])) !== null) {
        const frac = parseInt(m[1] !== undefined ? m[1] : m[2], 10);
        q.answers.push({
          fraction: frac,
          text: m[3].trim(),
          feedback: m[4].trim()
        });
      }
      const mcResidual = mcSplit[2].replace(optRegex, '').trim();
      if (mcResidual.length > 0) {
        throw new Error(`[${test.id} - ${q.id}] Unparsbare Zeilen im multichoice-Block:\n${mcResidual}`);
      }
    } else if (q.type === 'numerical') {
      const numSplit = mainPart.split(/\n\*\*Automatische Bewertung & Teilpunkte \(`numerical`\):\*\*\n+/);
      if (numSplit.length !== 2) {
        throw new Error(`[${test.id} - ${q.id}] numerical-Bewertungsblock fehlt!`);
      }
      q.text = numSplit[0].trim();
      q.answers = [];
      const ansRegex = /^\*\s+\*\*Wert `([^`]+)` \(± `([^`]+)`\) → (\d+)%:\*\*\s+(.+)$/gm;
      let m;
      while ((m = ansRegex.exec(numSplit[1])) !== null) {
        q.answers.push({
          value: parseFloat(m[1]),
          tolerance: parseFloat(m[2]),
          fraction: parseInt(m[3], 10),
          feedback: m[4].trim()
        });
      }
      const numResidual = numSplit[1].replace(ansRegex, '').trim();
      if (numResidual.length > 0) {
        throw new Error(`[${test.id} - ${q.id}] Unparsbare Zeilen im numerical-Block:\n${numResidual}`);
      }
    } else if (q.type === 'gapselect') {
      const gapSplit = mainPart.split(/\n\*\*Dropdown-Optionen \(`gapselect`\):\*\*\n+/);
      if (gapSplit.length !== 2) {
        throw new Error(`[${test.id} - ${q.id}] gapselect-Block fehlt!`);
      }
      q.text = gapSplit[0].trim();
      q.choices = parseOptionItemsBlock(gapSplit[1], 'gapselect', test.id, q.id);
    } else if (q.type === 'ddwtos') {
      const ddSplit = mainPart.split(/\n\*\*Drag-and-Drop-Bausteine \(`ddwtos`\):\*\*\n+/);
      if (ddSplit.length !== 2) {
        throw new Error(`[${test.id} - ${q.id}] ddwtos-Block fehlt!`);
      }
      q.text = ddSplit[0].trim();
      q.dragboxes = parseOptionItemsBlock(ddSplit[1], 'ddwtos', test.id, q.id);
    } else if (q.type === 'matching') {
      const matchSplit = mainPart.split(/\n\*\*Zuordnungspaare & Überhang-Distraktoren \(`matching`\):\*\*\n+/);
      if (matchSplit.length !== 2) {
        throw new Error(`[${test.id} - ${q.id}] matching-Block fehlt!`);
      }
      q.text = matchSplit[0].trim();
      q.subquestions = [];
      const lines = matchSplit[1].trim().split('\n').filter(l => l.trim().length > 0);
      lines.forEach(line => {
        const distMatch = line.match(/^\*\s+\*\(Überhang-Distraktor\)\*\s+\$\\to\$\s+(.+)$/);
        if (distMatch) {
          q.subquestions.push({ text: '', answer: distMatch[1].trim() });
        } else {
          const pairMatch = line.match(/^\*\s+(.+?)\s+\$\\to\$\s+\*\*(.+)\*\*$/);
          if (pairMatch) {
            q.subquestions.push({ text: pairMatch[1].trim(), answer: pairMatch[2].trim() });
          } else {
            throw new Error(`[${test.id} - ${q.id}] Unparsbare Zeile im matching-Block: "${line}"`);
          }
        }
      });
    }

    test.questions.push(q);
  }

  return test;
}

/**
 * Prüft Existenz, Aktualität, XML-Wohlgeformtheit, Kategorien (10 = 3+7),
 * vollständige Fragenanzahl (80 = 8 pro Test) und CDATA-Sicherheit im XML-Export
 */
function validateExportedXml(xmlPath, quizMeta, testsData, sourceFiles = [], options = {}) {
  const relXml = path.relative(path.resolve(__dirname, '..'), xmlPath).replace(/\\/g, '/');
  if (!fs.existsSync(xmlPath)) {
    throw new Error(
      `[${quizMeta.quizId}] Export-XML fehlt: ${relXml}. Bitte 'npm run export:moodle' ausführen.`
    );
  }

  if (options.checkFreshness && sourceFiles.length > 0) {
    const xmlMtimeMs = fs.statSync(xmlPath).mtimeMs;
    const maxSrcMtimeMs = Math.max(...sourceFiles.map(f => fs.statSync(f).mtimeMs));
    if (xmlMtimeMs + 1000 < maxSrcMtimeMs) {
      throw new Error(
        `[${quizMeta.quizId}] Export-XML (${relXml}) ist veraltet gegenüber Markdown-Quellen. Bitte 'npm run export:moodle' ausführen.`
      );
    }
  }

  const xml = fs.readFileSync(xmlPath, 'utf8');
  assertNoXmlControlChars(xml, relXml);

  if (!xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>') || !/<quiz>\s*/.test(xml) || !xml.trimEnd().endsWith('</quiz>')) {
    throw new Error(`[${quizMeta.quizId}] Ungültige XML-Grundstruktur (Header/<quiz>) in ${relXml}!`);
  }

  const cdataPayloads = [];
  const xmlWithoutCdata = xml.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, (_, payload) => {
    cdataPayloads.push(payload);
    return '__CDATA__';
  });
  if (xmlWithoutCdata.includes('<![CDATA[') || xmlWithoutCdata.includes(']]>')) {
    throw new Error(`[${quizMeta.quizId}] Defekte CDATA-Begrenzung in ${relXml}!`);
  }
  cdataPayloads.forEach((payload, idx) => {
    checkRenderedHtmlSafety(payload, `${relXml} CDATA #${idx + 1}`);
  });

  const skeleton = xmlWithoutCdata.replace(/<!--[\s\S]*?-->/g, '');
  const questions = [...skeleton.matchAll(/<question\s+type="([^"]+)">([\s\S]*?)<\/question>/g)];
  if (questions.length !== 90) {
    throw new Error(
      `[${quizMeta.quizId}] Erwartet exakt 90 <question>-Blöcke (10 Kategorien + 80 Fragen) in ${relXml}, gefunden: ${questions.length}!`
    );
  }

  const categoryCount = questions.filter(m => m[1] === 'category').length;
  const realCount = questions.length - categoryCount;
  if (categoryCount !== 10 || realCount !== 80) {
    throw new Error(
      `[${quizMeta.quizId}] Erwartet 10 Kategorien und 80 Fragen in ${relXml}, gefunden: ${categoryCount} Kategorien / ${realCount} Fragen!`
    );
  }

  for (let tIdx = 0; tIdx < 10; tIdx += 1) {
    const expectedTest = testsData[tIdx];
    const catEntry = questions[tIdx * 9];
    if (!catEntry || catEntry[1] !== 'category') {
      throw new Error(`[${quizMeta.quizId}] Kategorie-Block #${tIdx + 1} fehlt an erwarteter XML-Position!`);
    }
    const catTextMatch = catEntry[2].match(/<category>\s*<text>([\s\S]*?)<\/text>\s*<\/category>/);
    if (!catTextMatch || catTextMatch[1].trim() !== expectedTest.category) {
      throw new Error(
        `[${quizMeta.quizId}] XML-Kategorie #${tIdx + 1} stimmt nicht: erwartet "${expectedTest.category}", gefunden "${catTextMatch ? catTextMatch[1].trim() : 'fehlt'}"!`
      );
    }

    for (let qIdx = 0; qIdx < 8; qIdx += 1) {
      const expectedQ = expectedTest.questions[qIdx];
      const qEntry = questions[tIdx * 9 + 1 + qIdx];
      if (!qEntry || qEntry[1] === 'category') {
        throw new Error(
          `[${quizMeta.quizId}] Kategorie "${expectedTest.id}" hat weniger als 8 Fragen im XML!`
        );
      }
      if (qEntry[1] !== expectedQ.type) {
        throw new Error(
          `[${quizMeta.quizId}] XML-Fragetyp für ${expectedQ.id} weicht ab: erwartet "${expectedQ.type}", gefunden "${qEntry[1]}"!`
        );
      }
      const idNumMatch = qEntry[2].match(/<idnumber>([\s\S]*?)<\/idnumber>/);
      if (!idNumMatch || idNumMatch[1].trim() !== expectedQ.id) {
        throw new Error(
          `[${quizMeta.quizId}] XML <idnumber> weicht ab: erwartet "${expectedQ.id}", gefunden "${idNumMatch ? idNumMatch[1].trim() : 'fehlt'}"!`
        );
      }
      const nameMatch = qEntry[2].match(/<name>\s*<text>([\s\S]*?)<\/text>\s*<\/name>/);
      const expectedName = `${escapeXml(expectedQ.id)}: ${escapeXml(expectedQ.title)}`;
      if (!nameMatch || nameMatch[1].trim() !== expectedName) {
        throw new Error(
          `[${quizMeta.quizId}] XML <name> für ${expectedQ.id} stimmt nicht mit Markdown überein!`
        );
      }
    }
  }
}

/**
 * Liest einen Quiz-Ordner (Kapitel/<XX_Kapitel>/Quiz/) mit README.md + Test_01..10.md ein,
 * validiert alle 10 Tests und kompiliert bzw. prüft Kapitel/<XX_Kapitel>/Moodle/<quizId>.xml
 */
function processQuizFolder(quizDir, options = { writeXml: true }) {
  const readmePath = path.join(quizDir, 'README.md');
  if (!fs.existsSync(readmePath)) {
    throw new Error(`[${quizDir}] Pflichtdatei README.md fehlt!`);
  }
  if (fs.existsSync(path.join(quizDir, 'XML_Tests'))) {
    throw new Error(`[${quizDir}] Redundanter Unterordner XML_Tests/ ist nicht erlaubt!`);
  }

  const readmeRaw = fs.readFileSync(readmePath, 'utf8');
  const titleMatch = readmeRaw.match(/^#\s+(.+)$/m);
  const quizIdMatch = readmeRaw.match(/\*\*Quiz-ID:\*\*\s*`([^`]+)`/);
  if (!quizIdMatch) {
    throw new Error(`[${readmePath}] Pflichtfeld **Quiz-ID:** fehlt in README.md!`);
  }

  const quizMeta = {
    quizId: quizIdMatch[1].trim(),
    title: titleMatch ? titleMatch[1].trim() : quizIdMatch[1].trim()
  };

  const testFiles = fs.readdirSync(quizDir)
    .filter(f => /^Test_\d+_.*\.md$/.test(f))
    .sort();

  const sourceFiles = [readmePath, ...testFiles.map(f => path.join(quizDir, f))];
  const testsData = testFiles.map(f => parseTestMarkdownFile(path.join(quizDir, f)));
  validateQuizData(quizMeta, testsData, { readmeRaw, testFiles });

  const moodleDir = path.join(path.dirname(quizDir), 'Moodle');
  const outPath = path.join(moodleDir, `${quizMeta.quizId}.xml`);

  if (options.writeXml) {
    fs.mkdirSync(moodleDir, { recursive: true });
    fs.writeFileSync(outPath, buildMasterXml(testsData), 'utf8');
    validateExportedXml(outPath, quizMeta, testsData, sourceFiles, { checkFreshness: false });
    const relOut = path.relative(path.resolve(__dirname, '..'), outPath).replace(/\\/g, '/');
    console.log(`[OK] ${quizMeta.quizId}: 10 Tests (3 Vorbereitung + 7 Prüfung, 80 Fragen) validiert -> ${relOut}`);
  } else {
    if (options.validateXml !== false) {
      validateExportedXml(outPath, quizMeta, testsData, sourceFiles, { checkFreshness: true });
    }
    const relDir = path.relative(path.resolve(__dirname, '..'), quizDir).replace(/\\/g, '/');
    console.log(`[OK] ${quizMeta.quizId}: 10 Tests (3 Vorbereitung + 7 Prüfung, 80 Fragen) + XML in ${relDir} fehlerfrei validiert.`);
  }

  return { quizMeta, testsData };
}

function runCli() {
  const isCheckOnly = process.argv.includes('--check');
  const kapitelRoot = path.resolve(__dirname, '..', 'Kapitel');
  const quizDirs = fs.readdirSync(kapitelRoot, { withFileTypes: true })
    .filter(d => d.isDirectory())
    .map(d => ({
      chapter: d.name,
      qDir: path.join(kapitelRoot, d.name, 'Quiz')
    }))
    .filter(entry => fs.existsSync(entry.qDir));

  const activeDirs = [];
  for (const { chapter, qDir } of quizDirs) {
    const hasReadme = fs.existsSync(path.join(qDir, 'README.md'));
    const hasTests = fs.readdirSync(qDir).some(f => /^Test_\d+_.*\.md$/.test(f));

    if (!hasReadme && hasTests) {
      throw new Error(
        `[${chapter}/Quiz] Test_*.md gefunden, aber README.md fehlt!`
      );
    }
    if (!hasReadme && !hasTests) {
      console.log(`[INFO] ${chapter}/Quiz: Legacy-Quiz ohne 10-Varianten-Struktur (README.md / Test_*.md) übersprungen.`);
      continue;
    }
    activeDirs.push(qDir);
  }

  if (activeDirs.length === 0) {
    console.log('Keine 10-Varianten-Quiz-Ordner (Kapitel/*/Quiz/README.md) gefunden.');
    return;
  }

  activeDirs.forEach(qDir => {
    processQuizFolder(qDir, { writeXml: !isCheckOnly });
  });
}

if (require.main === module) {
  try {
    runCli();
  } catch (err) {
    console.error(`[FEHLER] ${err && err.message ? err.message : err}`);
    process.exit(1);
  }
}

module.exports = {
  inlineMdToHtml,
  blockMdToHtml,
  validateQuizData,
  validateExportedXml,
  writeQuizMarkdownFolder,
  processQuizFolder
};
