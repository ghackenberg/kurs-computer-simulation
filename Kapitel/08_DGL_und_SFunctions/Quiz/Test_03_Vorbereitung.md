# Quiz 03 - Test 03 (Vorbereitungstest): SCARA-Pose, Schrägstab-Normalkraft & TPL-Architektur

**Test-ID:** `Test_03_Vorbereitung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_03_Vorbereitung`  
**Status:** 🟢 Vorbereitungstest (Freigegeben zum Üben)

---

## Frage 1 [Q03_T03_Q1]: SCARA-Kinematik: Horizontale TCP-Koordinaten bei kombinierten Schwenkwinkeln *(cloze, 2.0 Pkt.)*

Ein 4-Achs-SCARA-Roboter besitzt im rechtshändigen OpenGL-Szenengraphen (`+Y` nach oben als Drehachse der Schwenkgelenke) die Auslegerlängen $L_1 = 1{,}20\,\text{m}$ und $L_2 = 0{,}80\,\text{m}$ bei einer Sockelhöhe $H_{\text{Base}} = 0{,}60\,\text{m}$. In der aktuellen Teach-In-Pose betragen die Gelenkwinkel $\theta_1 = +30^\circ$ und $\theta_2 = +15^\circ$, während die Pinole um $d_3 = 0{,}25\,\text{m}$ nach unten ausgefahren ist.

