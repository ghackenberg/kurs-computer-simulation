# Quiz 03 - Test 05 (Prüfungstest): FEM-Elementmatrix, Amdahl-Kernzahl & SCARA-Weltkoordinaten

**Test-ID:** `Test_05_Pruefung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_05_Pruefung`  
**Status:** 🔴 Prüfungstest (Klausurpool)

---

## Frage 1 [Q03_T05_Q1]: 2D-FEM-Elementsteifigkeit: Matrixeintrag und axiale Stabnormalkraft *(cloze, 2.0 Pkt.)*

Ein 2D-Fachwerkstab besitzt den Neigungswinkel $\alpha = 60^\circ$ ($\cos 60^\circ = 0{,}5$, $\sin 60^\circ \approx 0{,}8660$) sowie eine axiale Federsteifigkeit von $k = \frac{E \cdot A}{L} = 20\,\text{MN/m}$. Im globalen Lösungsvektor ist Knoten $1$ unverschoben ($\vec{u}_1 = (0;\; 0)^\top$), während sich Knoten $2$ horizontal um $\vec{u}_2 = (1{,}0\,\text{mm};\; 0\,\text{mm})^\top$ verschiebt.

**a)** Berechnen Sie den ersten Hauptdiagonaleintrag $K_e[0,0]$ der $4 \times 4$-Elementsteifigkeitsmatrix in **Meganewton pro Meter ($\text{MN/m}$)**: {1:NUMERICAL:=5.0:0.1#Exakt! Mit c = cos(60 Grad) = 0.5 gilt K_e[0,0] = k * c^2 = 20 * 0.25 = 5.0 MN/m.~%50%15.0:0.1#Teilpunkte - 15.0 MN/m nutzt sin^2(60 Grad) = 0.75 statt cos^2(60 Grad) = 0.25.~%50%10.0:0.1#Teilpunkte - Sie haben k * cos(60 Grad) = 10.0 gerechnet statt cos(60 Grad) zu quadrieren.}

**b)** Berechnen Sie die resultierende axiale Stabnormalkraft $N$ in **Kilonewton ($\text{kN}$)**: {1:NUMERICAL:=10.0:0.1#Richtig! DeltaL = 0.5 * 1.0 mm = 0.5 mm = 0.0005 m; N = 20e6 * 0.0005 = 10000 N = 10.0 kN.~%50%20.0:0.1#Teilpunkte - 20.0 kN vergisst die Projektion c = 0.5 auf die Stabachse.~%50%17.32:0.2#Teilpunkte - Sie haben mit sin(60 Grad) statt cos(60 Grad) auf die horizontale Verschiebung projiziert.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Matrixeintrag $K_e[0,0]$:** Mit $c = \cos(60^\circ) = 0{,}5$ beträgt der erste Eintrag der $4 \times 4$-Elementmatrix $K_e[0,0] = k \cdot c^2 = 20\,\text{MN/m} \cdot 0{,}5^2 = 5{,}0\,\text{MN/m}$.

  * **Stabnormalkraft $N$:** Die Längenänderung entlang der Stabachse ist $\Delta L = c(u_{x2} - u_{x1}) + s(u_{y2} - u_{y1}) = 0{,}5 \cdot 1{,}0\,\text{mm} + 0 = 0{,}5\,\text{mm} = 5{,}0 \cdot 10^{-4}\,\text{m}$. Daraus folgt $N = k \cdot \Delta L = 20 \cdot 10^6\,\text{N/m} \cdot 5{,}0 \cdot 10^{-4}\,\text{m} = 10\,000\,\text{N} = 10{,}0\,\text{kN}$.

---

## Frage 2 [Q03_T05_Q2]: Amdahlsches Gesetz (Inversion): Erforderliche CPU-Kerne für Ziel-Speedup bestimmen *(numerical, 1.5 Pkt.)*

Eine Parameterstudie besitzt einen zwingend seriellen Programmanteil von $s = 0{,}10$ ($10\,\%$), während die übrigen $90\,\%$ ohne Overhead auf beliebig viele CPU-Kerne verteilt werden können.

Wie viele identische Prozessorkerne $p$ werden nach dem Amdahlschen Gesetz **mindestens** benötigt, um exakt einen Gesamt-Speedup von $S(p) = 4{,}0$ zu erreichen?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `6` (± `0.05`) → 100%:** Exakt! Aus 1 / (0.10 + 0.90/p) = 4.0 folgt 0.90/p = 0.25 - 0.10 = 0.15 und damit p = 6 Kerne.
* **Wert `4` (± `0.05`) → 50%:** Teilpunkte: Bei 4 Kernen wäre S(4) = 4.0 nur ohne seriellen Anteil (s = 0) möglich; mit s = 0.10 ergibt sich S(4) = 3.08.
* **Wert `5` (± `0.05`) → 50%:** Teilpunkte: Bei p = 5 Kernen beträgt S(5) = 1 / 0.28 = 3.57 und verfehlt das Ziel von 4.0 knapp.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Einsetzen in das Amdahlsche Gesetz liefert $\frac{1}{0{,}10 + \frac{0{,}90}{p}} = 4{,}0 \implies 0{,}10 + \frac{0{,}90}{p} = \frac{1}{4{,}0} = 0{,}25$. Umstellen ergibt $\frac{0{,}90}{p} = 0{,}15 \implies p = \frac{0{,}90}{0{,}15} = 6$ Prozessorkerne.

---

## Frage 3 [Q03_T05_Q3]: C#-Code-Tracing: Weltkoordinate eines SCARA-Szenengraphen *(numerical, 1.5 Pkt.)*

In einem `SceneGraph3D`-Szenengraphen werden drei Knoten hierarchisch verschachtelt (`root -> arm1 -> arm2 -> pinole`), wobei im rechtshändigen OpenGL-System positive Rotationen um `+Y` die `+X`-Achse nach `-Z` drehen:

```csharp
var root = new SceneNode("Root");
var arm1 = new SceneNode("Arm1") { Ty = 0.5f, Ry = 90.0f };
var arm2 = new SceneNode("Arm2") { Tx = 1.0f, Ry = 0.0f };
var pinole = new SceneNode("Pinole") { Tx = 0.8f, Ty = -0.2f };

root.AddChild(arm1);
arm1.AddChild(arm2);
arm2.AddChild(pinole);

float worldZ = pinole.GetWorldPosition().Z;
```

Welchen exakten numerischen Wert (in Metern) besitzt die Variable `worldZ`?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `-1.8` (± `0.02`) → 100%:** Richtig! Durch arm1.Ry = 90 Grad zeigt die gesamte X-Auslage (1.0 + 0.8 = 1.8 m) in Richtung -Z, also worldZ = -1.8 m.
* **Wert `1.8` (± `0.02`) → 50%:** Teilpunkte: Betrag korrekt, aber Vorzeichenfehler! Eine Drehung +90 Grad um +Y dreht +X auf -Z, nicht auf +Z.
* **Wert `-0.8` (± `0.02`) → 50%:** Teilpunkte: Sie haben nur pinole.Tx = 0.8 m berücksichtigt und den Elternversatz arm2.Tx = 1.0 m vergessen.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Im lokalen Koordinatensystem von `arm1` summieren sich die beiden Verschiebungen entlang `+X` auf $1{,}0\,\text{m} + 0{,}8\,\text{m} = 1{,}8\,\text{m}$. Da `arm1` um `Ry = +90°` um `+Y` gedreht ist, wird diese lokale `+X`-Richtung im Weltkoordinatensystem auf `-Z` abgebildet: `worldZ = -1.8 m`.

---

## Frage 4 [Q03_T05_Q4]: C#-Code-Lückentext: Kugelkoordinaten in `OrbitCamera.GetEyePosition` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie die Umrechnung von Kugelkoordinaten (`_azimuthDeg`, `_elevationDeg`, `_distance`) in kartesische Kamerakoordinaten innerhalb von `OrbitCamera.GetEyePosition()`:

```csharp
double thetaRad = _azimuthDeg * Math.PI / 180.0;
double phiRad = _elevationDeg * Math.PI / 180.0;

double eyeX = LookAtX + _distance * Math.Cos(phiRad) * Math.[[1]](thetaRad);
double eyeY = LookAtY + _distance * Math.[[2]](phiRad);
double eyeZ = LookAtZ + _distance * Math.[[3]](phiRad) * Math.Cos(thetaRad);
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `Sin`
* `[[2]]` (Gruppe 2): `Sin`
* `[[3]]` (Gruppe 3): `Cos`
* `[[4]]` (Gruppe 1): `Cos`
* `[[5]]` (Gruppe 1): `Tan`
* `[[6]]` (Gruppe 2): `Cos`
* `[[7]]` (Gruppe 2): `Clamp`
* `[[8]]` (Gruppe 3): `Sin`
* `[[9]]` (Gruppe 3): `Atan2`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** Die vertikale Höhe folgt aus `Math.Sin(phiRad)`. In der horizontalen `XZ`-Ebene projiziert `Math.Cos(phiRad)` den Radius auf die Grundebene, während der Azimut `thetaRad` bei `0°` nach `+Z` (`Math.Cos(thetaRad)`) und bei `90°` nach `+X` (`Math.Sin(thetaRad)`) zeigt.

---

## Frage 5 [Q03_T05_Q5]: Konzept-Zuordnung: Typische Fehler beim Aufbau statischer FEM-Systeme *(matching, 1.0 Pkt.)*

Ordnen Sie den vier Fehlermustern in der Implementierung eines 2D-FEM-Fachwerklösers jeweils ihre exakte mathematische oder numerische Auswirkung zu (beachten Sie zwei Überhang-Distraktoren).

**Zuordnungspaare & Überhang-Distraktoren (`matching`):**
* Addieren einer riesigen Strafzahl `1e19` auf die Diagonale des gelagerten DOFs (Penalty-Trick) $\to$ **Extreme Konditionszahl und Stellenauslöschung in 64-Bit-Gleitkommazahlen**
* Nullsetzen einer Lagerzeile mit `1.0` auf der Diagonale ohne Elimination der zugehörigen Spalte $\to$ **Asymmetrische Steifigkeitsmatrix und sofortiger Abbruch der Cholesky-Zerlegung**
* Zuweisung `kGlobal[r, c] = ke[i, j]` statt `+=` beim Eintragen der Elementmatrizen $\to$ **Überschreiben vorheriger Stabsteifigkeiten an gemeinsam genutzten Knoten**
* Komplettes Weglassen aller horizontalen X-Auflagerungen in einem 2D-Tragwerk $\to$ **Horizontale Starrkörpermode mit Null-Eigenwert in K_ff und Exception**
* *(Überhang-Distraktor)* $\to$ Automatische Beschleunigung von Math.NET durch ThreadPool-Work-Stealing
* *(Überhang-Distraktor)* $\to$ Vorzeichenumkehr sämtlicher Zug- und Druckspannungen im Plotter

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Penalty-Faktoren verderben die Gleitkomma-Genauigkeit durch Auslöschung, einseitige Zeilen-Hacks brechen die Symmetrie, `=` löscht Nachbareinträge statt Scatter-Add und fehlende X-Lagerung belässt eine Starrkörpermode.

---

## Frage 6 [Q03_T05_Q6]: 3D-Matrixalgebra: Reihenfolge von Translation und Rotation ($\mathbf{T}\cdot\mathbf{R} \neq \mathbf{R}\cdot\mathbf{T}$) *(multichoice, 1.0 Pkt.)*

Ein Roboterarm soll zuerst zum Gelenkpunkt `(1.0, 0, 0)` verschoben und dort um `45°` um seine eigene vertikale Y-Achse geschwenkt werden. Warum liefert `gl.Rotate(45, 0, 1, 0)` vor `gl.Translate(1, 0, 0)` ein völlig anderes Ergebnis als die umgekehrte Reihenfolge?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Weil OpenGL Aufrufe rechts auf die Matrix multipliziert, schwenkt Rotate vor Translate das Bauteil auf einer Kreisbahn um den Weltursprung statt am Gelenk.
  * *Feedback:* Exakt! Der zuletzt aufgerufene Befehl steht ganz rechts und wirkt zuerst auf lokale Punkte; erst Translate(L1), dann Rotate(theta) dreht am Gelenk.
* [ ] (0%) Weil gl.Rotate intern die Skalierung der lokalen Y-Achse auf Null setzt, verschiebt jedes nachfolgende gl.Translate das Objekt immer nur entlang der Z-Achse.
  * *Feedback:* Falsch. Eine Rotation skaliert keine Achsen auf Null; das Problem liegt allein in der Nichtkommutativität der Matrixmultiplikation.
* [ ] (0%) Weil OpenGL Winkel im Bogenmaß statt in Grad erwartet, vergrößert gl.Translate vor einer Drehung die Gelenkkoordinaten pauschal um den Faktor Pi durch 180.
  * *Feedback:* Falsch. gl.Rotate erwartet explizit Winkel in Grad und hat keinen Einfluss auf die Einheiten von nachfolgenden Translate-Befehlen.
* [ ] (0%) Weil jede Matrixmultiplikation automatisch den Z-Buffer überschreibt, verschluckt ein vorheriges gl.Rotate den gesamten Tiefentest beim Zeichnen des Arms.
  * *Feedback:* Falsch. Matrixoperationen verändern nur die ModelView-Matrix und greifen in keiner Weise direkt auf den Depth Buffer zu.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Matrixmultiplikation ist nicht kommutativ ($\mathbf{T}\cdot\mathbf{R} \neq \mathbf{R}\cdot\mathbf{T}$). Da OpenGL Transformationen rechts an die aktuelle Matrix multipliziert, wirkt der **letzte** Transformationsbefehl vor dem Zeichnen zuerst auf die Geometrie.

---

## Frage 7 [Q03_T05_Q7]: C#-Bug-Diagnose: Synchrones `Dispatcher.Invoke` innerhalb von `Parallel.For` *(multichoice, 1.0 Pkt.)*

Ein Studierender parallelisiert eine Berechnung auf 8 CPU-Kernen, meldet den Fortschritt jedoch direkt aus jedem Schleifendurchlauf über den WPF-Dispatcher zurück. Das Programm wird dadurch dramatisch langsamer als ein einzelner Kern:

```csharp
Parallel.For(0, 100_000, i =>
{
    ComputeStep(i);
    Dispatcher.Invoke(() => SimProgressBar.Value = i);
});
```

Welche exakte technische Ursache führt zu diesem massiven Leistungseinbruch?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Dispatcher.Invoke blockiert jeden Worker-Thread synchron bis der einzige UI-Thread das Update gezeichnet hat und serialisiert alle Kerne über die UI-Queue.
  * *Feedback:* Richtig! Statt parallel zu rechnen, warten alle 8 Threads permanent blockiert auf die Abarbeitung einzelner Nachrichten durch den STA-UI-Thread.
* [ ] (0%) Die Methode Dispatcher.Invoke wirft im Hintergrund unbemerkt hunderttausende Exceptions, deren Verarbeitung jeweils fünf Millisekunden Systemzeit verbraucht.
  * *Feedback:* Falsch. Dispatcher.Invoke marshallt regulär ohne Exceptions auf den UI-Thread, verursacht aber extreme Wartezeiten und Serialisierung.
* [ ] (0%) Der .NET-Garbage-Collector leert bei jedem Zugriff auf eine ProgressBar gezwungenermaßen sämtliche Generationen des Heaps und pausiert alle acht Kerne.
  * *Feedback:* Falsch. Der Einbruch entsteht nicht durch den Garbage Collector, sondern durch die synchrone Blockierung an der einen UI-Nachrichtenwarteschlange.
* [ ] (0%) In WPF sperrt jede Zuweisung an SimProgressBar.Value den L1-Cache der Grafikkarte, sodass OpenGL nach jedem einzelnen Partikelschritt neu startet.
  * *Feedback:* Falsch. WPF-Property-Updates sperren keinen GPU-Cache; der Flaschenhals ist das synchrone Warten von Worker-Threads auf den einzigen UI-Dispatcher.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** `Dispatcher.Invoke` im Worker-Loop koppelt Physik an WPF und erzwingt pro Iteration einen teuren synchronen Kontextwechsel. Richtige Architektur nutzt entkoppeltes, per Modulo gedrosseltes `IProgress<T>.Report(...)`.

---

## Frage 8 [Q03_T05_Q8]: Systemanalyse: Normalkraft-Konvention, Gleichgewicht & Überbestimmtheit (Kapitel 07) *(multichoice, 1.0 Pkt.)*

Welche **zwei** Aussagen zu Vorzeichenkonventionen, statischer Bestimmtheit und globaler Verifikation elastischer Fachwerke sind korrekt?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Eine positive Normalkraft N > 0 entspricht einer Verlängerung (Zug), während bei korrekter Lösung Summe(F_ext) + Summe(F_Lager) < 1e-8 N erfüllt ist.
  * *Feedback:* Richtig! Positives DeltaL liefert Zug (N > 0), negatives Druck (N < 0), und im statischen Gleichgewicht heben sich Lasten und Lagerreaktionen auf.
* [x] **(50%)** Statisch überbestimmte Fachwerke scheitern im idealen Gleichungssystem A*s = b, lassen sich über K*u = f mit Elastizität E*A/L aber eindeutig lösen.
  * *Feedback:* Richtig! Die elastische Verträglichkeit über Stabsteifigkeiten liefert auch für überkreuzte Fachwerke eine eindeutige SPD-Matrix K_ff.
* [ ] (-50%) Ein negatives Vorzeichen der Normalkraft N < 0 bedeutet stets eine unzulässige Überschreitung der kritischen Euler-Knicklast und führt zum sofortigen Bruch.
  * *Feedback:* Falsch. N < 0 kennzeichnet zunächst lediglich Druckbeanspruchung; ob Knicken eintritt, entscheidet erst der Vergleich |N| >= N_knick.
* [ ] (-50%) In der Cholesky-Lösung gilt globales Gleichgewicht erst dann als erfüllt, wenn die Summe aller Knotenverschiebungen u exakt den Betrag von F_ext hat.
  * *Feedback:* Falsch. Verschiebungen (in Metern) können physikalisch niemals gleich Kräften (in Newton) sein; das Gleichgewicht prüft nur äußere und Lagerkräfte.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** In der FEM zeigt $N > 0$ Zug und $N < 0$ Druck an, `IsEquilibriumSatisfied` prüft $|\sum F_x| < 10^{-8} \land |\sum F_y| < 10^{-8}\,\text{N}$, und überbestimmte Systeme werden erst dank elastischer Steifigkeiten $k = E\cdot A/L$ eindeutig lösbar.

---
