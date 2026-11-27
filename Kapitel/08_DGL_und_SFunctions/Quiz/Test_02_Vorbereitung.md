# Quiz 03 - Test 02 (Vorbereitungstest): Amdahl-Effizienz, SCARA-3D & Cache-Lines

**Test-ID:** `Test_02_Vorbereitung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_02_Vorbereitung`  
**Status:** 🟢 Vorbereitungstest (Freigegeben zum Üben)

---

## Frage 1 [Q03_T02_Q1]: Parallele Skalierung: Speedup und parallele Effizienz nach Amdahl *(cloze, 2.0 Pkt.)*

Eine numerische Partikelsimulation besitzt eine serielle Ausgangslaufzeit von $T_1 = 200\,\text{ms}$. Ein festes Viertel der Programmlaufzeit ($s = 0{,}25$) entfällt auf sequentielle Vor- und Nachbereitung, während $75\,\%$ ($f_{\text{par}} = 0{,}75$) vollständig parallelisiert werden können. Die Simulation wird auf einem System mit $p = 3$ CPU-Kernen ausgeführt.

**a)** Berechnen Sie den theoretisch maximalen Speedup $S(3)$ als Dezimalzahl ohne Einheit: {1:NUMERICAL:=2.0:0.02#Exakt! S(3) = 1 / (0.25 + 0.75 / 3) = 1 / (0.25 + 0.25) = 1 / 0.50 = 2.0.~%50%2.25:0.02#Teilpunkte: Sie haben 0.75 * 3 = 2.25 gerechnet statt das Amdahlsche Gesetz korrekt anzuwenden.~%50%0.5:0.01#Teilpunkte: 0.5 ist das Laufzeitverhältnis T(3)/T(1), gefragt war der Kehrwert S(3) = 2.0.}

**b)** Berechnen Sie die zugehörige parallele Effizienz $E(3)$ in **Prozent ($\%$)** (auf eine Nachkommastelle gerundet): {1:NUMERICAL:=66.7:0.5#Richtig! E(3) = S(3) / 3 = 2.0 / 3 = 66.7 %.~%50%0.667:0.01#Teilpunkte: 0.667 ist die Effizienz als Dezimalbruch statt in Prozent (66.7 %).~%50%75.0:0.5#Teilpunkte: 75 % ist der parallelisierbare Anteil f_par, nicht die Kern-Effizienz E(3) = S(3)/p.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Speedup:** $S(3) = \frac{1}{s + \frac{1 - s}{p}} = \frac{1}{0{,}25 + \frac{0{,}75}{3}} = \frac{1}{0{,}50} = 2{,}0$.

  * **Parallele Effizienz:** $E(3) = \frac{S(3)}{p} = \frac{2{,}0}{3} \approx 0{,}6667 = 66{,}7\,\%$.

---

## Frage 2 [Q03_T02_Q2]: SCARA-Vorwärtskinematik im rechtshändigen OpenGL-Raum *(numerical, 1.5 Pkt.)*

Ein SCARA-Industrieroboter besitzt die Armlängen $L_1 = 1{,}0\,\text{m}$ und $L_2 = 0{,}8\,\text{m}$. In der Startkonfiguration stehen beide Drehachsen um die vertikale Welt-Y-Achse auf den Gelenkwinkeln $\theta_1 = +60^\circ$ und $\theta_2 = -60^\circ$. Im rechtshändigen OpenGL-Koordinatensystem dreht ein positiver Winkel um $+Y$ die lokale $+X$-Achse in Richtung $-Z$.

Berechnen Sie die globale Welt-Z-Koordinate $z_{\text{TCP}}$ (in **Metern**) des Tool-Center-Points (auf drei Nachkommastellen gerundet, inklusive Vorzeichen).

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `-0.866` (± `0.01`) → 100%:** Exakt! z = -(L1 * sin(60°) + L2 * sin(60° - 60°)) = -(1.0 * 0.8660 + 0) = -0.866 m.
* **Wert `0.866` (± `0.01`) → 50%:** Teilpunkte: Betrag korrekt, aber Vorzeichenfehler! In OpenGL dreht +Ry die +X-Achse nach -Z (negatives Z).
* **Wert `-0.5` (± `0.01`) → 50%:** Teilpunkte: Sie haben -L1 * cos(60°) = -0.5 gerechnet statt sin für die Z-Komponente zu nutzen.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

Die analytische SCARA-Vorwärtskinematik im rechtshändigen OpenGL-System lautet:  

$z_{\text{TCP}} = -\big(L_1 \sin\theta_1 + L_2 \sin(\theta_1 + \theta_2)\big) = -\big(1{,}0 \cdot \sin(60^\circ) + 0{,}8 \cdot \sin(0^\circ)\big) = -0{,}866\,\text{m}$.

---

## Frage 3 [Q03_T02_Q3]: C#-Code-Tracing: Globale FEM-Assemblierung (Scatter-Add) *(numerical, 1.5 Pkt.)*

Zwei kollineare 1D-Federelemente (Element $0$ zwischen Knoten $0$ und $1$ mit Steifigkeit `120.0`, Element $1$ zwischen Knoten $1$ und $2$ mit Steifigkeit `380.0`) werden im folgenden C#-Code in die globale $3 \times 3$-Matrix `K` assembliert:

```csharp
double[,] K = new double[3, 3];
double[] kElem = { 120.0, 380.0 };
int[,] nodes = { { 0, 1 }, { 1, 2 } };

for (int e = 0; e < 2; e++)
{
    int i = nodes[e, 0];
    int j = nodes[e, 1];
    double ke = kElem[e];

    K[i, i] += ke;
    K[i, j] -= ke;
    K[j, i] -= ke;
    K[j, j] += ke;
}

double traceCenter = K[1, 1] + K[0, 1];
```

Welchen numerischen Wert hat `traceCenter` nach Abschluss der Schleife?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `380.0` (± `0.1`) → 100%:** Richtig! Am Mittelknoten 1 addieren sich beide Elemente zu K[1,1] = 120 + 380 = 500; mit K[0,1] = -120 folgt 500 - 120 = 380.0.
* **Wert `500.0` (± `0.1`) → 50%:** Teilpunkte: 500.0 ist nur der Diagonaleintrag K[1,1], ohne das Nebendiagonalelement K[0,1] = -120.0 zu addieren.
* **Wert `260.0` (± `0.1`) → 50%:** Teilpunkte: Sie haben K[1,1] beim zweiten Element mit 380.0 überschrieben statt aufzuaddieren (380 - 120 = 260).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Nach Element $e=0$ gilt $K[1,1]=120$ und $K[0,1]=-120$. Durch Scatter-Add (`+=`) des zweiten Elements $e=1$ steigt $K[1,1]$ auf $120 + 380 = 500$. Damit beträgt `traceCenter = 500.0 + (-120.0) = 380.0`.

---

## Frage 4 [Q03_T02_Q4]: C#-Code-Lückentext: False-Sharing-freie Reduktion mit `Parallel.For` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie den C#-Code zur parallelen Auswertung einer `Parallel.For`-Schleife über `partitionCount` Blöcke, sodass weder Race Conditions noch *False Sharing* auftreten:

```csharp
long totalHits = 0;
Parallel.For(0, partitionCount, [[1]], p =>
{
    long [[2]] = 0;
    for (int i = StartOf(p); i < EndOf(p); i++)
        if (CheckSample(i)) local++;
    [[3]].Add(ref totalHits, local);
});
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `options`
* `[[2]]` (Gruppe 2): `local`
* `[[3]]` (Gruppe 3): `Interlocked`
* `[[4]]` (Gruppe 1): `totalHits`
* `[[5]]` (Gruppe 1): `null`
* `[[6]]` (Gruppe 2): `totalHits`
* `[[7]]` (Gruppe 2): `sharedArray[p]`
* `[[8]]` (Gruppe 3): `Dispatcher`
* `[[9]]` (Gruppe 3): `ConcurrentBag`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** Jeder Worker zählt zunächst konfliktfrei auf dem eigenen Stack (`long local = 0`, keine gemeinsame Cache-Line!) und führt am Ende seiner Partition genau einen atomaren Aufruf `Interlocked.Add(ref totalHits, local)` aus. `ParallelOptions` steuert dabei optional Abbruchtoken und Kernzahl.

---

## Frage 5 [Q03_T02_Q5]: Pipeline-Reihenfolge: Render-Loop in `OpenGlView_OpenGLDraw` *(ddwtos, 1.0 Pkt.)*

Bringen Sie die **vier zwingenden Schritte eines einzelnen 3D-Frames** in der SharpGL-Methode `OpenGlView_OpenGLDraw` in die korrekte Ausführungsreihenfolge:

**Schritt 1:** [[1]] (Farb- und Tiefenpuffer des vorherigen Frames vollständig zurücksetzen)  

**Schritt 2:** [[2]] (Auf die ModelView-Matrix umschalten und auf die Einheitsmatrix zurücksetzen)  

**Schritt 3:** [[3]] (Kameratransformation über gl.LookAt in die ModelView-Matrix laden)  

**Schritt 4:** [[4]] (Hierarchischen Szenengraphen rekursiv mit Push/Pop-Matrix zeichnen)

**Drag-and-Drop-Bausteine (`ddwtos`):**
* `[[1]]` (Gruppe 1): `gl.Clear(GL_COLOR_BUFFER_BIT | GL_DEPTH_BUFFER_BIT)`
* `[[2]]` (Gruppe 1): `gl.MatrixMode(GL_MODELVIEW) und gl.LoadIdentity()`
* `[[3]]` (Gruppe 1): `_camera.Apply(gl)`
* `[[4]]` (Gruppe 1): `_rootNode.Render(gl)`
* `[[5]]` (Gruppe 1): `gl.Enable(GL_PROJECTION) vor dem Löschen`
* `[[6]]` (Gruppe 1): `Thread.Sleep(16) zur Z-Buffer-Synchronisation`

**Musterherleitung & Gesamt-Feedback:**

**Render-Reihenfolge:** Erst Puffer leeren (inkl. Z-Buffer!), dann `GL_MODELVIEW` mit `LoadIdentity()` initialisieren, anschließend die globale Kamerasicht (`_camera.Apply(gl)`) aufmultiplizieren und zuletzt die Szene (`_rootNode.Render(gl)`) traversieren.

---

## Frage 6 [Q03_T02_Q6]: Hardware-Effizienz: False Sharing auf 64-Byte-CPU-Cache-Lines *(multichoice, 1.0 Pkt.)*

Um bei $4$ Threads ohne `lock` zu zählen, legt ein Entwickler das Array `long[] partialCounts = new long[4];` an und lässt Thread `t` in jeder Schleifeniteration direkt `partialCounts[t]++` ausführen. Das Programm liefert das exakte Ergebnis, läuft aber drastisch langsamer als ein einzelner Thread. Was ist die Ursache?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Alle vier benachbarten 8-Byte-Einträge liegen in derselben 64-Byte-Cache-Line, sodass die Kerne sich ständig gegenseitig die L1-Caches invalidieren.
  * *Feedback:* Exakt! Da CPU-Kerne nur ganze 64-Byte-Blöcke kohärent halten, erzwingt jeder Schreibzugriff auf partialCounts[t] ein teures Cache-Line Ping-Pong (False Sharing).
* [ ] (0%) Arrays mit genau 4 Elementen werden von der .NET-Laufzeit automatisch auf der Festplatte ausgelagert und bei jedem Zugriff neu eingelesen.
  * *Feedback:* Falsch. Kleine Arrays liegen regulär im schnellen RAM bzw. CPU-Cache und verursachen keinerlei Festplattenzugriffe.
* [ ] (0%) Der C#-JIT-Compiler deaktiviert bei Zugriffen auf Indexvariablen vom Typ int automatisch alle mathematischen Gleitkomma-Register der CPU.
  * *Feedback:* Falsch. Die Array-Indizierung beeinflusst weder Gleitkomma-Register noch führt sie zu einer Software-Emulation.
* [ ] (0%) Das Betriebssystem sperrt vor jedem Zugriff auf ein verwaltetes Array pauschal alle vier Kerne über einen gemeinsamen globalen Kernel-Mutex.
  * *Feedback:* Falsch. Ohne explizites lock gibt es keinen OS-Mutex auf Arrays; die Verlangsamung entsteht rein auf Hardware-Ebene im L1/L2-Cache.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Vier `long`- oder `double`-Werte belegen $4 \times 8 = 32\,\text{Bytes}$ und teilen sich damit eine gemeinsame $64\,\text{Byte}$-Cache-Line. Obwohl logisch getrennte Variablen bearbeitet werden (*False Sharing*), zwingt das Cache-Kohärenzprotokoll zu ständigem Datenaustausch zwischen den Kernen.

---

## Frage 7 [Q03_T02_Q7]: C#-Bug-Diagnose: Vererbte Skalierung in einem `SceneNode`-Szenengraphen *(multichoice, 1.0 Pkt.)*

In der Hierarchie `_arm1Node -> _arm2Node -> _pinoleNode` möchte ein Studierender den ersten Ausleger auf die Länge $L_1 = 1{,}0\,\text{m}$ strecken und setzt direkt die Knoteneigenschaft `_arm1Node.Sx = 1.0f;` bzw. für eine doppelte Länge `_arm1Node.Sx = 2.0f;`. Plötzlich sind auch der zweite Arm und die zylindrische Pinole doppelt so breit und ellipsenförmig verzerrt! Warum?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** SceneNode.Render führt gl.Scale vor dem Rekursionsaufruf auf Children aus, wodurch jede Knotenskalierung multiplikativ an alle Kindknoten vererbt wird.
  * *Feedback:* Richtig! Alles, was vor child.Render(gl) auf dem Matrix-Stack liegt, verformt den gesamten nachfolgenden Teilbaum samt allen Gelenkkindern.
* [ ] (0%) In SharpGL wirkt gl.Scale automatisch global auf das gesamte Windows-Fenster und streckt nebenbei auch die XAML-Schieberegler der Oberfläche.
  * *Feedback:* Falsch. gl.Scale manipuliert ausschließlich den OpenGL-Matrix-Stack innerhalb des Zeichenkontexts und berührt niemals WPF-Steuerelemente.
* [ ] (0%) Der Z-Buffer von OpenGL interpretiert Werte von Sx > 1 als Änderung des Kamera-Blickfelds und verkleinert dadurch automatisch den Armdurchmesser.
  * *Feedback:* Falsch. Der Z-Buffer speichert nur Pixel-Tiefenwerte und hat keinerlei Einfluss auf Bauteilproportionen oder Skalierungen.
* [ ] (0%) Die Klasse SceneNode speichert alle Geometrieknoten in einem globalen Singleton-Feld, sodass jede Änderung von Sx alle anderen Instanzen überschreibt.
  * *Feedback:* Falsch. Jede SceneNode-Instanz besitzt ihr eigenes Sx-Feld; der Effekt entsteht mathematisch über die Matrixmultiplikation im Stack.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Gelenkknoten (`_arm1Node`, `_arm2Node`) behalten strikt die Einheits-Skalierung `(1, 1, 1)`. Die geometrische Streckung eines Armbalkens erfolgt ausschließlich innerhalb von `RenderCustomGeometry` in einem eigenen lokalen `gl.PushMatrix()` / `gl.PopMatrix()`-Block.

---

## Frage 8 [Q03_T02_Q8]: Systemanalyse: Lagerungseinbau in die globale Steifigkeitsmatrix (Kapitel 07) *(multichoice, 1.0 Pkt.)*

Welche **zwei** Aussagen erklären fachlich korrekt, warum in `CholeskySolver` eine exakte **Blockpartitionierung** in freie ($f$) und vorgeschriebene ($p$) Freiheitsgrade eingesetzt wird statt schneller „Matrix-Tricks“?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Ein Penalty-Trick mit riesigen Diagonaleinträgen (z. B. 10^19) treibt die Konditionszahl extrem hoch und verursacht Stellenauslöschung in Gleitkommazahlen.
  * *Feedback:* Richtig! Durch den Sprung um über 12 Zehnerpotenzen gehen in 64-Bit-double die entscheidenden Nachkommastellen von Verschiebungen und Lagerkräften verloren.
* [x] **(50%)** Das bloße Nullsetzen der gelagerten Matrixzeile mit Eins auf der Diagonale zerstört ohne Spaltenelimination die Symmetrie, sodass Cholesky sofort abbricht.
  * *Feedback:* Richtig! Cholesky setzt zwingend K_ff = K_ff^T voraus; eine asymmetrische Zeile führt unmittelbar zum Abbruch oder falschen Ergebnissen.
* [ ] (-50%) Die Blockpartitionierung in K_ff und K_pf ist ausschließlich deshalb nötig, weil Math.NET Numerics nur 2x2- und 3x3-Matrizen direkt invertieren kann.
  * *Feedback:* Falsch. Math.NET verarbeitet beliebig große Matrizen; die Partitionierung sichert numerische Kondition, Symmetrie und die direkte Berechnung von f_p = K_pf * u_f.
* [ ] (-50%) Ohne Penalty-Faktoren wäre die Federsteifigkeit k = E*A/L eines horizontalen Fachwerkstabs negativ, sodass Cholesky keine Wurzel ziehen könnte.
  * *Feedback:* Falsch. Die Elementsteifigkeit E*A/L ist immer strikt positiv; erst freie Starrkörpermoden ohne Auflager machen K singulär.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Saubere Blockpartitionierung ($\mathbf{K}_{ff}\mathbf{u}_f = \mathbf{f}_f$, $\mathbf{f}_p = \mathbf{K}_{pf}\mathbf{u}_f$ bei $\mathbf{u}_p=\mathbf{0}$) erhält die exakte Symmetrie, bewahrt die natürliche Konditionszahl und liefert exakte Auflagerreaktionen ohne Auslöschung.

---