**a)** Berechnen Sie die globale X-Koordinate $x_{\text{TCP}}$ des Greifers in **Metern** (auf drei Nachkommastellen gerundet): {1:NUMERICAL:=1.605:0.005#Exakt! x_TCP = 1.20 * cos(30°) + 0.80 * cos(30° + 15°) = 1.0392 + 0.5657 = 1.605 m.~%50%1.812:0.005#Teilpunkte: Sie haben für den zweiten Arm cos(15°) statt des Summenwinkels cos(theta_1 + theta_2) = cos(45°) eingesetzt.~%50%1.166:0.005#Teilpunkte: 1.166 m verwendet den Sinus statt des Cosinus für die X-Komponente.}

**b)** Berechnen Sie die globale Z-Koordinate $z_{\text{TCP}}$ des Greifers in **Metern** (inklusive Vorzeichen, auf drei Nachkommastellen gerundet): {1:NUMERICAL:=-1.166:0.005#Richtig! Im rechtshändigen OpenGL-System gilt z_TCP = -(1.20 * sin(30°) + 0.80 * sin(45°)) = -(0.6000 + 0.5657) = -1.166 m.~%50%1.166:0.005#Teilpunkte: Betrag korrekt, aber Vorzeichenfehler! Eine positive Drehung um +Y schwenkt +X in Richtung -Z.~%50%-0.807:0.005#Teilpunkte: Sie haben für Arm 2 den Relativwinkel sin(15°) statt des Summenwinkels sin(45°) verwendet.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Absolute Ausrichtung des zweiten Arms:** $\theta_1 + \theta_2 = 30^\circ + 15^\circ = 45^\circ$.

  * **X-Koordinate:** $x_{\text{TCP}} = L_1\cos\theta_1 + L_2\cos(\theta_1 + \theta_2) = 1{,}20\cos(30^\circ) + 0{,}80\cos(45^\circ) = 1{,}0392 + 0{,}5657 = 1{,}605\,\text{m}$.

  * **Z-Koordinate (rechtshändig um `+Y`):** $z_{\text{TCP}} = -\big(L_1\sin\theta_1 + L_2\sin(\theta_1 + \theta_2)\big) = -(1{,}20\sin(30^\circ) + 0{,}80\sin(45^\circ)) = -(0{,}6000 + 0{,}5657) = -1{,}166\,\text{m}$.

---

## Frage 2 [Q03_T03_Q2]: 2D-FEM Post-Processing: Stabnormalkraft aus beidseitigen Knotenverschiebungen *(numerical, 1.5 Pkt.)*

Ein gerader Stahl-Fachwerkstab ($E = 200\,\text{GPa}$, Querschnittsfläche $A = 2{,}5\,\text{cm}^2$) verläuft von Knoten $1$ bei $(0{,}0;\; 0{,}0)\,\text{m}$ zu Knoten $2$ bei $(3{,}0;\; 4{,}0)\,\text{m}$. Die statische FEM-Lösung liefert an beiden Knoten die Verschiebungen $\vec{u}_1 = (+0{,}5;\; -1{,}0)^\top\,\text{mm}$ und $\vec{u}_2 = (+2{,}5;\; +1{,}5)^\top\,\text{mm}$.

Berechnen Sie die axiale Stabnormalkraft $N$ in **Kilonewton ($\text{kN}$)** (inklusive Vorzeichen).

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `32.0` (± `0.1`) → 100%:** Exakt! Mit L = 5.0 m, c = 0.6, s = 0.8 gilt DeltaL = 0.6*(2.5 - 0.5) + 0.8*(1.5 - (-1.0)) = 3.2 mm und k = 10 MN/m, also N = +32.0 kN.
* **Wert `-32.0` (± `0.1`) → 50%:** Teilpunkte: Betrag korrekt, aber Sie haben (u_1 - u_2) statt (u_2 - u_1) gebildet und damit Zug als Druck gewertet.
* **Wert `32000` (± `10`) → 50%:** Teilpunkte: 32000 ist die Normalkraft in Newton statt in Kilonewton (+32.0 kN).
* **Wert `31.0` (± `0.1`) → 50%:** Teilpunkte: Sie haben die Richtungskomponenten c = dx/L und s = dy/L bei der Projektion vertauscht (0.8*2.0 + 0.6*2.5 = 3.1 mm).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

1. Geometrie und Steifigkeit: $L = \sqrt{3^2 + 4^2} = 5{,}0\,\text{m}$, Einheitsvektor $\vec{n} = (c;\; s)^\top = (0{,}6;\; 0{,}8)^\top$, Federsteifigkeit $k = \frac{2{,}0 \cdot 10^{11}\,\text{N/m}^2 \cdot 2{,}5 \cdot 10^{-4}\,\text{m}^2}{5{,}0\,\text{m}} = 10{,}0\,\text{MN/m}$.

2. Axiale Dehnung und Normalkraft: $\Delta L = 0{,}6\,(2{,}5 - 0{,}5) + 0{,}8\,(1{,}5 - (-1{,}0)) = 1{,}2 + 2{,}0 = +3{,}2\,\text{mm} = 0{,}0032\,\text{m} \implies N = 10^7\,\text{N/m} \cdot 0{,}0032\,\text{m} = +32\,000\,\text{N} = +32{,}0\,\text{kN}$.

---

## Frage 3 [Q03_T03_Q3]: C#-Code-Tracing: Gedrosselte Fortschrittsmeldung in `ParticleField` *(numerical, 1.5 Pkt.)*

In einer gekoppelten Partikelsimulation (`ParticleField`) wird die UI-Fortschrittsmeldung per Modulo-Prüfung gedrosselt und der Endschritt zusätzlich erzwungen:

```csharp
int totalSteps = 12;
int reports = 0;
double progressSum = 0.0;

for (int step = 1; step <= totalSteps; step++)
{
    field.StepSequential(0.01);
    if (step % 5 == 0 || step == totalSteps)
    {
        reports++;
        progressSum += ((double)step / totalSteps) * 100.0;
    }
}

double checkSum = reports * 100.0 + progressSum;
```

Welchen exakten numerischen Wert besitzt `checkSum` nach Ablauf der Schleife?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `525.0` (± `0.1`) → 100%:** Richtig! Gemeldet wird bei step = 5, 10 und 12 (reports = 3); progressSum = (5 + 10 + 12)/12 * 100 = 225.0, somit checkSum = 300.0 + 225.0 = 525.0.
* **Wert `325.0` (± `0.1`) → 50%:** Teilpunkte: Sie haben die Zusatzbedingung step == totalSteps am Schleifenende übersehen (nur step = 5 und 10 -> reports = 2, progressSum = 125.0).
* **Wert `400.0` (± `0.1`) → 50%:** Teilpunkte: 400.0 ergibt sich bei fehlerhafter C#-Ganzzahldivision step / totalSteps ohne (double)-Cast (0 + 0 + 100 = 100.0 plus 300.0).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Die `if`-Bedingung greift genau dreimal bei `step = 5`, `step = 10` und beim Endschritt `step = 12` (`reports = 3`). Damit summieren sich die Prozentwerte auf `progressSum = (5/12 + 10/12 + 12/12) * 100 = (27/12) * 100 = 225.0`, und `checkSum = 3 * 100.0 + 225.0 = 525.0`.

---

## Frage 4 [Q03_T03_Q4]: C#-Code-Lückentext: Stabnormalkraft in `TrussElement.ComputeNormalForce` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie die Implementierung von `ComputeNormalForce` für ein 2D-Fachwerkelement (mit Einheitsrichtungsvektor `(c, s)` von `Node1` zu `Node2`):

```csharp
public double ComputeNormalForce(Vector<double> u)
{
    var (c, s) = Direction;
    double dux = u[Node2.DofX] - u[Node1.DofX];
    double duy = [[1]] - u[Node1.DofY];
    double deltaL = c * dux + s * duy;
    double strain = deltaL / [[2]];
    return YoungsModulus * [[3]] * strain;
}
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `u[Node2.DofY]`
* `[[2]]` (Gruppe 2): `Length`
* `[[3]]` (Gruppe 3): `Area`
* `[[4]]` (Gruppe 1): `u[Node1.DofX]`
* `[[5]]` (Gruppe 1): `u[Node2.DofX]`
* `[[6]]` (Gruppe 2): `Area`
* `[[7]]` (Gruppe 2): `YoungsModulus`
* `[[8]]` (Gruppe 3): `Length`
* `[[9]]` (Gruppe 3): `deltaL`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** Die relative Y-Verschiebung lautet `u[Node2.DofY] - u[Node1.DofY]`. Aus der Längenänderung `deltaL` folgt die Dehnung `strain = deltaL / Length`, und das Hooke'sche Gesetz $\sigma = E \cdot \varepsilon$ ergibt multipliziert mit dem Querschnitt `Area` die Normalkraft $N = E \cdot A \cdot \varepsilon$.

---

## Frage 5 [Q03_T03_Q5]: Konzept-Zuordnung: Fehlerbilder & TPL-Mechanismen (Kapitel 06) *(matching, 1.0 Pkt.)*

Ordnen Sie den vier Fehlerbildern einer mehrkernigen WPF-Partikelsimulation jeweils die passende technische Lösung aus Kapitel 06 zu (beachten Sie zwei Überhang-Distraktoren).

**Zuordnungspaare & Überhang-Distraktoren (`matching`):**
* Das Simulationsfenster friert beim Starten einer langen Berechnung vollständig ein und verarbeitet keine Klicks mehr $\to$ **Auslagern der Rechenschleife mit await Task.Run(...) in den ThreadPool**
* Ein Hintergrund-Thread löst beim Schreiben auf eine Statusanzeige eine InvalidOperationException wegen Thread-Affinität aus $\to$ **Entkoppelte Rückmeldung über IProgress<T> mit Instanziierung im UI-Thread**
* Ein abgebrochener Simulationslauf hinterlässt halbfertige Zustände, weil der Worker abrupt von außen beendet werden soll $\to$ **Kooperative Prüfung mittels CancellationTokenSource und OperationCanceledException**
* Parallele Monte-Carlo-Läufe korrumpieren einen gemeinsam genutzten Zufallsgenerator lautlos zu dauerhaften Nullwerten $\to$ **Thread-isolierte Instanzen via ThreadLocal<Random> oder Random.Shared**
* *(Überhang-Distraktor)* $\to$ Synchrones lock-Objekt auf das gesamte Partikel-Array in jedem Einzelschritt
* *(Überhang-Distraktor)* $\to$ Ungedrosselte Fortschrittsmeldungen pro Partikel in einer Millionen-Schleife

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** `Task.Run` hält den UI-Dispatcher reaktionsfähig, `IProgress<T>` entkoppelt Status-Updates ohne WPF-Abhängigkeit im Kernmodell, `CancellationTokenSource` garantiert geordneten kooperativen Abbruch und `ThreadLocal<Random>`/`Random.Shared` beseitigen Race Conditions auf dem Zufallszustand.

---

## Frage 6 [Q03_T03_Q6]: Numerische Lineare Algebra: Cholesky-Zerlegung vs. allgemeine LU-Zerlegung *(multichoice, 1.0 Pkt.)*

Aus welchem wesentlichen numerischen Grund wird für das partitionierte statische FEM-System $\mathbf{K}_{ff}\mathbf{u}_f = \mathbf{f}_f$ eine Cholesky-Faktorisierung statt einer allgemeinen LU-Zerlegung eingesetzt?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Durch Ausnutzung der Symmetrie von K_ff sinkt der Rechenaufwand auf rund ein Drittel von LU und Zeilenpivotisierung entfällt.
  * *Feedback:* Richtig! Cholesky benötigt bei dichten Matrizen ca. (1/3)*n^3 Operationen (gegenüber (2/3)*n^3 bei LU), speichert nur L und erkennt Singularitäten direkt am Radikanden <= 0.
* [ ] (0%) Sie reduziert auch bei vollbesetzten Steifigkeitsmatrizen die Faktorisierungszeit von kubischer auf quadratische Komplexität.
  * *Feedback:* Falsch. Die Cholesky-Zerlegung selbst bleibt O(n^3); erst das nachfolgende Vorwärts- und Rückwärtseinsetzen skaliert mit O(n^2).
* [ ] (0%) Sie faktorisiert ebenso rechteckige Matrizen überbestimmter idealer Fachwerke ohne vorherige Separation der Lagerzeilen.
  * *Feedback:* Falsch. Cholesky verlangt zwingend eine quadratische, symmetrische und positiv definite (SPD) Teilmatrix K_ff nach der Blockpartitionierung.
* [ ] (0%) Durch eine interne Umsortierung der Freiheitsgrade überführt sie jedes ebene Tragwerk vorab auf eine Bandbreite von höchstens zwei.
  * *Feedback:* Falsch. Die Bandbreite hängt von der Netztopologie und Knotennummerierung ab; eine dichte Matrix besitzt keine feste Bandbreite von zwei.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Da $\mathbf{K}_{ff}$ symmetrisch positiv definit (SPD) ist, gilt $\mathbf{U} = \mathbf{L}^\top$. Dadurch halbiert sich sowohl der Speicherbedarf als auch die Anzahl der Gleitkommaoperationen ($\frac{1}{3}n_f^3$ gegenüber $\frac{2}{3}n_f^3$ bei LU), während auf numerische Pivotisierung verzichtet werden kann.

---

## Frage 7 [Q03_T03_Q7]: C#-Code-Diagnose: Verschwindende 3D-Szene nach Fenster-Resize *(multichoice, 1.0 Pkt.)*

In einer `SharpGL`-WPF-Anwendung wird nach dem Ändern der Fenstergröße beim anschließenden Rendern plötzlich keine Geometrie mehr im Viewport angezeigt:

```csharp
private void OpenGlView_Resized(object sender, OpenGLRoutedEventArgs args)
{
    var gl = args.OpenGL;
    gl.MatrixMode(OpenGL.GL_PROJECTION);
    gl.LoadIdentity();
    double aspect = OpenGlView.ActualWidth / Math.Max(OpenGlView.ActualHeight, 1.0);
    gl.Perspective(45.0, aspect, 0.1, 100.0);
}

private void OpenGlView_OpenGLDraw(object sender, OpenGLRoutedEventArgs args)
{
    var gl = args.OpenGL;
    gl.Clear(OpenGL.GL_COLOR_BUFFER_BIT | OpenGL.GL_DEPTH_BUFFER_BIT);
    gl.LoadIdentity();
    _camera.Apply(gl);
    _rootNode.Render(gl);
}
```

Welche exakte Zustandsursache führt zum Verschwinden der gesamten 3D-Szene?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Der aktive Matrix-Modus bleibt auf GL_PROJECTION stehen, sodass LoadIdentity und Kameraaufruf in Draw die Projektionsmatrix überschreiben.
  * *Feedback:* Exakt! Da weder am Ende von Resized noch zu Beginn von OpenGLDraw auf GL_MODELVIEW umgeschaltet wird, löscht gl.LoadIdentity() die Perspektivmatrix.
* [ ] (0%) Die Methode gl.Perspective multipliziert die neue Projektion auf eine ungelöschte View-Matrix und kippt damit die Sichtpyramide aus dem Raum.
  * *Feedback:* Falsch. Unmittelbar vor gl.Perspective wird gl.LoadIdentity() im Projektions-Stack aufgerufen; erst das fehlende Umschalten auf GL_MODELVIEW zerstört die Projektion.
* [ ] (0%) Bei einem Querformatfenster wird das Seitenverhältnis aspect größer als eins, was bei 45 Grad Öffnungswinkel zu einer nahen Clipping-Abschneidung führt.
  * *Feedback:* Falsch. Für übliche Breitbildfenster gilt aspect > 1.0 völlig regulär und passt lediglich den horizontalen Bildausschnitt an das Fenster an.
* [ ] (0%) Das Resize-Ereignis läuft in WPF auf einem separaten Render-Thread ab und leert beim Verlassen den gemeinsamen Depth Buffer des Hauptfensters.
  * *Feedback:* Falsch. Alle SharpGL-Events laufen auf demselben UI-Thread; außerdem verstellt Resized hier keinen Tiefenpuffer, sondern lässt den MatrixMode im Projektionszustand.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** OpenGL ist eine Zustandsmaschine. Am Ende von `OpenGlView_Resized` (und defensiv am Anfang von `OpenGlView_OpenGLDraw`) muss zwingend `gl.MatrixMode(OpenGL.GL_MODELVIEW);` stehen, bevor `gl.LoadIdentity()` und `_camera.Apply(gl)` ausgeführt werden.

---

## Frage 8 [Q03_T03_Q8]: Systemanalyse: WPF Thread-Affinität & Fortschritts-Drosselung *(multichoice, 1.0 Pkt.)*

Welche **zwei** architektonischen Vorgaben sind bei der Kopplung einer parallelen `Task.Run`-Simulation mit einer WPF-Oberfläche einzuhalten?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Direkte Schreibzugriffe aus einem Worker-Thread auf UI-Steuerelemente wie ProgressBar.Value lösen durch STA-Bindung eine InvalidOperationException aus.
  * *Feedback:* Richtig! Nur der UI-Dispatcher-Thread besitzt Eigentumsrecht an WPF-Controls; Hintergrund-Threads benötigen Entkopplung über IProgress<T>.
* [x] **(50%)** Statusmeldungen über IProgress<T> müssen im Worker durch Modulo oder Zeitintervall gedrosselt werden, damit die UI-Message-Queue nicht überlastet wird.
  * *Feedback:* Richtig! Hunderttausende ungefilterte Report()-Aufrufe pro Sekunde blockieren die Ereigniswarteschlange und machen die Oberfläche unbedienbar.
* [ ] (-50%) Die physikalische Schrittschleife im Worker sollte pro Iteration synchron Dispatcher.Invoke aufrufen, um Thread-Wechsel zwischen den Kernen zu minimieren.
  * *Feedback:* Falsch. Synchrones Dispatcher.Invoke serialisiert alle parallelen Threads auf den einen UI-Thread und zerstört die Trennung von Logik und GUI.
* [ ] (-50%) Ein Start-Click-Handler darf kein async und await verwenden, weil jede asynchrone Fortsetzung nach Task.Run die UI-Elemente für andere Threads öffnet.
  * *Feedback:* Falsch. Gerade async void mit await Task.Run(...) kehrt nach dem Hintergrundlauf sauber in den SynchronizationContext des UI-Threads zurück.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Saubere WPF-TPL-Architektur entkoppelt das Rechenmodell vollständig von WPF-Typen: Der UI-Handler nutzt `async`/`await` + `Task.Run`, während der Worker lediglich gedrosselt über `IProgress<T>` berichtet und kooperativ auf `CancellationToken` reagiert.

---
