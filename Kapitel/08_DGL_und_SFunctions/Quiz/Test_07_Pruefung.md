# Quiz 03 - Test 07 (Prüfungstest): 3D-Abzählkriterium, Amdahl-Skalierung & OrbitCamera-Schwenk

**Test-ID:** `Test_07_Pruefung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_07_Pruefung`  
**Status:** 🔴 Prüfungstest (Klausurpool)

---

## Frage 1 [Q03_T07_Q1]: Räumliche 3D-Statik: Abzählkriterium und Auflagerreaktion aus Blockpartitionierung *(cloze, 2.0 Pkt.)*

Betrachtet werden zunächst das topologische Abzählkriterium im 3D-Raum und anschließend eine bereits blockpartitionierte FEM-Reaktionsberechnung bei starren Lagern ($\mathbf{u}_p = \mathbf{0}$, keine äußeren Lasten auf gelagerten Freiheitsgraden).

**a)** Ein räumliches 3D-Fachwerk besitzt $N = 10$ Gelenkknoten und wird durch $r = 6$ unabhängige räumliche Auflagerreaktionen minimal gelagert. Wie viele Stäbe $M$ sind für exakte statische Bestimmtheit im 3D-Raum erforderlich? {1:NUMERICAL:=24:0.1#Exakt! Im 3D-Raum gilt 3N = M + r, also M = 3 * 10 - 6 = 24 Stäbe.~%50%14:0.1#Teilpunkte: 14 verwendet die 2D-Formel 2N - r statt 3N - r für den 3D-Raum.~%50%30:0.1#Teilpunkte: 30 ist die Gesamtzahl der Knotenfreiheitsgrade 3N ohne Abzug der 6 Lagerreaktionen.}

**b)** In einer blockpartitionierten Berechnung lautet die erste Zeile der Kopplungsmatrix $\mathbf{K}_{pf}[0] = (-6{,}0;\; +4{,}0;\; -3{,}0)\,\text{MN/m}$ und der Lösungsvektor der freien Knotenverschiebungen beträgt $\mathbf{u}_f = (2{,}0;\; -1{,}5;\; +1{,}0)^\top\,\text{mm}$. Berechnen Sie die Auflagerreaktion $f_{p,0}$ in **Kilonewton ($\text{kN}$)** (inklusive Vorzeichen): {1:NUMERICAL:=-21.0:0.1#Richtig! f_p0 = (-6.0 * 2.0) + (4.0 * -1.5) + (-3.0 * 1.0) = -12.0 - 6.0 - 3.0 = -21.0 kN.~%50%21.0:0.1#Teilpunkte: Betrag korrekt, aber das negative Vorzeichen der Auflagerkraft fehlt.~%50%-9.0:0.1#Teilpunkte: Vorzeichenfehler beim zweiten Produkt (-12 kN + 6 kN - 3 kN = -9.0 kN).~%50%-18.0:0.1#Teilpunkte: Der dritte Term der Kopplungszeile (-3.0 MN/m * 1.0 mm) wurde ausgelassen.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **3D-Abzählkriterium:** Da jeder räumliche Knoten 3 translatorische Freiheitsgrade ($u_x, u_y, u_z$) hat, gilt $3N = M + r \implies M = 3 \cdot 10 - 6 = \mathbf{24}$ Stäbe.

  * **Auflagerreaktion:** Aus $\mathbf{f}_p = \mathbf{K}_{pf}\mathbf{u}_f$ folgt mit $\text{MN/m} \cdot \text{mm} = 10^6 \cdot 10^{-3}\,\text{N} = \text{kN}$:  
    $f_{p,0} = (-6{,}0 \cdot 2{,}0) + (4{,}0 \cdot (-1{,}5)) + (-3{,}0 \cdot 1{,}0) = -12{,}0 - 6{,}0 - 3{,}0 = \mathbf{-21{,}0\,\text{kN}}$.

---

## Frage 2 [Q03_T07_Q2]: Amdahlsches Gesetz (Inversion): Parallele Effizienz auf 16 Kernen *(numerical, 1.5 Pkt.)*

Aus einer Skalierungsanalyse einer parallelen FEM-Simulation geht hervor, dass selbst bei beliebig vielen CPU-Kernen höchstens der theoretische Grenz-Speedup $S_{\max} = 5{,}0$ nach Amdahl erreicht werden kann.

Welche maximal mögliche **parallele Effizienz $E(16)$ in Prozent ($\text{\%}$)** erzielt diese Simulation auf einer Workstation mit $p = 16$ identischen Prozessorkernen?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `25.0` (± `0.2`) → 100%:** Exakt! Aus S_max = 1/s = 5.0 folgt s = 0.20, damit S(16) = 1 / (0.20 + 0.80/16) = 4.0 und E(16) = (4.0 / 16) * 100 = 25.0 %.
* **Wert `4.0` (± `0.1`) → 50%:** Teilpunkte: 4.0 ist der Speedup S(16); gesucht war die parallele Effizienz E(16) = S(16) / 16 in Prozent (25.0 %).
* **Wert `0.25` (± `0.01`) → 50%:** Teilpunkte: 0.25 ist die Effizienz als Dezimalbruch statt in Prozent (25.0 %).
* **Wert `31.25` (± `0.2`) → 50%:** Teilpunkte: Sie haben direkt S_max / 16 = 5.0 / 16 gerechnet, statt erst S(16) = 4.0 für 16 Kerne zu bestimmen.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Aus $S_{\max} = \frac{1}{s} = 5{,}0$ folgt der serielle Anteil $s = 0{,}20$ ($f_{\text{par}} = 0{,}80$). Auf $p = 16$ Kernen ergibt sich $S(16) = \frac{1}{0{,}20 + 0{,}80/16} = \frac{1}{0{,}25} = 4{,}0$. Daraus folgt die parallele Effizienz zu $E(16) = \frac{S(16)}{16} = \frac{4{,}0}{16} = 0{,}25 = \mathbf{25{,}0\,\%}$.

---

## Frage 3 [Q03_T07_Q3]: C#-Code-Tracing: Kameraschwenk und Augenposition von `OrbitCamera` *(numerical, 1.5 Pkt.)*

Eine `OrbitCamera` startet mit den folgenden Eigenschaften und durchläuft zwei Schwenkbefehle mit bedingter Azimutdrehung:

```csharp
var cam = new OrbitCamera();
cam.LookAtX = 5.0;
cam.LookAtZ = 0.0;
cam.AzimuthDeg = 0.0;
cam.ElevationDeg = 60.0;
cam.Distance = 10.0;

double[] rightSteps = { 3.0, -2.0 };
foreach (double dr in rightSteps)
{
    cam.Pan(dr, 0.0);
    if (cam.LookAtX < 3.0)
        cam.Rotate(30.0, 0.0);
}
double eyeX = cam.GetEyePosition().EyeX;
```

Welchen exakten numerischen Wert (auf drei Nachkommastellen gerundet) besitzt `eyeX` nach Abschluss dieses Codeabschnitts?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `6.232` (± `0.02`) → 100%:** Richtig! Schritt 1 setzt LookAtX = 2.0 und dreht AzimuthDeg auf 30°; Schritt 2 ergibt LookAtX = 2.0 + 2.0*cos(30°) = 3.732; GetEyePosition liefert 3.732 + 10*cos(60°)*sin(30°) = 6.232.
* **Wert `4.0` (± `0.02`) → 50%:** Teilpunkte: Sie haben die Rotation auf AzimuthDeg = 30° nach dem ersten Schleifenschritt übersehen (dann bliebe LookAtX = 4.0 und EyeX = 4.0).
* **Wert `3.732` (± `0.02`) → 50%:** Teilpunkte: 3.732 ist der verschobene Zielpunkt LookAtX; gefragt war die Augenkoordinate EyeX aus GetEyePosition().
* **Wert `2.768` (± `0.02`) → 50%:** Teilpunkte: Vorzeichenfehler beim zweiten Pan-Aufruf mit dr = -2.0 (2.0 - 2.0*cos(30°) + 2.5 = 2.768 statt doppeltes Minus zu +).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**
1. **Schritt 1 (`dr = 3.0`, $\theta = 0^\circ$):** `LookAtX` sinkt um $3{,}0\cos(0^\circ) = 3{,}0$ auf $2{,}0$ (`LookAtZ = 0`). Da `2.0 < 3.0`, erhöht `Rotate(30.0, 0.0)` den Azimut auf $\theta = 30^\circ$.
2. **Schritt 2 (`dr = -2.0`, $\theta = 30^\circ$):** `LookAtX` wird um $(-2{,}0)\cos(30^\circ) = -1{,}7321$ vermindert, steigt also auf $2{,}0 + 1{,}7321 = 3{,}7321$. Da $3{,}7321 \not< 3{,}0$, bleibt $\theta = 30^\circ$.
3. **Augenkoordinate:** `eyeX = 3.7321 + 10.0 * cos(60°) * sin(30°) = 3.7321 + 10.0 * 0.5 * 0.5 = 6.232`.

---

## Frage 4 [Q03_T07_Q4]: C#-Code-Lückentext: Verschiebungsvektor in `OrbitCamera.Pan` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie die Implementierung von `OrbitCamera.Pan(double deltaRight, double deltaUp)`, damit das „Greife-die-Welt“-Prinzip bei jedem Azimutwinkel korrekt funktioniert:

```csharp
public void Pan(double deltaRight, double deltaUp)
{
    double thetaRad = _azimuthDeg * Math.PI / 180.0;
    LookAtX += [[1]] * Math.Cos(thetaRad);
    LookAtZ += [[2]] * Math.Sin(thetaRad);
    LookAtY += [[3]];
}
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `-deltaRight`
* `[[2]]` (Gruppe 2): `deltaRight`
* `[[3]]` (Gruppe 3): `deltaUp`
* `[[4]]` (Gruppe 1): `deltaRight`
* `[[5]]` (Gruppe 1): `-deltaUp`
* `[[6]]` (Gruppe 2): `-deltaRight`
* `[[7]]` (Gruppe 2): `deltaUp`
* `[[8]]` (Gruppe 3): `-deltaUp`
* `[[9]]` (Gruppe 3): `deltaRight`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** Der horizontale Kamera-Rechtsvektor lautet $\vec{e}_{\text{right}} = (\cos\theta,\; 0,\; -\sin\theta)^\top$. Um die Welt unter dem Mauszeiger zu greifen, verschiebt sich der Zielpunkt entgegen $\vec{e}_{\text{right}}$ (`-deltaRight * cos` in X und `+deltaRight * sin` in Z), während `LookAtY` direkt um `+deltaUp` steigt.

---

## Frage 5 [Q03_T07_Q5]: Konzept-Zuordnung: Fehlerbilder und Mechanismen in 3D-OpenGL *(matching, 1.0 Pkt.)*

Ordnen Sie den vier sichtbaren Darstellungs- oder Steuerungsproblemen einer `SharpGL`-3D-Anwendung jeweils die passende konstruktive Lösung aus Kapitel 05 zu (beachten Sie zwei Überhang-Distraktoren).

**Zuordnungspaare & Überhang-Distraktoren (`matching`):**
* Ein zweiter Roboterarm übernimmt ungewollt die Drehung des benachbarten Greifers aus dem vorherigen Zeichnungsschritt $\to$ **Matrix-Stack je Knoten mit gl.PushMatrix() und gl.PopMatrix() kapseln**
* Beim steilen Schwenken genau senkrecht über die Robotersäule springt das Kamerabild ruckartig um die Blickachse $\to$ **Elevationswinkel in OrbitCamera auf [-85, +85] Grad begrenzen**
* Bei ungleich gestreckten Auslegern erscheinen dem Licht zugewandte Flächen trotz korrektem Winkel unnatürlich überstrahlt $\to$ **Einheitslängen-Korrektur für Normalen über GL_NORMALIZE aktivieren**
* Später gezeichnete Hintergrundbauteile überdecken im 3D-Fenster vordere Roboterarme entsprechend ihrer Baumreihenfolge $\to$ **Pixelweisen Tiefentest über GL_DEPTH_TEST und Depth-Buffer-Clear nutzen**
* *(Überhang-Distraktor)* $\to$ Matrixmodus unmittelbar vor dem Zeichnen der Roboterarme auf GL_PROJECTION umschalten
* *(Überhang-Distraktor)* $\to$ Lokale Knotenverschiebungen durch gl.LoadIdentity() statt Stack-Kapselung zurücksetzen

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Die Stack-Kapselung (`PushMatrix`/`PopMatrix`) isoliert Geschwisterknoten, das $5^\circ$-Pol-Clamping vermeidet Gimbal Lock, `GL_NORMALIZE` korrigiert skalierte Normalenvektoren vor der Phong-Beleuchtung und `GL_DEPTH_TEST` samt Depth-Buffer-Löschen sorgt für korrekte Verdeckung.

---

## Frage 6 [Q03_T07_Q6]: Modellvergleich: Ideales Fachwerk ($\mathbf{A}\mathbf{s}=\mathbf{b}$) vs. elastische FEM ($\mathbf{K}\mathbf{u}=\mathbf{f}$) *(multichoice, 1.0 Pkt.)*

Worin liegt der wesentliche mathematische Grund, dass reine Gleichgewichtssysteme idealer Fachwerke ($\mathbf{A}\mathbf{s} = \mathbf{b}$) bei statisch überbestimmten Konstruktionen scheitern, während die elastische FEM ($\mathbf{K}\mathbf{u} = \mathbf{f}$) eine eindeutige Lösung liefert?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Bei überbestimmten Netzen ist A rechteckig unterbestimmt, während K über E*A/L die Verformungsverträglichkeit einbindet.
  * *Feedback:* Exakt! Erst die Berücksichtigung der elastischen Dehnung jedes Stabs verknüpft Kräfte eindeutig mit Knotenverschiebungen u.
* [ ] (0%) Bei überbestimmten Netzen wird A singulär mit Nullzeilen, wogegen K mittels Penalty-Steifigkeiten die Lagerkräfte ersetzt.
  * *Feedback:* Falsch. Die Gleichgewichtsmatrix A besitzt bei M + r > 2N mehr Spalten als Zeilen (unterbestimmt), und die elastische FEM nutzt gerade reale Stabsteifigkeiten k = E*A/L.
* [ ] (0%) Das Gleichgewichtsverfahren ignoriert schräge Stäbe unter Winkel, während die FEM erst durch Newton-Raphson lösbar wird.
  * *Feedback:* Falsch. Auch A*s = b zerlegt schräge Stäbe nach sin/cos; zudem bleibt die lineare elastische FEM bei kleinen Verformungen ein rein lineares Gleichungssystem K_ff*u_f = f_f.
* [ ] (0%) Reine Kräftesysteme fordern symmetrische Cholesky-Zerlegung, während K*u=f über rechteckige QR-Faktorisierung gelöst wird.
  * *Feedback:* Falsch. Unsymmetrische ideale Systeme nutzen die LU-Zerlegung, während genau K_ff*u_f = f_f symmetrisch positiv definit ist und per Cholesky gelöst wird.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Im idealen Fachwerk ($\mathbf{A}\mathbf{s}=\mathbf{b}$) liefern überzählige Stäbe ($M + r > 2N$) mehr Unbekannte als Gleichungen (unterbestimmtes LGS). Die elastische FEM verknüpft Kräfte und Verschiebungen über $\mathbf{K}_e$ mit $k = E\cdot A/L$ und ergibt eine quadratische, reguläre SPD-Matrix $\mathbf{K}_{ff}$.

---

## Frage 7 [Q03_T07_Q7]: C#-Code-Diagnose: Abweichende Bahnen in paralleler Partikelsimulation *(multichoice, 1.0 Pkt.)*

In einer gekoppelten Vielteilchensimulation integriert `StepParticles` alle Partikel über mehrere Zeitschritte parallel:

```csharp
public void StepParticles(Particle[] particles, double dt, int steps)
{
    for (int s = 0; s < steps; s++)
    {
        Parallel.For(0, particles.Length, i =>
        {
            double fx = ComputePairwiseForceX(particles, i);
            double vxNew = particles[i].Vx + dt * fx;
            particles[i].Vx = vxNew;
            particles[i].X += dt * vxNew;
        });
    }
}
```

Obwohl kein einzelnes Element von zwei Threads gleichzeitig geschrieben wird, weichen die Bahnen von denen des sequentiellen Referenzlaufs zufällig ab. Warum?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Parallele Threads lesen in ComputePairwiseForceX gemischt alte und bereits aktualisierte X-Werte von Nachbarpartikeln ein.
  * *Feedback:* Richtig! Dieses Data Race zwischen altem und neuem Zeitschritt verletzt die zeitliche Synchronität und erfordert Double-Buffering.
* [ ] (0%) Jeder Worker-Thread erhält für das struct-Array particles eine lokale Wertkopie und schreibt nur Teile davon wieder zurück.
  * *Feedback:* Falsch. Ein Array ist ein Referenztyp auf dem Heap; alle Threads lesen und beschreiben dasselbe Array-Objekt, jedoch zu asynchronen Fortschritten innerhalb von Schritt s.
* [ ] (0%) Durch das parallele Lesen aller Nachbarn blockieren sich die Threads in Cache-Lines gegenseitig und brechen Zeitschritte ab.
  * *Feedback:* Falsch. False Sharing senkt lediglich die Rechengeschwindigkeit durch Cache-Kohärenzverkehr, überspringt aber keine Zeitschritte und verändert keine deterministische Summe.
* [ ] (0%) Die innere Zuweisung an vxNew führt ohne Interlocked.Exchange zu einem Überlauf des ThreadPool-Stacks innerhalb der Schleife.
  * *Feedback:* Falsch. Die lokale Variable vxNew liegt auf dem privaten Thread-Stack und verursacht weder Race Conditions noch Stack-Überläufe.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Lesen Partikel `i` aus demselben Puffer `particles`, in den Nachbar-Threads bereits neue Positionen für den Folgeschritt schreiben, entstehen inkonsistente Paar-Kräfte. Double-Buffering (`StateCurrent` nur lesen, `StateNext[i]` exklusiv schreiben, danach Referenztausch) löst das Problem lock-frei.

---

## Frage 8 [Q03_T07_Q8]: Systemanalyse: Newton-Raphson und Damped Least Squares (Kapitel 07) *(multichoice, 1.0 Pkt.)*

Welche **zwei** mathematischen Aussagen zu Newton-Raphson und Damped Least Squares (DLS) bei der inversen SCARA-Kinematik sind zutreffend?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Abseits von Singularitäten konvergiert das Newton-Raphson-Verfahren mit Jacobi-Matrix in der Regel innerhalb von 4 bis 6 Schritten unter 1e-6 m.
  * *Feedback:* Richtig! Durch die lokale Linearisierung über die exakte Jacobi-Matrix erreicht Newton-Raphson abseits von det(J) = 0 schnelle quadratische Konvergenz.
* [x] **(50%)** Für jeden Dämpfungsfaktor lambda > 0 ist die Matrix (J^T*J + lambda^2*I) symmetrisch positiv definit und direkt per Cholesky lösbar.
  * *Feedback:* Richtig! J^T*J ist positiv semidefinit und die Addition von lambda^2*I hebt alle Eigenwerte strikt über Null, selbst bei det(J) = 0.
* [ ] (-50%) Fällt |det(J)| unter 1e-3, setzt Damped Least Squares sämtliche Gelenkänderungen auf Null zurück und bricht die Iteration ohne Ergebnis ab.
  * *Feedback:* Falsch. Gerade nahe Singularitäten übernimmt DLS die Berechnung mit gedämpften, numerisch stabilen Gelenkschritten bis zur Zielposition.
* [ ] (-50%) Da die Jacobi-Matrix J beim zweigliedrigen SCARA unabhängig von den Winkeln bleibt, reicht eine einmalige LU-Zerlegung vor der Schleife.
  * *Feedback:* Falsch. Wegen sin(theta) und cos(theta) hängt J von den aktuellen Gelenkwinkeln ab und wird in jeder Iteration neu berechnet.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Newton-Raphson löst nichtlineare Gleichungssysteme iterativ mit $\mathbf{J}\boldsymbol{\delta} = -\mathbf{r}$ in wenigen Schritten. In Singularitätsnähe ($|\det\mathbf{J}| \le 10^{-3}$) sichert DLS $(\mathbf{J}^\top\mathbf{J}+\lambda^2\mathbf{I})$ Symmetrie und positive Definitheit für `Cholesky()`.

---
