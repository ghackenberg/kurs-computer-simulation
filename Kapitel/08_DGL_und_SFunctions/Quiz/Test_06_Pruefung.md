# Quiz 03 - Test 06 (Prüfungstest): SCARA-Inversion, Euler-Knicken & CancellationToken

**Test-ID:** `Test_06_Pruefung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_06_Pruefung`  
**Status:** 🔴 Prüfungstest (Klausurpool)

---

## Frage 1 [Q03_T06_Q1]: SCARA-Kinematik (Inversion): Pinolen-Ausfahrstrecke und Jacobi-Determinante *(cloze, 2.0 Pkt.)*

Ein 4-Achs-SCARA-Roboter besitzt die Abmessungen $H_{\text{Base}} = 0{,}50\,\text{m}$, $L_1 = 1{,}00\,\text{m}$ und $L_2 = 0{,}80\,\text{m}$. Der Greifer soll exakt auf die globale OpenGL-Höhe $y_{\text{TCP}} = 0{,}15\,\text{m}$ über dem Hallenboden positioniert werden. Der aktuelle Ellbogenwinkel beträgt $\theta_2 = +30^\circ$ ($\sin 30^\circ = 0{,}5$).

**a)** Berechnen Sie die erforderliche vertikale Pinolen-Ausfahrstrecke $d_3$ nach unten in **Metern**: {1:NUMERICAL:=0.35:0.01#Exakt! Aus y = H_Base - d_3 folgt d_3 = 0.50 - 0.15 = 0.35 m.~%50%0.65:0.01#Teilpunkte - Sie haben H_Base + y_TCP addiert statt zu subtrahieren.~%50%-0.35:0.01#Teilpunkte - Betrag korrekt, aber d_3 bezeichnet die positive Ausfahrstrecke nach unten.}

**b)** Berechnen Sie den Wert der Jacobi-Determinante $\det\mathbf{J}$ in **Quadratmetern ($\text{m}^2$)** (inklusive korrektem Vorzeichen): {1:NUMERICAL:=-0.40:0.01#Richtig! Mit det(J) = -L1 * L2 * sin(theta2) ergibt sich -1.00 * 0.80 * 0.5 = -0.40 m^2.~%50%0.40:0.01#Teilpunkte - Betrag korrekt, aber das negative Vorzeichen der SCARA-Jacobi-Determinante fehlt.~%50%-0.693:0.02#Teilpunkte - Sie haben cos(30 Grad) statt sin(30 Grad) fuer det(J) eingesetzt.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Pinolen-Hub $d_3$:** Aus $y_{\text{TCP}} = H_{\text{Base}} - d_3$ folgt $d_3 = H_{\text{Base}} - y_{\text{TCP}} = 0{,}50\,\text{m} - 0{,}15\,\text{m} = 0{,}35\,\text{m}$.

  * **Jacobi-Determinante:** Für die $2 \times 2$-SCARA-Kinematik gilt $\det\mathbf{J} = -L_1 L_2 \sin\theta_2 = -1{,}00 \cdot 0{,}80 \cdot \sin(30^\circ) = -0{,}40\,\text{m}^2$.

---

## Frage 2 [Q03_T06_Q2]: Euler-Knicken (Inversion): Maximal zulässige freie Knicklänge berechnen *(numerical, 1.5 Pkt.)*

Ein beidseitig gelenkig gelagerter Druckstab aus Stahl ($E = 210\,\text{GPa} = 2{,}1 \cdot 10^{11}\,\text{N/m}^2$, Euler-Fall 2) besitzt ein Profil mit dem axialen Flächenträgheitsmoment $I = 8{,}0 \cdot 10^{-7}\,\text{m}^4$. Im Betrieb soll der Stab eine kritische Knicklast von mindestens $N_{\text{knick}} = 184{,}23\,\text{kN}$ tragen können.

Berechnen Sie die maximal zulässige freie Stablänge $L$ in **Metern** (auf eine Nachkommastelle gerundet).

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `3.0` (± `0.05`) → 100%:** Exakt! L = sqrt((pi^2 * 2.1e11 * 8.0e-7) / 184230) = sqrt(9.0) = 3.0 m.
* **Wert `9.0` (± `0.1`) → 50%:** Teilpunkte: 9.0 m^2 ist L^2 vor dem Ziehen der Quadratwurzel.
* **Wert `0.96` (± `0.03`) → 50%:** Teilpunkte: Sie haben im Zähler der Euler-Formel den Faktor pi^2 vergessen.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Aus dem Euler-Fall 2 für beidseitig gelenkige Lagerung $N_{\text{knick}} = \frac{\pi^2 \cdot E \cdot I}{L^2}$ folgt durch Umstellen nach $L$:  

$L = \sqrt{\frac{\pi^2 \cdot E \cdot I}{N_{\text{knick}}}} = \sqrt{\frac{\pi^2 \cdot 2{,}1 \cdot 10^{11}\,\text{N/m}^2 \cdot 8{,}0 \cdot 10^{-7}\,\text{m}^4}{184\,230\,\text{N}}} = \sqrt{\frac{1\,658\,094}{184\,230}} \approx \sqrt{9{,}00} = 3{,}0\,\text{m}$.

---

## Frage 3 [Q03_T06_Q3]: C#-Code-Tracing: Rekonstruktion des seriellen Anteils in `ParallelRunner` *(numerical, 1.5 Pkt.)*

Die Methode `EstimateSerialFraction` berechnet aus den gemessenen Laufzeiten auf einem Kern (`t1`) und auf `p = 4` Kernen (`t4`) den seriellen Programmanteil in Prozent:

```csharp
double t1 = 100.0; // ms auf 1 Kern
double t4 = 32.5;  // ms auf 4 Kernen
int p = 4;
double speedup = t1 / t4;
double s = (1.0 / speedup - 1.0 / p) / (1.0 - 1.0 / p);
double sPercent = Math.Clamp(s, 0.0, 1.0) * 100.0;
```

Welchen exakten numerischen Wert (in Prozent) besitzt die Variable `sPercent` nach Ausführung dieses Ausschnitts?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `10.0` (± `0.1`) → 100%:** Richtig! 1/speedup = 0.325; (0.325 - 0.25) / 0.75 = 0.10 -> sPercent = 10.0 %.
* **Wert `0.1` (± `0.01`) → 50%:** Teilpunkte: 0.10 ist der serielle Anteil s als Dezimalbruch ohne abschließende Multiplikation mit 100.0.
* **Wert `7.5` (± `0.1`) → 50%:** Teilpunkte: Sie haben im Zähler 0.325 - 0.25 = 0.075 gerechnet, aber die Division durch (1 - 1/p) = 0.75 vergessen.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Es gilt $\frac{1}{\text{speedup}} = \frac{t_4}{t_1} = \frac{32{,}5}{100{,}0} = 0{,}325$. Mit $\frac{1}{p} = 0{,}25$ folgt $s = \frac{0{,}325 - 0{,}25}{1 - 0{,}25} = \frac{0{,}075}{0{,}75} = 0{,}10$, also `sPercent = 10.0`.

---

## Frage 4 [Q03_T06_Q4]: C#-Code-Lückentext: Asynchroner Start und kooperativer Abbruch in WPF *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie den Event-Handler einer WPF-Simulation, sodass lange Rechnungen den UI-Thread nicht blockieren und sauber über das Abbruch-Token gestoppt werden können:

```csharp
BtnStart.IsEnabled = false;
_cts = new [[1]]();
try
{
    await Task.[[2]](() => RunSimulation(_cts.Token), _cts.Token);
}
catch ([[3]])
{
    TxtStatus.Text = "Simulation durch Benutzer abgebrochen.";
}
finally
{
    BtnStart.IsEnabled = true;
    _cts?.Dispose();
}
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `CancellationTokenSource`
* `[[2]]` (Gruppe 2): `Run`
* `[[3]]` (Gruppe 3): `OperationCanceledException`
* `[[4]]` (Gruppe 1): `CancellationToken`
* `[[5]]` (Gruppe 1): `ParallelOptions`
* `[[6]]` (Gruppe 2): `Abort`
* `[[7]]` (Gruppe 2): `Invoke`
* `[[8]]` (Gruppe 3): `InvalidOperationException`
* `[[9]]` (Gruppe 3): `ArgumentOutOfRangeException`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** Der UI-Thread erzeugt eine `CancellationTokenSource`, übergibt `_cts.Token` an `Task.Run(...)` und fängt bei Benutzerabbruch gezielt `OperationCanceledException` ab, bevor der `finally`-Block Button und Token-Quelle freigibt.

---

## Frage 5 [Q03_T06_Q5]: Pipeline-Reihenfolge: Gesamtablauf einer statischen 2D-FEM-Lösung *(ddwtos, 1.0 Pkt.)*

Bringen Sie die **vier zentralen Berechnungsschritte eines statischen FEM-Fachwerklösers** von der Elementsteifigkeit bis zur Ergebnisauswertung in die korrekte Reihenfolge:

**Schritt 1:** [[1]] (Lokale 4x4-Elementmatrizen berechnen und in die Systemmatrix einfügen)  

**Schritt 2:** [[2]] (Freie und gelagerte Freiheitsgrade sauber in Teilmatrizen trennen)  

**Schritt 3:** [[3]] (Reduziertes symmetrisch positiv definites Gleichungssystem lösen)  

**Schritt 4:** [[4]] (Reaktionen, Normalkräfte und Vektorgleichgewicht ermitteln)

**Drag-and-Drop-Bausteine (`ddwtos`):**
* `[[1]]` (Gruppe 1): `Globale Matrix K via Scatter-Add (+=) assemblieren`
* `[[2]]` (Gruppe 1): `System in K_ff, K_fp, K_pf und f_f blockpartitionieren`
* `[[3]]` (Gruppe 1): `Unbekannte u_f per Cholesky-Zerlegung K_ff = L*L^T lösen`
* `[[4]]` (Gruppe 1): `Auflagerkräfte f_p = K_pf*u_f und Stabkräfte berechnen`
* `[[5]]` (Gruppe 1): `Diagonalelemente pauschal um 1e19 für Penalty erhöhen`
* `[[6]]` (Gruppe 1): `Alle Stabkräfte vor Aufbau der Matrix K schätzen`

**Musterherleitung & Gesamt-Feedback:**

**Lösungsablauf:** Erst wird $\mathbf{K}$ mittels Scatter-Add aufgebaut, dann durch Blockpartitionierung die reguläre SPD-Matrix $\mathbf{K}_{ff}$ isoliert, per Cholesky nach $\mathbf{u}_f$ gelöst und abschließend $\mathbf{f}_p = \mathbf{K}_{pf}\mathbf{u}_f$ samt Stabnormalkräften und Gleichgewichtscheck berechnet.

---

## Frage 6 [Q03_T06_Q6]: Threadsicherheit in .NET: Parallele Zugriffe auf `System.Random` *(multichoice, 1.0 Pkt.)*

In einer Monte-Carlo-Simulation wird vor `Parallel.For` genau einmal `var rnd = new Random(42);` instanziiert und von allen Worker-Threads gleichzeitig über `rnd.NextDouble()` aufgerufen. Nach wenigen tausend Iterationen liefert `rnd` für alle Threads plötzlich dauerhaft nur noch `0.0`. Was ist passiert?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** System.Random ist nicht threadsicher, sodass gleichzeitige Zugriffe ohne Lock den internen Seed-Array-Zustand lautlos in einen Nullzustand korrumpieren.
  * *Feedback:* Exakt! Unsynchronisierte Schreibzugriffe zerstören die internen Zustandsvariablen von System.Random ohne jede Exception.
* [ ] (0%) Mit dem festen Start-Seed 42 erzeugt Random in .NET genau zehntausend Pseudozufallswerte und schaltet danach planmäßig auf konstante Rückgabe von 0.0 um.
  * *Feedback:* Falsch. Ein einziger Seed liefert bei sequentiellem Aufruf Milliarden Werte; der Abbruch entsteht allein durch den parallelen Datenkonflikt.
* [ ] (0%) In Parallel.For rundet der C#-Compiler Gleitkommarückgaben aus einem äußeren Lambda-Scope nach einiger Zeit automatisch auf die nächste ganze Zahl 0 ab.
  * *Feedback:* Falsch. Der Compiler verändert keine Datentypen in Lambdas; die Nullwerte stammen direkt aus dem korrupten Zustand der Random-Instanz.
* [ ] (0%) Das .NET-Betriebssystem blockiert nach einer kurzen Aufwärmphase jede Instanz von System.Random zugunsten von kryptographischer Hardware-Zufallserzeugung.
  * *Feedback:* Falsch. Weder OS noch .NET sperren Random nach einem Warmup; der Fehler ist eine klassische Race Condition im internen Zustandspuffer.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** `System.Random` besitzt intern einen veränderlichen Zustandspuffer ohne Synchronisation. Greifen mehrere Threads zugleich darauf zu, überschreiben sich die Indizes gegenseitig (Race Condition), bis nur noch Nullen entstehen. Abhilfe schaffen `ThreadLocal<Random>` (reproduzierbar mit eigenem Seed je Thread) oder `Random.Shared`.

---

## Frage 7 [Q03_T06_Q7]: C#-Bug-Diagnose: Schwebendes Werkstück nach Szenengraph Re-Parenting *(multichoice, 1.0 Pkt.)*

Ein Werkstück liegt auf dem Hallenboden an Weltposition `(1.10, 0.06, -0.40)` unter `_rootNode`. Sobald der SCARA-Greifer nahe genug ist, wird beim Greifen folgender Code ausgeführt:

```csharp
if (distance < 0.12f)
{
    _pinoleNode.AddChild(_workpieceNode);
}
```

Beim anschließenden Verfahren des Roboters schwebt das Werkstück plötzlich weit entfernt neben dem Greifer in der Luft und bewegt sich parallel mit. Was wurde vergessen?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Beim Einhängen unter _pinoleNode wurden die alten lokalen Bodenkoordinaten (1.10, 0.06, -0.40) auf dem Werkstück nicht auf (0, 0, 0) zurückgesetzt.
  * *Feedback:* Richtig! Nach dem Re-Parenting wirken Tx, Ty und Tz relativ zum neuen Elternknoten _pinoleNode und addieren den Boden-Offset noch einmal auf die TCP-Position.
* [ ] (0%) Die Methode AddChild fügt das Werkstück nur als Kopie hinzu, ohne es aus der Kinderliste des Wurzelknotens _rootNode zuvor automatisch zu entfernen.
  * *Feedback:* Falsch. SceneNode.AddChild löst das Kind per child.Parent?.Children.Remove(child) selbstständig von seinem vorherigen Elternknoten.
* [ ] (0%) Im Szenengraph muss nach jedem Re-Parenting zwingend gl.LoadIdentity() aufgerufen werden, da sonst der Matrix-Stack alle Rotationen dauerhaft verdoppelt.
  * *Feedback:* Falsch. Render arbeitet je Frame dynamisch mit PushMatrix und PopMatrix; das Problem ist einzig der alte lokale Translations-Offset auf _workpieceNode.
* [ ] (0%) Ein SceneNode mit bereits vergebenen Koordinaten darf laut SharpGL nur direkt unter _rootNode hängen und ignoriert alle Gelenkrotationen seiner Eltern.
  * *Feedback:* Falsch. Jedes Kind erbt die Transformation seines Elternknotens; genau deshalb bewegt sich das Werkstück ja mit, nur eben mit dem alten Versatz.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Nach `_pinoleNode.AddChild(_workpieceNode)` stehen `Tx, Ty, Tz` immer noch auf der alten Bodenposition `(1.10, 0.06, -0.40)`. Erst das Nullen auf `(0.0f, 0.0f, 0.0f)` zentriert das gegriffene Werkstück exakt am Greifer.

---

## Frage 8 [Q03_T06_Q8]: Systemanalyse: OpenGL Depth Buffer (Z-Buffer) und Zustandsmaschine (Kapitel 05) *(multichoice, 1.0 Pkt.)*

Welche **zwei** Aussagen zur Funktionsweise des Z-Buffers und der OpenGL-Zustandsmaschine in `SharpGL` treffen zu?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Einmal gesetzte OpenGL-Zustände wie GL_LIGHTING oder GL_MODELVIEW bleiben aktiv, bis ein späterer Befehl sie explizit umschaltet oder deaktiviert.
  * *Feedback:* Richtig! Da OpenGL eine globale Zustandsmaschine ist, wirken aktive Modi über ganze Zeichenaufrufe hinweg weiter.
* [x] **(50%)** Beim Aktivieren von GL_DEPTH_TEST überschreibt ein gezeichnetes Fragment Farb- und Tiefenwert eines Pixels nur dann, wenn z_neu < z_buf erfüllt ist.
  * *Feedback:* Richtig! So verdecken vordere Bauteile automatisch weiter entfernte Geometrie unabhängig von der Zeichenreihenfolge der Knoten.
* [ ] (-50%) Ohne GL_DEPTH_BUFFER_BIT in gl.Clear zeichnet OpenGL zwar korrekt verdeckte Kanten, setzt aber alle Materialfarben automatisch auf Schwarz zurück.
  * *Feedback:* Falsch. Fehlt GL_DEPTH_BUFFER_BIT beim Löschen, bleiben alte Tiefenwerte aus Frame 1 stehen, sodass neue Frames flackern oder einfrieren.
* [ ] (-50%) Der Z-Buffer prüft die Tiefensortierung bereits direkt beim Aufruf von gl.PushMatrix(), noch bevor überhaupt ein einziges Vertex gezeichnet wird.
  * *Feedback:* Falsch. gl.PushMatrix() sichert lediglich die Transformationsmatrix auf dem Stack; der Z-Buffer arbeitet erst pixelweise bei den gezeichneten Dreiecken bzw. Quads.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** OpenGL arbeitet als zustandsbehaftete Pipeline. Vor jedem Frame müssen daher sowohl `GL_COLOR_BUFFER_BIT` als auch `GL_DEPTH_BUFFER_BIT` gelöscht werden, damit der Tiefentest `z_neu < z_buf` korrekte Verdeckung liefert.

---
