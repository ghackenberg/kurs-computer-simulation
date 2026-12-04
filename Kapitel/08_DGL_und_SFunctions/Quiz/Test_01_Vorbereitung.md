# Quiz 03 - Test 01 (Vorbereitungstest): 1D-FEM-Kette, Amdahl mit Overhead & OrbitCamera-Tracing

**Test-ID:** `Test_01_Vorbereitung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_01_Vorbereitung`  
**Status:** 🟢 Vorbereitungstest (Freigegeben zum Üben)

---

## Frage 1 [Q03_T01_Q1]: Elastische 1D-Fachwerkkette: Knotenverschiebung und Normalkraftverteilung *(cloze, 2.0 Pkt.)*

Zwei kollineare Stahl-Zugstäbe ($E = 200\,\text{GPa}$) bilden eine gerade 1D-Kette entlang der X-Achse. Stab 1 verbindet den fest eingespannten Knoten $0$ ($x_0 = 0$) mit Knoten $1$ ($x_1 = 2{,}0\,\text{m}$) bei einer Querschnittsfläche von $A_1 = 3{,}0\,\text{cm}^2$. Stab 2 schließt von Knoten $1$ bis zum ebenfalls fest eingespannten Knoten $2$ ($x_2 = 4{,}0\,\text{m}$) mit einer Querschnittsfläche von $A_2 = 1{,}5\,\text{cm}^2$ an ($u_{0x} = u_{2x} = 0$). Am mittleren Knoten $1$ greift eine horizontale Einzellast $F_{1x} = +45\,\text{kN}$ an.

