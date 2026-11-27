# Quiz 03 - Test 07 (Prüfungstest): 3D-Abzählkriterium, Amdahl-Skalierung & OrbitCamera-Panning

**Test-ID:** `Test_07_Pruefung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_07_Pruefung`  
**Status:** 🔴 Prüfungstest (Klausurpool)

---

## Frage 1 [Q03_T07_Q1]: Räumliche 3D-Statik: Abzählkriterium und Auflagerreaktion aus Blockpartitionierung *(cloze, 2.0 Pkt.)*

Betrachtet werden zunächst das topologische Abzählkriterium im 3D-Raum und anschließend eine bereits blockpartitionierte FEM-Reaktionsberechnung bei starren Lagern ($\mathbf{u}_p = \mathbf{0}$, keine äußeren Lasten auf gelagerten Freiheitsgraden).

**a)** Ein räumliches 3D-Fachwerk besitzt $N = 8$ Gelenkknoten und wird durch $r = 6$ unabhängige räumliche Auflagerreaktionen minimal gelagert. Wie viele Stäbe $M$ sind für exakte statische Bestimmtheit im 3D-Raum erforderlich? {1:NUMERICAL:=18:0.1#Exakt! Im 3D-Raum gilt 3N = M + r, also M = 3 * 8 - 6 = 18 Stäbe.~%50%10:0.1#Teilpunkte - 10 verwendet die 2D-Formel 2N - r statt 3N - r für den 3D-Raum.~%50%24:0.1#Teilpunkte - 24 ist die Gesamtzahl der Knotenfreiheitsgrade 3N ohne Abzug der 6 Lagerreaktionen.}

**b)** In einer blockpartitionierten Berechnung lautet die erste Zeile der Kopplungsmatrix $\mathbf{K}_{pf}[0] = (-5{,}0;\; +3{,}0)\,\text{MN/m}$ und die Lösung der freien Knotenverschiebungen beträgt $\mathbf{u}_f = (2{,}0;\; -1{,}0)^\top\,\text{mm}$. Berechnen Sie die Auflagerreaktion $f_{p,0}$ in **Kilonewton ($\text{kN}$)** (inklusive Vorzeichen): {1:NUMERICAL:=-13.0:0.1#Richtig! f_p0 = (-5.0e6 * 2.0e-3) + (3.0e6 * -1.0e-3) = -10000 - 3000 = -13000 N = -13.0 kN.~%50%-7.0:0.1#Teilpunkte - Vorzeichenfehler beim zweiten Produkt (-10 kN + 3 kN statt -10 kN - 3 kN).~%50%13.0:0.1#Teilpunkte - Betrag korrekt, aber das negative Vorzeichen der Auflagerkraft fehlt.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **3D-Abzählkriterium:** Da jeder räumliche Knoten 3 translatorische Freiheitsgrade ($u_x, u_y, u_z$) hat, gilt $3N = M + r \implies M = 3 \cdot 8 - 6 = 18$ Stäbe.

  * **Auflagerreaktion:** Aus $\mathbf{f}_p = \mathbf{K}_{pf}\mathbf{u}_f$ folgt mit $\text{MN/m} \cdot \text{mm} = 10^6 \cdot 10^{-3}\,\text{N} = \text{kN}$:  
    $f_{p,0} = (-5{,}0 \cdot 2{,}0) + (3{,}0 \cdot (-1{,}0)) = -10{,}0 - 3{,}0 = -13{,}0\,\text{kN}$.

---

## Frage 2 [Q03_T07_Q2]: Amdahlsches Gesetz (Inversion): Speedup auf 16 Kernen aus theoretischem Maximum *(numerical, 1.5 Pkt.)*

Aus einer Laufzeitanalyse ist bekannt, dass eine stark parallelisierte FEM-Berechnung selbst bei unendlich vielen CPU-Kernen nach dem Amdahlschen Gesetz höchstens den theoretischen Grenz-Speedup $S_{\max} = 5{,}0$ erreichen kann.

Welchen maximal möglichen Speedup $S(16)$ erzielt diese Simulation auf einer Workstation mit $p = 16$ identischen Prozessorkernen?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `4.0` (± `0.05`) → 100%:** Exakt! Aus S_max = 1/s = 5.0 folgt s = 0.20, damit S(16) = 1 / (0.20 + 0.80/16) = 1 / 0.25 = 4.0.
* **Wert `0.25` (± `0.01`) → 50%:** Teilpunkte: 0.25 ist die normierte Laufzeit T(16)/T(1), gefragt war aber der Speedup S(16) = 1 / 0.25 = 4.0.
* **Wert `12.8` (± `0.1`) → 50%:** Teilpunkte: Sie haben 0.80 * 16 = 12.8 gerechnet statt den seriellen Restanteil s = 0.20 im Nenner zu beachten.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Aus $S_{\max} = \frac{1}{s} = 5{,}0$ folgt der serielle Anteil $s = 0{,}20$ ($f_{\text{par}} = 0{,}80$). Auf $p = 16$ Kernen ergibt sich $\frac{T_{16}}{T_1} = 0{,}20 + \frac{0{,}80}{16} = 0{,}25$ und damit $S(16) = \frac{1}{0{,}25} = 4{,}0$.

---

## Frage 3 [Q03_T07_Q3]: C#-Code-Tracing: Kameraschwenk in `OrbitCamera.Pan` bei 90 Grad Azimut *(numerical, 1.5 Pkt.)*

Eine `OrbitCamera` blickt genau entlang der negativen X-Achse ($\text{AzimuthDeg} = 90^\circ$), als ein Kameraschwenk nach rechts (`deltaRight = 3.0`) ausgelöst wird:

```csharp
double lookAtZ = 2.0;
double azDeg = 90.0;
double deltaRight = 3.0;
double thetaRad = azDeg * Math.PI / 180.0;
lookAtZ += deltaRight * Math.Sin(thetaRad);
```

Welchen exakten numerischen Wert besitzt `lookAtZ` nach Abschluss dieser Berechnung?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `5.0` (± `0.02`) → 100%:** Richtig! Mit sin(90°) = 1.0 steigt lookAtZ von 2.0 auf 2.0 + 3.0 * 1.0 = 5.0.
* **Wert `3.0` (± `0.02`) → 50%:** Teilpunkte: Sie haben den Startwert lookAtZ = 2.0 bei der Addition nicht berücksichtigt.
* **Wert `2.0` (± `0.02`) → 50%:** Teilpunkte: Sie haben Cos(90°) = 0 statt Sin(90°) = 1 eingesetzt und damit lookAtZ unverändert gelassen.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Bei $\theta = 90^\circ$ ($\pi/2\,\text{rad}$) beträgt $\sin(90^\circ) = 1{,}0$. Somit gilt `lookAtZ = 2.0 + 3.0 * 1.0 = 5.0`.

---

## Frage 4 [Q03_T07_Q4]: C#-Code-Lückentext: Verschiebungsvektor in `OrbitCamera.Pan` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie die Implementierung von `OrbitCamera.Pan(double deltaRight, double deltaUp)`, damit das „Greife-die-Welt“-Prinzip bei jedem Azimutwinkel korrekt funktioniert:

```csharp
public void Pan(double deltaRight, double deltaUp)
{
    double thetaRad = _azimuthDeg * Math.PI / 180.0;
    LookAtX -= deltaRight * Math.[[1]](thetaRad);
    LookAtZ += deltaRight * Math.[[2]](thetaRad);
    [[3]] += deltaUp;
}
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `Cos`
* `[[2]]` (Gruppe 2): `Sin`
* `[[3]]` (Gruppe 3): `LookAtY`
* `[[4]]` (Gruppe 1): `Sin`
* `[[5]]` (Gruppe 1): `Tan`
* `[[6]]` (Gruppe 2): `Cos`
* `[[7]]` (Gruppe 2): `Abs`
* `[[8]]` (Gruppe 3): `ElevationDeg`
* `[[9]]` (Gruppe 3): `Distance`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** Der horizontale Kamera-Rechtsvektor lautet $\vec{e}_{\text{right}} = (\cos\theta,\; 0,\; -\sin\theta)^\top$. Um die Welt unter dem Mauszeiger zu greifen, bewegt sich `LookAt` in Gegenrichtung ($-\Delta_{\text{right}}\vec{e}_{\text{right}}$) in `X`/`Z`, während `LookAtY` direkt um `+deltaUp` verschoben wird.

---

## Frage 5 [Q03_T07_Q5]: Konzept-Zuordnung: Mechanismen in 3D-OpenGL und Szenengraph *(matching, 1.0 Pkt.)*

Ordnen Sie den vier technischen Anforderungen an eine `SharpGL`-3D-Visualisierung jeweils den passenden Mechanismus aus Kapitel 05 zu (beachten Sie zwei Überhang-Distraktoren).

**Zuordnungspaare & Überhang-Distraktoren (`matching`):**
* Lokale ModelView-Matrix eines Teilbaums vor Nachbarknoten im Baum isolieren $\to$ **gl.PushMatrix() vor und gl.PopMatrix() nach dem Teilbaum**
* Kollabieren des Kreuzprodukts f x e_up im Zenit bzw. Nadir zuverlässig verhindern $\to$ **ElevationDeg-Clamping auf das Intervall [-85, +85] Grad**
* Verdeckte hintere Dreiecke automatisch ausblenden ohne manuelles Sortieren $\to$ **Depth Buffer mit Tiefentest z_neu < z_buf über GL_DEPTH_TEST**
* Lichthelligkeit bei ungleichförmig per gl.Scale gestreckten Armkörpern korrekt halten $\to$ **Aktivierung der Normalen-Renormierung via gl.Enable(GL_NORMALIZE)**
* *(Überhang-Distraktor)* $\to$ Ausführen von gl.Perspective in jedem Worker-Thread
* *(Überhang-Distraktor)* $\to$ Ersetzen der ModelView-Matrix durch GL_COLOR_MATERIAL

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Matrix-Stack (`PushMatrix`/`PopMatrix`) kapselt Hierarchien, das $5^\circ$-Pol-Clamping verhindert Gimbal Lock, der Z-Buffer löst Sichtbarkeit pro Pixel und `GL_NORMALIZE` erhält Einheitsnormalen trotz `gl.Scale`.

---

## Frage 6 [Q03_T07_Q6]: Modellvergleich: Ideales Fachwerk ($\mathbf{A}\mathbf{s}=\mathbf{b}$) vs. elastische FEM ($\mathbf{K}\mathbf{u}=\mathbf{f}$) *(multichoice, 1.0 Pkt.)*

Worin liegt der wesentliche mathematische Grund, dass reine Gleichgewichtssysteme idealer Fachwerke ($\mathbf{A}\mathbf{s} = \mathbf{b}$) bei statisch überbestimmten Konstruktionen scheitern, während die elastische FEM ($\mathbf{K}\mathbf{u} = \mathbf{f}$) eine eindeutige Lösung liefert?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Beim überbestimmten System ist A rechteckig mit unendlich vielen Kraftlösungen, wogegen K über Materialsteifigkeiten E*A/L Verträglichkeit erzwingt.
  * *Feedback:* Exakt! Erst die Berücksichtigung der elastischen Dehnung jedes Stabs verknüpft Kräfte eindeutig mit Knotenverschiebungen u.
* [ ] (0%) Bei Überbestimmtheit wird A zwar quadratisch und streng symmetrisch, enthält jedoch negative Federkonstanten auf der gesamten Hauptdiagonalen.
  * *Feedback:* Falsch. Die Geometriematrix A des idealen Fachwerks besitzt bei M + r > 2N mehr Unbekannte als Gleichungen (rechteckig) und kennt überhaupt keine Federsteifigkeiten.
* [ ] (0%) Das ideale Verfahren setzt grundsätzlich Nullstäbe gleich Null, während die elastische FEM statt der Gleichgewichtsbedingungen nur die Eigenfrequenzen prüft.
  * *Feedback:* Falsch. Auch die elastische FEM erfüllt exakt das globale Kräftegleichgewicht, löst die Unbestimmtheit aber über die Elastizität der Stäbe.
* [ ] (0%) Für überbestimmte Fachwerke verwendet die FEM automatisch die Newton-Raphson-Iteration, weil lineare Steifigkeitsmatrizen dort prinzipiell unzulässig sind.
  * *Feedback:* Falsch. Auch statisch überbestimmte Fachwerke liefern bei kleinen Verformungen ein rein lineares Gleichungssystem K_ff * u_f = f_f.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Im idealen Fachwerk ($\mathbf{A}\mathbf{s}=\mathbf{b}$) liefern überzählige Stäbe ($M + r > 2N$) mehr Spalten als Zeilen in $\mathbf{A}$ (unterbestimmtes LGS für $\mathbf{s}$). Die elastische FEM integriert die Verformungsverträglichkeit über $\mathbf{K}_e$ mit $k = E\cdot A/L$ und ergibt eine quadratische, reguläre SPD-Matrix $\mathbf{K}_{ff}$.

---

## Frage 7 [Q03_T07_Q7]: C#-Bug-Diagnose: Fehlende Zustandstrennung (Double-Buffering) bei Partikeln *(multichoice, 1.0 Pkt.)*

In einer gekoppelten Vielteilchensimulation berechnet jeder Partikel `i` seine neue Position direkt aus den Positionen aller Nachbarn `j` und schreibt das Ergebnis sofort in dasselbe Array zurück:

```csharp
Parallel.For(0, particles.Length, i =>
{
    double fx = SumForcesFromAllNeighbors(particles, i);
    particles[i].X += dt * (particles[i].Vx + dt * fx);
});
```

Obwohl kein einzelnes Element von zwei Threads gleichzeitig geschrieben wird, weichen die Bahnen von denen des sequentiellen Referenzlaufs zufällig ab. Warum?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Andere Threads lesen particles[j].X zu beliebigen Ausführungszeitpunkten teilweise schon aktualisiert und teilweise noch vom alten Zeitschritt ein.
  * *Feedback:* Richtig! Dieses Data Race (Tearing zwischen altem und neuem Zeitschritt) verletzt die zeitliche Synchronität und erfordert Double-Buffering.
* [ ] (0%) In C# werden structs in einem Array bei Parallel.For automatisch zwischen mehreren CPU-Kernen dupliziert und erst nach Abschluss zufällig wieder vereint.
  * *Feedback:* Falsch. Alle Threads greifen auf dasselbe verwaltete Heap-Array zu; der Fehler entsteht durch das ungleichzeitige Mischen alter und neuer Zeitschrittdaten.
* [ ] (0%) Durch das Lesen der Nachbarn entsteht ein klassischer Deadlock zwischen dem ThreadPool und dem Garbage Collector bei allen Schleifen über tausend Elementen.
  * *Feedback:* Falsch. Ein Deadlock würde das Programm zum Stillstand bringen; hier laufen alle Threads weiter, berechnen aber inkonsistente Mischzustände.
* [ ] (0%) Die Summe SumForcesFromAllNeighbors verwendet implizit System.Random, was ohne einen expliziten lock-Block auf das Array zu Rundungsfehlern bei structs führt.
  * *Feedback:* Falsch. Auch bei rein deterministischer Physik verursacht das Lesen und Überschreiben im selben Array zeitliche Inkonsistenzen zwischen den Threads.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Lesen Partikel `i` aus demselben Puffer, in den Nachbar-Threads bereits neue Positionen für Zeitschritt $t+\Delta t$ schreiben, entstehen zeitlich inkonsistente Kräfte. Double-Buffering (`StateCurrent` nur lesen, `StateNext[i]` exklusiv schreiben, danach Referenztausch) löst dies lock-frei.

---

## Frage 8 [Q03_T07_Q8]: Systemanalyse: Newton-Raphson und Damped Least Squares (Kapitel 07) *(multichoice, 1.0 Pkt.)*

Welche **zwei** mathematischen Aussagen zu Newton-Raphson und Damped Least Squares (DLS) bei der inversen SCARA-Kinematik sind zutreffend?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Abseits von Singularitäten konvergiert das Newton-Raphson-Verfahren mit Jacobi-Matrix in der Regel innerhalb von 4 bis 6 Schritten unter 1e-6 m.
  * *Feedback:* Richtig! Durch die lokale Linearisierung über die exakte Jacobi-Matrix erreicht Newton-Raphson abseits von det(J) = 0 schnelle quadratische Konvergenz.
* [x] **(50%)** Für jeden Dämpfungsfaktor lambda > 0 ist die Matrix (J^T*J + lambda^2*I) garantiert symmetrisch positiv definit und somit stets per Cholesky lösbar.
  * *Feedback:* Richtig! J^T*J ist positiv semidefinit und die Addition von lambda^2*I hebt alle Eigenwerte strikt über Null, selbst bei det(J) = 0.
* [ ] (-50%) Wenn det(J) kleiner als 1e-3 wird, schaltet DLS einfach alle Gelenkänderungen auf Null zurück und beendet die Optimierung ohne weiteren Schritt.
  * *Feedback:* Falsch. Gerade nahe Singularitäten übernimmt DLS die Berechnung mit gedämpften, numerisch stabilen Gelenkschritten bis zur Zielposition.
* [ ] (-50%) Da die SCARA-Vorwärtskinematik linear von den Gelenkwinkeln abhängt, liefert bereits eine einzige statische Cholesky-Zerlegung von J die globale Endpose.
  * *Feedback:* Falsch. Wegen sin(theta) und cos(theta) ist die Vorwärtskinematik nichtlinear, weshalb J in jeder Iteration an der aktuellen Pose neu ausgewertet wird.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Newton-Raphson löst nichtlineare Gleichungssysteme iterativ mit $\mathbf{J}\boldsymbol{\delta} = -\mathbf{r}$ in wenigen Schritten. In Singularitätsnähe ($|\det\mathbf{J}| \le 10^{-3}$) sichert DLS $(\mathbf{J}^\top\mathbf{J}+\lambda^2\mathbf{I})$ Symmetrie und positive Definitheit für `Cholesky()`.

---
