# Quiz 03 - Test 08 (Prüfungstest): OrbitCamera-Inversion, 2-Stab-Knoten & TPL-Strategien

**Test-ID:** `Test_08_Pruefung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_08_Pruefung`  
**Status:** 🔴 Prüfungstest (Klausurpool)

---

## Frage 1 [Q03_T08_Q1]: 3D-Orbitkamera (Inversion): Elevationswinkel aus Augenposition und `Pan` nach Rotation *(cloze, 2.0 Pkt.)*

Eine `OrbitCamera` blickt bei dem Azimutwinkel `AzimuthDeg = 0°` auf den Zielpunkt `LookAt = (3.0; 1.0; -1.0)` und besitzt aktuell die Welt-Augenposition `eye = (3.0; 7.0; 9.3923)` (Angaben in Metern).

**a)** Rekonstruieren Sie den aktuellen positiven Elevationswinkel `ElevationDeg` ($\phi \in [0^\circ, 90^\circ]$) in **Grad**: {1:NUMERICAL:=30.0:0.2#Exakt! Mit dy = 7.0 - 1.0 = 6.0 m, dz = 9.3923 - (-1.0) = 10.3923 m folgt r = 12.0 m und sin(phi) = 6.0 / 12.0 = 0.5 -> 30.0 Grad.~%50%60.0:0.2#Teilpunkte: Sie haben sin und cos bzw. vertikale Y- und horizontale Z-Komponente beim Winkel vertauscht.~%50%0.524:0.05#Teilpunkte: 0.524 ist der Elevationswinkel im Bogenmaß (Radiant) statt in Grad (30.0).}

**b)** Unmittelbar danach werden genau die beiden Aufrufe `cam.Rotate(60.0, 0.0);` und `cam.Pan(4.0, -1.5);` ausgeführt. Welchen numerischen Wert (in **Metern**) besitzt die Zielpunktkoordinate `LookAtX` danach? {1:NUMERICAL:=1.0:0.02#Richtig! Nach Rotate liegt AzimuthDeg bei 60°, sodass Pan(4.0, -1.5) LookAtX = 3.0 - 4.0 * cos(60°) = 1.0 m ergibt.~%50%5.0:0.02#Teilpunkte: Vorzeichenfehler beim Panning (+= statt -= deltaRight * cos(theta)).~%50%-0.464:0.02#Teilpunkte: Sie haben sin(60°) statt cos(60°) für die X-Komponente von Pan verwendet.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Elevationswinkel $\phi$:** Aus $\Delta\vec{p} = \vec{p}_{\text{eye}} - \vec{p}_{\text{look}} = (0{,}0;\; 6{,}0;\; 10{,}3923)^\top$ folgt der Kameraabstand $r = \sqrt{6{,}0^2 + 10{,}3923^2} = 12{,}0\,\text{m}$ und $\sin\phi = \frac{6{,}0}{12{,}0} = 0{,}5 \implies \phi = \mathbf{30{,}0^\circ}$.

  * **Zielpunkt nach `Rotate` und `Pan`:** Die Rotation setzt `AzimuthDeg` auf $60^\circ$. Danach wirkt `Pan(4.0, -1.5)` mit `LookAtX -= deltaRight * cos(thetaRad)`:  
    $\text{LookAtX} = 3{,}0 - 4{,}0 \cdot \cos(60^\circ) = 3{,}0 - 2{,}0 = \mathbf{1{,}0\,\text{m}}$.

---

## Frage 2 [Q03_T08_Q2]: 2D-FEM-Knotengleichgewicht: Gekoppelte Stäbe unter $0^\circ$ und $45^\circ$ *(numerical, 1.5 Pkt.)*

An einem frei beweglichen Knoten $2$ eines 2D-Fachwerks treffen zwei Stäbe zusammen, die jeweils an Festlagern verankert sind: Stab 1 verläuft horizontal ($\alpha_1 = 0^\circ$) mit der axialen Federsteifigkeit $k_1 = 10\,\text{MN/m}$, Stab 2 verläuft schräg unter $\alpha_2 = 45^\circ$ mit der axialen Federsteifigkeit $k_2 = 20\,\text{MN/m}$. Auf Knoten $2$ wirkt die äußere Knotenlast $F_x = +50\,\text{kN}$ und $F_y = +10\,\text{kN}$.

Berechnen Sie den **Gesamtbetrag des Verschiebungsvektors** $\|\vec{u}_2\|_2 = \sqrt{u_{x2}^2 + u_{y2}^2}$ in **Millimetern ($\text{mm}$)**.

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `5.0` (± `0.05`) → 100%:** Exakt! K_ff = [[20, 10], [10, 10]] MN/m liefert u_x = +4.0 mm und u_y = -3.0 mm, also ||u_2||_2 = sqrt(4^2 + (-3)^2) = 5.0 mm.
* **Wert `4.0` (± `0.05`) → 50%:** Teilpunkte: 4.0 mm ist nur die horizontale Komponente u_x2 ohne Berücksichtigung der vertikalen Auslenkung u_y2 = -3.0 mm.
* **Wert `2.69` (± `0.05`) → 50%:** Teilpunkte: Sie haben die Nebendiagonalkopplung K_ff[0,1] = 10 MN/m vernachlässigt und F_x/20 sowie F_y/10 getrennt berechnet.
* **Wert `0.005` (± `0.0005`) → 50%:** Teilpunkte: 0.005 m ist der Verschiebungsbetrag in Metern statt in Millimetern (5.0 mm).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Stab 1 ($c=1, s=0$) trägt $10\begin{pmatrix}1 & 0\\0 & 0\end{pmatrix}$ bei, Stab 2 ($c=s=\frac{\sqrt{2}}{2}$, $c^2=cs=s^2=0{,}5$) trägt $20\begin{pmatrix}0{,}5 & 0{,}5\\0{,}5 & 0{,}5\end{pmatrix} = \begin{pmatrix}10 & 10\\10 & 10\end{pmatrix}\,\text{MN/m}$ bei. Damit gilt:
$$\mathbf{K}_{ff} = \begin{pmatrix}20 & 10\\10 & 10\end{pmatrix}\,\text{MN/m} \implies \begin{cases}20 u_x + 10 u_y = 50\\10 u_x + 10 u_y = 10\end{cases} \implies u_x = +4{,}0\,\text{mm},\; u_y = -3{,}0\,\text{mm}.$$
Daraus ergibt sich der Gesamtbetrag $\|\vec{u}_2\|_2 = \sqrt{4{,}0^2 + (-3{,}0)^2} = \mathbf{5{,}0\,\text{mm}}$.

---

## Frage 3 [Q03_T08_Q3]: C#-Code-Tracing: Zweischritt-Schleife mit Double-Buffering *(numerical, 1.5 Pkt.)*

Ein einfaches 1D-Gitterfeld mit zyklischen Nachbarn wird über zwei Zeitschritte mittels Double-Buffering geglättet:

```csharp
double[] cur = { 10.0, 20.0, 30.0, 40.0 };
double[] nxt = new double[4];

for (int step = 0; step < 2; step++)
{
    for (int i = 0; i < 4; i++)
    {
        int l = (i + 3) % 4;
        int r = (i + 1) % 4;
        nxt[i] = 0.5 * cur[i] + 0.25 * (cur[l] + cur[r]);
    }
    (cur, nxt) = (nxt, cur);
}
double result = cur[1];
```

Welchen exakten numerischen Wert besitzt `result` nach Beendigung der äußeren Schleife?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `22.5` (± `0.05`) → 100%:** Richtig! Nach step 0 lautet cur = {20, 20, 30, 30}; in step 1 folgt nxt[1] = 0.5*20 + 0.25*(20 + 30) = 22.5 und der Tausch setzt result = 22.5.
* **Wert `20.0` (± `0.05`) → 50%:** Teilpunkte: 20.0 entspricht dem Ausgangswert vor dem Referenzaustausch (oder nur einem einzelnen Schritt ohne zweiten Durchlauf).
* **Wert `24.85` (± `0.05`) → 50%:** Teilpunkte: 24.85 ergibt sich bei einem In-Place-Update direkt in cur statt sauberem Lesen aus dem unveränderten Quellpuffer.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**
* **`step = 0`:** Aus `cur = [10, 20, 30, 40]` entstehen `nxt[0] = 20`, `nxt[1] = 20`, `nxt[2] = 30`, `nxt[3] = 30`. Der Tupeltausch setzt `cur = [20, 20, 30, 30]`.
* **`step = 1`:** Für `i = 1` (`l = 0, r = 2`) folgt `nxt[1] = 0.5 * 20 + 0.25 * (20 + 30) = 22.5`. Nach dem zweiten Tausch besitzt `cur[1]` den Wert **22.5**.

---

## Frage 4 [Q03_T08_Q4]: C#-Code-Lückentext: Assemblierung und Partitionierung in `GlobalStiffnessMatrix` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie den Auszug aus `GlobalStiffnessMatrix`, der die Elementsteifigkeitsmatrizen akkumuliert und anschließend die Indexmengen für die Blockpartitionierung trennt:

```csharp
public (int[] Free, int[] Prescribed) AssembleAndPartition(Matrix<double> kGlobal)
{
    foreach (var elem in Elements)
    {
        var ke = elem.ComputeElementStiffnessMatrix();
        int[] dofs = { elem.Node1.DofX, elem.Node1.DofY, elem.Node2.DofX, elem.Node2.DofY };
        for (int r = 0; r < 4; r++)
            for (int c = 0; c < 4; c++)
                kGlobal[dofs[r], dofs[c]] [[1]] ke[r, c];
    }
    var prescribed = [[2]].OrderBy(d => d).ToArray();
    var free = Enumerable.Range(0, TotalDofs).Except([[3]]).ToArray();
    return (free, prescribed);
}
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `+=`
* `[[2]]` (Gruppe 2): `FixedDofs`
* `[[3]]` (Gruppe 3): `prescribed`
* `[[4]]` (Gruppe 1): `=`
* `[[5]]` (Gruppe 1): `-=`
* `[[6]]` (Gruppe 2): `Enumerable.Range(0, TotalDofs)`
* `[[7]]` (Gruppe 2): `new int[0]`
* `[[8]]` (Gruppe 3): `Enumerable.Range(0, TotalDofs)`
* `[[9]]` (Gruppe 3): `new int[0]`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** `+=` überlagert die Beiträge mehrerer am selben Knoten angreifender Stäbe (Scatter-Add). Danach werden die gespeicherten Lager-Indizes `FixedDofs` sortiert als `prescribed` ausgegeben und mittels `.Except(prescribed)` aus allen Freiheitsgraden `0..TotalDofs-1` die freien Indizes `free` gebildet.

---

## Frage 5 [Q03_T08_Q5]: Konzept-Zuordnung: Parallelisierungs-Strategien mit TPL (Kapitel 06) *(matching, 1.0 Pkt.)*

Ordnen Sie den vier geschilderten Nebenläufigkeits-Anforderungen jeweils die fachlich geeignete .NET- bzw. TPL-Technik aus Kapitel 06 zu (beachten Sie zwei Überhang-Distraktoren).

**Zuordnungspaare & Überhang-Distraktoren (`matching`):**
* Einzelne Treffer aus verteilten Iterationen treffen in willkürlicher zeitlicher Abfolge ohne geordneten Index ein $\to$ **Parallele Ergebnisablage über ConcurrentBag<T>**
* Mehrere Kerne aktualisieren eigene Zwischensummen sehr häufig und verlangsamen sich durch Cache-Kohärenzverkehr $\to$ **Stack-lokale Akkumulation mit finalem Interlocked.Add**
* Bei eng gekoppelten Nachbarabfragen vermischen sich alte Zustandsdaten und bereits fortgeschriebene Zielwerte $\to$ **Strikte Puffer-Trennung per Double-Buffering-Tausch**
* Jeder parallel arbeitende Rechenstrang benötigt einen reproduzierbaren und isolierten Strom von Zufallswerten $\to$ **Thread-eigene Initialisierung über ThreadLocal<Random>**
* *(Überhang-Distraktor)* $\to$ Schutz nicht-atomarer Inkremente durch Markierung des Zählers als volatile
* *(Überhang-Distraktor)* $\to$ Verpacken jeder einzelnen Partikelberechnung als separates Task.Run-Objekt

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** `ConcurrentBag<T>` sammelt ungeordnete Ergebnisse threadsicher ein, Stack-Variablen mit abschließendem `Interlocked.Add` vermeiden False Sharing, Double-Buffering trennt Lese- und Schreib-Array zeitlich sauber und `ThreadLocal<Random>` isoliert Zufallsgeneratoren je Thread.

---

## Frage 6 [Q03_T08_Q6]: 3D-Beleuchtung: Phong-Reflexion und `GL_NORMALIZE` nach Skalierung *(multichoice, 1.0 Pkt.)*

Ein Roboterarm wird beim Zeichnen in OpenGL durch `gl.Scale(2.0f, 0.08f, 0.08f)` aus einem Einheitswürfel geformt. Warum muss in der Initialisierung für korrekte Phong-Beleuchtung `gl.Enable(OpenGL.GL_NORMALIZE)` aktiv sein?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Ungleichförmige Skalierungen verzerren die Längen der Flächennormalen, sodass Skalarprodukte im Phong-Modell falsche Helligkeiten ergeben.
  * *Feedback:* Exakt! Da diffuse und spekulare Terme Einheitsnormalen (||n|| = 1) voraussetzen, normiert GL_NORMALIZE transformierte Normalen zurück auf Länge 1.
* [ ] (0%) Ohne GL_NORMALIZE multipliziert OpenGL die Skalierungsfaktoren direkt mit dem diffusen Lichtfarbvektor statt mit der Modellmatrix.
  * *Feedback:* Falsch. Die Lichtfarbe selbst bleibt unberührt; verzerrt werden die Richtungsvektoren (Normalen) durch die ModelView-Transformation.
* [ ] (0%) Ungleichförmiges Skalieren kehrt bei kleinen Achsenfaktoren das Kreuzprodukt der Dreiecke um, sodass die Beleuchtung nach innen zeigt.
  * *Feedback:* Falsch. Positive Skalierungsfaktoren ändern nicht den Umlaufsinn, sondern lediglich den Betrag der transformierten Normalenvektoren.
* [ ] (0%) Durch gl.Scale verlieren die Vertex-Positionen ihre homogene w-Komponente, was das Phong-Modell erst über Normalisierung wieder herstellt.
  * *Feedback:* Falsch. gl.Scale lässt die homogene w-Komponente unverändert; betroffen sind nur die Längen der Flächennormalen.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Das Phong-Beleuchtungsmodell verwendet Skalarprodukte wie $\vec{n} \cdot \vec{l}$ und $\vec{r} \cdot \vec{v}$ unter der Annahme $\|\vec{n}\| = 1$. Eine Skalierung per `gl.Scale` staucht oder streckt jedoch auch die Normalen, was ohne `GL_NORMALIZE` zu übersteuerten oder stark abgedunkelten Flächen führt.

---

## Frage 7 [Q03_T08_Q7]: C#-Code-Diagnose: Cholesky-Exception beim Lösen eines Dreieckstragwerks *(multichoice, 1.0 Pkt.)*

Beim Ausführen des folgenden Fachwerkmodells wirft `CholeskySolver.Solve(model)` unmittelbar eine `InvalidOperationException`:

```csharp
var model = new GlobalStiffnessMatrix();
var n0 = new Node(0, 0.0, 0.0);
var n1 = new Node(1, 4.0, 0.0);
var n2 = new Node(2, 2.0, 2.0);
model.AddNode(n0);
model.AddNode(n1);
model.AddNode(n2);
model.AddElement(new TrussElement(0, n0, n1, 210e9, 1e-4));
model.AddElement(new TrussElement(1, n0, n2, 210e9, 1e-4));
model.AddElement(new TrussElement(2, n1, n2, 210e9, 1e-4));
model.FixDof(n0.DofY);
model.FixDof(n1.DofY);
model.SetExternalForce(n2.DofY, -10_000.0);
var solution = CholeskySolver.Solve(model);
```

Welche mathematische Ursache liegt vor?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Dem Tragwerk fehlt eine horizontale Lagerung, sodass K_ff durch eine Starrkörpermode in X-Richtung einen Null-Eigenwert behält.
  * *Feedback:* Richtig! Mit nur zwei Y-Sperren (r = 2 < 3) verschiebt sich das gesamte Dreieck starr entlang X, weshalb Cholesky auf einen Radikanden <= 0 trifft.
* [ ] (0%) Durch die beiden Y-Lager bleiben vier freie Freiheitsgrade übrig, wodurch K_ff nicht quadratisch partitioniert werden kann.
  * *Feedback:* Falsch. K_ff bleibt quadratisch (4x4), ist wegen der ungesperrten horizontalen Translation jedoch singulär.
* [ ] (0%) Das Dreieck besitzt mit drei Stäben ein überbestimmtes Netz, weshalb die Steifigkeitsmatrix K_ff negative Diagonaleinträge enthält.
  * *Feedback:* Falsch. Drei Stäbe bilden am Dreieck genau die innere Aussteifung, und elastische Steifigkeitsmatrizen besitzen nie negative Diagonalelemente.
* [ ] (0%) Ohne vorgegebene Kraftkomponente in X-Richtung entsteht im Lastvektor f_f ein Null-Vektor, den die Cholesky-Routine ablehnt.
  * *Feedback:* Falsch. Nullen im Lastvektor f_f sind völlig zulässig (sie liefern bei regulärer Matrix u_f = 0); die Exception entsteht durch die Singularität von K_ff.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Ein 2D-Fachwerk besitzt 3 Starrkörpermoden (Translation in X, Translation in Y, Drehung). Zwei reine Y-Loslager (`n0.DofY`, `n1.DofY`, also $r = 2 < 3$) lassen das Dreieck reibungsfrei in X-Richtung gleiten, sodass $\det\mathbf{K}_{ff} = 0$ wird und `kff.Cholesky()` fehlschlägt.

---

## Frage 8 [Q03_T08_Q8]: Systemanalyse: Amdahl vs. Gustafson, JIT-Warmup und parallele Effizienz (Kapitel 06) *(multichoice, 1.0 Pkt.)*

Welche **zwei** Aussagen zur praktischen Leistungsmessung und Skalierung mehrkerniger Simulationen sind korrekt?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Vor einer Stopwatch-Zeitmessung ist ein JIT-Warmup nötig, weil der Erstaufruf noch IL-Kompilierung und ThreadPool-Anlaufzeit enthält.
  * *Feedback:* Richtig! Ohne Warmup misst man beim ersten Durchlauf teuren JIT-Overhead und verzerrt den Vergleich zwischen sequentiell und parallel.
* [x] **(50%)** Während Amdahl festes Strong Scaling begrenzt, erzielt wachsendes Problemvolumen (Weak Scaling nach Gustafson) höhere Speedups.
  * *Feedback:* Richtig! Wächst die Arbeit pro Kern mit p mit, bleibt der relative Anteil serieller Vorbereitungen im Verhältnis deutlich kleiner.
* [ ] (-50%) Eine Effizienz unter 100 % entsteht in C# nur dann, wenn Threads durch explizite lock-Blöcke oder Barrier-Aufrufe pausiert werden.
  * *Feedback:* Falsch. Auch völlig lock-freier Code verliert durch ThreadPool-Scheduling, Speicherbandbreite und sequentielle Programmteile Effizienz.
* [ ] (-50%) Nach dem Amdahlschen Gesetz sinkt die erreichbare Effizienz auf acht Kernen bei zehn Prozent seriellem Anteil unter 12,5 %.
  * *Feedback:* Falsch. 12,5 % = 1/8 ist die Auslastung eines einzelnen Threads auf 8 Kernen; bei s = 0,10 erreicht Amdahl S(8) = 4,71 bzw. E(8) = 58,8 %.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Saubere Benchmarks führen zuerst einen `Warmup()`-Lauf durch. Effizienzeinbußen ($E(p) < 1$) resultieren aus seriellem Restanteil, Thread-Scheduling und Speicherbandbreite; wachsende Problemgrößen (*Weak Scaling*) skalieren günstiger als feste Problemgrößen (*Strong Scaling*).

---