**a)** Berechnen Sie die resultierende horizontale Verschiebung $u_{1x}$ des mittleren Knotens $1$ in **Millimetern ($\text{mm}$)**: {1:NUMERICAL:=1.0:0.02#Exakt! Mit k1 = 30 MN/m und k2 = 15 MN/m wirkt K_ff = k1 + k2 = 45 MN/m, also u1 = 45 kN / 45 MN/m = 1.0 mm.~%50%1.5:0.02#Teilpunkte: 1.5 mm beruecksichtigt nur Stab 1 (45 kN / 30 MN/m) ohne die Parallelschaltung beider Staebe.~%50%0.001:0.0002#Teilpunkte: 0.001 m ist die Knotenverschiebung in Metern statt in Millimetern (1.0 mm).~%50%3.0:0.02#Teilpunkte: 3.0 mm betrachtet nur den weicheren Stab 2 (45 kN / 15 MN/m) statt der gekoppelten Gesamtkette.}

**b)** Berechnen Sie die axiale Normalkraft $N_1$ in **Stab 1** (zwischen Knoten $0$ und $1$) in **Kilonewton ($\text{kN}$)** inklusive Vorzeichen: {1:NUMERICAL:=30.0:0.2#Richtig! Stab 1 wird durch u1 = +1.0 mm gedehnt, sodass N1 = k1 * u1 = 30 MN/m * 0.001 m = +30.0 kN (Zug) entsteht.~%50%-30.0:0.2#Teilpunkte: Betrag korrekt, aber Vorzeichenfehler! Da u1 > u0 gilt, erfährt Stab 1 Zug (N1 > 0).~%50%45.0:0.2#Teilpunkte: 45.0 kN weist die gesamte Knotenkraft Stab 1 zu, ohne den Lastabtrag über Stab 2 (-15 kN Druck) einzurechnen.~%50%15.0:0.2#Teilpunkte: 15.0 kN ist der Betrag der Normalkraft in Stab 2 statt in Stab 1.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Einzelsteifigkeiten:** $k_1 = \frac{2{,}0 \cdot 10^{11}\,\text{N/m}^2 \cdot 3{,}0 \cdot 10^{-4}\,\text{m}^2}{2{,}0\,\text{m}} = 30{,}0\,\text{MN/m}$ und $k_2 = \frac{2{,}0 \cdot 10^{11} \cdot 1{,}5 \cdot 10^{-4}}{2{,}0} = 15{,}0\,\text{MN/m}$.

  * **Knotenverschiebung:** Am gemeinsamen freien Knoten $1$ addieren sich beide Federsteifigkeiten zu $K_{ff} = k_1 + k_2 = 45{,}0\,\text{MN/m}$. Damit folgt $u_{1x} = \frac{F_{1x}}{K_{ff}} = \frac{45\,000\,\text{N}}{45 \cdot 10^6\,\text{N/m}} = 0{,}001\,\text{m} = 1{,}0\,\text{mm}$.

  * **Normalkraft in Stab 1:** $N_1 = k_1 \cdot (u_{1x} - u_{0x}) = 30 \cdot 10^6\,\text{N/m} \cdot 0{,}001\,\text{m} = +30\,000\,\text{N} = +30{,}0\,\text{kN}$ (Stab 2 erhält im Gegenzug $-15{,}0\,\text{kN}$ Druck; Summe $30 - (-15) = 45\,\text{kN}$).

---

## Frage 2 [Q03_T01_Q2]: Amdahlsches Gesetz mit Synchronisations-Overhead: Effektiven Speedup berechnen *(numerical, 1.5 Pkt.)*

Eine Partikelsimulation benötigt auf einem einzelnen Prozessorkern genau $T_1 = 200\,\text{ms}$. Davon entfallen $20\,\%$ ($s = 0{,}20$) auf rein sequentielle Vor- und Nachbereitung. Beim Ausführen auf $p = 4$ CPU-Kernen fällt pro Durchlauf zusätzlich ein konstanter Barrier- und ThreadPool-Overhead von $\Delta T_{\text{sync}} = 20\,\text{ms}$ an.

Berechnen Sie den tatsächlich erreichten **effektiven Speedup** $S_{\text{eff}}(4)$ auf $4$ Kernen.

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `2.0` (± `0.02`) → 100%:** Exakt! Ohne Overhead wäre T_4 = 200 * (0.20 + 0.80 / 4) = 80 ms; mit 20 ms Overhead ergibt sich T_4 = 100 ms und S_eff(4) = 200 / 100 = 2.0.
* **Wert `2.5` (± `0.02`) → 50%:** Teilpunkte: 2.5 ist der theoretische Amdahl-Speedup ohne Berücksichtigung des Synchronisations-Overheads von 20 ms.
* **Wert `0.5` (± `0.02`) → 50%:** Teilpunkte: 0.50 ist das Laufzeitverhältnis T_4 / T_1 (100 ms / 200 ms), gefragt war jedoch dessen Kehrwert S_eff(4).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

1. Idealer Amdahl-Anteil auf $4$ Kernen: $T_{4,\text{ideal}} = T_1 \cdot \left(s + \frac{1 - s}{4}\right) = 200\,\text{ms} \cdot (0{,}20 + 0{,}20) = 80\,\text{ms}$.

2. Gesamtlaufzeit inkl. Synchronisation: $T_{4,\text{eff}} = 80\,\text{ms} + 20\,\text{ms} = 100\,\text{ms} \implies S_{\text{eff}}(4) = \frac{T_1}{T_{4,\text{eff}}} = \frac{200\,\text{ms}}{100\,\text{ms}} = 2{,}0$.

---

## Frage 3 [Q03_T01_Q3]: C#-Code-Tracing: Mehrstufige Kameraschwenk-Schleife (`OrbitCamera`) *(numerical, 1.5 Pkt.)*

Eine `OrbitCamera` durchläuft zwei aufeinanderfolgende Pan-Kommandos bei wechselndem Azimutwinkel mit anschließender Grenzwertkorrektur auf `lookZ`:

```csharp
double lookX = 1.0;
double lookZ = -2.0;
double[] azimuts = { 0.0, 90.0 };
double[] dRight  = { 3.0,  4.0 };

for (int i = 0; i < azimuts.Length; i++)
{
    double th = azimuts[i] * Math.PI / 180.0;
    lookX -= dRight[i] * Math.Cos(th);
    lookZ += dRight[i] * Math.Sin(th);
    if (lookX < 0.0)
        lookZ += 0.5;
}

double result = lookX + lookZ;
```

Welchen exakten numerischen Wert besitzt `result` nach Beendigung der Schleife?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `1.0` (± `0.02`) → 100%:** Richtig! Schritt 0 liefert lookX = -2.0, lookZ = -1.5; Schritt 1 liefert lookX = -2.0, lookZ = 2.5 + 0.5 = 3.0; Summe = -2.0 + 3.0 = 1.0.
* **Wert `0.5` (± `0.02`) → 50%:** Teilpunkte: Die Korrektur if (lookX < 0.0) greift in beiden Schleifendurchläufen und nicht nur einmal (ergäbe -2.0 + 2.5 = 0.5).
* **Wert `0.0` (± `0.02`) → 50%:** Teilpunkte: Sie haben die bedingte Korrektur lookZ += 0.5 vollständig übersehen (-2.0 + 2.0 = 0.0).
* **Wert `6.0` (± `0.02`) → 50%:** Teilpunkte: Vorzeichenfehler bei lookX -= dRight * cos(th); mit positivem Vorzeichen steigt lookX auf 4.0 (4.0 + 2.0 = 6.0).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Iteration $i = 0$ ($\theta = 0^\circ$, $\Delta_{\text{right}} = 3{,}0$):** $\cos(0^\circ) = 1$, $\sin(0^\circ) = 0 \implies$ `lookX = 1.0 - 3.0 = -2.0`, `lookZ = -2.0`. Da `lookX < 0.0` gilt, folgt `lookZ = -1.5`.

  * **Iteration $i = 1$ ($\theta = 90^\circ$, $\Delta_{\text{right}} = 4{,}0$):** $\cos(90^\circ) = 0$, $\sin(90^\circ) = 1 \implies$ `lookX = -2.0`, `lookZ = -1.5 + 4.0 = 2.5`. Erneut ist `lookX < 0.0`, daher `lookZ = 3.0`. Ergebnis: `result = -2.0 + 3.0 = 1.0`.

---

## Frage 4 [Q03_T01_Q4]: C#-Code-Lückentext: Lokale Geometrie-Isolation mit dem Einheitswürfel *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie die Hilfsmethode `RenderArmSegment`, die einen um den Ursprung zentrierten Einheitswürfel (`[-0.5, +0.5]^3`) als Ausleger der Länge `length` entlang der lokalen `+X`-Achse zeichnet, ohne die Matrix für nachfolgende Bauteile zu verändern:

```csharp
public void RenderArmSegment(OpenGL gl, float length, float thickness)
{
    gl.[[1]]();
    gl.[[2]](0.5f * length, 0.0f, 0.0f);
    gl.Scale(length, thickness, thickness);
    DrawUnitCube(gl);
    gl.[[3]]();
}
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `PushMatrix`
* `[[2]]` (Gruppe 2): `Translate`
* `[[3]]` (Gruppe 3): `PopMatrix`
* `[[4]]` (Gruppe 1): `LoadIdentity`
* `[[5]]` (Gruppe 1): `Flush`
* `[[6]]` (Gruppe 2): `Scale`
* `[[7]]` (Gruppe 2): `Normal`
* `[[8]]` (Gruppe 3): `LoadIdentity`
* `[[9]]` (Gruppe 3): `End`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** `gl.PushMatrix()` sichert die aktuelle Knotenmatrix auf dem Stack. Anschließend verschiebt `gl.Translate(0.5f * length, 0.0f, 0.0f)` den Einheitswürfel so, dass ein Ende im Gelenkpunkt `(0, 0, 0)` liegt, während `gl.Scale(length, ...)` auf die Baulänge streckt. `gl.PopMatrix()` stellt abschließend die ursprüngliche Matrix für Geschwister- und Kindknoten wieder her.

---

## Frage 5 [Q03_T01_Q5]: Konzept-Zuordnung: Statik-Problemstellungen & Lösungsverfahren (Kapitel 07) *(matching, 1.0 Pkt.)*

Ordnen Sie den vier konkreten Berechnungsaufgaben aus der Tragwerks- und Roboteranalyse jeweils das passende mathematische Verfahren zu (beachten Sie zwei Überhang-Distraktoren).

**Zuordnungspaare & Überhang-Distraktoren (`matching`):**
* Stabkräfte einer Brücke ohne elastische Dehnung bei statisch bestimmter Lagerung aus Gleichgewichtszeilen bestimmen $\to$ **LU-Zerlegung für quadratische, unsymmetrische Koeffizientenmatrizen**
* Knotenverschiebungen eines mehrfach überkreuzten elastischen Kragträgers nach Abtrennung der Festlager berechnen $\to$ **Cholesky-Faktorisierung auf der reduzierten symmetrisch positiv definiten Teilmatrix**
* Gelenkwinkelkorrekturen für einen Zielpunkt im Inneren des SCARA-Arbeitsraums iterativ bestimmen $\to$ **Newton-Raphson-Verfahren auf der regulären quadratischen Jacobi-Matrix**
* Gelenkwinkelschritt nahe der voll gestreckten SCARA-Grenzlage numerisch stabilisieren $\to$ **Damped Least Squares über gedämpfte Normalengleichungen**
* *(Überhang-Distraktor)* $\to$ Damped Least Squares für lineare Stabtragwerke ohne Konvergenzprobleme
* *(Überhang-Distraktor)* $\to$ Direktes Invertieren der ungelagerten Systemmatrix vor dem Lagereinbau

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Statisch bestimmte ideale Systeme führen auf unsymmetrische Koeffizientenmatrizen (LU), elastische Fachwerke nach Blockpartitionierung auf SPD-Systeme (Cholesky), nichtlineare Kinematik abseits der Grenzen auf Newton-Raphson und gestreckte Randposen ($\det\mathbf{J} \approx 0$) auf Damped Least Squares.

---

## Frage 6 [Q03_T01_Q6]: 3D-Orbitkamera: Hintergrund der Elevationsbegrenzung *(multichoice, 1.0 Pkt.)*

In `OrbitCamera` wird der Elevationswinkel `ElevationDeg` intern auf das Intervall `[-85.0, +85.0]` Grad begrenzt, während `gl.LookAt` den festen Welt-Up-Vektor `(0, 1, 0)` verwendet. Welcher mathematische Effekt tritt auf, wenn auf diese Begrenzung verzichtet wird und der Nutzer genau `+90°` erreicht?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Der Blickvektor verläuft kollinear zum festen Welt-Up-Vektor, wodurch das Kreuzprodukt der Seitenachse kollabiert.
  * *Feedback:* Richtig! `gl.LookAt` bildet die lokale Kamera-Rechtsachse über das Kreuzprodukt f x e_up; bei parallelen Vektoren wird es null und die View-Matrix springt unkontrolliert.
* [ ] (0%) Die zNear-Clipping-Ebene schneidet ab exakt 90 Grad den Zielpunkt LookAt, weshalb die Geometrie abgeschnitten wird.
  * *Feedback:* Falsch. Die Clipping-Ebenen zNear und zFar beziehen sich auf den radialen Abstand entlang der Blickachse, unabhängig von der Elevation.
* [ ] (0%) Der modulo-basierte Azimut-Wrap auf 360 Grad kehrt bei 90 Grad das Vorzeichen von zEye in der View-Matrix um.
  * *Feedback:* Falsch. Der Azimutwinkel steuert die Rotation in der XZ-Ebene unabhängig vom Polabstand phi und erzeugt keinen Vorzeichenwechsel bei 90 Grad.
* [ ] (0%) Die Normalenvektoren im Phong-Modell wechseln in der Kameratransformation ihr Vorzeichen und verdunkeln die Szene.
  * *Feedback:* Falsch. Eine View-Drehung erhält die Determinante +1 einer reinen Rotation und invertiert weder Oberflächennormalen noch die Lichtrichtung.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Für den Aufbau der orthonormalen Kamerabasis berechnet `gl.LookAt` die seitliche X-Achse der Kamera als $\vec{s} = \vec{f} \times \vec{e}_{\text{up}}$. Im Zenit ($\phi = +90^\circ$) und Nadir ($\phi = -90^\circ$) stehen Blickrichtung $\vec{f}$ und Welt-Up-Vektor $\vec{e}_{\text{up}} = (0, 1, 0)^\top$ parallel, sodass $\vec{s} = \vec{0}$ entsteht (Pol-Singularität / Gimbal Lock).

---

## Frage 7 [Q03_T01_Q7]: C#-Code-Diagnose: Parallele Zählerschleife mit inkonsistentem Ergebnis *(multichoice, 1.0 Pkt.)*

Ein Simulationsskript prüft $10\,000$ deterministisch erzeugte Geometrievarianten parallel auf Maßhaltigkeit:

```csharp
var opts = new ParallelOptions { MaxDegreeOfParallelism = 4 };
int validCount = 0;

Parallel.For(0, 10_000, opts, i =>
{
    bool ok = IsWithinTolerance(i);
    if (ok)
        validCount++;
});
```

Obwohl `IsWithinTolerance(i)` deterministisch arbeitet, liefert `validCount` bei wiederholten Programmläufen schwankende, zu kleine Ganzzahlen. Welche Ursache erklärt dieses Verhalten?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Das Inkrement zerfällt in Lesen, Addieren und Zurückschreiben, wodurch sich parallele Threads gegenseitig überschreiben.
  * *Feedback:* Exakt! Bei dieser klassischen Race Condition (Lost Update) überschreiben Threads zwischendurch geänderte Zählerstände mit veralteten Summen.
* [ ] (0%) Die vier Einträge des ParallelOptions-Objekts teilen sich eine gemeinsame Cache-Line und blockieren damit die Zählervariable.
  * *Feedback:* Falsch. False Sharing verlangsamt lediglich den Durchsatz durch Cache-Kohärenzverkehr, verfälscht aber niemals die korrekte Endsumme.
* [ ] (0%) Der Lambda-Ausdruck erfasst validCount zu Beginn als lokale Wertkopie, sodass jeder Thread nur sein eigenes Objekt erhöht.
  * *Feedback:* Falsch. C# erfasst geschlossene lokale Variablen über eine gemeinsame Referenzklasse im Heap, sodass alle Threads auf dasselbe Feld zugreifen.
* [ ] (0%) Die Parallel.For-Schleife bricht nach Ablauf eines festen ThreadPool-Zeitbudgets ab und überspringt restliche Iterationen.
  * *Feedback:* Falsch. Parallel.For wartet ohne Timeout bis zur vollständigen Bearbeitung sämtlicher Indizes von 0 bis 9999.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** `validCount++` ist keine atomare CPU-Anweisung, sondern eine dreistufige Read-Modify-Write-Folge (*Lost Update*). Korrekte Abhilfe schaffen `Interlocked.Increment(ref validCount)` oder noch schneller eine thread-lokale Partitionssumme mit abschließendem `Interlocked.Add`.

---

## Frage 8 [Q03_T01_Q8]: Systemanalyse: 2D- vs. 3D-FEM-Fachwerke, Starrkörpermoden & Cholesky *(multichoice, 1.0 Pkt.)*

Welche **zwei** Aussagen zu statischen 2D- und 3D-FEM-Fachwerken sowie den mathematischen Voraussetzungen der Cholesky-Zerlegung treffen zu?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Während ein ungelagertes 2D-Fachwerk 3 Starrkörpermoden aufweist, erfordert ein 3D-Modell die Sperrung von 6 Moden.
  * *Feedback:* Richtig! In 2D bestehen 2 Translationen plus 1 Rotation (2N = M + r), im 3D-Raum dagegen 3 Translationen plus 3 Rotationen (3N = M + r).
* [x] **(50%)** Nach sauberer Blockpartitionierung ist K_ff bei statisch stabiler Lagerung symmetrisch positiv definit und direkt lösbar.
  * *Feedback:* Richtig! Jede Auslenkung u_f != 0 erzeugt positive elastische Formänderungsenergie, sodass alle Eigenwerte strikt größer Null sind.
* [ ] (-50%) Bereits die ungelagerte Gesamtsteifigkeitsmatrix K besitzt strikt positive Eigenwerte und ist direkt regulär invertierbar.
  * *Feedback:* Falsch. Ohne Auflager erlauben Starrkörperbewegungen Verschiebungen ohne Stabdehnung, weshalb K singulär (nur positiv semidefinit) ist.
* [ ] (-50%) Das topologische Abzählkriterium 2N = M + r hängt direkt von den Beträgen der äußeren Knotenkraftkomponenten im Lastvektor ab.
  * *Feedback:* Falsch. Statische Bestimmtheit ist rein geometrisch-topologisch über Knoten N, Stäbe M und Lagerreaktionen r unabhängig vom Lastvektor f definiert.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Eine erfolgreiche Cholesky-Faktorisierung $\mathbf{K}_{ff} = \mathbf{L}\mathbf{L}^\top$ erfordert die Sperrung sämtlicher Starrkörpermoden (3 in 2D, 6 in 3D) ohne innere kinematische Mechanismen.
