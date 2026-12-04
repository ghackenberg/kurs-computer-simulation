# Quiz 03 - Test 05 (Prüfungstest): 4×4-Elementmatrix, Amdahl-Effizienz & SCARA-Szenengraph

**Test-ID:** `Test_05_Pruefung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_05_Pruefung`  
**Status:** 🔴 Prüfungstest (Klausurpool)

---

## Frage 1 [Q03_T05_Q1]: 2D-FEM-Elementsteifigkeit: Matrixkopplung und axiale Normalkraft *(cloze, 2.0 Pkt.)*

Ein schräger 2D-Fachwerkstab aus Stahl ($E = 200\,\text{GPa}$, Querschnittsfläche $A = 2{,}5\,\text{cm}^2$) verbindet Knoten $1$ bei $(2{,}0;\; 1{,}0)\,\text{m}$ mit Knoten $2$ bei $(5{,}0;\; 5{,}0)\,\text{m}$. Nach der Cholesky-Lösung betragen die ermittelten Knotenverschiebungen $\vec{u}_1 = (+1{,}0;\; -0{,}5)^\top\,\text{mm}$ und $\vec{u}_2 = (+3{,}0;\; +2{,}0)^\top\,\text{mm}$.

**a)** Berechnen Sie den Kopplungseintrag $K_e[0,1]$ der $4 \times 4$-Elementsteifigkeitsmatrix in **Meganewton pro Meter ($\text{MN/m}$)**: {1:NUMERICAL:=4.8:0.05#Exakt! Mit L = 5.0 m, c = 0.6, s = 0.8 und k = 10.0 MN/m gilt K_e[0,1] = k * c * s = 10.0 * 0.6 * 0.8 = 4.8 MN/m.~%50%3.6:0.05#Teilpunkte: 3.6 MN/m entspricht dem Diagonaleintrag K_e[0,0] = k * c^2 statt dem Nebendiagonalglied k * c * s.~%50%6.4:0.05#Teilpunkte: 6.4 MN/m entspricht dem Diagonaleintrag K_e[1,1] = k * s^2 statt k * c * s.~%50%-4.8:0.05#Teilpunkte: Betrag korrekt, aber das Vorzeichen des Kopplungsblocks am ersten Knoten ist im Gegensatz zum Block K_12 positiv (+k*c*s).}

**b)** Berechnen Sie die axiale Stabnormalkraft $N$ aus den beiden Knotenverschiebungen in **Kilonewton ($\text{kN}$)** (inklusive Vorzeichen): {1:NUMERICAL:=32.0:0.1#Richtig! DeltaL = 0.6*(3.0 - 1.0) + 0.8*(2.0 - (-0.5)) = 1.2 + 2.0 = +3.2 mm; mit k = 10 MN/m folgt N = +32.0 kN.~%50%-32.0:0.1#Teilpunkte: Betrag korrekt, aber Vorzeichenfehler durch Vertauschen von u_1 und u_2.~%50%32000:10#Teilpunkte: 32000 ist die Normalkraft in Newton statt in Kilonewton (+32.0 kN).~%50%24.0:0.1#Teilpunkte: Vorzeichenfehler bei u_y1 = -0.5 mm (2.0 - 0.5 statt 2.0 - (-0.5) ergibt DeltaL = 2.4 mm und 24.0 kN).}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Geometrie und Steifigkeit:** $L = \sqrt{(5-2)^2 + (5-1)^2} = 5{,}0\,\text{m}$, $c = \frac{3}{5} = 0{,}6$, $s = \frac{4}{5} = 0{,}8$, $k = \frac{2{,}0 \cdot 10^{11} \cdot 2{,}5 \cdot 10^{-4}}{5{,}0} = 10{,}0\,\text{MN/m}$.

  * **Matrixeintrag $K_e[0,1]$:** Im oberen linken $2\times 2$-Block der $4\times 4$-Matrix $\mathbf{K}_e$ steht $K_e[0,1] = k \cdot c \cdot s = 10{,}0 \cdot 0{,}6 \cdot 0{,}8 = 4{,}8\,\text{MN/m}$.

  * **Normalkraft $N$:** $\Delta L = 0{,}6\,(3{,}0 - 1{,}0) + 0{,}8\,(2{,}0 - (-0{,}5)) = 1{,}2 + 2{,}0 = +3{,}2\,\text{mm} = 0{,}0032\,\text{m} \implies N = 10^7\,\text{N/m} \cdot 0{,}0032\,\text{m} = +32\,000\,\text{N} = +32{,}0\,\text{kN}$.

---

## Frage 2 [Q03_T05_Q2]: Amdahlsches Gesetz (Inversion): Maximaler serieller Anteil bei Effizienzhürde *(numerical, 1.5 Pkt.)*

Eine parallele FEM-Simulation wird auf einer Workstation mit $p = 9$ identischen CPU-Kernen betrieben (ohne Synchronisationsverlust). Damit sich der Einsatz der Mehrkernhardware lohnt, wird eine parallele Effizienz von mindestens $E(9) \ge 50{,}0\,\%$ gefordert.

Wie hoch darf der serielle Programmanteil $s_{\max}$ in **Prozent ($\%$)** höchstens sein (auf eine Nachkommastelle gerundet)?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `12.5` (± `0.1`) → 100%:** Exakt! E(9) >= 0.50 verlangt S(9) >= 4.5, also s + (1 - s)/9 <= 1/4.5 = 2/9 -> (8/9)*s <= 1/9 -> s_max = 1/8 = 12.5 %.
* **Wert `0.125` (± `0.005`) → 50%:** Teilpunkte: 0.125 ist der maximal zulässige serielle Anteil s als Dezimalzahl statt in Prozent (12.5 %).
* **Wert `11.11` (± `0.1`) → 50%:** Teilpunkte: 11.11 % entspricht 1/p = 1/9 und vergisst die Gewichtung mit (1 - 1/p) = 8/9 im Amdahl-Nenner.
* **Wert `22.22` (± `0.1`) → 50%:** Teilpunkte: 22.22 % ist der Kehrwert 1/S_ziel = 2/9 ohne Abzug des parallelen Basisanteils 1/p = 1/9.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Aus der Bedingung $E(9) = \frac{S(9)}{9} \ge 0{,}50$ folgt der erforderliche Speedup $S(9) \ge 4{,}5$, beziehungsweise $\frac{T_9}{T_1} = s + \frac{1 - s}{9} \le \frac{1}{4{,}5} = \frac{2}{9}$. Multiplikation mit $9$ liefert $9s + 1 - s \le 2 \implies 8s \le 1 \implies s_{\max} = \frac{1}{8} = 0{,}125 = \mathbf{12{,}5\,\%}$.

---

## Frage 3 [Q03_T05_Q3]: C#-Code-Tracing: Kaskadierte Weltposition im SCARA-Szenengraphen *(numerical, 1.5 Pkt.)*

In einem `SceneGraph3D`-Szenengraphen werden vier Knoten mit abwechselnden Drehungen um `+Y` hierarchisch verkettet und am Endeffektor ausgewertet:

```csharp
var root = new SceneNode("Root") { Tx = 0.5f, Ry = 90.0f };
var arm1 = new SceneNode("Arm1") { Tx = 1.0f, Ry = 90.0f };
var arm2 = new SceneNode("Arm2") { Tx = 0.8f, Ry = -90.0f };
var tcp  = new SceneNode("Tcp")  { Tx = 0.4f };

root.AddChild(arm1);
arm1.AddChild(arm2);
arm2.AddChild(tcp);

var p = tcp.GetWorldPosition();
float sum = p.X + p.Z;
```

Welchen exakten numerischen Wert (in Metern) besitzt die Variable `sum` nach Ausführung dieses Codes?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `-1.7` (± `0.02`) → 100%:** Richtig! Schrittweise ergibt sich p = (-0.3, 0.0, -1.4) m, sodass sum = p.X + p.Z = -0.3 - 1.4 = -1.7 m beträgt.
* **Wert `1.1` (± `0.02`) → 50%:** Teilpunkte: Vorzeichenfehler bei der Y-Drehrichtung (+90° dreht +X auf -Z, nicht auf +Z; sonst ergäbe sich -0.3 + 1.4 = +1.1).
* **Wert `2.7` (± `0.02`) → 50%:** Teilpunkte: Sie haben lediglich alle lokalen Tx-Versätze (0.5 + 1.0 + 0.8 + 0.4) ohne Berücksichtigung der Ry-Rotationen addiert.
* **Wert `-0.3` (± `0.02`) → 50%:** Teilpunkte: -0.3 ist nur die Weltkoordinate p.X ohne Addition der Z-Komponente p.Z = -1.4.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Im rechtshändigen Koordinatensystem dreht `+90°` um `+Y` die lokale `+X`-Achse auf `-Z`:
1. `root` positioniert seinen Ursprung bei `(0.5, 0, 0)` mit Orientierung `90°` (`+X_lokal -> -Z_welt`).
2. `arm1` verschiebt um `1.0` entlang `-Z` nach `(0.5, 0, -1.0)` und dreht weiter auf `180°` (`+X_lokal -> -X_welt`).
3. `arm2` verschiebt um `0.8` entlang `-X` nach `(-0.3, 0, -1.0)` und dreht um `-90°` zurück auf `+90°` (`+X_lokal -> -Z_welt`).
4. `tcp` verschiebt um `0.4` entlang `-Z` nach `(-0.3, 0, -1.4)`. Damit folgt `sum = -0.3 + (-1.4) = -1.7`.

---

## Frage 4 [Q03_T05_Q4]: C#-Code-Lückentext: Kombinierte Pan- und Augenposition in `OrbitCamera` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie die Hilfsmethode `ComputePannedEye`, welche eine Querverschiebung (`deltaRight`, `deltaUp`) auf die Zielkoordinaten anwendet und unmittelbar die neue Augenposition liefert:

```csharp
public (double EyeX, double EyeY, double EyeZ) ComputePannedEye(
    double deltaRight, double deltaUp)
{
    double thetaRad = _azimuthDeg * Math.PI / 180.0;
    double phiRad   = _elevationDeg * Math.PI / 180.0;
    double lookX = LookAtX + [[3]] * Math.Cos(thetaRad);
    double lookZ = LookAtZ + deltaRight * Math.Sin(thetaRad);
    double eyeX = lookX + _distance * Math.Cos(phiRad) * [[1]](thetaRad);
    double eyeZ = lookZ + _distance * Math.Cos(phiRad) * [[2]](thetaRad);
    return (eyeX, LookAtY + deltaUp + _distance * Math.Sin(phiRad), eyeZ);
}
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `Math.Sin`
* `[[2]]` (Gruppe 2): `Math.Cos`
* `[[3]]` (Gruppe 3): `-deltaRight`
* `[[4]]` (Gruppe 1): `Math.Cos`
* `[[5]]` (Gruppe 1): `Math.Tan`
* `[[6]]` (Gruppe 2): `Math.Sin`
* `[[7]]` (Gruppe 2): `Math.Tan`
* `[[8]]` (Gruppe 3): `deltaRight`
* `[[9]]` (Gruppe 3): `-deltaUp`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** Beim Schwenk gilt das „Greife-die-Welt“-Prinzip: `LookAtX` bewegt sich um `-deltaRight * Math.Cos(thetaRad)`. Für die Kugelkoordinaten der Augenposition projiziert `Math.Cos(phiRad)` die Distanz in die `XZ`-Ebene, wo bei Azimut $\theta = 0^\circ$ der Blick aus `+Z` (`Math.Cos(thetaRad)`) und bei $90^\circ$ aus `+X` (`Math.Sin(thetaRad)`) erfolgt.

---

## Frage 5 [Q03_T05_Q5]: Konzept-Zuordnung: Fehlerbilder in statischen FEM-Systemen (Kapitel 07) *(matching, 1.0 Pkt.)*

Ordnen Sie den vier Laufzeit- bzw. Rechenfehlern bei der Erstellung eines 2D-FEM-Fachwerklösers jeweils ihre direkte mathematische Ursache zu (beachten Sie zwei Überhang-Distraktoren).

**Zuordnungspaare & Überhang-Distraktoren (`matching`):**
* Nach dem Einbau starrer Lager über riesige Diagonaleinträge brechen die berechneten Verschiebungen durch numerisches Rauschen ein $\to$ **Extreme Konditionszahl und Gleitkomma-Auslöschung in 64-Bit-double**
* Vor dem Faktorisieren wird nur die Lagerzeile genullt und auf der Diagonale auf Eins gesetzt, worauf Cholesky sofort abbricht $\to$ **Asymmetrische Steifigkeitsmatrix wegen fehlender Spaltenelimination**
* An einem mehrfach verzweigten Knoten geht der Steifigkeitsbeitrag des ersten Stabs bei der Assemblierung komplett verloren $\to$ **Überschreiben vorheriger Matrixeinträge statt Scatter-Add-Aufsummierung**
* Ein Dreieckstragwerk ruht ausschließlich auf zwei vertikalen Y-Loslagern; beim Lösen tritt eine InvalidOperationException auf $\to$ **Horizontale Starrkörpermode mit Null-Eigenwert in der freien Teilmatrix**
* *(Überhang-Distraktor)* $\to$ Statische Überbestimmtheit durch Einbau eines diagonalen Auskreuzungsstabs
* *(Überhang-Distraktor)* $\to$ Vorzeichenumkehr durch Vertauschen von Start- und Endknoten eines Stabs

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Große Penalty-Zahlen verschlechtern die Kondition massiv, reine Zeilen-Modifikationen verletzen $\mathbf{K}=\mathbf{K}^\top$, fehlendes `+=` löscht Nachbarbeiträge und nur zwei Y-Loslager ($r=2<3$) belassen eine ungesperrte X-Starrkörperbewegung.

---

## Frage 6 [Q03_T05_Q6]: 3D-Matrixalgebra: Reihenfolge von Translation und Rotation ($\mathbf{T}\cdot\mathbf{R} \neq \mathbf{R}\cdot\mathbf{T}$) *(multichoice, 1.0 Pkt.)*

Ein Roboterarm soll zum Gelenkpunkt `(1.0, 0, 0)` verschoben und dort um `45°` um seine lokale Y-Achse geschwenkt werden. Warum liefert `gl.Rotate(45, 0, 1, 0)` vor `gl.Translate(1, 0, 0)` eine völlig andere Pose als die umgekehrte Aufrufreihenfolge?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Da OpenGL jeden Aufruf rechts auf die Matrix multipliziert, schwenkt Rotate vor Translate das Bauteil auf einer Kreisbahn um den Ursprung.
  * *Feedback:* Exakt! Der zuletzt aufgerufene Befehl steht ganz rechts und wirkt zuerst auf lokale Punkte; erst Translate(1,0,0), dann Rotate(45) dreht am Gelenk.
* [ ] (0%) Da gl.Rotate die aktuelle Basis im Speicher transponiert, verschiebt jedes nachfolgende gl.Translate das Bauteil entlang der negativen Z-Achse.
  * *Feedback:* Falsch. gl.Rotate multipliziert eine reguläre Drehmatrix rechts auf den Stack; der Effekt entsteht allein durch die Nichtkommutativität der Matrizen.
* [ ] (0%) Da OpenGL Winkel intern im Bogenmaß verwaltet, skaliert ein vorangestelltes gl.Rotate die anschließenden Gelenkabstände mit dem Faktor Pi.
  * *Feedback:* Falsch. gl.Rotate verarbeitet Winkelangaben direkt in Grad und verändert die Längenmaßstäbe nachfolgender Translationsmatrizen nicht.
* [ ] (0%) Da eine Drehung die Homogen-Koordinate w der Modellmatrix ändert, verschiebt ein nachfolgendes gl.Translate mit der perspektivischen Tiefenkomponente.
  * *Feedback:* Falsch. Sowohl Translation als auch Rotation lassen die vierte Zeile `(0, 0, 0, 1)` der ModelView-Matrix unverändert erhalten.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Matrixmultiplikation ist nicht kommutativ ($\mathbf{T}\cdot\mathbf{R} \neq \mathbf{R}\cdot\mathbf{T}$). Weil OpenGL Transformationen rechts an die aktive Matrix anhängt, greift der **letzte** Befehl vor dem Zeichnen zuerst an den lokalen Koordinaten des Bauteils an.

---

## Frage 7 [Q03_T05_Q7]: C#-Code-Diagnose: Parallele Simulation mit GUI-Fortschrittsanzeige *(multichoice, 1.0 Pkt.)*

Ein Entwickler lagert eine Berechnung auf `8` CPU-Kerne aus und aktualisiert die Oberfläche aus der Schleife heraus. Statt einer Beschleunigung läuft das Programm deutlich langsamer als mit einem einzigen Kern:

```csharp
var opts = new ParallelOptions { MaxDegreeOfParallelism = 8 };
Parallel.For(0, 100_000, opts, i =>
{
    double energy = ComputeParticleStep(i);
    Dispatcher.Invoke(() =>
    {
        SimProgressBar.Value = i;
        TxtEnergy.Text = $"{energy:F2}";
    });
});
```

Welche exakte Ursache führt in diesem Code zum massiven Leistungseinbruch?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Dispatcher.Invoke blockiert jeden Worker-Thread synchron bis der einzige UI-Thread das Update gezeichnet hat und serialisiert alle Kerne.
  * *Feedback:* Richtig! Statt parallel zu rechnen, warten alle acht Worker permanent an der zentralen Message-Queue des STA-UI-Threads auf Abarbeitung.
* [ ] (0%) Die String-Formatierung innerhalb des Lambda-Ausdrucks verhindert jede Registeroptimierung durch den C#-JIT und verlagert alle Daten auf die Festplatte.
  * *Feedback:* Falsch. String-Allokationen erzeugen zwar Garbage-Collection-Last, aber den extremen Stillstand verursacht das hunderttausendfache synchrone Blockieren am Dispatcher.
* [ ] (0%) ParallelOptions mit acht Threads aktiviert implizit für jede UI-Bindung einen gegenseitigen Lock über alle acht Kerne des ThreadPools hinweg.
  * *Feedback:* Falsch. ParallelOptions steuert nur den Parallelitätsgrad; die Serialisierung entsteht direkt durch die hunderttausend synchronen Dispatcher.Invoke-Aufrufe.
* [ ] (0%) Bei jedem Schreibzugriff auf SimProgressBar.Value verwirft WPF den gesamten OpenGL-Kontext und erzwingt ein erneutes Laden aller Matrizen im Frame.
  * *Feedback:* Falsch. WPF-Property-Änderungen setzen keinen OpenGL-Kontext zurück; der Engpass ist die synchrone Synchronisation über die UI-Warteschlange.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Synchrones `Dispatcher.Invoke` innerhalb einer feingranularen `Parallel.For`-Schleife zwingt jeden Worker-Thread in einen teuren synchronen Kontextwechsel auf den einzelnen STA-UI-Thread. Die saubere Lösung kombiniert `Task.Run` mit gedrosseltem `IProgress<T>.Report(...)`.

---

## Frage 8 [Q03_T05_Q8]: Systemanalyse: Normalkraft-Konvention, Gleichgewicht & Überbestimmtheit (Kapitel 07) *(multichoice, 1.0 Pkt.)*

Welche **zwei** Aussagen zu Vorzeichenkonventionen, statischer Bestimmtheit und globaler Verifikation elastischer Fachwerke sind fachlich zutreffend?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Eine positive Normalkraft N > 0 entspricht einer Zugbeanspruchung, während im statischen Gleichgewicht Summe(F_ext) + Summe(F_Lager) gegen Null strebt.
  * *Feedback:* Richtig! Positives DeltaL bedeutet Zug (N > 0), negatives Druck (N < 0), und nach Cholesky muss Summe(F_ext + F_reac) im Toleranzbereich < 1e-8 N liegen.
* [x] **(50%)** Statisch überbestimmte Fachwerke sind im idealen Modell A*s = b unterbestimmt, liefern über elastische Steifigkeiten E*A/L aber eine eindeutige SPD-Lösung.
  * *Feedback:* Richtig! Die elastische Verträglichkeit verknüpft Kräfte mit Knotenverschiebungen, sodass auch mehrfach überkreuzte Tragwerke eindeutig lösbar sind.
* [ ] (-50%) Eine negative Stabnormalkraft N < 0 belegt unmittelbar eine Überschreitung der Euler-Knicklast und macht das Gleichungssystem K_ff singulär.
  * *Feedback:* Falsch. N < 0 kennzeichnet zunächst lediglich Druckbeanspruchung; erst |N| >= N_knick beschreibt Knickversagen im Post-Processing.
* [ ] (-50%) In einer gültigen FEM-Lösung gleicht die euklidische Norm aller Knotenverschiebungen u betragsmäßig der Summe der eingeleiteten Knotenlasten f.
  * *Feedback:* Falsch. Verschiebungen (m) und Kräfte (N) besitzen unterschiedliche Einheiten; das Gleichgewicht verknüpft nur äußere Kräfte mit Auflagerreaktionen.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** In der FEM markiert $N > 0$ Zug und $N < 0$ Druck, `IsEquilibriumSatisfied` prüft $|\sum F_x| < 10^{-8} \land |\sum F_y| < 10^{-8}\,\text{N}$, und statisch überbestimmte Tragwerke werden über die elastische Steifigkeit $k = E\cdot A/L$ eindeutig gelöst.

---
