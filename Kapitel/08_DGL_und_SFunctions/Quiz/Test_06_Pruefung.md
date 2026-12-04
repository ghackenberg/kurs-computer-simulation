# Quiz 03 - Test 06 (Prüfungstest): SCARA-Residuum, Kreisrohr-Knicken & TPL-Chunking

**Test-ID:** `Test_06_Pruefung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_06_Pruefung`  
**Status:** 🔴 Prüfungstest (Klausurpool)

---

## Frage 1 [Q03_T06_Q1]: SCARA-Inverskinematik: Positionsresiduum und Jacobi-Determinante *(cloze, 2.0 Pkt.)*

Ein SCARA-Roboter mit den Horizontalauslegern $L_1 = 1{,}00\,\text{m}$ und $L_2 = 0{,}80\,\text{m}$ befindet sich im rechtshändigen OpenGL-Raum (`+Y` als vertikale Drehachse) in der Zwischeniteration $\theta_1 = +60^\circ$ und $\theta_2 = -30^\circ$. Als Zielpunkt in der Arbeitsebene ist $\vec{p}_{\text{soll}} = (1{,}10;\; -1{,}30)^\top\,\text{m}$ in $(x,\; z)$ vorgegeben.

**a)** Berechnen Sie die euklidische Norm des Positionsresiduums $\|\vec{r}\|_2 = \|\vec{p}(\boldsymbol{\theta}) - \vec{p}_{\text{soll}}\|_2$ in **Millimetern ($\text{mm}$)** (auf eine Nachkommastelle gerundet): {1:NUMERICAL:=98.8:1.5#Exakt! Aus x = 1.0*cos(60°) + 0.8*cos(30°) = 1.1928 m und z = -(1.0*sin(60°) + 0.8*sin(30°)) = -1.2660 m folgen r = (+0.0928; +0.0340) m und ||r||_2 = 98.8 mm.~%50%0.099:0.005#Teilpunkte: 0.099 m ist die Norm des Residuums in Metern statt in Millimetern (98.8 mm).~%50%92.8:1.5#Teilpunkte: 92.8 mm berücksichtigt nur die Abweichung in X-Richtung und vernachlässigt die Z-Komponente r_z = 34.0 mm.}

**b)** Berechnen Sie den Wert der Jacobi-Determinante $\det\mathbf{J}(\boldsymbol{\theta})$ an dieser Pose in **Quadratmetern ($\text{m}^2$)** (inklusive Vorzeichen): {1:NUMERICAL:=0.40:0.01#Richtig! Mit det(J) = -L1 * L2 * sin(theta2) und sin(-30°) = -0.5 ergibt sich -1.00 * 0.80 * (-0.5) = +0.40 m^2.~%50%-0.40:0.01#Teilpunkte: Betrag korrekt, aber Vorzeichenfehler beim doppelten Minus von -L1*L2*sin(-30°).~%50%0.693:0.02#Teilpunkte: Sie haben mit cos(-30°) = 0.866 statt sin(-30°) = -0.5 gerechnet.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Aktuelle TCP-Position ($\theta_1+\theta_2 = 30^\circ$):**
    $x = 1{,}00\cos(60^\circ) + 0{,}80\cos(30^\circ) = 0{,}5000 + 0{,}6928 = 1{,}1928\,\text{m}$,
    $z = -\big(1{,}00\sin(60^\circ) + 0{,}80\sin(30^\circ)\big) = -(0{,}8660 + 0{,}4000) = -1{,}2660\,\text{m}$.
  * **Residuum:** $r_x = 1{,}1928 - 1{,}10 = +0{,}09282\,\text{m}$, $r_z = -1{,}2660 - (-1{,}30) = +0{,}03397\,\text{m}$, also $\|\vec{r}\|_2 = \sqrt{0{,}09282^2 + 0{,}03397^2} = 0{,}09884\,\text{m} = \mathbf{98{,}8\,\text{mm}}$.
  * **Jacobi-Determinante:** $\det\mathbf{J} = -L_1 L_2 \sin\theta_2 = -1{,}00 \cdot 0{,}80 \cdot \sin(-30^\circ) = -0{,}80 \cdot (-0{,}5) = \mathbf{+0{,}40\,\text{m}^2}$.

---

## Frage 2 [Q03_T06_Q2]: Euler-Knicken (Inversion): Maximale freie Stablänge eines Kreisrohr-Profils *(numerical, 1.5 Pkt.)*

Ein beidseitig gelenkig gelagerter Druckstab (Euler-Fall 2) besteht aus einem nahtlosen Stahl-Kreisrohr ($E = 210\,\text{GPa}$) mit dem Außendurchmesser $D = 80\,\text{mm}$ und einer Wandstärke von $t = 5\,\text{mm}$. Der Stab wird durch eine axiale Druckkraft von $|N| = 100\,\text{kN}$ belastet und muss gegen Ausknicken mindestens den Sicherheitsfaktor $S_k = 2{,}0$ ($N_{\text{knick}} \ge S_k \cdot |N|$) einhalten.

Berechnen Sie die maximal zulässige freie Knicklänge $L_{\max}$ in **Metern** (auf zwei Nachkommastellen gerundet).

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `2.94` (± `0.03`) → 100%:** Exakt! Mit d_i = D - 2t = 70 mm gilt I = (pi/64)*(0.08^4 - 0.07^4) = 8.320e-7 m^4; für N_knick = 200 kN folgt L_max = sqrt(pi^2 * 210e9 * 8.320e-7 / 200000) = 2.94 m.
* **Wert `2.18` (± `0.03`) → 50%:** Teilpunkte: Sie haben beim Innendurchmesser D - t (75 mm) statt D - 2*t (70 mm) für beide Wandstärken gerechnet.
* **Wert `4.15` (± `0.03`) → 50%:** Teilpunkte: Sie haben den geforderten Sicherheitsfaktor S_k = 2.0 nicht berücksichtigt und direkt mit 100 kN gerechnet.
* **Wert `8.62` (± `0.1`) → 50%:** Teilpunkte: 8.62 m^2 entspricht L_max^2 vor dem Ziehen der Quadratwurzel.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

1. Innendurchmesser und Flächenträgheitsmoment des Kreisrohrs: $d_i = D - 2t = 80\,\text{mm} - 10\,\text{mm} = 70\,\text{mm} = 0{,}070\,\text{m}$, daraus $I = \frac{\pi}{64}(D^4 - d_i^4) = \frac{\pi}{64}(0{,}080^4 - 0{,}070^4) = 8{,}3203 \cdot 10^{-7}\,\text{m}^4$.

2. Erforderliche kritische Knicklast $N_{\text{knick,erf}} = S_k \cdot |N| = 2{,}0 \cdot 100\,\text{kN} = 200\,\text{kN}$, also $L_{\max} = \sqrt{\frac{\pi^2 \cdot 2{,}1 \cdot 10^{11} \cdot 8{,}3203 \cdot 10^{-7}}{200\,000}} = \sqrt{8{,}6223} = \mathbf{2{,}94\,\text{m}}$.

---

## Frage 3 [Q03_T06_Q3]: C#-Code-Tracing: Statische Chunk-Partitionierung mit Restblock *(numerical, 1.5 Pkt.)*

Für eine gewichtete Lastverteilung teilt ein Simulations-Kernel $n = 100$ Arbeitselemente in statische Blöcke der Zielgröße `chunkSize = 30` ein:

```csharp
int n = 100;
int chunkSize = 30;
int chunks = (n + chunkSize - 1) / chunkSize;
int weightedSum = 0;

for (int p = 0; p < chunks; p++)
{
    int start = p * chunkSize;
    int end = Math.Min(start + chunkSize, n);
    int len = end - start;
    if (len < chunkSize)
        weightedSum += len * 2;
    else
        weightedSum += len + p * 5;
}
```

Welchen exakten ganzzahligen Wert besitzt `weightedSum` am Ende der Schleife?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `125` (± `0.1`) → 100%:** Richtig! Für p = 0, 1, 2 liefert der else-Zweig 30 + 35 + 40 = 105; für den Restblock p = 3 (len = 10 < 30) addiert der if-Zweig 10 * 2 = 20 -> 125.
* **Wert `105` (± `0.1`) → 50%:** Teilpunkte: Sie haben die ganzzahlige Aufrundungsformel übersehen (chunks = 100 / 30 = 3) und den Restblock p = 3 abgeschnitten.
* **Wert `115` (± `0.1`) → 50%:** Teilpunkte: Im verkürzten Restblock p = 3 haben Sie len = 10 einfach ohne den Faktor * 2 aufsummiert (105 + 10 = 115).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Die Aufrundungsdivision ergibt `(100 + 29) / 30 = 4` Chunks:
* `p = 0` (`len = 30`): `30 + 0 * 5 = 30`
* `p = 1` (`len = 30`): `30 + 1 * 5 = 35`
* `p = 2` (`len = 30`): `30 + 2 * 5 = 40`
* `p = 3` (`end = Math.Min(120, 100) = 100`, `len = 10 < 30`): `10 * 2 = 20`
Summe: `30 + 35 + 40 + 20 = 125`.

---

## Frage 4 [Q03_T06_Q4]: C#-Code-Lückentext: Kooperativer Abbruch in `Task.Run` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie den Abbruchschutz und die Ressourcenfreigabe einer asynchronen Simulationsschleife:

```csharp
BtnStart.IsEnabled = false;
var cts = new CancellationTokenSource();
var token = cts.Token;
try
{
    await Task.Run(() =>
    {
        for (int i = 0; i < steps; i++)
        {
            if ([[1]])
                token.ThrowIfCancellationRequested();
            StepSimulation(i);
        }
    }, token);
}
catch ([[2]])
{
    TxtStatus.Text = "Simulation abgebrochen.";
}
finally
{
    cts.[[3]]();
}
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `token.IsCancellationRequested`
* `[[2]]` (Gruppe 2): `OperationCanceledException`
* `[[3]]` (Gruppe 3): `Dispose`
* `[[4]]` (Gruppe 1): `token.CanBeCanceled`
* `[[5]]` (Gruppe 1): `!token.IsCancellationRequested`
* `[[6]]` (Gruppe 2): `InvalidOperationException`
* `[[7]]` (Gruppe 2): `TimeoutException`
* `[[8]]` (Gruppe 3): `Cancel`
* `[[9]]` (Gruppe 3): `TryReset`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** Sobald `token.IsCancellationRequested` wahr wird, beendet `ThrowIfCancellationRequested()` die Schleife sauber mit einer `OperationCanceledException`, die außerhalb abgefangen wird. Im `finally`-Block gibt `cts.Dispose()` die internen Handles der `CancellationTokenSource` wieder frei.

---

## Frage 5 [Q03_T06_Q5]: Pipeline-Reihenfolge: Gesamtablauf einer statischen 2D-FEM-Lösung *(ddwtos, 1.0 Pkt.)*

Bringen Sie die **vier zentralen Verarbeitungsphasen eines statischen FEM-Fachwerklösers** von den Elementmatrizen bis zur Auswertung in die richtige Reihenfolge:

**Schritt 1:** [[1]] (Beiträge aller Einzelstäbe anhand ihrer globalen Freiheitsgrade überlagern)  

**Schritt 2:** [[2]] (Freie und vorgegebene Freiheitsgrade strukturell voneinander trennen)  

**Schritt 3:** [[3]] (Reduziertes symmetrisches Gleichungssystem auf unbekannte Verschiebungen lösen)  

**Schritt 4:** [[4]] (Lagerreaktionen, innere Schnittgrößen und Gleichgewichtsbilanz ermitteln)

**Drag-and-Drop-Bausteine (`ddwtos`):**
* `[[1]]` (Gruppe 1): `Elementmatrizen mit += in K_global assemblieren`
* `[[2]]` (Gruppe 1): `System in K_ff, K_pf und f_f blockpartitionieren`
* `[[3]]` (Gruppe 1): `u_f über K_ff = L*L^T per Cholesky berechnen`
* `[[4]]` (Gruppe 1): `f_p = K_pf*u_f und Stabnormalkräfte auswerten`
* `[[5]]` (Gruppe 1): `K_global direkt vor der Lagerung per Cholesky zerlegen`
* `[[6]]` (Gruppe 1): `Stabnormalkräfte vor Berechnung von u_f ermitteln`

**Musterherleitung & Gesamt-Feedback:**

**Lösungsablauf:** Zuerst entsteht die Gesamtmatrix durch Scatter-Add (`+=`), danach trennt die Blockpartitionierung die reguläre Teilmatrix $\mathbf{K}_{ff}$ ab, Cholesky löst nach $\mathbf{u}_f$, und abschließend folgen Auflagerkräfte $\mathbf{f}_p = \mathbf{K}_{pf}\mathbf{u}_f$, Stabkräfte sowie der globale Gleichgewichtstest.

---

## Frage 6 [Q03_T06_Q6]: Threadsicherheit in .NET: Parallele Zugriffe auf `System.Random` *(multichoice, 1.0 Pkt.)*

In einer Monte-Carlo-Simulation wird vor `Parallel.For` einmalig `var rnd = new Random(42);` erzeugt und von allen Worker-Threads parallel über `rnd.NextDouble()` aufgerufen. Nach kurzer Laufzeit liefert `rnd` für alle Threads dauerhaft nur noch `0.0`. Was liegt vor?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** System.Random besitzt einen ungeschützten internen Zustandspuffer, sodass konkurrierende Aufrufe diesen lautlos in einen Nullzustand korrumpieren.
  * *Feedback:* Exakt! Unsynchronisierte Schreibzugriffe zerstören das interne Seed-Array von System.Random ohne Exception, bis jede Auslesung Null liefert.
* [ ] (0%) Durch den festen Start-Seed 42 erschöpft sich die deterministische Periode von System.Random auf mehreren Kernen nach wenigen tausend Schritten.
  * *Feedback:* Falsch. Die Periode von System.Random umfasst über zwei Milliarden Werte; der Zusammenbruch entsteht ausschließlich durch den parallelen Datenkonflikt.
* [ ] (0%) Sobald zwei Threads denselben Generator lesen, erkennt die Laufzeitumgebung das Datenrennen und setzt den Rückgabewert als Schutzmaßnahme auf Null.
  * *Feedback:* Falsch. .NET führt bei Standard-Arrays in Random keine automatische Race-Erkennung durch; die Nullen entstehen unmittelbar durch korrupte interne Indizes.
* [ ] (0%) In parallelen Lambda-Blöcken kopiert der Compiler das Referenzobjekt je Thread, wobei die Kopien jedoch mit uninitialisierten Nullwerten im Heap starten.
  * *Feedback:* Falsch. Alle Threads teilen sich genau dieselbe Referenz auf das eine Random-Objekt im Heap; eine automatische Thread-Kopie findet gerade nicht statt.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** `System.Random` (vor `.NET 6` bzw. als eigene Instanz) ist nicht threadsicher. Paralleles Mutieren des internen Zustandspuffers führt zu einem stillen Datenrennen, bis nur noch `0.0` entsteht. Lösung: `ThreadLocal<Random>` mit eigenem Seed je Thread oder `Random.Shared`.

---

## Frage 7 [Q03_T06_Q7]: C#-Code-Diagnose: Fehlpositioniertes Werkstück nach Greifvorgang *(multichoice, 1.0 Pkt.)*

Ein Werkstück liegt auf dem Hallenboden bei `(1.10, 0.06, -0.40)` unter `_rootNode`. Sobald sich der Roboter-TCP nähert, wird das Werkstück an den Greifer gehängt:

```csharp
private void StepSceneAndGrip(OpenGL gl)
{
    var tcpPos = _pinoleNode.GetWorldPosition();
    var wpPos  = _workpieceNode.GetWorldPosition();
    if (!_isGripped && Vector3.Distance(tcpPos, wpPos) < 0.12f)
    {
        _pinoleNode.AddChild(_workpieceNode);
        _isGripped = true;
    }
    _rootNode.Render(gl);
}
```

Beim anschließenden Schwenken bewegt sich das Werkstück zwar synchron mit dem Roboterarm, schwebt jedoch weit neben der Pinole in der Luft. Welche Ursache liegt vor?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Beim Umhängen unter _pinoleNode blieben die früheren lokalen Bodenkoordinaten (1.10, 0.06, -0.40) im Werkstück-Knoten erhalten.
  * *Feedback:* Richtig! Nach dem Re-Parenting wirken Tx, Ty und Tz relativ zu _pinoleNode und addieren den alten Hallenversatz auf die TCP-Position auf.
* [ ] (0%) Die Methode AddChild hängt das Werkstück zusätzlich an den Greifer, belässt den Knoten aber weiter in der Kinderliste von _rootNode.
  * *Feedback:* Falsch. SceneNode.AddChild entfernt den Knoten per child.Parent?.Children.Remove(child) vorher sauber aus seinem bisherigen Elternknoten.
* [ ] (0%) Nach dem Einhängen eines neuen Kindknotens muss gl.LoadIdentity() aufgerufen werden, weil sonst der Matrix-Stack doppelte Rotationen speichert.
  * *Feedback:* Falsch. SceneNode.Render kapselt jeden Knoten sauber mit PushMatrix und PopMatrix; fehlerhaft sind nur die alten lokalen Offsets des Werkstücks.
* [ ] (0%) Durch GetWorldPosition() vor AddChild wird die inverse Weltmatrix des Greifers im Werkstück gespeichert und beim Zeichnen negativ aufaddiert.
  * *Feedback:* Falsch. GetWorldPosition() liest rein ohne Seiteneffekte die aktuelle Position aus und verändert keinerlei Matrizen auf _workpieceNode.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Nach `_pinoleNode.AddChild(_workpieceNode)` bleiben die Eigenschaften `Tx, Ty, Tz` auf `(1.10f, 0.06f, -0.40f)`. Beim Greifen müssen diese lokalen Koordinaten auf `(0, 0, 0)` (bzw. einen kleinen Greifer-Offset) gesetzt werden, damit das Werkstück exakt am TCP sitzt.

---

## Frage 8 [Q03_T06_Q8]: Systemanalyse: OpenGL Depth Buffer (Z-Buffer) und Zustandsmaschine (Kapitel 05) *(multichoice, 1.0 Pkt.)*

Welche **zwei** Aussagen zur Funktionsweise des Z-Buffers und der OpenGL-Zustandsmaschine in `SharpGL` treffen zu?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Einmal aktivierte OpenGL-Modi wie GL_LIGHTING oder GL_PROJECTION bleiben wirksam, bis ein nachfolgender Befehl den Zustand explizit ändert.
  * *Feedback:* Richtig! OpenGL verwaltet alle Rendering-Parameter als globale Zustandsmaschine über die Lebensdauer des Kontexts hinweg.
* [x] **(50%)** Bei aktivem GL_DEPTH_TEST überschreibt ein gezeichnetes Fragment Farbe und Tiefe eines Pixels nur dann, wenn z_neu < z_buf gilt.
  * *Feedback:* Richtig! Dadurch überdecken vordere Flächen weiter entfernte Bauteile unabhängig von der Reihenfolge der Knoten im Szenengraphen.
* [ ] (-50%) Fehlt GL_DEPTH_BUFFER_BIT in gl.Clear, korrigiert der Tiefentest zwar weiter jede Überdeckung, invertiert aber alle Flächennormalen.
  * *Feedback:* Falsch. Ohne Löschen des Tiefenpuffers bleiben die kleinsten Tiefenwerte aus dem vorherigen Frame stehen, sodass neue Geometrie abgeschnitten wird.
* [ ] (-50%) Der Tiefenvergleich im Z-Buffer findet bereits während gl.PushMatrix() statt und bricht verdeckte Knoten noch vor der Dreiecksberechnung ab.
  * *Feedback:* Falsch. gl.PushMatrix() sichert lediglich eine 4x4-Transformationsmatrix auf dem Stack; der Z-Buffer prüft erst gerasterte Pixel-Fragmente.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** OpenGL arbeitet als globale Zustandsmaschine. Vor jedem Frame müssen daher sowohl `GL_COLOR_BUFFER_BIT` als auch `GL_DEPTH_BUFFER_BIT` gelöscht werden, damit der pixelweise Tiefentest `z_neu < z_buf` korrekte Sichtbarkeit liefert.

---
