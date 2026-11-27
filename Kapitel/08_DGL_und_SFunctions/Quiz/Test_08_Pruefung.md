# Quiz 03 - Test 08 (Prüfungstest): OrbitCamera-Höhe, 2-Stab-Knoten & TPL-Strategien

**Test-ID:** `Test_08_Pruefung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_08_Pruefung`  
**Status:** 🔴 Prüfungstest (Klausurpool)

---

## Frage 1 [Q03_T08_Q1]: 3D-Orbitkamera: Globale Augenhöhe und Zielpunkt-Panning *(cloze, 2.0 Pkt.)*

Eine `OrbitCamera` blickt auf den Zielpunkt `LookAt = (0.0; 1.0; 0.0)` mit dem Kameraabstand $r = 12{,}0\,\text{m}$ und dem Elevationswinkel $\phi = +30^\circ$ ($\sin 30^\circ = 0{,}5$). Unmittelbar danach wird die Methode `Pan(deltaRight: 2.0, deltaUp: -1.5)` genau einmal ausgeführt.

**a)** Berechnen Sie die vertikale Augenkoordinate $y_{\text{eye}}$ der Kamera **vor** dem Pan-Aufruf in **Metern**: {1:NUMERICAL:=7.0:0.05#Exakt! y_eye = LookAtY + r * sin(30 Grad) = 1.0 + 12.0 * 0.5 = 7.0 m.~%50%6.0:0.05#Teilpunkte - 6.0 m vergisst die Addition des Zielpunkts LookAtY = 1.0 m.~%50%11.39:0.1#Teilpunkte - Sie haben cos(30 Grad) statt sin(30 Grad) für die vertikale Y-Komponente verwendet.}

**b)** Welchen numerischen Wert (in **Metern**) besitzt die Zielpunktkoordinate `LookAtY` **nach** dem Aufruf `Pan(2.0, -1.5)`? {1:NUMERICAL:=-0.5:0.02#Richtig! LookAtY = 1.0 + (-1.5) = -0.5 m.~%50%2.5:0.02#Teilpunkte - Vorzeichenfehler beim Panning (-= statt += deltaUp).~%50%-1.5:0.02#Teilpunkte - Sie haben deltaUp = -1.5 direkt zugewiesen statt auf LookAtY = 1.0 aufzuaddieren.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Augenkoordinate $y_{\text{eye}}$:** Aus den Kugelkoordinaten folgt $y_{\text{eye}} = y_{\text{look}} + r \cdot \sin\phi = 1{,}0\,\text{m} + 12{,}0\,\text{m} \cdot 0{,}5 = 7{,}0\,\text{m}$.

  * **Zielpunkt nach `Pan`:** Die vertikale Schwenkkomponente wirkt direkt additiv auf die Welt-Y-Achse: `LookAtY += deltaUp` $\implies 1{,}0 + (-1{,}5) = -0{,}5\,\text{m}$.

---

## Frage 2 [Q03_T08_Q2]: 2D-FEM-Knotengleichgewicht: Zwei orthogonale Stäbe unter Horizontallast *(numerical, 1.5 Pkt.)*

An einem frei beweglichen Knoten $2$ eines 2D-Fachwerks treffen zwei Stäbe gleicher axialer Federsteifigkeit $k = \frac{E \cdot A}{L} = 10\,\text{MN/m}$ zusammen: Stab 1 führt horizontal ($\alpha_1 = 0^\circ$) zum Festlagerknoten $0$, Stab 2 verläuft vertikal ($\alpha_2 = 90^\circ$) zum Festlagerknoten $1$. Auf Knoten $2$ wirkt eine rein horizontale äußere Kraft von $F_x = +40\,\text{kN}$ ($F_y = 0\,\text{kN}$).

Berechnen Sie die resultierende horizontale Knotenverschiebung $u_{x2}$ in **Millimetern ($\text{mm}$)**.

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `4.0` (± `0.05`) → 100%:** Exakt! Der vertikale Stab trägt bei 90 Grad in X-Richtung nichts bei (cos(90°) = 0), sodass K_ff[0,0] = 10 MN/m und u_x2 = 40 kN / 10 MN/m = 4.0 mm gilt.
* **Wert `0.004` (± `0.0005`) → 50%:** Teilpunkte: 0.004 m ist die Verschiebung in Metern statt in Millimetern (4.0 mm).
* **Wert `2.0` (± `0.05`) → 50%:** Teilpunkte: Sie haben beide Stäbe mit 2 * 10 = 20 MN/m in X-Richtung gezählt, obwohl der vertikale Stab senkrecht zu F_x steht.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Nach der Transformation liefern Stab 1 ($c=1, s=0$) den X-Beitrag $k \cdot 1^2 = 10\,\text{MN/m}$ und Stab 2 ($c=0, s=1$) den X-Beitrag $k \cdot 0^2 = 0$ sowie den Y-Beitrag $10\,\text{MN/m}$. Damit ist $\mathbf{K}_{ff} = \text{diag}(10;\; 10)\,\text{MN/m}$ entkoppelt, woraus $u_{x2} = \frac{40\,000\,\text{N}}{10 \cdot 10^6\,\text{N/m}} = 0{,}004\,\text{m} = 4{,}0\,\text{mm}$ folgt.

---

## Frage 3 [Q03_T08_Q3]: C#-Code-Tracing: Seriellen Programmanteil in `ParallelRunner` bestimmen *(numerical, 1.5 Pkt.)*

Ein Skalierungstest auf einem Kern (`t1`) und auf vier Kernen (`p = 4`) liefert folgende Laufzeitmessung, aus der der serielle Anteil in Prozent bestimmt wird:

```csharp
double t1 = 160.0; // ms auf 1 Kern
double tp = 55.0;  // ms auf 4 Kernen
int p = 4;
double speedup = t1 / tp;
double s = (1.0 / speedup - 1.0 / p) / (1.0 - 1.0 / p);
double sPercent = Math.Clamp(s, 0.0, 1.0) * 100.0;
```

Welchen exakten numerischen Wert (in Prozent) besitzt die Variable `sPercent` nach Ausführung?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `12.5` (± `0.1`) → 100%:** Richtig! 1/speedup = 55/160 = 0.34375; (0.34375 - 0.25) / 0.75 = 0.09375 / 0.75 = 0.125 -> 12.5 %.
* **Wert `0.125` (± `0.005`) → 50%:** Teilpunkte: 0.125 ist der serielle Anteil s als Dezimalzahl statt als Prozentwert (12.5 %).
* **Wert `9.375` (± `0.1`) → 50%:** Teilpunkte: Sie haben den Zähler (0.34375 - 0.25) mit 100 multipliziert, aber die Division durch (1 - 1/p) = 0.75 ausgelassen.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Aus $\frac{1}{\text{speedup}} = \frac{t_p}{t_1} = \frac{55}{160} = 0{,}34375$ und $\frac{1}{p} = 0{,}25$ ergibt sich $s = \frac{0{,}34375 - 0{,}25}{0{,}75} = \frac{0{,}09375}{0{,}75} = 0{,}125$, also `sPercent = 12.5`.

---

## Frage 4 [Q03_T08_Q4]: C#-Code-Lückentext: Scatter-Add-Assemblierung in `GlobalStiffnessMatrix` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie die Methode `AssembleGlobalMatrix()`, welche alle $4 \times 4$-Elementsteifigkeitsmatrizen eines 2D-Fachwerks korrekt in die globale Systemmatrix einträgt:

```csharp
var kGlobal = new [[1]](TotalDofs, TotalDofs);
foreach (var elem in Elements)
{
    var ke = elem.ComputeElementStiffnessMatrix();
    int[] dofs = { elem.Node1.DofX, elem.Node1.DofY, elem.Node2.[[2]], elem.Node2.DofY };

    for (int r = 0; r < 4; r++)
        for (int c = 0; c < 4; c++)
            kGlobal[dofs[r], dofs[c]] [[3]] ke[r, c];
}
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `DenseMatrix`
* `[[2]]` (Gruppe 2): `DofX`
* `[[3]]` (Gruppe 3): `+=`
* `[[4]]` (Gruppe 1): `DenseVector`
* `[[5]]` (Gruppe 1): `TrussElement`
* `[[6]]` (Gruppe 2): `TotalDofs`
* `[[7]]` (Gruppe 2): `Id`
* `[[8]]` (Gruppe 3): `=`
* `[[9]]` (Gruppe 3): `-=`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** `DenseMatrix(TotalDofs, TotalDofs)` legt die $2N \times 2N$-Matrix an. Der Indexvektor `dofs` ordnet den 4 lokalen Freiheitsgraden die globalen Spalten/Zeilen (`Node2.DofX` als dritten Eintrag) zu, und `+=` addiert die Beiträge mehrerer Stäbe am selben Knoten korrekt auf.

---

## Frage 5 [Q03_T08_Q5]: Konzept-Zuordnung: Parallelisierungs-Strategien mit TPL (Kapitel 06) *(matching, 1.0 Pkt.)*

Ordnen Sie den vier typischen Aufgabenstellungen in parallelen Simulationen jeweils die passende threadsichere TPL- bzw. .NET-Strategie zu (beachten Sie zwei Überhang-Distraktoren).

**Zuordnungspaare & Überhang-Distraktoren (`matching`):**
* Unabhängige Ergebnistupel ohne feste Reihenfolge parallel einsammeln $\to$ **ConcurrentBag<T> für threadsicheres Einfügen statt List<T>**
* Zähler oder Summen aus Partitionen ohne Cache-Line-Ping-Pong aggregieren $\to$ **Lokale Stack-Variable je Partition mit abschließendem Interlocked.Add**
* Partikelpositionen lesen während alle Nachbarn neue Werte schreiben $\to$ **Double-Buffering über getrenntes Lese- und Schreib-Array**
* Reproduzierbare Zufallszahlen innerhalb paralleler Worker-Threads erzeugen $\to$ **ThreadLocal<Random> mit eindeutigem Seed je Worker-Thread**
* *(Überhang-Distraktor)* $\to$ Sperren per lock (this) in jedem einzelnen Partikelschritt
* *(Überhang-Distraktor)* $\to$ Aufruf von Thread.Abort() am Ende jeder Parallel.For-Partition

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** `ConcurrentBag<T>` ersetzt unsichere Listen, thread-lokale Variablen plus `Interlocked.Add` vermeiden False Sharing, Double-Buffering verhindert Lese-Schreib-Races und `ThreadLocal<Random>` sichert unabhängige Zufallsströme.

---

## Frage 6 [Q03_T08_Q6]: 3D-Beleuchtung: Phong-Reflexion und `GL_NORMALIZE` nach Skalierung *(multichoice, 1.0 Pkt.)*

Ein Roboterarm wird beim Zeichnen in OpenGL durch `gl.Scale(2.0f, 0.08f, 0.08f)` aus einem Einheitswürfel geformt. Warum muss in der Initialisierung für korrekte Phong-Beleuchtung unbedingt `gl.Enable(OpenGL.GL_NORMALIZE)` aktiv sein?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Ungleichförmiges Skalieren verändert die Länge von Flächennormalen, sodass Skalarprodukte im Phong-Modell ohne Renormierung falsche Helligkeiten liefern.
  * *Feedback:* Exakt! Da diffuse und spekulare Terme Einheitsnormalen (||n|| = 1) voraussetzen, normiert GL_NORMALIZE alle transformierten Normalen automatisch zurück auf Länge 1.
* [ ] (0%) Ohne GL_NORMALIZE schaltet die OpenGL-Pipeline alle Lichtquellen ab GL_LIGHT0 dauerhaft stumm und zeichnet jedes Bauteil vollständig ohne Z-Buffer-Test.
  * *Feedback:* Falsch. Beleuchtung und Tiefentest bleiben aktiv; lediglich die Länge der Normalenvektoren stimmt nach gl.Scale nicht mehr und verfälscht die Schattierung.
* [ ] (0%) Die Konstante GL_NORMALIZE konvertiert alle Winkel des Szenengraphen automatisch von Grad in Bogenmaß bevor sie an gl.Rotate übergeben werden.
  * *Feedback:* Falsch. gl.Rotate erwartet immer Grad; GL_NORMALIZE betrifft ausschließlich die Normierung von Normalenvektoren nach der ModelView-Transformation.
* [ ] (0%) Durch GL_NORMALIZE werden sämtliche Normalen nach gl.Scale pauschal auf den Weltursprung verschoben, wodurch keine spekularen Glanzpunkte mehr entstehen.
  * *Feedback:* Falsch. Normalen sind Richtungsvektoren ohne Ortsanteil; erst durch GL_NORMALIZE bleiben die spekularen und diffusen Glanzwerte physikalisch korrekt.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Das Phong-Beleuchtungsmodell verwendet Skalarprodukte wie $\vec{n} \cdot \vec{l}$ und $\vec{r} \cdot \vec{v}$ unter der Annahme $\|\vec{n}\| = 1$. Eine Skalierung per `gl.Scale` staucht oder streckt jedoch auch die Normalen, was ohne `GL_NORMALIZE` zu übersteuerten oder extrem abgedunkelten Flächen führt.

---

## Frage 7 [Q03_T08_Q7]: C#-Bug-Diagnose: Cholesky-Exception durch fehlende X-Auflagerung *(multichoice, 1.0 Pkt.)*

In einem 2D-Dreiecksfachwerk (`TrussFemSolver`) kommentiert ein Studierender versehentlich die horizontale Auflagerung an Knoten 0 aus:

```csharp
// model.FixDof(n0.DofX);  <-- auskommentiert!
model.FixDof(n0.DofY);
model.FixDof(n1.DofY);
var solution = CholeskySolver.Solve(model);
```

Beim Starten wirft `CholeskySolver.Solve(model)` sofort eine `InvalidOperationException`. Was ist die mathematische Ursache?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Durch die fehlende X-Sperre behält das Fachwerk eine horizontale Starrkörpermode mit Null-Eigenwert, sodass K_ff nicht mehr positiv definit ist.
  * *Feedback:* Richtig! Das gesamte Fachwerk kann sich ohne Dehnung horizontal verschieben (r = 2 statt 3), weshalb Cholesky auf einen Radikanden <= 0 trifft.
* [ ] (0%) Das Weglassen von DofX erzeugt eine rechteckige Matrix K_ff mit ungerader Zeilenzahl, deren Zeilenanzahl nicht mit der Spaltenanzahl übereinstimmt.
  * *Feedback:* Falsch. K_ff bleibt weiterhin quadratisch (4x4 statt 3x3), ist aber wegen der freien Starrkörperverschiebung in X-Richtung singulär.
* [ ] (0%) Math.NET Numerics erlaubt beim Aufruf von FixDof maximal zwei verschiedene Knoten und lehnt alle Modelle mit zwei Loslagern bereits beim Hinzufügen ab.
  * *Feedback:* Falsch. FixDof speichert beliebige Indizes in einem HashSet; der Abbruch tritt erst in Cholesky() auf, weil das statische System kinematisch verschieblich ist.
* [ ] (0%) Ohne FixDof auf DofX bleiben sämtliche Elementsteifigkeiten im Inneren der Matrix negativ, sodass sich alle Werte bei der Assemblierung gegenseitig aufheben.
  * *Feedback:* Falsch. Die Elementmatrizen sind unabhängig von den Auflagern positiv semidefinit; es fehlt lediglich die dritte unabhängige Lagerreaktion gegen horizontales Wegrollen.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Ein 2D-Fachwerk besitzt 3 Starrkörpermoden (Translation in X, Translation in Y, Drehung). Zwei reine Y-Loslager ($r = 2 < 3$) lassen das Fachwerk reibungsfrei in X-Richtung gleiten, sodass $\det\mathbf{K}_{ff} = 0$ wird und `kff.Cholesky()` fehlschlägt.

---

## Frage 8 [Q03_T08_Q8]: Systemanalyse: Amdahl vs. Gustafson, JIT-Warmup und parallele Effizienz (Kapitel 06) *(multichoice, 1.0 Pkt.)*

Welche **zwei** Aussagen zur praktischen Leistungsmessung und Skalierung mehrkerniger Simulationen sind korrekt?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Vor einer Stopwatch-Zeitmessung ist ein JIT-Warmup nötig, da der erste Aufruf noch IL-Kompilierung und ThreadPool-Initialisierung enthält.
  * *Feedback:* Richtig! Ohne Warmup misst man beim ersten Durchlauf teuren JIT-Overhead und verzerrt den Vergleich zwischen sequentiell und parallel.
* [x] **(50%)** Während Amdahl festes Strong Scaling begrenzt, ermöglicht wachsendes Problemvolumen (Weak Scaling nach Gustafson) deutlich höhere Speedups.
  * *Feedback:* Richtig! Wächst die Arbeit pro Kern mit p mit, bleibt der relative Anteil serieller Vorbereitungen im Verhältnis oft deutlich kleiner.
* [ ] (-50%) Eine parallele Effizienz von E(p) < 100 % tritt ausschließlich dann auf, wenn der Code durch mindestens einen globalen lock-Block geschützt wird.
  * *Feedback:* Falsch. Auch völlig lock-freier Code verliert durch ThreadPool-Scheduling, Speicherbandbreite und sequentielle Programmteile Effizienz.
* [ ] (-50%) Das Amdahlsche Gesetz beweist, dass sich auf 8 Kernen maximal eine Effizienz von genau 12.5 % pro Berechnung erreichen lässt.
  * *Feedback:* Falsch. 12.5 % = 1/8 ist die Auslastung eines Single-Thread-Programms auf 8 Kernen; bei kleinem seriellen Anteil s liegt E(8) oft nahe 90 %.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Saubere Benchmarks führen immer zuerst einen `Warmup()`-Lauf durch. Effizienzeinbußen ($E(p) < 1$) resultieren aus seriellem Restanteil, Thread-Scheduling und Speicherbandbreite; wachsende Problemgrößen (*Weak Scaling*) skalieren günstiger als feste Problemgrößen (*Strong Scaling*).

---
