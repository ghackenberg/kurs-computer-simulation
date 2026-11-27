# Quiz 03 - Test 04 (Prüfungstest): Amdahl-Inversion, Zugstab-Querschnitt & Cholesky-Partitionierung

**Test-ID:** `Test_04_Pruefung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_04_Pruefung`  
**Status:** 🔴 Prüfungstest (Klausurpool)

---

## Frage 1 [Q03_T04_Q1]: Amdahlsches Gesetz (Inversion): Seriellen Anteil und Speedup-Grenze bestimmen *(cloze, 2.0 Pkt.)*

Eine rechenintensive Simulationsschleife benötigt bei sequentieller Ausführung auf einem Kern genau $T_1 = 100\,\text{ms}$. Auf einem Prozessor mit $p = 5$ Kernen verkürzt sich die gemessene Laufzeit nach Warmup ohne Kommunikationsverluste auf $T_5 = 36\,\text{ms}$.

**a)** Berechnen Sie den konstanten seriellen Programmanteil $s$ in **Prozent ($\%$)** (auf eine Nachkommastelle): {1:NUMERICAL:=20.0:0.5#Exakt! Aus T_5/T_1 = 0.36 = s + (1 - s)/5 folgt 4s = 0.80 und s = 20.0 Prozent.~%50%0.2:0.02#Teilpunkte - 0.20 ist der Dezimalbruch, gefragt war aber der Prozentwert 20.0 Prozent.~%50%80.0:0.5#Teilpunkte - 80 Prozent ist der parallelisierbare Anteil 1 - s statt des seriellen Anteils s.}

**b)** Berechnen Sie den theoretisch maximal erreichbaren Gesamt-Speedup $S_{\max}$ für beliebig viele Kerne ($p \to \infty$): {1:NUMERICAL:=5.0:0.1#Richtig! Mit s = 0.20 gilt S_max = 1 / 0.20 = 5.0.~%50%2.78:0.05#Teilpunkte - 2.78 ist nur der gemessene Speedup S(5) = 100 / 36 auf 5 Kernen, nicht das Limit S_max.~%50%1.25:0.05#Teilpunkte - 1.25 verwendet 1 - s = 0.80 im Nenner statt des seriellen Anteils s = 0.20.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Serieller Anteil $s$:** Aus $\frac{T_5}{T_1} = \frac{36}{100} = 0{,}36 = s + \frac{1 - s}{5}$ folgt $1{,}80 = 5s + 1 - s = 1 + 4s \implies 4s = 0{,}80 \implies s = 0{,}20 = 20{,}0\,\%$.

  * **Theoretisches Limit:** $S_{\max} = \lim_{p\to\infty} S(p) = \frac{1}{s} = \frac{1}{0{,}20} = 5{,}0$.

---

## Frage 2 [Q03_T04_Q2]: Auslegung eines 1D-Zugstabs: Erforderliche Mindest-Querschnittsfläche berechnen *(numerical, 1.5 Pkt.)*

Ein horizontaler Stahl-Fachwerkstab mit der Länge $L = 3{,}0\,\text{m}$ und dem Elastizitätsmodul $E = 200\,\text{GPa} = 2{,}0 \cdot 10^{11}\,\text{N/m}^2$ wird durch eine axiale Zugkraft von $F = 60\,\text{kN}$ belastet. Aus konstruktiven Vorgaben darf die elastische Längenänderung maximal $\Delta L_{\max} = 1{,}5\,\text{mm}$ betragen.

Berechnen Sie die mindestens erforderliche Querschnittsfläche $A_{\min}$ des Stabs in **Quadratzentimetern ($\text{cm}^2$)**.

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `6.0` (± `0.05`) → 100%:** Exakt! A_min = (60000 * 3.0) / (2.0e11 * 1.5e-3) = 6.0e-4 m^2 = 6.0 cm^2.
* **Wert `0.0006` (± `0.00005`) → 50%:** Teilpunkte: 0.0006 m^2 ist das Ergebnis in Quadratmetern statt in Quadratzentimetern (6.0 cm^2).
* **Wert `600` (± `5`) → 50%:** Teilpunkte: 600 ist der Wert in Quadratmillimetern statt in Quadratzentimetern (Faktor 100 zu groß).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Aus $\Delta L = \frac{F \cdot L}{E \cdot A} \le \Delta L_{\max}$ folgt durch Umstellen:  

$A_{\min} = \frac{F \cdot L}{E \cdot \Delta L_{\max}} = \frac{60\,000\,\text{N} \cdot 3{,}0\,\text{m}}{2{,}0 \cdot 10^{11}\,\text{N/m}^2 \cdot 1{,}5 \cdot 10^{-3}\,\text{m}} = \frac{1{,}8 \cdot 10^5}{3{,}0 \cdot 10^8}\,\text{m}^2 = 6{,}0 \cdot 10^{-4}\,\text{m}^2 = 6{,}0\,\text{cm}^2$.

---

## Frage 3 [Q03_T04_Q3]: C#-Code-Tracing: Zielpunkt-Verschiebung in `OrbitCamera.Pan` *(numerical, 1.5 Pkt.)*

Während eines Kameraschwenks mit der rechten Maustaste wird die Z-Koordinate des Zielpunktes (`LookAtZ`) in `OrbitCamera.Pan` wie folgt aktualisiert:

```csharp
double lookAtZ = 1.5;
double azDeg = 30.0;      // Azimutwinkel theta in Grad
double deltaRight = 6.0;  // Verschiebung quer zur Blickrichtung
double thetaRad = azDeg * Math.PI / 180.0;
lookAtZ += deltaRight * Math.Sin(thetaRad);
```

Welchen exakten numerischen Wert besitzt `lookAtZ` nach Ausführung dieser Codezeilen?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `4.5` (± `0.02`) → 100%:** Richtig! Mit sin(30°) = 0.5 ergibt sich lookAtZ = 1.5 + 6.0 * 0.5 = 4.5.
* **Wert `3.0` (± `0.02`) → 50%:** Teilpunkte: Sie haben nur die Änderung deltaZ = 3.0 berechnet und den Startwert lookAtZ = 1.5 vergessen.
* **Wert `-1.5` (± `0.02`) → 50%:** Teilpunkte: Vorzeichenfehler beim Inkrement (-= statt += für lookAtZ bei Panning).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Im Bogenmaß entspricht $30^\circ$ dem Sinuswert $\sin(30^\circ) = 0{,}5$. Damit erhöht sich `lookAtZ` um $6{,}0 \cdot 0{,}5 = 3{,}0$ auf insgesamt $1{,}5 + 3{,}0 = 4{,}5$.

---

## Frage 4 [Q03_T04_Q4]: C#-Code-Lückentext: Blockpartitionierung in `CholeskySolver.Solve` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie den Lösungsablauf in `CholeskySolver.Solve(GlobalStiffnessMatrix model)`, sodass freie Verschiebungen und Auflagerreaktionen ohne Penalty-Tricks berechnet werden:

```csharp
var (freeDofs, prescribedDofs, kff, kpf, ff) = model.[[1]]();
Vector<double> uf = kff.[[2]]().Solve(ff);
var uGlobal = new DenseVector(model.TotalDofs);
for (int i = 0; i < freeDofs.Length; i++)
    uGlobal[freeDofs[i]] = uf[i];
Vector<double> fp = kpf.[[3]](uf);
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `Partition`
* `[[2]]` (Gruppe 2): `Cholesky`
* `[[3]]` (Gruppe 3): `Multiply`
* `[[4]]` (Gruppe 1): `AssembleGlobalMatrix`
* `[[5]]` (Gruppe 1): `FixDof`
* `[[6]]` (Gruppe 2): `Inverse`
* `[[7]]` (Gruppe 2): `Determinant`
* `[[8]]` (Gruppe 3): `DotProduct`
* `[[9]]` (Gruppe 3): `Transpose`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** `model.Partition()` trennt freie (`f`) und gelagerte (`p`) Freiheitsgrade in $\mathbf{K}_{ff}$, $\mathbf{K}_{pf}$ und $\mathbf{f}_f$. Anschließend löst `kff.Cholesky().Solve(ff)` die Verschiebungen $\mathbf{u}_f$ und `kpf.Multiply(uf)` bestimmt bei $\mathbf{u}_p = \mathbf{0}$ exakt die Auflagerkräfte $\mathbf{f}_p = \mathbf{K}_{pf}\mathbf{u}_f$.

---

## Frage 5 [Q03_T04_Q5]: Pipeline-Reihenfolge: Asynchrone WPF-TPL-Simulation mit Abbruch *(ddwtos, 1.0 Pkt.)*

Bringen Sie die **vier Phasen eines sauber entkoppelten Simulationslaufs** in einer WPF-Anwendung (Click-Handler bis Abschluss) in die korrekte zeitliche Reihenfolge:

**Schritt 1:** [[1]] (Doppelklick verhindern und Abbruchsteuerung im UI-Thread initialisieren)  

**Schritt 2:** [[2]] (Rechenintensive Parallel.For-Simulation asynchron in den ThreadPool auslagern)  

**Schritt 3:** [[3]] (Fortschritt gedrosselt und thread-sicher an das UI-Control zurückmelden)  

**Schritt 4:** [[4]] (Abbruchausnahme sauber abfangen und UI-Zustand sowie Ressourcen aufräumen)

**Drag-and-Drop-Bausteine (`ddwtos`):**
* `[[1]]` (Gruppe 1): `BtnStart deaktivieren und CancellationTokenSource neu anlegen`
* `[[2]]` (Gruppe 1): `await Task.Run(...) mit CancellationToken asynchron starten`
* `[[3]]` (Gruppe 1): `IProgress<T>.Report(...) gedrosselt per Modulo aufrufen`
* `[[4]]` (Gruppe 1): `OperationCanceledException fangen und im finally-Block freigeben`
* `[[5]]` (Gruppe 1): `Thread.Abort() auf allen aktiven ThreadPool-Workern auslösen`
* `[[6]]` (Gruppe 1): `SimProgressBar.Value direkt innerhalb von Parallel.For ändern`

**Musterherleitung & Gesamt-Feedback:**

**Ablauf:** Zuerst sperrt der UI-Thread den Start-Button und erstellt `_cts`. Dann verlagert `await Task.Run(...)` die Last in den ThreadPool, `IProgress<T>` liefert gedrosselte Status-Updates und `catch`/`finally` reaktivieren die UI sauber nach Abschluss oder Abbruch.

---

## Frage 6 [Q03_T04_Q6]: Nichtlineare Inverskinematik: Singularität und Damped Least Squares (DLS) *(multichoice, 1.0 Pkt.)*

Warum versagt beim SCARA-Roboter am äußeren Arbeitsraumrand ($\theta_2 = 0^\circ$) das reine Newton-Raphson-Verfahren $\mathbf{J}\boldsymbol{\delta} = -\mathbf{r}$ und wie behebt Damped Least Squares (DLS) dieses Problem?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Bei gestrecktem Arm gilt det(J) = -L1*L2*sin(theta2) = 0, weshalb DLS stattdessen (J^T*J + lambda^2*I)*delta = -J^T*r stabil per Cholesky löst.
  * *Feedback:* Exakt! Bei kollinearen Spalten von J entarten die Newton-Schritte, während die Dämpfung lambda^2*I eine garantiert SPD-Matrix liefert.
* [ ] (0%) Bei gestrecktem Arm wird das Vorzeichen der Armlänge L2 im Bogenmaß negativ, weshalb DLS automatisch alle Winkelwerte auf ganze Gradzahlen rundet.
  * *Feedback:* Falsch. Geometrische Armlängen bleiben stets positiv; Ursache des Problems ist die lineare Abhängigkeit der Jacobi-Spalten.
* [ ] (0%) Am Rand des Arbeitsraums überschreitet die Schrittzahl immer exakt zwei Iterationen, weshalb DLS intern einfach die doppelte Schrittweite nutzt.
  * *Feedback:* Falsch. Das Problem ist die nicht invertierbare Jacobi-Matrix J bei det(J) = 0 und nicht eine feste Iterationsanzahl.
* [ ] (0%) In gestreckter Pose kehrt OpenGL die Drehrichtung um Y automatisch um, weshalb DLS die Matrix J^T*J durch eine Diagonalmatrix ohne r ersetzt.
  * *Feedback:* Falsch. OpenGL ändert keine Koordinatenachsen; DLS dämpft die Normalengleichung mit lambda^2*I und behält das Residuum r bei.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Für die SCARA-Jacobi-Matrix gilt $\det\mathbf{J} = -L_1 L_2 \sin\theta_2$. Bei $\theta_2 = 0^\circ$ oder $\theta_2 = 180^\circ$ wird $\mathbf{J}$ singulär ($\det\mathbf{J} = 0$). DLS ersetzt den reinen Newton-Schritt durch $(\mathbf{J}^\top\mathbf{J} + \lambda^2\mathbf{I})\boldsymbol{\delta} = -\mathbf{J}^\top\mathbf{r}$ ($\lambda > 0$), was stets symmetrisch positiv definit und per Cholesky lösbar bleibt.

---

## Frage 7 [Q03_T04_Q7]: C#-Bug-Diagnose: Abweichende Z-Koordinate in `CalculateAnalyticTcp` *(multichoice, 1.0 Pkt.)*

Beim Abgleich zwischen analytischer Vorwärtskinematik und Szenengraph (`_pinoleNode.GetWorldPosition()`) zeigt die Anwendung einen großen Z-Abweichungsfehler statt `0.000 mm`:

```csharp
float t1 = _theta1Deg * MathF.PI / 180.0f;
float t2 = _theta2Deg * MathF.PI / 180.0f;
float x = L1 * MathF.Cos(t1) + L2 * MathF.Cos(t1 + t2);
float y = HBase - _d3;
float z = L1 * MathF.Sin(t1) + L2 * MathF.Sin(t1 + t2);
```

Was ist der exakte Grund für die Abweichung der berechneten TCP-Position vom 3D-Szenengraph?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Im rechtshändigen OpenGL-System dreht ein positiver Winkel um +Y die +X-Achse nach -Z, sodass bei der Berechnung von z ein Minuszeichen vor der Summe fehlt.
  * *Feedback:* Richtig! Durch +Ry im rechtshändigen System lautet die analytische Formel z = -(L1 * sin(t1) + L2 * sin(t1 + t2)).
* [ ] (0%) In C# liefert MathF.Cos bei positiven Bogenmaß-Winkeln stets den um 90 Grad phasenverschobenen Wert von MathF.Sin für die Z-Koordinate des Greifers.
  * *Feedback:* Falsch. MathF.Cos und MathF.Sin arbeiten standardkonform; der Fehler liegt ausschließlich in der fehlenden Negation von z.
* [ ] (0%) Die Pinolen-Ausfahrstrecke _d3 muss zusätzlich in der Formel für x subtrahiert werden, weil der Greiferarm entlang der globalen X-Achse nach unten fährt.
  * *Feedback:* Falsch. Die Pinole fährt vertikal entlang der Welt-Y-Achse nach unten (y = HBase - _d3), unabhängig von der horizontalen X-Koordinate.
* [ ] (0%) Das GetWorldPosition-Ergebnis eines SceneNode wird stets in Millimetern zurückgegeben, während die analytische Vorwärtskinematik in Metern rechnet.
  * *Feedback:* Falsch. Beide Berechnungen verwenden einheitlich Meter als Längeneinheit; nur das Z-Vorzeichen der Formel ist vertauscht.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Im rechtshändigen Koordinatensystem (`+X` rechts, `+Y` oben, `+Z` nach vorne) dreht eine positive Rotation $+\theta$ um $+Y$ die $+X$-Achse in Richtung $-Z$. Daher muss die analytische Z-Komponente `float z = -(L1 * MathF.Sin(t1) + L2 * MathF.Sin(t1 + t2));` lauten.

---

## Frage 8 [Q03_T04_Q8]: Systemanalyse: Thread-sichere Zufallszahlen & Double-Buffering (Kapitel 06) *(multichoice, 1.0 Pkt.)*

Welche **zwei** Aussagen zur parallelen Simulation von Zufallsprozessen und gekoppelten Partikelsystemen mit `Parallel.For` sind technisch korrekt?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Da System.Random nicht threadsicher ist, nutzt man in Parallel.For pro Thread eine eigene `ThreadLocal<Random>`-Instanz oder Random.Shared.
  * *Feedback:* Richtig! Gemeinsame Random-Instanzen korrumpieren ihren internen Zustand bei parallelen Zugriffen und liefern bald nur noch Nullen.
* [x] **(50%)** Bei gegenseitigen Partikel-Interaktionen verhindert Double-Buffering (StateCurrent lesen, StateNext[i] schreiben) Race Conditions ganz ohne Locks.
  * *Feedback:* Richtig! Da jeder Worker exklusiv seinen eigenen Index i in StateNext schreibt und StateCurrent nur liest, entfällt jeder Schreibkonflikt.
* [ ] (-50%) Eine einzige Instanz var rnd = new Random(42) vor Parallel.For skaliert auf allen Kernen linear und erzeugt stets reproduzierbare Folgen.
  * *Feedback:* Falsch. Parallele Zugriffe auf ein gemeinsames Random-Objekt zerstören dessen internen Zustand ohne jede Exception.
* [ ] (-50%) Double-Buffering zwingt alle Threads in jeder Iteration auf einen gemeinsamen lock(StateNext)-Block, was erst ab 64 Kernen schneller läuft.
  * *Feedback:* Falsch. Gerade weil StateCurrent unverändert bleibt und jeder Thread nur StateNext[i] schreibt, benötigt Double-Buffering keine Locks.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Parallele Simulationen schützen Zustandskonstanz ohne teure Sperren: `ThreadLocal<Random>` (oder `Random.Shared`) trennt Zufallszustand je Thread, und Double-Buffering trennt Lese- von Schreibpuffer mit einem $\mathcal{O}(1)$-Referenztausch nach dem Zeitschritt.

---
