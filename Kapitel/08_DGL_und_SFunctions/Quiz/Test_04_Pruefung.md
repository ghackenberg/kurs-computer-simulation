# Quiz 03 - Test 04 (Prüfungstest): Amdahl-Zielplanung, Stabauslegung & Cholesky-Partitionierung

**Test-ID:** `Test_04_Pruefung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_04_Pruefung`  
**Status:** 🔴 Prüfungstest (Klausurpool)

---

## Frage 1 [Q03_T04_Q1]: Amdahlsches Gesetz (Inversion & Zielplanung): Serieller Anteil und Mindest-Kernzahl *(cloze, 2.0 Pkt.)*

Eine 2D-FEM-Parameterstudie benötigt nach dem JIT-Warmup auf einem einzelnen Prozessorkern genau $T_1 = 240\,\text{ms}$. Auf einer Workstation mit $p = 4$ Kernen sinkt die gemessene Gesamtlaufzeit ohne Synchronisationsverlust auf $T_4 = 96\,\text{ms}$.

**a)** Rekonstruieren Sie den seriellen Programmanteil $s$ in **Prozent ($\%$)** (auf eine Nachkommastelle genau): {1:NUMERICAL:=20.0:0.2#Exakt! Aus T_4 / T_1 = 96 / 240 = 0.40 = s + (1 - s)/4 folgt 0.75 * s = 0.15, also s = 20.0 Prozent.~%50%0.20:0.02#Teilpunkte: 0.20 ist der serielle Anteil s als Dezimalbruch, gefragt war aber der Prozentwert 20.0 %.~%50%40.0:0.2#Teilpunkte: 40.0 % entspricht dem Laufzeitverhältnis T_4 / T_1 und nicht dem gesuchten seriellen Anteil s.}

**b)** Für eine Echtzeit-Vorgabe soll dieselbe Studie höchstens $T_{\text{ziel}} = 60\,\text{ms}$ dauern. Wie viele identische CPU-Kerne $p_{\min}$ werden nach demselben Amdahl-Modell mindestens benötigt (ganzzahlig aufgerundet)? {1:NUMERICAL:=16:0.1#Richtig! Für S_ziel = 240 / 60 = 4.0 muss 0.20 + 0.80 / p <= 0.25 gelten, also 0.80 / p <= 0.05 und damit p >= 16 Kerne.~%50%4:0.1#Teilpunkte: 4 Kerne würden nur bei rein idealer linearer Skalierung (s = 0) für T_ziel = 60 ms ausreichen.~%50%5:0.1#Teilpunkte: 5.0 ist die theoretische Obergrenze S_max = 1 / 0.20 und nicht die erforderliche Kernzahl p_min.~%50%15:0.1#Teilpunkte: Mit 15 Kernen ergäbe sich T_15 = 240 * (0.20 + 0.80/15) = 60.8 ms und damit eine knappe Überschreitung des Budgets.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Serieller Anteil $s$:** $\frac{T_4}{T_1} = \frac{96}{240} = 0{,}40 = s + \frac{1 - s}{4} \implies 1{,}60 = 4s + 1 - s \implies 3s = 0{,}60 \implies s = 0{,}20 = 20{,}0\,\%$.

  * **Mindest-Kernzahl $p_{\min}$:** Das Ziel-Laufzeitverhältnis beträgt $\frac{T_{\text{ziel}}}{T_1} = \frac{60}{240} = 0{,}25$. Aus $0{,}20 + \frac{0{,}80}{p} \le 0{,}25$ folgt $\frac{0{,}80}{p} \le 0{,}05 \implies p_{\min} = \frac{0{,}80}{0{,}05} = 16$ Kerne.

---

## Frage 2 [Q03_T04_Q2]: Auslegung eines schrägen Fachwerkstabs: Dehnungs- und Spannungsgrenze *(numerical, 1.5 Pkt.)*

Ein schräger Stahl-Fachwerkstab ($E = 200\,\text{GPa}$) verbindet die Knoten $(1{,}0;\; 2{,}0)\,\text{m}$ und $(4{,}0;\; 6{,}0)\,\text{m}$ und wird durch eine axiale Zugkraft $N = +96{,}0\,\text{kN}$ beansprucht. Konstruktiv sind gleichzeitig die maximale Verlängerung auf $\Delta L_{\max} = 1{,}2\,\text{mm}$ und die zulässige Normalspannung auf $\sigma_{\text{zul}} = 80{,}0\,\text{MPa}$ begrenzt.

Berechnen Sie die mindestens erforderliche Querschnittsfläche $A_{\min}$ des Stabs in **Quadratzentimetern ($\text{cm}^2$)**, sodass beide Grenzwerte eingehalten werden.

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `20.0` (± `0.1`) → 100%:** Exakt! Bei L = 5.0 m fordert die Steifigkeit A >= (96000 * 5.0) / (200e9 * 1.2e-3) = 20.0 cm^2 und die Spannung A >= 96000 / 80e6 = 12.0 cm^2; maßgebend ist 20.0 cm^2.
* **Wert `12.0` (± `0.1`) → 50%:** Teilpunkte: 12.0 cm^2 erfüllt nur die Spannungsbedingung sigma <= 80 MPa, verletzt aber mit DeltaL = 2.0 mm die Dehnungsgrenze von 1.2 mm.
* **Wert `0.002` (± `0.0001`) → 50%:** Teilpunkte: 0.002 m^2 ist das richtige Ergebnis in Quadratmetern statt in Quadratzentimetern (20.0 cm^2).
* **Wert `2000` (± `10`) → 50%:** Teilpunkte: 2000 ist der Flächenwert in Quadratmillimetern statt in Quadratzentimetern (Faktor 100 zu groß).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

1. Stablänge aus den Knotenkoordinaten: $L = \sqrt{(4{,}0 - 1{,}0)^2 + (6{,}0 - 2{,}0)^2} = \sqrt{3^2 + 4^2} = 5{,}0\,\text{m}$.

2. Auslegung nach zulässiger Dehnung: $A_{\text{Steif}} = \frac{N \cdot L}{E \cdot \Delta L_{\max}} = \frac{96\,000\,\text{N} \cdot 5{,}0\,\text{m}}{2{,}0 \cdot 10^{11}\,\text{N/m}^2 \cdot 1{,}2 \cdot 10^{-3}\,\text{m}} = 2{,}0 \cdot 10^{-3}\,\text{m}^2 = 20{,}0\,\text{cm}^2$.

3. Auslegung nach zulässiger Spannung: $A_{\text{Spann}} = \frac{N}{\sigma_{\text{zul}}} = \frac{96\,000\,\text{N}}{80 \cdot 10^6\,\text{N/m}^2} = 1{,}2 \cdot 10^{-3}\,\text{m}^2 = 12{,}0\,\text{cm}^2$. Maßgebend ist das Maximum $A_{\min} = \mathbf{20{,}0\,\text{cm}^2}$.

---

## Frage 3 [Q03_T04_Q3]: C#-Code-Tracing: Kamerasteuerung über `OrbitCamera.Pan` und `Rotate` *(numerical, 1.5 Pkt.)*

Eine `OrbitCamera` startet bei `LookAt = (3.0, 0.5, 0.0)` mit `Distance = 10.0`, `AzimuthDeg = 0.0` sowie `ElevationDeg = 0.0` und durchläuft drei abwechselnde Schwenk- und Drehschritte:

```csharp
double[] dPan  = { 2.0, 4.0, 2.0 };
double[] turns = { 60.0, 120.0, -120.0 };

for (int i = 0; i < dPan.Length; i++)
{
    cam.Pan(dPan[i], 0.0);
    cam.Rotate(turns[i], 0.0);
}

double eyeX = cam.GetEyePosition().EyeX;
```

Welchen numerischen Wert besitzt `eyeX` nach dem Durchlauf der Schleife (auf drei Nachkommastellen gerundet)?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `9.660` (± `0.02`) → 100%:** Richtig! LookAtX ändert sich schrittweise über 1.0 und -1.0 zurück auf 1.0, AzimuthDeg endet bei 60°; damit gilt EyeX = 1.0 + 10.0 * cos(0°) * sin(60°) = 9.660.
* **Wert `8.660` (± `0.02`) → 50%:** Teilpunkte: Sie haben den relativen Kamera-Offset +8.660 berechnet, aber den nach den drei Pan-Aufrufen verbliebenen Zielpunkt LookAtX = 1.0 nicht addiert.
* **Wert `6.000` (± `0.02`) → 50%:** Teilpunkte: Sie haben für EyeX in den Kugelkoordinaten cos(60°) statt sin(60°) verwendet (1.0 + 10.0 * 0.5 = 6.000).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Schritt $i = 0$ ($\theta = 0^\circ$):** `Pan(2.0, 0)` setzt `LookAtX = 3.0 - 2.0 * cos(0°) = 1.0`, `Rotate(60, 0)` dreht $\theta$ auf $60^\circ$.
  * **Schritt $i = 1$ ($\theta = 60^\circ$):** `Pan(4.0, 0)` setzt `LookAtX = 1.0 - 4.0 * cos(60°) = -1.0`, `Rotate(120, 0)` dreht $\theta$ auf $180^\circ$.
  * **Schritt $i = 2$ ($\theta = 180^\circ$):** `Pan(2.0, 0)` setzt `LookAtX = -1.0 - 2.0 * cos(180°) = +1.0`, `Rotate(-120, 0)` dreht $\theta$ auf $60^\circ$.
  * **Augenposition:** $\text{EyeX} = 1{,}0 + 10{,}0 \cdot \cos(0^\circ) \cdot \sin(60^\circ) = 1{,}0 + 8{,}6603 = \mathbf{9{,}660}$.

---

## Frage 4 [Q03_T04_Q4]: C#-Code-Lückentext: Auflagerreaktionen und Gleichgewicht in `CholeskySolver.Solve` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie den zweiten Teil von `CholeskySolver.Solve(GlobalStiffnessMatrix model)`, in dem nach Lösung von `uf` der gesamte Kraftvektor an den gelagerten Freiheitsgraden (`prescribedDofs`) für den Gleichgewichtscheck bestimmt wird:

```csharp
var (freeDofs, prescribedDofs, kff, kpf, ff) = model.Partition();
Vector<double> uf = kff.Cholesky().Solve(ff);
var uGlobal = new DenseVector(model.TotalDofs);
for (int i = 0; i < freeDofs.Length; i++)
    uGlobal[freeDofs[i]] = uf[i];

var totalForces = model.ExternalForces.Clone();
Vector<double> fp = [[1]].Multiply([[2]]);
for (int i = 0; i < prescribedDofs.Length; i++)
    totalForces[prescribedDofs[i]] = totalForces[prescribedDofs[i]] [[3]] fp[i];
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `kpf`
* `[[2]]` (Gruppe 2): `uf`
* `[[3]]` (Gruppe 3): `+`
* `[[4]]` (Gruppe 1): `kff`
* `[[5]]` (Gruppe 1): `kpf.Transpose()`
* `[[6]]` (Gruppe 2): `ff`
* `[[7]]` (Gruppe 2): `new DenseVector(freeDofs.Length)`
* `[[8]]` (Gruppe 3): `-`
* `[[9]]` (Gruppe 3): `*`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** Bei vorgegebenen Lagerverschiebungen $\mathbf{u}_p = \mathbf{0}$ ergeben sich die Reaktionskräfte an den gelagerten Freiheitsgraden über die Kopplungsmatrix $\mathbf{K}_{pf}$ zu $\mathbf{f}_p = \mathbf{K}_{pf} \mathbf{u}_f$ (`kpf.Multiply(uf)`). Für den globalen Gleichgewichtscheck gilt $\sum (\mathbf{F}_{\text{ext}} + \mathbf{F}_{\text{reac}}) = \mathbf{0}$, sodass `fp[i]` addiert (`+`) wird.

---

## Frage 5 [Q03_T04_Q5]: Pipeline-Reihenfolge: Asynchrone WPF-TPL-Simulation mit Abbruch *(ddwtos, 1.0 Pkt.)*

Bringen Sie die **vier Ausführungsphasen einer entkoppelten WPF-Simulation** vom Start-Klick bis zur sicheren Bereinigung in die richtige zeitliche Reihenfolge:

**Phase 1:** [[1]] (Oberfläche gegen Mehrfachstart absichern und Abbruchsteuerung neu anlegen)  

**Phase 2:** [[2]] (Rechenintensive Schleife vom Hauptthread der grafischen Oberfläche entkoppeln)  

**Phase 3:** [[3]] (Zwischenstände gedrosselt und sicher an die Anzeige im UI-Kontext übergeben)  

**Phase 4:** [[4]] (Benutzerabbruch geordnet behandeln und belegte Steuerobjekte wieder freigeben)

**Drag-and-Drop-Bausteine (`ddwtos`):**
* `[[1]]` (Gruppe 1): `BtnStart.IsEnabled = false; _cts = new CancellationTokenSource();`
* `[[2]]` (Gruppe 1): `await Task.Run(() => RunSimulation(_cts.Token), _cts.Token);`
* `[[3]]` (Gruppe 1): `progress.Report(value) gedrosselt per Modulo-Schritt im Worker`
* `[[4]]` (Gruppe 1): `catch (OperationCanceledException) und finally { _cts?.Dispose(); }`
* `[[5]]` (Gruppe 1): `await Task.Run(...) vor Initialisierung der CancellationTokenSource`
* `[[6]]` (Gruppe 1): `progress.Report(value) ungedrosselt in jeder einzelnen Partikeliteration`

**Musterherleitung & Gesamt-Feedback:**

**Ablauf:** Zuerst sperrt der UI-Thread den Start-Button und legt `_cts` an. Danach verlagert `await Task.Run(...)` die Last in den ThreadPool, `progress.Report(...)` meldet gedrosselt über `IProgress<T>` zurück und `catch`/`finally` räumen den Abbruchzustand sowie die UI sauber auf.

---

## Frage 6 [Q03_T04_Q6]: Nichtlineare Inverskinematik: Singularität und Damped Least Squares (DLS) *(multichoice, 1.0 Pkt.)*

Warum versagt beim SCARA-Roboter am äußeren Arbeitsraumrand ($\theta_2 = 0^\circ$) das reine Newton-Raphson-Verfahren und wie stabilisiert Damped Least Squares (DLS) die Lösung?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Bei gestrecktem Arm werden die Jacobi-Spalten kollinear und singulär, während ein positiver Dämpfungsterm die Systemmatrix regulär hält.
  * *Feedback:* Exakt! Da det(J) = -L1*L2*sin(theta2) bei theta2 = 0° verschwindet, liefert erst die gedämpfte Normalengleichung (J^T*J + lambda^2*I) eine garantiert SPD-Matrix für Cholesky.
* [ ] (0%) Am Rand des Arbeitsraums kehrt die Jacobi-Matrix ihre Determinante um, weshalb DLS einfach den halben letzten Gelenkschritt wiederholt.
  * *Feedback:* Falsch. Die Determinante wird bei theta2 = 0° nicht bloß negativ, sondern exakt null (nicht invertierbar), und DLS berechnet echte gedämpfte Normalenschritte.
* [ ] (0%) Bei gestrecktem Arm versagt die Bogenmaß-Umrechnung der Winkelfunktionen, sodass DLS für diesen Punkt auf reine Vorwärtskinematik umschaltet.
  * *Feedback:* Falsch. Die Umrechnung in Radiant funktioniert unabhängig von der Pose; DLS löst weiterhin ein lineares Gleichungssystem für korrigierte Gelenkänderungen.
* [ ] (0%) Nahe der Grenzlage wird die Systemmatrix symmetrisch negativ definit, weshalb DLS die rechte Seite ohne Matrixzerlegung direkt skaliert.
  * *Feedback:* Falsch. Die ungedämpfte Jacobi-Matrix J ist im Allgemeinen unsymmetrisch und bei theta2 = 0° singulär; erst J^T*J + lambda^2*I wird symmetrisch positiv definit.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Für die SCARA-Jacobi-Matrix gilt $\det\mathbf{J} = -L_1 L_2 \sin\theta_2$. Bei $\theta_2 = 0^\circ$ (volle Streckung) fallen beide Spalten zusammen ($\det\mathbf{J} = 0$). DLS ersetzt den Newton-Schritt durch $(\mathbf{J}^\top\mathbf{J} + \lambda^2\mathbf{I})\boldsymbol{\delta} = -\mathbf{J}^\top\mathbf{r}$, was für jedes $\lambda > 0$ symmetrisch positiv definit bleibt.

---

## Frage 7 [Q03_T04_Q7]: C#-Code-Diagnose: Abweichende TCP-Lage beim Abgleich mit dem Szenengraphen *(multichoice, 1.0 Pkt.)*

Beim Abgleich zwischen analytischer Vorwärtskinematik und der 3D-Szene (`_pinoleNode.GetWorldPosition()`) zeigt ein Programm eine deutliche räumliche Abweichung bei positiven Gelenkwinkeln:

```csharp
private Vector3 ComputeTcpPosition(float theta1Deg, float theta2Deg, float d3)
{
    float t1 = theta1Deg * MathF.PI / 180.0f;
    float t12 = (theta1Deg + theta2Deg) * MathF.PI / 180.0f;
    float x = L1 * MathF.Cos(t1) + L2 * MathF.Cos(t12);
    float y = HBase - d3;
    float z = L1 * MathF.Sin(t1) + L2 * MathF.Sin(t12);
    return new Vector3(x, y, z);
}
```

Worauf beruht die Abweichung zwischen diesem Ergebnis und dem rechtshändigen OpenGL-Szenengraphen?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Eine positive Drehung um die globale +Y-Achse schwenkt die +X-Achse nach -Z, sodass vor dem Term für z das Minuszeichen fehlt.
  * *Feedback:* Richtig! Nach der Rechte-Hand-Regel um +Y gilt z = -(L1 * sin(t1) + L2 * sin(t12)); ohne Minuszeichen liegt der berechnete TCP spiegelverkehrt im +Z-Halbraum.
* [ ] (0%) Bei der Winkeladdition für den zweiten Arm muss theta2Deg von theta1Deg abgezogen werden, da beide Gelenke gegensinnig orientiert sind.
  * *Feedback:* Falsch. Da _arm2Node Kind von _arm1Node ist, addieren sich die gleichsinnigen Drehungen um +Y zu (theta1Deg + theta2Deg).
* [ ] (0%) Die Ausfahrstrecke der Pinole d3 muss auf die Sockelhöhe HBase addiert werden, weil OpenGL nach unten steigende Y-Werte nutzt.
  * *Feedback:* Falsch. In OpenGL zeigt +Y nach oben; das vertikale Ausfahren nach unten vermindert die Höhe korrekt um d3 (y = HBase - d3).
* [ ] (0%) Im ersten Term der Z-Berechnung vertauscht System.Numerics bei float-Werten Sinus und Cosinus gegenüber der doppelten Genauigkeit.
  * *Feedback:* Falsch. MathF.Sin und MathF.Cos folgen derselben Definition wie Math.Sin und Math.Cos; Ursache ist einzig das fehlende Vorzeichen bei z.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Im rechtshändigen OpenGL-Koordinatensystem (`+X` rechts, `+Y` oben, `+Z` zum Betrachter) dreht ein positiver Winkel $+\theta$ um `+Y` die `+X`-Achse in Richtung `-Z`. Daher lautet die Z-Komponente korrekt `float z = -(L1 * MathF.Sin(t1) + L2 * MathF.Sin(t12));`.

---

## Frage 8 [Q03_T04_Q8]: Systemanalyse: Thread-sichere Zufallszahlen & Double-Buffering (Kapitel 06) *(multichoice, 1.0 Pkt.)*

Welche **zwei** Aussagen zur parallelen Simulation von Zufallsprozessen und gekoppelten Partikelsystemen mit `Parallel.For` sind technisch korrekt?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Da System.Random nicht threadsicher ist, nutzt man pro Worker eine eigene ThreadLocal-Instanz mit eigenem Seed oder Random.Shared.
  * *Feedback:* Richtig! Gemeinsame ungeschützte Random-Instanzen korrumpieren ihren internen Zustand bei parallelen Zugriffen und liefern dauerhaft Nullen.
* [x] **(50%)** Bei gegenseitigen Partikel-Interaktionen verhindert Double-Buffering (StateCurrent lesen, StateNext[i] schreiben) Datenrennen ohne Locks.
  * *Feedback:* Richtig! Da jeder Worker exklusiv seinen eigenen Index i in StateNext schreibt und StateCurrent nur liest, entsteht kein Schreibkonflikt.
* [ ] (-50%) Eine einzige Instanz var rnd = new Random(42) vor Parallel.For skaliert auf allen Kernen linear und erzeugt identische Zahlenfolgen.
  * *Feedback:* Falsch. Parallele Zugriffe auf ein gemeinsames Random-Objekt zerstören dessen internen Zustand ohne jede Exception.
* [ ] (-50%) Double-Buffering erfordert beim Lesen der Nachbarpartikel einen gemeinsamen Monitor-Lock, um veraltete Werte im Cache auszublenden.
  * *Feedback:* Falsch. Weil während des Schritts niemand in StateCurrent schreibt, ist paralleles Lesen vollständig threadsicher und frei von Sperren.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Parallele Simulationen schützen Datenkonsistenz ohne globale Locks: `ThreadLocal<Random>` (oder `Random.Shared`) trennt Zufallsströme je Thread, und Double-Buffering trennt Lese- und Schreibpuffer bis zum $\mathcal{O}(1)$-Referenztausch nach dem Zeitschritt.

---
