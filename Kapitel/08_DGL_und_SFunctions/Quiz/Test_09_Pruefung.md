# Quiz 03 - Test 09 (Prüfungstest): Amdahl-Prognose, 3D-Greifabstand & SCARA-Matrixkette

**Test-ID:** `Test_09_Pruefung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_09_Pruefung`  
**Status:** 🔴 Prüfungstest (Klausurpool)

---

## Frage 1 [Q03_T09_Q1]: Amdahlsche Leistungsprognose: Serieller Anteil und Laufzeit auf 8 Kernen *(cloze, 2.0 Pkt.)*

Eine Partikelsimulation besitzt eine sequentielle Ausgangslaufzeit von $T_1 = 160\,\text{ms}$. Bei einem Benchmark auf einer 4-Kern-CPU ($p_1 = 4$) wird ohne Zusatzverluste ein Speedup von $S(4) = 2{,}50$ gemessen.

**a)** Berechnen Sie den aus dieser Messung rekonstruierten seriellen Programmanteil $s$ als Dezimalzahl (zwischen `0` und `1`): {1:NUMERICAL:=0.20:0.01#Exakt! Aus 1/2.50 = 0.40 = s + (1 - s)/4 folgt 0.75*s = 0.15 und s = 0.20.~%50%20.0:0.5#Teilpunkte - 20 ist der Prozentwert statt der gefragten Dezimalzahl 0.20.~%50%0.80:0.02#Teilpunkte - 0.80 ist der parallelisierbare Anteil 1 - s statt des seriellen Anteils s.}

**b)** Prognostizieren Sie anhand dieses Modells die erwartete Laufzeit $T_8$ der Simulation auf $p_2 = 8$ CPU-Kernen in **Millisekunden ($\text{ms}$)**: {1:NUMERICAL:=48.0:0.5#Richtig! Mit s = 0.20 gilt T_8 = 160 * (0.20 + 0.80 / 8) = 160 * 0.30 = 48.0 ms.~%50%32.0:0.5#Teilpunkte - 32.0 ms halbiert fälschlich T_4 = 64 ms linear beim Wechsel von 4 auf 8 Kerne.~%50%20.0:0.5#Teilpunkte - 20.0 ms rechnet rein linear 160 / 8 ohne den konstanten seriellen Restanteil.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Serieller Anteil $s$:** Aus $s = \frac{\frac{1}{S(4)} - \frac{1}{4}}{1 - \frac{1}{4}} = \frac{0{,}40 - 0{,}25}{0{,}75} = \frac{0{,}15}{0{,}75} = 0{,}20$.

  * **Laufzeitprognose auf 8 Kernen:** $T_8 = T_1 \cdot \left(s + \frac{1 - s}{8}\right) = 160\,\text{ms} \cdot \left(0{,}20 + \frac{0{,}80}{8}\right) = 160\,\text{ms} \cdot 0{,}30 = 48{,}0\,\text{ms}$.

---

## Frage 2 [Q03_T09_Q2]: 3D-Geometrie im Szenengraphen: Greifabstand zwischen TCP und Werkstück *(numerical, 1.5 Pkt.)*

In der 3D-Szene des SCARA-Roboters befindet sich der Tool-Center-Point (`_pinoleNode.GetWorldPosition()`) an der Position $(1{,}13;\; 0{,}10;\; -0{,}28)\,\text{m}$, während das zu greifende Werkstück (`_workpieceNode.GetWorldPosition()`) bei $(1{,}10;\; 0{,}06;\; -0{,}40)\,\text{m}$ liegt.

Berechnen Sie den exakten euklidischen 3D-Abstand `Vector3.Distance(tcp, workpiece)` in **Millimetern ($\text{mm}$)**.

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `130` (± `0.5`) → 100%:** Exakt! Delta = (0.03, 0.04, 0.12) m; d = sqrt(0.03^2 + 0.04^2 + 0.12^2) = 0.13 m = 130 mm.
* **Wert `0.13` (± `0.005`) → 50%:** Teilpunkte: 0.13 m ist der 3D-Abstand in Metern statt in Millimetern (130 mm).
* **Wert `50` (± `0.5`) → 50%:** Teilpunkte: 50 mm berücksichtigt nur die XY-Ebene (sqrt(30^2 + 40^2)) ohne die Z-Differenz von 120 mm.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Die Koordinatendifferenzen betragen $\Delta x = 0{,}03\,\text{m}$, $\Delta y = 0{,}04\,\text{m}$ und $\Delta z = 0{,}12\,\text{m}$. Damit lautet der 3D-Abstand $d = \sqrt{0{,}03^2 + 0{,}04^2 + 0{,}12^2}\,\text{m} = \sqrt{0{,}0009 + 0{,}0016 + 0{,}0144} = \sqrt{0{,}0169} = 0{,}13\,\text{m} = 130\,\text{mm}$.

---

## Frage 3 [Q03_T09_Q3]: C#-Code-Tracing: Axiale Stabnormalkraft in `TrussElement.ComputeNormalForce` *(numerical, 1.5 Pkt.)*

Für einen schrägen Fachwerkstab mit Richtungskomponenten `(c, s)` und Federsteifigkeit `k = E * A / L` werden folgende Verschiebungsdifferenzen aus dem globalen Lösungsvektor ausgewertet:

```csharp
double c = 0.8, s = 0.6;
double dux = 0.002, duy = 0.001; // Knotenverschiebungsdifferenz in m
double k = 10.0e6;               // Federsteifigkeit EA / L in N/m
double deltaL = c * dux + s * duy;
double normalForceKn = (k * deltaL) / 1000.0;
```

Welchen exakten numerischen Wert (in $\text{kN}$) besitzt `normalForceKn` nach Ausführung dieser Zeilen?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `22.0` (± `0.1`) → 100%:** Richtig! deltaL = 0.8 * 0.002 + 0.6 * 0.001 = 0.0022 m; normalForceKn = (10e6 * 0.0022) / 1000 = 22.0 kN.
* **Wert `22000` (± `50`) → 50%:** Teilpunkte: 22000 ist die Normalkraft in Newton ohne die Division durch 1000.0 für Kilonewton.
* **Wert `20.0` (± `0.1`) → 50%:** Teilpunkte: Sie haben die Komponenten c und s bei der Projektion vertauscht (0.6 * 0.002 + 0.8 * 0.001 = 0.0020 m).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Die Projektion ergibt $\Delta L = 0{,}8 \cdot 0{,}002 + 0{,}6 \cdot 0{,}001 = 0{,}0016 + 0{,}0006 = 0{,}0022\,\text{m}$. Multipliziert mit $k = 10^7\,\text{N/m}$ folgen $22\,000\,\text{N} = 22{,}0\,\text{kN}$.

---

## Frage 4 [Q03_T09_Q4]: C#-Code-Lückentext: Thread-sichere Zufallszahlen und Reduktion in `Parallel.For` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie die parallele Monte-Carlo-Trefferzählung mit eindeutigen Zufallsgeneratoren je Thread und atomarer Ergebnis-Aggregation ohne False Sharing:

```csharp
int seedCounter = 0;
long totalHits = 0;
using var localRng = new [[1]]<Random>(() => new Random(42 + Interlocked.Increment(ref seedCounter)));

Parallel.For(0, partitionCount, p =>
{
    var rnd = localRng.[[2]];
    long local = CountHits(rnd, samplesPerPartition);
    [[3]].Add(ref totalHits, local);
});
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `ThreadLocal`
* `[[2]]` (Gruppe 2): `Value`
* `[[3]]` (Gruppe 3): `Interlocked`
* `[[4]]` (Gruppe 1): `ConcurrentBag`
* `[[5]]` (Gruppe 1): `Task`
* `[[6]]` (Gruppe 2): `Token`
* `[[7]]` (Gruppe 2): `Result`
* `[[8]]` (Gruppe 3): `Dispatcher`
* `[[9]]` (Gruppe 3): `Parallel`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** `ThreadLocal<Random>` erzeugt über `localRng.Value` für jeden Worker-Thread eine isolierte `Random`-Instanz mit eigenem Seed. Das lokale Zwischenergebnis `local` wird schließlich genau einmal lock-frei via `Interlocked.Add(ref totalHits, local)` addiert.

---

## Frage 5 [Q03_T09_Q5]: Hierarchie-Reihenfolge: SCARA-Kinematikkette im Szenengraphen (`SceneNode`) *(ddwtos, 1.0 Pkt.)*

Bringen Sie die **vier Knoten der SCARA-Kinematikkette** von der Hallenbasis bis zum Endeffektor (TCP) in die korrekte Eltern-Kind-Reihenfolge:

**Schritt 1:** [[1]] (Unbewegte Standbasis des Roboters auf dem Hallenboden)  

**Schritt 2:** [[2]] (Vertikaler Sockelversatz und erstes Schwenkgelenk theta1)  

**Schritt 3:** [[3]] (Auslegerlänge entlang Arm 1 und zweites Schwenkgelenk theta2)  

**Schritt 4:** [[4]] (Auslegerlänge entlang Arm 2 und vertikaler Pinolenhub nach unten)

**Drag-and-Drop-Bausteine (`ddwtos`):**
* `[[1]]` (Gruppe 1): `_baseNode an Position (0, 0, 0) unter _rootNode`
* `[[2]]` (Gruppe 1): `_arm1Node mit Ty = HBase und Ry = theta1Deg`
* `[[3]]` (Gruppe 1): `_arm2Node mit Tx = L1 und Ry = theta2Deg`
* `[[4]]` (Gruppe 1): `_pinoleNode mit Tx = L2 und Ty = -d3`
* `[[5]]` (Gruppe 1): `_workpieceNode mit Ty = -HBase und Rx = theta1Deg`
* `[[6]]` (Gruppe 1): `_camera mit gl.Perspective über dem _arm1Node`

**Musterherleitung & Gesamt-Feedback:**

**Kinematikkette:** Die Matrixkette lautet $\mathbf{M}_{\text{TCP}} = \mathbf{T}_y(H_{\text{Base}})\mathbf{R}_y(\theta_1)\mathbf{T}_x(L_1)\mathbf{R}_y(\theta_2)\mathbf{T}_x(L_2)\mathbf{T}_y(-d_3)$ entlang der Hierarchie `_rootNode -> _baseNode -> _arm1Node -> _arm2Node -> _pinoleNode`.

---

## Frage 6 [Q03_T09_Q6]: Numerische Effizienz: Multi-Load-Case-Caching mit Cholesky-Zerlegung *(multichoice, 1.0 Pkt.)*

Bei einem Brückenträger sollen $500$ verschiedene Laststellungen eines fahrenden LKW auf derselben unbeschädigten Fachwerkgeometrie gelöst werden. Warum speichert man die einmal berechnete Cholesky-Faktorisierung `var chol = kff.Cholesky();` vor der Zeitschleife?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Die kubische Faktorisierung K_ff = L*L^T fällt nur einmalig an, sodass jede weitere Laststellung nur noch quadratisches Einsetzen in O(n_f^2) benötigt.
  * *Feedback:* Exakt! Da sich K_ff bei intaktem Tragwerk nicht verändert, genügt die Faktorisierung L einmalig; cholesky.Solve(ff_t) läuft je Schritt um Größenordnungen schneller.
* [ ] (0%) Durch das Speichern außerhalb der Schleife wandelt Math.NET Numerics das gesamte Gleichungssystem automatisch in das ideale Fachwerkmodell A*s = b um.
  * *Feedback:* Falsch. Die Cholesky-Zerlegung bleibt exakt beim elastischen Modell K_ff * u_f = f_f und behält auch bei überbestimmten Systemen volle Gültigkeit.
* [ ] (0%) Ein einmaliges Zerlegen von K_ff erlaubt das schrittweise Weglassen aller Auflagerbedingungen innerhalb der folgenden fünfhundert Zeitschritte.
  * *Feedback:* Falsch. Die Lagerbedingungen sind fest in der Partitionierung von K_ff und K_pf codiert und müssen bei jedem Lastfall konsistent mit u_p = 0 gelten.
* [ ] (0%) Ohne Zwischenspeicherung von L würde der C#-Garbage-Collector nach zwanzig Aufrufen von Cholesky() die Steifigkeitsmatrix K_ff mit Zufallswerten füllen.
  * *Feedback:* Falsch. Der Garbage Collector überschreibt niemals gültige Objekte; der Vorteil des Caching liegt rein in der Einsparung der kubischen O(n^3)-Faktorisierung.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Bei konstanter Geometrie und intakten Stäben bleibt $\mathbf{K}_{ff}$ über alle Lastfälle identisch. Die Faktorisierung in $\mathcal{O}(\frac{1}{3}n_f^3)$ geschieht einmal vorab; jeder Lastfall $\mathbf{f}_f^{(t)}$ kostet nur Vorwärts- und Rückwärtseinsetzen in $\mathcal{O}(n_f^2)$.

---

## Frage 7 [Q03_T09_Q7]: C#-Bug-Diagnose: Vergessenes `gl.PopMatrix()` in `SceneNode.Render` *(multichoice, 1.0 Pkt.)*

In `SceneNode.Render(OpenGL gl)` wird zu Beginn `gl.PushMatrix()` aufgerufen, die Kinder werden gerendert, aber am Ende der Methode wurde `gl.PopMatrix();` versehentlich auskommentiert:

```csharp
public virtual void Render(OpenGL gl)
{
    gl.PushMatrix();
    gl.Translate(Tx, Ty, Tz);
    RenderCustomGeometry?.Invoke(gl);
    foreach (var child in Children) child.Render(gl);
    // gl.PopMatrix(); <-- vergessen!
}
```

Was zeigt sich sofort im 3D-Fenster für das benachbarte Werkstück (`_workpieceNode`), das direkt nach dem Roboterbaum unter `_rootNode` gezeichnet wird?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Die akkumulierten Matrixtransformationen des Roboterarms bleiben auf dem Stack liegen und verschieben oder drehen das Werkstück fälschlich mit.
  * *Feedback:* Richtig! Ohne PopMatrix wird die Elternmatrix nicht wiederhergestellt, sodass Geschwisterknoten die gesamten Armtransformationen erben und der Stack zudem überläuft.
* [ ] (0%) Alle Flächennormalen des Werkstücks kehren ihr Vorzeichen nach innen um, sodass das Werkstück komplett unsichtbar bleibt und durchsichtig wird.
  * *Feedback:* Falsch. Das Fehlen von PopMatrix beeinflusst nicht die Orientierung einzelner Normalen, sondern verschmutzt den ModelView-Matrix-Stack für Geschwisterknoten.
* [ ] (0%) OpenGL ignoriert automatisch alle Translate-Befehle in sämtlichen nachfolgenden Geschwisterknoten und zeichnet das Werkstück fix im Weltursprung.
  * *Feedback:* Falsch. Im Gegenteil bleiben die Transformationen des vorherigen Teilbaums auf dem Stack erhalten und addieren sich auf das Werkstück auf.
* [ ] (0%) Das Vergessen von PopMatrix löscht unmittelbar nach dem ersten Frame den gesamten Depth Buffer und deaktiviert damit GL_LIGHT0 in der Szene.
  * *Feedback:* Falsch. Z-Buffer und Lichtzustand gehören zu anderen OpenGL-Modi; betroffen sind ausschließlich nachfolgende Geometrien auf demselben Matrix-Stack.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** `gl.PushMatrix()` und `gl.PopMatrix()` bilden ein zwingendes Paar. Fehlt `PopMatrix()`, bleibt die Endmatrix des vorherigen Teilbaums aktiv, verfälscht Geschwisterknoten und führt bei mehreren Frames zum `GL_STACK_OVERFLOW`.

---

## Frage 8 [Q03_T09_Q8]: Systemanalyse: Mathematische Eigenschaften der Elementsteifigkeitsmatrix $\mathbf{K}_e$ (Kapitel 07) *(multichoice, 1.0 Pkt.)*

Welche **zwei** mathematischen Eigenschaften besitzt eine einzelne $4 \times 4$-Elementsteifigkeitsmatrix $\mathbf{K}_e$ eines 2D-Fachwerkstabs (vor Assemblierung und Lagerung)?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** K_e ist stets symmetrisch (K_e = K_e^T) und besitzt als äußeres Produkt Rang 1, da der Stab Steifigkeit nur entlang seiner Stabachse aufweist.
  * *Feedback:* Richtig! Aus k * b^T * b folgt Symmetrie und Rang 1; die drei übrigen orthogonalen Richtungen bzw. Starrkörperbewegungen haben den Eigenwert Null.
* [x] **(50%)** Die Einträge von K_e hängen ausschließlich von E, A, L und der Stabneigung alpha ab und sind völlig unabhängig von äußeren Knotenlasten f_f.
  * *Feedback:* Richtig! K_e beschreibt die geometrisch-elastische Strukturantwort des Stabs; äußere Lasten stehen allein im Vektor f auf der rechten Seite.
* [ ] (-50%) Jede einzelne 4x4-Matrix K_e ist bereits im ungelagerten Zustand strikt positiv definit und kann direkt per Cholesky invertiert werden.
  * *Feedback:* Falsch. Mit Rang 1 in R^4 hat K_e drei Null-Eigenwerte (nur positiv semidefinit) und lässt sich ohne Lagerung niemals per Cholesky zerlegen.
* [ ] (-50%) Beim Erhöhen einer angreifenden Zugkraft F verdoppeln sich automatisch auch sämtliche Diagonaleinträge von K_e proportional zur Belastung.
  * *Feedback:* Falsch. In der linearen FEM-Statik ist die Steifigkeitsmatrix K_e konstant und ändert sich bei einer Erhöhung der äußeren Last F nicht.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Die dyadische Form $\mathbf{K}_e = \frac{EA}{L}\mathbf{b}^\top\mathbf{b}$ macht $\mathbf{K}_e$ symmetrisch, positiv semidefinit mit Rang $1$ (3 Starrkörpermoden im 2D-Element) und rein material- bzw. geometrieabhängig ($E, A, L, \alpha$).

---
