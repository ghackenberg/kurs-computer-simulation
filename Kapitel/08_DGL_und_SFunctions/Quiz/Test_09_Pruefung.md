# Quiz 03 - Test 09 (Prüfungstest): Amdahl-Grenzkernzahl, 3D-Greifabstand & TrussElement-Schleife

**Test-ID:** `Test_09_Pruefung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_09_Pruefung`  
**Status:** 🔴 Prüfungstest (Klausurpool)

---

## Frage 1 [Q03_T09_Q1]: Amdahlsche Leistungsprognose: Serieller Anteil und Effizienzgrenze *(cloze, 2.0 Pkt.)*

Eine Partikelsimulation besitzt eine sequentielle Ausgangslaufzeit von $T_1 = 360\,\text{ms}$. Bei einem Benchmark auf einer 4-Kern-CPU ($p_1 = 4$) wird ohne Zusatzverluste ein Speedup von $S(4) = 2{,}50$ gemessen.

**a)** Berechnen Sie den aus dieser Messung rekonstruierten seriellen Programmanteil $s$ in **Prozent ($\text{\%}$)**: {1:NUMERICAL:=20.0:0.2#Exakt! Aus 1/2.50 = 0.40 = s + (1 - s)/4 folgt 0.75*s = 0.15, also s = 0.20 = 20.0 %.~%50%0.20:0.01#Teilpunkte: 0.20 ist der serielle Anteil als Dezimalbruch statt des gefragten Prozentwerts 20.0 %.~%50%15.0:0.2#Teilpunkte: Sie haben den Zähler (0.40 - 0.25) * 100 = 15.0 angegeben, aber die Division durch (1 - 1/4) = 0.75 ausgelassen.}

**b)** Für den produktiven Einsatz wird eine parallele Effizienz von mindestens $E(p) \ge 50{,}0\,\%$ verlangt. Wie viele Prozessorkerne $p_{\max}$ dürfen für diese Simulation **höchstens** eingesetzt werden? {1:NUMERICAL:=6:0.1#Richtig! Aus E(p) = 1 / (p*s + 1 - s) >= 0.50 folgt 0.20*p + 0.80 <= 2.00, also p <= 6.~%50%5:0.1#Teilpunkte: Off-by-One- bzw. unnötige Abrundung; bei exakt p = 6 beträgt E(6) = 3.0 / 6 = 50.0 %.~%50%10:0.1#Teilpunkte: Verwechslung von Effizienzhürde mit dem theoretischen Grenz-Speedup 1/s = 5 verdoppelt.~%50%16:0.1#Teilpunkte: Mit p = 16 sinkt die Effizienz nach Amdahl bereits deutlich unter die geforderte 50-%-Schwelle (auf 25 %).}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Serieller Anteil $s$:** $s = \frac{\frac{1}{S(4)} - \frac{1}{4}}{1 - \frac{1}{4}} = \frac{0{,}40 - 0{,}25}{0{,}75} = \frac{0{,}15}{0{,}75} = 0{,}20 = \mathbf{20{,}0\,\%}$.

  * **Maximale Kernanzahl $p_{\max}$:** Aus $E(p) = \frac{S(p)}{p} = \frac{1}{p\cdot s + (1 - s)} \ge 0{,}50$ folgt $0{,}20\cdot p + 0{,}80 \le 2{,}00 \implies 0{,}20\cdot p \le 1{,}20 \implies p_{\max} = \mathbf{6}$.

---

## Frage 2 [Q03_T09_Q2]: 3D-Geometrie im Szenengraphen: SCARA-Pose und Greifabstand zum Werkstück *(numerical, 1.5 Pkt.)*

Ein SCARA-Roboter mit der Sockelhöhe $H_{\text{Base}} = 0{,}50\,\text{m}$ sowie den Horizontalauslegern $L_1 = 1{,}00\,\text{m}$ und $L_2 = 0{,}80\,\text{m}$ steht im rechtshändigen OpenGL-Raum (`+Y` vertikal nach oben; positive Drehungen um `+Y` schwenken die `+X`-Achse in Richtung `-Z`). Für die Gelenkvariablen gelten aktuell $\theta_1 = +30^\circ$, $\theta_2 = -60^\circ$ und die Pinolenabsenkung $d_3 = 0{,}20\,\text{m}$. Ein Werkstück liegt bei $(1{,}44;\; 0{,}10;\; -0{,}25)\,\text{m}$.

Berechnen Sie den exakten euklidischen 3D-Abstand zwischen TCP und Werkstück in **Millimetern ($\text{mm}$)** (auf eine Nachkommastelle gerundet).

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `276.8` (± `1.5`) → 100%:** Exakt! Der TCP liegt bei (1.5588, 0.30, -0.10) m; mit Delta = (0.1188, 0.20, 0.15) m folgt d = 0.2768 m = 276.8 mm.
* **Wert `0.277` (± `0.01`) → 50%:** Teilpunkte: 0.277 m ist der 3D-Abstand in Metern statt in Millimetern (276.8 mm).
* **Wert `420.3` (± `1.5`) → 50%:** Teilpunkte: Vorzeichenfehler bei z_TCP (+0.10 m statt -0.10 m durch die rechtshändige +Y-Drehregel).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**
1. **SCARA-Vorwärtskinematik ($\theta_1 + \theta_2 = -30^\circ$):**
   $x = 1{,}00\cos(30^\circ) + 0{,}80\cos(-30^\circ) = 1{,}80 \cdot 0{,}86603 = 1{,}55885\,\text{m}$,  
   $y = H_{\text{Base}} - d_3 = 0{,}50 - 0{,}20 = 0{,}30\,\text{m}$,  
   $z = -\big(1{,}00\sin(30^\circ) + 0{,}80\sin(-30^\circ)\big) = -(0{,}50 - 0{,}40) = -0{,}10\,\text{m}$.
2. **Abstand zum Werkstück:** $\Delta x = 0{,}11885\,\text{m}$, $\Delta y = 0{,}20\,\text{m}$, $\Delta z = 0{,}15\,\text{m} \implies d = \sqrt{0{,}11885^2 + 0{,}20^2 + 0{,}15^2} = 0{,}27681\,\text{m} = \mathbf{276{,}8\,\text{mm}}$.

---

## Frage 3 [Q03_T09_Q3]: C#-Code-Tracing: Zweistab-Schleife mit `TrussElement.ComputeNormalForce` *(numerical, 1.5 Pkt.)*

Ein ebenes Zweistabtragwerk wird über die Klassen `Node` und `TrussElement` aufgebaut und an einem vorgegebenen globalen Verschiebungsvektor `uGlobal` ausgewertet:

```csharp
var n0 = new Node(0, 0.0, 0.0);
var n1 = new Node(1, 3.0, 4.0);
var n2 = new Node(2, 3.0, 8.0);
var elems = new[]
{
    new TrussElement(0, n0, n1, 200e9, 2.0e-4),
    new TrussElement(1, n1, n2, 200e9, 1.0e-4)
};
var uGlobal = new DenseVector(new[] { 0.0, 0.0, 0.001, 0.002, 0.0, 0.0 });
double sumAbsKn = 0.0;
foreach (var elem in elems)
{
    sumAbsKn += Math.Abs(elem.ComputeNormalForce(uGlobal)) / 1000.0;
}
```

Welchen exakten numerischen Wert besitzt `sumAbsKn` nach Abschluss der Schleife?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `27.6` (± `0.1`) → 100%:** Richtig! Stab 0 (L=5, k=8 MN/m) liefert +17.6 kN und Stab 1 (L=4, k=5 MN/m) liefert -10.0 kN -> |17.6| + |-10.0| = 27.6 kN.
* **Wert `7.6` (± `0.1`) → 50%:** Teilpunkte: Sie haben Math.Abs() übersehen und die Zugkraft +17.6 kN mit der Druckkraft -10.0 kN vorzeichenbehaftet addiert.
* **Wert `27600` (± `10`) → 50%:** Teilpunkte: 27600 ist die Summe der Stabkräfte in Newton ohne die Division durch 1000.0 für Kilonewton.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**
* **Stab 0 (`n0 -> n1`):** $L_0 = 5{,}0\,\text{m}$, $(c, s) = (0{,}6;\; 0{,}8)$, $k_0 = \frac{200\cdot 10^9 \cdot 2{,}0\cdot 10^{-4}}{5{,}0} = 8{,}0\,\text{MN/m}$. Mit $\Delta\vec{u} = (0{,}001;\; 0{,}002)\,\text{m}$ folgt $\Delta L_0 = 0{,}6\cdot 0{,}001 + 0{,}8\cdot 0{,}002 = 0{,}0022\,\text{m} \implies N_0 = +17{,}6\,\text{kN}$.
* **Stab 1 (`n1 -> n2`):** $L_1 = 4{,}0\,\text{m}$, $(c, s) = (0;\; 1{,}0)$, $k_1 = \frac{200\cdot 10^9 \cdot 1{,}0\cdot 10^{-4}}{4{,}0} = 5{,}0\,\text{MN/m}$. Mit $\Delta\vec{u} = (-0{,}001;\; -0{,}002)\,\text{m}$ folgt $\Delta L_1 = -0{,}002\,\text{m} \implies N_1 = -10{,}0\,\text{kN}$.
* **Summe der Beträge:** `17.6 + 10.0 = 27.6`.

---

## Frage 4 [Q03_T09_Q4]: C#-Code-Lückentext: Thread-sichere Zufallszahlen und `Parallel.For`-Reduktion *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie die parallele Monte-Carlo-Trefferzählung mit isolierten Seeds je Thread, voller Kernnutzung und thread-lokaler Reduktion ohne False Sharing:

```csharp
long totalInTol = 0;
using var rng = new ThreadLocal<Random>(() => new Random([[1]]));
var opts = new ParallelOptions { MaxDegreeOfParallelism = [[2]] };

Parallel.For(0, partitionCount, opts, () => 0L, (p, state, localCount) =>
{
    return localCount + CountHits(rng.Value!, samplesPerPartition);
},
localCount => Interlocked.Add(ref totalInTol, [[3]]));
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `HashCode.Combine(42, Environment.CurrentManagedThreadId)`
* `[[2]]` (Gruppe 2): `Environment.ProcessorCount`
* `[[3]]` (Gruppe 3): `localCount`
* `[[4]]` (Gruppe 1): `42`
* `[[5]]` (Gruppe 1): `0`
* `[[6]]` (Gruppe 2): `1`
* `[[7]]` (Gruppe 2): `0`
* `[[8]]` (Gruppe 3): `0L`
* `[[9]]` (Gruppe 3): `totalInTol`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** `HashCode.Combine(42, Environment.CurrentManagedThreadId)` erzeugt für jeden Thread einen eindeutigen Seed statt identischer Zufallsfolgen. `Environment.ProcessorCount` nutzt alle Kerne, und der `localFinally`-Delegate addiert am Ende jeder Partition `localCount` einmalig via `Interlocked.Add` auf `totalInTol`.

---

## Frage 5 [Q03_T09_Q5]: Hierarchie-Reihenfolge: SCARA-Kinematikkette im Szenengraphen (`SceneNode`) *(ddwtos, 1.0 Pkt.)*

Bringen Sie die **vier Hierarchiestufen der SCARA-Kinematikkette** von der Hallenbasis bis zum Endeffektor in die korrekte Eltern-Kind-Reihenfolge:

**Schritt 1:** [[1]] (Verankerung der Kinematikkette im globalen Referenzkoordinatensystem)  

**Schritt 2:** [[2]] (Höhenaufbau vom Boden zur ersten vertikalen Drehachse)  

**Schritt 3:** [[3]] (Erste radiale Ausladung bis zum nachgeschalteten Gelenkpunkt)  

**Schritt 4:** [[4]] (Zweite radiale Ausladung inklusive vertikaler Zustellung zum Werkzeugpunkt)

**Drag-and-Drop-Bausteine (`ddwtos`):**
* `[[1]]` (Gruppe 1): `Sockelknoten ohne lokalen Versatz direkt unterhalb des Szenenwurzelknotens`
* `[[2]]` (Gruppe 1): `Schwenkarm 1 mit positivem Ty = HBase und Azimutdrehung Ry = theta1Deg`
* `[[3]]` (Gruppe 1): `Schwenkarm 2 mit radialer Translation Tx = L1 und Drehung Ry = theta2Deg`
* `[[4]]` (Gruppe 1): `Endeffektorknoten mit Vorschub Tx = L2 und vertikaler Absenkung Ty = -d3`
* `[[5]]` (Gruppe 1): `Schwenkarm 2 mit radialer Translation Tz = L1 und Kippwinkel Rx = theta2Deg`
* `[[6]]` (Gruppe 1): `Endeffektorknoten mit positivem Höhenversatz Ty = +d3 vor Translation Tx = L2`

**Musterherleitung & Gesamt-Feedback:**

**Kinematikkette:** Die Matrixkette lautet $\mathbf{M}_{\text{TCP}} = \mathbf{T}_y(H_{\text{Base}})\mathbf{R}_y(\theta_1)\mathbf{T}_x(L_1)\mathbf{R}_y(\theta_2)\mathbf{T}_x(L_2)\mathbf{T}_y(-d_3)$ entlang der Hierarchie `_rootNode -> _baseNode -> _arm1Node -> _arm2Node -> _pinoleNode`.

---

## Frage 6 [Q03_T09_Q6]: Numerische Effizienz: Multi-Load-Case-Caching mit Cholesky-Zerlegung *(multichoice, 1.0 Pkt.)*

Bei einem Brückenträger sollen $500$ verschiedene Laststellungen eines fahrenden LKW auf derselben unbeschädigten Fachwerkgeometrie gelöst werden. Warum speichert man die einmal berechnete Cholesky-Faktorisierung `var chol = kff.Cholesky();` vor der Zeitschleife?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Die kubische Faktorisierung K_ff = L*L^T entsteht nur einmal vorab, sodass jede weitere Last nur noch quadratisches Einsetzen erfordert.
  * *Feedback:* Exakt! Da sich K_ff bei intaktem Tragwerk nicht verändert, genügt die Faktorisierung L einmalig; cholesky.Solve(ff_t) läuft je Schritt um Größenordnungen schneller.
* [ ] (0%) Durch die gecachte Zerlegung entfällt bei jeder Laststellung das Auswerten von k_pf, weil K_ff auch die Auflagerreaktionen direkt ausgibt.
  * *Feedback:* Falsch. Die Faktorisierung beschleunigt nur das Lösen nach u_f; die Lagerreaktionen f_p = K_pf * u_f müssen je Lastfall weiterhin berechnet werden.
* [ ] (0%) Das Vorab-Caching überführt das Gleichungssystem in eine Blockdiagonalform, die pro Lastschritt nur eine elementweise Division benötigt.
  * *Feedback:* Falsch. L ist eine untere Dreiecksmatrix, keine Diagonalmatrix; nötig bleiben Vorwärts- und Rückwärtseinsetzen in O(n_f^2).
* [ ] (0%) Bei wiederholten Aufrufen von Cholesky() würde die Faktorisierung die Steifigkeitsmatrix k_ff intern in-place mit Nullen überschreiben.
  * *Feedback:* Falsch. Math.NET Numerics lässt k_ff unverändert und legt L neu an; der Vorteil des Caching liegt rein in der Einsparung der kubischen O(n^3)-Rechenzeit.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Bei konstanter Geometrie und intakten Stäben bleibt $\mathbf{K}_{ff}$ über alle Lastfälle identisch. Die Faktorisierung in $\mathcal{O}(\frac{1}{3}n_f^3)$ geschieht einmal vorab; jeder Lastfall $\mathbf{f}_f^{(t)}$ kostet nur Vorwärts- und Rückwärtseinsetzen in $\mathcal{O}(n_f^2)$.

---

## Frage 7 [Q03_T09_Q7]: C#-Code-Diagnose: Mitwanderndes Werkstück neben dem SCARA-Roboter *(multichoice, 1.0 Pkt.)*

Ein Werkstück-Knoten (`_workpieceNode`) hängt direkt hinter dem Roboterbaum als Geschwisterknoten unter `_rootNode`. Sobald der Roboterarm schwenkt, wandert das Werkstück unerwartet mit dem Endeffektor mit. Welche Ursache hat dieses Verhalten in der folgenden `Render`-Methode?

```csharp
public virtual void Render(OpenGL gl)
{
    gl.PushMatrix();
    gl.Translate(Tx, Ty, Tz);
    if (MathF.Abs(Ry) > 1e-4f) gl.Rotate(Ry, 0.0f, 1.0f, 0.0f);
    if (MathF.Abs(Rx) > 1e-4f) gl.Rotate(Rx, 1.0f, 0.0f, 0.0f);
    if (MathF.Abs(Sx - 1.0f) > 1e-4f) gl.Scale(Sx, Sy, Sz);
    RenderCustomGeometry?.Invoke(gl);
    foreach (var child in Children)
        child.Render(gl);
}
```

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Am Ende von Render fehlt gl.PopMatrix(), sodass alle Transformationen des Roboterarms auf dem Matrix-Stack für Geschwisterknoten erhalten bleiben.
  * *Feedback:* Richtig! Ohne PopMatrix wird die Elternmatrix nicht wiederhergestellt, sodass Geschwisterknoten die gesamten Armtransformationen erben und der Stack überläuft.
* [ ] (0%) In der foreach-Schleife wird child.Render vor RenderCustomGeometry übersprungen, wodurch der Elternknoten seine Weltmatrix auf Geschwister vererbt.
  * *Feedback:* Falsch. Die Zeichenreihenfolge zwischen Eltern- und Kindgeometrie beeinflusst nicht die Matrix-Isolation gegenüber nachfolgenden Geschwisterknoten.
* [ ] (0%) Die lokale Skalierung gl.Scale(Sx, Sy, Sz) überschreibt die vorherige Translation im selben Block und verschiebt alle Knoten in den Greiferursprung.
  * *Feedback:* Falsch. gl.Scale multipliziert die aktuelle ModelView-Matrix nur mit den Skalierungsfaktoren und löscht die vorangegangene Translation nicht.
* [ ] (0%) Durch gl.PushMatrix() ohne vorheriges gl.LoadIdentity() addiert OpenGL die Kameraposition aus _camera.Apply in jedem Kindknoten erneut auf die Matrix.
  * *Feedback:* Falsch. gl.PushMatrix() dupliziert lediglich die bisherige Matrix auf dem Stack, ohne die View-Matrix ein zweites Mal anzuwenden.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** `gl.PushMatrix()` und `gl.PopMatrix()` bilden ein zwingendes Paar. Fehlt `gl.PopMatrix()` am Ende von `Render`, bleibt die Endmatrix des vorherigen Teilbaums auf dem Stack liegen, verschiebt bzw. dreht Geschwisterknoten mit und führt nach wenigen Frames zu `GL_STACK_OVERFLOW`.

---

## Frage 8 [Q03_T09_Q8]: Systemanalyse: Mathematische Eigenschaften der Elementsteifigkeitsmatrix $\mathbf{K}_e$ (Kapitel 07) *(multichoice, 1.0 Pkt.)*

Welche **zwei** mathematischen Eigenschaften besitzt eine einzelne $4 \times 4$-Elementsteifigkeitsmatrix $\mathbf{K}_e$ eines 2D-Fachwerkstabs (vor Assemblierung und Lagerung)?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** K_e ist symmetrisch (K_e = K_e^T) und besitzt als äußeres Produkt Rang 1, da der Stab Steifigkeit nur längs seiner Achse bietet.
  * *Feedback:* Richtig! Aus k * b^T * b folgt Symmetrie und Rang 1; die drei übrigen orthogonalen Richtungen bzw. Starrkörperbewegungen haben den Eigenwert Null.
* [x] **(50%)** Die Einträge von K_e hängen rein von E, A, L sowie der Stabneigung alpha ab und bleiben unabhängig von äußeren Knotenkraftwerten.
  * *Feedback:* Richtig! K_e beschreibt die geometrisch-elastische Strukturantwort des Stabs; äußere Lasten stehen allein im Vektor f auf der rechten Seite.
* [ ] (-50%) Bereits eine einzelne 4x4-Elementmatrix K_e ist im ungelagerten Zustand positiv definit und direkt mittels Cholesky invertierbar.
  * *Feedback:* Falsch. Mit Rang 1 in R^4 hat K_e drei Null-Eigenwerte (nur positiv semidefinit) und lässt sich ohne Lagerung nicht per Cholesky zerlegen.
* [ ] (-50%) Verdoppelt sich die äußere Knotenkraft an einem Freiheitsgrad, wachsen auch die zugehörigen Diagonaleinträge von K_e auf das Doppelte.
  * *Feedback:* Falsch. In der linearen FEM-Statik ist die Steifigkeitsmatrix K_e konstant und ändert sich bei einer Erhöhung der äußeren Last f nicht.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Die dyadische Form $\mathbf{K}_e = \frac{EA}{L}\mathbf{b}^\top\mathbf{b}$ macht $\mathbf{K}_e$ symmetrisch, positiv semidefinit mit Rang $1$ (3 Starrkörpermoden im 2D-Element) und rein material- bzw. geometrieabhängig ($E, A, L, \alpha$).

---
