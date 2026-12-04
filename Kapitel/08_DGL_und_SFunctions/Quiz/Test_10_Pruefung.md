# Quiz 03 - Test 10 (Prüfungstest): Schrägstab-Spannung, SCARA-IK & Cache-Line-Stride

**Test-ID:** `Test_10_Pruefung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_10_Pruefung`  
**Status:** 🔴 Prüfungstest (Klausurpool)

---

## Frage 1 [Q03_T10_Q1]: Schräger Fachwerkstab (Inversion): Längenänderung und Normalspannung *(cloze, 2.0 Pkt.)*

Ein schräger Stahlstab eines ebenen Fachwerks verbindet Knoten $1$ bei $(1{,}0;\; -1{,}0)\,\text{m}$ mit Knoten $2$ bei $(4{,}0;\; 3{,}0)\,\text{m}$. Er besitzt den Elastizitätsmodul $E = 210\,\text{GPa}$ sowie die Querschnittsfläche $A = 2{,}0\,\text{cm}^2$. Die FEM-Lösung liefert die Verschiebungsvektoren $\vec{u}_1 = (1{,}0;\; 1{,}5)^\top\,\text{mm}$ und $\vec{u}_2 = (-1{,}0;\; -1{,}0)^\top\,\text{mm}$.

**a)** Berechnen Sie die axiale Längenänderung $\Delta L$ des Stabs in **Millimetern ($\text{mm}$)** (inklusive Vorzeichen): {1:NUMERICAL:=-3.2:0.05#Exakt! Mit L = 5.0 m, (c, s) = (0.6, 0.8) und u2 - u1 = (-2.0, -2.5) mm folgt DeltaL = 0.6*(-2.0) + 0.8*(-2.5) = -3.2 mm.~%50%3.2:0.05#Teilpunkte: Betrag korrekt, aber Vorzeichenfehler (u1 - u2 statt u2 - u1).~%50%-3.1:0.05#Teilpunkte: Sie haben die Richtungskomponenten c = 0.6 und s = 0.8 bei der Projektion vertauscht.}

**b)** Berechnen Sie die resultierende axiale Normalspannung $\sigma$ im Stab in **Megapascal ($\text{MPa}$)** (inklusive Vorzeichen): {1:NUMERICAL:=-134.4:0.5#Richtig! Aus eps = -3.2e-3 m / 5.0 m = -6.4e-4 folgt sigma = 210e9 * (-6.4e-4) = -134.4 MPa.~%50%134.4:0.5#Teilpunkte: Betrag stimmt, aber Druckspannung trägt nach der Kurskonvention ein negatives Vorzeichen.~%50%-672.0:2.0#Teilpunkte: Sie haben die Division durch die Stablänge L = 5.0 m vergessen (E * DeltaL statt E * DeltaL / L).}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Stabgeometrie & Längenänderung $\Delta L$:** Aus $\Delta x = 3{,}0\,\text{m}$ und $\Delta y = 4{,}0\,\text{m}$ folgen $L = 5{,}0\,\text{m}$ sowie $(c, s) = (0{,}6;\; 0{,}8)$. Mit $\vec{u}_2 - \vec{u}_1 = (-2{,}0;\; -2{,}5)^\top\,\text{mm}$ gilt:
    $\Delta L = 0{,}6 \cdot (-2{,}0) + 0{,}8 \cdot (-2{,}5) = -1{,}2 - 2{,}0 = \mathbf{-3{,}2\,\text{mm}}$.

  * **Normalspannung $\sigma$:** Mit der Dehnung $\varepsilon = \frac{\Delta L}{L} = \frac{-3{,}2 \cdot 10^{-3}\,\text{m}}{5{,}0\,\text{m}} = -6{,}4 \cdot 10^{-4}$ ergibt sich $\sigma = E \cdot \varepsilon = 210 \cdot 10^9 \cdot (-6{,}4 \cdot 10^{-4}) = \mathbf{-134{,}4\,\text{MPa}}$.

---

## Frage 2 [Q03_T10_Q2]: SCARA-Kinematik (Inversion): Ellbogenwinkel $\theta_2$ aus Zielkoordinate $z_{\text{TCP}}$ *(numerical, 1.5 Pkt.)*

Ein SCARA-Roboter besitzt die Horizontalausleger $L_1 = 1{,}00\,\text{m}$ und $L_2 = 0{,}80\,\text{m}$ im rechtshändigen OpenGL-Raum (`+Y` vertikal nach oben; positive Drehungen um `+Y` schwenken `+X` in Richtung `-Z`). Das Schultergelenk steht aktuell auf $\theta_1 = +30^\circ$.

Berechnen Sie den gesuchten Ellbogenwinkel $\theta_2 \in [-60^\circ, +60^\circ]$ (mit $x_{\text{TCP}} > 0{,}8\,\text{m}$) in **Grad**, sodass der TCP die globale Z-Koordinate $z_{\text{TCP}} = -1{,}19282\,\text{m}$ erreicht.

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `30.0` (± `0.3`) → 100%:** Exakt! Aus -1.19282 = -(1.00*sin(30°) + 0.80*sin(30° + theta2)) folgt sin(30° + theta2) = 0.866025 -> 30° + theta2 = 60° -> theta2 = +30.0°.
* **Wert `60.0` (± `0.3`) → 50%:** Teilpunkte: 60.0° ist der Summenwinkel (theta1 + theta2); gefragt war allein der Ellbogenwinkel theta2 = 60° - 30° = 30.0°.
* **Wert `-90.0` (± `0.3`) → 50%:** Teilpunkte: Vorzeichenfehler bei z_TCP bzw. beim Umstellen auf sin(theta1 + theta2).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Aus der analytischen Vorwärtskinematik $z_{\text{TCP}} = -\big(L_1\sin\theta_1 + L_2\sin(\theta_1+\theta_2)\big)$ folgt mit $\theta_1 = +30^\circ$:
$$-1{,}19282 = -\big(1{,}00\sin(30^\circ) + 0{,}80\sin(30^\circ + \theta_2)\big) \implies \sin(30^\circ + \theta_2) = \frac{1{,}19282 - 0{,}50}{0{,}80} = 0{,}866025.$$
Im geforderten Bereich $\theta_2 \in [-60^\circ, +60^\circ]$ gilt $30^\circ + \theta_2 = 60^\circ$ und damit $\theta_2 = \mathbf{+30{,}0^\circ}$ (bei $x_{\text{TCP}} = 1{,}266\,\text{m} > 0{,}8\,\text{m}$).

---

## Frage 3 [Q03_T10_Q3]: C#-Code-Tracing: Cache-Line-Padding und Stride-Adressierung *(numerical, 1.5 Pkt.)*

Zur Vermeidung von False Sharing legt ein Simulationsprogramm für vier Threads ein gepaddetes Pufferfeld mit CPU-Cache-Line-Abstand an:

```csharp
int stride = 64 / sizeof(double);
double[] data = new double[4 * stride];

for (int t = 0; t < 4; t++)
{
    data[t * stride] = 10.0 * (t + 1);
    if (t % 2 == 1)
        data[t * stride] += 5.0;
}

double check = data[16] + data[24] + stride;
```

Welchen exakten numerischen Wert besitzt `check` am Ende dieses Programmabschnitts?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `83.0` (± `0.1`) → 100%:** Richtig! Mit sizeof(double) = 8 folgt stride = 8; data[16] (t=2) = 30.0 und data[24] (t=3) = 45.0 ergeben 30.0 + 45.0 + 8 = 83.0.
* **Wert `41.0` (± `0.1`) → 50%:** Teilpunkte: Sie haben für sizeof(double) fälschlich 4 Byte statt 8 Byte gerechnet (stride = 16 -> 25 + 0 + 16 = 41.0).
* **Wert `75.0` (± `0.1`) → 50%:** Teilpunkte: 75.0 ist die Summe data[16] + data[24] ohne die abschließende Addition von stride = 8.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Da `sizeof(double) = 8` Byte beträgt, gilt `stride = 64 / 8 = 8` (`data` hat `32` Einträge):
* `t = 0`: `data[0] = 10.0`
* `t = 1` (ungerade): `data[8] = 20.0 + 5.0 = 25.0`
* `t = 2`: `data[16] = 30.0`
* `t = 3` (ungerade): `data[24] = 40.0 + 5.0 = 45.0`
Damit folgt `check = 30.0 + 45.0 + 8 = 83.0`.

---

## Frage 4 [Q03_T10_Q4]: C#-Code-Lückentext: T03-JSON-Import in `T03TrussImporter` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie den Auszug aus `T03TrussImporter.FromJson`, der Knoten, Lager und Lastdaten aus Termin 03 (Kräfte in $\text{kN}$) in das SI-FEM-Modell von Termin 07 überträgt:

```csharp
int nextFemId = [[1]];
var idMap = new Dictionary<int, Node>();
foreach (var nDto in dto.Nodes)
{
    var femNode = new Node(nextFemId++, nDto.X, nDto.Y);
    model.AddNode(femNode);
    idMap[nDto.Id] = femNode;
    if (nDto.IsFixedSupport)
    {
        model.FixDof(femNode.DofX);
        model.FixDof(femNode.DofY);
    }
    else if (nDto.IsRollerSupport)
    {
        model.FixDof(femNode.[[2]]);
    }
}
foreach (var lDto in dto.Loads)
{
    var node = idMap[lDto.NodeId];
    model.SetExternalForce(node.DofX, model.ExternalForces[node.DofX] + lDto.Fx * [[3]]);
}
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `0`
* `[[2]]` (Gruppe 2): `DofY`
* `[[3]]` (Gruppe 3): `1000.0`
* `[[4]]` (Gruppe 1): `1`
* `[[5]]` (Gruppe 1): `dto.Nodes.Count`
* `[[6]]` (Gruppe 2): `DofX`
* `[[7]]` (Gruppe 2): `Id`
* `[[8]]` (Gruppe 3): `0.001`
* `[[9]]` (Gruppe 3): `1.0`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** `Node` indiziert Freiheitsgrade über `2 * Id`, weshalb die lückenlose FEM-Nummerierung zwingend bei `0` beginnt. Ein Loslager (`IsRollerSupport`) sperrt in der Konvention `femNode.DofY`, und die T03-Lastkomponente in $\text{kN}$ wird mit `1000.0` in Newton ($\text{N}$) skaliert.

---

## Frage 5 [Q03_T10_Q5]: Konzept-Zuordnung: Wahl des mathematischen Gleichungslösers (Kapitel 07) *(matching, 1.0 Pkt.)*

Ordnen Sie den vier ingenieurwissenschaftlichen Aufgabenstellungen jeweils das numerisch geeignete Lösungsverfahren aus Kapitel 07 zu (beachten Sie zwei Überhang-Distraktoren).

**Zuordnungspaare & Überhang-Distraktoren (`matching`):**
* Bestimmung reiner Stabkräfte über Knotengleichgewichte ohne Elastizitätsmodul $\to$ **LU-Zerlegung für quadratische, nicht-symmetrische Gleichungssysteme**
* Auswertung eines elastischen Fachwerkmodells moderater Größe nach Auslagerung gesperrter Freiheitsgrade $\to$ **Direkte Cholesky-Zerlegung auf der reduzierten SPD-Matrix K_ff**
* Berechnung eines räumlichen Tragwerks mit über hunderttausend Freiheitsgraden und überwiegend Nulleinträgen $\to$ **Sparse Cholesky oder iteratives Verfahren Konjugierter Gradienten (CG)**
* Bestimmung der Gelenkwinkel eines Roboterarms für eine vorgegebene Zielposition im Arbeitsraum $\to$ **Iteratives Newton-Raphson-Verfahren oder Damped Least Squares**
* *(Überhang-Distraktor)* $\to$ Direktes Anwenden der Cholesky-Faktorisierung auf die ungelagerte Matrix K
* *(Überhang-Distraktor)* $\to$ Einmalige lineare Cholesky-Lösung der Jacobi-Matrix J ohne Iterationsschleife

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Ideale Gleichgewichtssysteme mit unsymmetrischer Geometriematrix nutzen die LU-Zerlegung, kompakte elastische SPD-Systeme $\mathbf{K}_{ff}$ den direkten Cholesky-Löser, große dünnbesetzte SPD-Systeme ($>10^5$ DOFs) Sparse Cholesky oder CG und nichtlineare Kinematik Newton-Raphson bzw. DLS.

---

## Frage 6 [Q03_T10_Q6]: Rechnerarchitektur: Prozess vs. Thread in parallelen Simulationen *(multichoice, 1.0 Pkt.)*

Worin besteht der entscheidende systemtechnische Unterschied zwischen einem **Prozess** und mehreren **Threads** innerhalb eines Simulationsprogramms (Kapitel 06)?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Threads teilen sich innerhalb eines Prozesses denselben Heap-Speicher für schnellen Austausch, benötigen aber Schutz vor Datenkonflikten.
  * *Feedback:* Exakt! Da alle Threads denselben Heap sehen, gelingt Datenaustausch in ns bis us, verlangt aber Schutz vor Schreibkonflikten wie Race Conditions.
* [ ] (0%) Jeder Worker-Thread erhält vom Betriebssystem einen isolierten virtuellen Adressraum, sodass geteilte Arrays nicht synchronisiert werden müssen.
  * *Feedback:* Falsch. Eigene isolierte Adressräume besitzen nur Prozesse; Threads innerhalb eines Prozesses greifen auf denselben Heap zu.
* [ ] (0%) Mehrere eigenständige Prozesse nutzen in .NET gemeinsam denselben Objekt-Heap, während jeder Thread einen abgetrennten Heap reserviert.
  * *Feedback:* Falsch. Genau umgekehrt: Prozesse besitzen getrennte Heaps mit teurer IPC, während Threads im selben Prozess denselben Heap und je einen eigenen Stack nutzen.
* [ ] (0%) Der Kontextwechsel zwischen zwei getrennten Prozessen läuft deutlich schneller ab als zwischen zwei Threads innerhalb desselben ThreadPools.
  * *Feedback:* Falsch. Ein Prozesswechsel erfordert den Tausch des gesamten Speicher-Mappings (ms-Bereich), während Thread-Wechsel um Größenordnungen schneller ablaufen.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Prozesse (`.exe`) sind stark isoliert (eigener Heap/RAM, teure IPC im ms-Bereich). Threads teilen sich innerhalb eines Prozesses den Heap (schneller Austausch, aber Race-Condition-Risiko) bei jeweils eigenem Stack.

---

## Frage 7 [Q03_T10_Q7]: C#-Code-Diagnose: Mitwandernder Lichtkegel bei Kameradrehung *(multichoice, 1.0 Pkt.)*

Beim Schwenken der Kamera mit der Maus wandert der Scheinwerferkegel der zweiten Lichtquelle fest wie eine Stirnlampe mit, statt über dem Roboter stehenzubleiben. Welche Ursache hat dieses Verhalten in `OpenGlView_OpenGLDraw`?

```csharp
private void OpenGlView_OpenGLDraw(object sender, OpenGLRoutedEventArgs args)
{
    var gl = args.OpenGL;
    gl.Clear(OpenGL.GL_COLOR_BUFFER_BIT | OpenGL.GL_DEPTH_BUFFER_BIT);
    gl.MatrixMode(OpenGL.GL_MODELVIEW);
    gl.LoadIdentity();
    float[] spotPos = { 1.5f, 3.0f, 1.5f, 1.0f };
    gl.Light(OpenGL.GL_LIGHT1, OpenGL.GL_POSITION, spotPos);
    _camera.Apply(gl);
    _rootNode.Render(gl);
}
```

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** OpenGL multipliziert Lichtpositionen direkt mit der aktuellen ModelView-Matrix, die vor _camera.Apply(gl) noch die Einheitsmatrix enthält.
  * *Feedback:* Richtig! Nur wenn gl.Light(GL_LIGHT1, GL_POSITION, ...) nach _camera.Apply(gl) steht, wird die Weltposition über die View-Matrix korrekt in den Raum transformiert.
* [ ] (0%) Durch den Aufruf von gl.LoadIdentity() vor dem Zeichnen verwirft die Zustandsmaschine die Welttransformation des gesamten Wurzelknotens.
  * *Feedback:* Falsch. gl.LoadIdentity() zu Frame-Beginn auf GL_MODELVIEW ist korrekt, damit _camera.Apply(gl) die neue Kamera-View-Matrix sauber aufbauen kann.
* [ ] (0%) Für ortsfeste Hallenlichter muss gl.Light hinter _rootNode.Render(gl) stehen, damit zuerst alle Geometrien auf den Stack geschoben werden.
  * *Feedback:* Falsch. Lichtpositionen müssen bereits vor dem Zeichnen der Geometrie (aber nach _camera.Apply) gesetzt sein, sonst bleibt die Szene im ersten Frame falsch beleuchtet.
* [ ] (0%) Das Übergeben von 1.0f als vierter Komponente markiert spotPos als reine Richtungslichtquelle im Kamerasystem statt als Punktlicht im Raum.
  * *Feedback:* Falsch. In homogenen Koordinaten bedeutet w = 1.0f ein lokales Punkt-/Spotlicht (w = 0.0f wäre unendlich fernes Richtungslicht); das Mitwandern entsteht durch fehlende View-Matrix.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** OpenGL transformiert übergebene `GL_POSITION`-Werte zum Zeitpunkt des `gl.Light(...)`-Aufrufs mit der aktuellen `GL_MODELVIEW`-Matrix. Soll die Lichtquelle weltfest im Hallenraum stehen, muss sie **nach** `_camera.Apply(gl)` gesetzt werden.

---

## Frage 8 [Q03_T10_Q8]: Systemanalyse: Granularität, `ConcurrentBag<T>` & `CancellationToken` (Kapitel 06) *(multichoice, 1.0 Pkt.)*

Welche **zwei** Aussagen zur sicheren und effizienten Nutzung der Task Parallel Library (TPL) in C# sind fachlich zutreffend?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Zu feinkörnige Arbeitspakete in Parallel.For führen durch Verwaltungs-Overhead zu einem Speedup unter Eins gegenüber sequentiellem Code.
  * *Feedback:* Richtig! Wenn eine Iteration nur wenige Nanosekunden dauert, übersteigt die ThreadPool-Verwaltungszeit den Rechengewinn deutlich.
* [x] **(50%)** Unabhängige Parallelergebnisse sammelt ConcurrentBag<T> sicher ein, während CancellationToken einen sauberen kooperativen Abbruch steuert.
  * *Feedback:* Richtig! ConcurrentBag<T> arbeitet threadsicher im Gegensatz zu List<T>, und CancellationToken vermeidet inkonsistente Abbrüche wie Thread.Abort().
* [ ] (-50%) Die generische Standardklasse List<T> synchronisiert Add()-Aufrufe innerhalb einer Parallel.For-Schleife über interne Atomaroperationen.
  * *Feedback:* Falsch. Standard-List<T> ist nicht threadsicher; paralleles Aufrufen von Add() führt zu Datenverlust oder internen Ausnahmen.
* [ ] (-50%) Streng abhängige Iterationsketten wie x_{k+1} = f(x_k) erreichen durch Parallel.For auf 16 Kernen annähernd den vollen 16-fachen Speedup.
  * *Feedback:* Falsch. Wegen der direkten Datenabhängigkeit auf den Vorgängerschritt sind solche Schrittketten nicht ohne Weiteres parallelisierbar.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Effiziente TPL-Nutzung verlangt hinreichend grobe Arbeits-Chunks, `ConcurrentBag<T>` statt ungeschützter `List<T>`, sowie kooperative Abbruchprüfung per `CancellationToken` statt `Thread.Abort()`.

---
