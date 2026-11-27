# Quiz 03 - Test 03 (Vorbereitungstest): SCARA-Pose, 45°-Stabkraft & TPL-Architektur

**Test-ID:** `Test_03_Vorbereitung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_03_Vorbereitung`  
**Status:** 🟢 Vorbereitungstest (Freigegeben zum Üben)

---

## Frage 1 [Q03_T03_Q1]: SCARA-Kinematik: Horizontale Reichweite x und vertikale Pinolen-Höhe y *(cloze, 2.0 Pkt.)*

Ein 4-Achs-SCARA-Roboter besitzt im OpenGL-Szenengraphen die Geometrieabmessungen $H_{\text{Base}} = 0{,}60\,\text{m}$, $L_1 = 1{,}20\,\text{m}$ und $L_2 = 0{,}80\,\text{m}$. In der aktuellen Teach-In-Pose stehen die beiden Schwenkwinkel auf $\theta_1 = +30^\circ$ und $\theta_2 = +60^\circ$, während die vertikale Pinole um $d_3 = 0{,}25\,\text{m}$ nach unten ausgefahren ist.

**a)** Berechnen Sie die globale X-Koordinate $x_{\text{TCP}}$ des Greifers in **Metern** (auf drei Nachkommastellen gerundet): {1:NUMERICAL:=1.039:0.01#Exakt! x = 1.20 * cos(30°) + 0.80 * cos(30° + 60°) = 1.20 * 0.8660 + 0.80 * 0 = 1.039 m.~%50%1.439:0.01#Teilpunkte: Sie haben cos(60°) statt cos(theta_1 + theta_2) = cos(90°) gerechnet (relativer Winkel statt Summenwinkel).~%50%0.6:0.01#Teilpunkte: Sie haben sin(30°) = 0.5 statt cos(30°) für die X-Komponente verwendet.}

**b)** Berechnen Sie die globale OpenGL-Höhenkoordinate $y_{\text{TCP}}$ des Greifers in **Metern**: {1:NUMERICAL:=0.35:0.01#Richtig! y = H_Base - d_3 = 0.60 - 0.25 = 0.35 m.~%50%0.85:0.01#Teilpunkte: Vorzeichenfehler! Da die Pinole nach unten (-Y) ausfährt, gilt H_Base - d_3 statt H_Base + d_3.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **X-Koordinate (Vorwärtskinematik):** $x_{\text{TCP}} = L_1\cos\theta_1 + L_2\cos(\theta_1 + \theta_2) = 1{,}20\cos(30^\circ) + 0{,}80\cos(90^\circ) = 1{,}20 \cdot 0{,}8660 + 0 = 1{,}039\,\text{m}$.

  * **Y-Koordinate (Vertikalhub nach unten):** $y_{\text{TCP}} = H_{\text{Base}} - d_3 = 0{,}60\,\text{m} - 0{,}25\,\text{m} = 0{,}35\,\text{m}$.

---

## Frage 2 [Q03_T03_Q2]: 2D-FEM Post-Processing: Normalkraft aus Knotenverschiebung unter 45 Grad *(numerical, 1.5 Pkt.)*

Ein schräger Fachwerkstab ist unter $\alpha = 45^\circ$ geneigt ($\cos 45^\circ = \sin 45^\circ = \frac{1}{\sqrt{2}} \approx 0{,}7071$) und hat die unverformte Länge $L = 2{,}0\,\text{m}$, den Elastizitätsmodul $E = 200\,\text{GPa}$ sowie die Querschnittsfläche $A = 2{,}0\,\text{cm}^2 = 2{,}0 \cdot 10^{-4}\,\text{m}^2$. Die Cholesky-Lösung liefert am Startknoten $1$ die Verschiebung $\vec{u}_1 = (0;\; 0)^\top$ und am Endknoten $2$ die Verschiebung $\vec{u}_2 = (1{,}414\,\text{mm};\; 1{,}414\,\text{mm})^\top$ (entsprechend $\sqrt{2}\,\text{mm}$ in X- und Y-Richtung).

Berechnen Sie die axiale Stabnormalkraft $N$ in **Kilonewton ($\text{kN}$)** (Zug positiv).

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `40.0` (± `0.2`) → 100%:** Exakt! DeltaL = 0.7071 * 1.414 mm + 0.7071 * 1.414 mm = 2.0 mm = 0.002 m; N = (2e11 * 2e-4 / 2.0) * 0.002 = 40000 N = 40.0 kN.
* **Wert `40000` (± `200`) → 50%:** Teilpunkte: 40000 N ist die Normalkraft in Newton statt in Kilonewton (40.0 kN).
* **Wert `28.28` (± `0.2`) → 50%:** Teilpunkte: Sie haben nur eine Koordinatenkomponente oder ohne Projektion gerechnet statt beide Anteile in Stabrichtung aufzusummieren.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

1. Projektion der Relativverschiebung auf die Stabachse: $\Delta L = c(u_{x2} - u_{x1}) + s(u_{y2} - u_{y1}) = \frac{1}{\sqrt{2}}\sqrt{2}\,\text{mm} + \frac{1}{\sqrt{2}}\sqrt{2}\,\text{mm} = 2{,}0\,\text{mm} = 0{,}002\,\text{m}$.

2. Axiale Normalkraft: $N = \frac{E \cdot A}{L} \cdot \Delta L = \frac{2{,}0\cdot 10^{11} \cdot 2{,}0\cdot 10^{-4}}{2{,}0} \cdot 0{,}002\,\text{N} = 2{,}0\cdot 10^7 \cdot 0{,}002 = 40\,000\,\text{N} = +40{,}0\,\text{kN}$ (Zug).

---

## Frage 3 [Q03_T03_Q3]: C#-Code-Tracing: Benchmark-Auswertung in `ParallelRunner` *(numerical, 1.5 Pkt.)*

In einem Multi-Core-Benchmark werden sequentielle Laufzeit `t1` und parallele Laufzeit `tp` auf `p = 6` Kernen nach dem JIT-Warmup gemessen:

```csharp
double t1 = 120.0; // ms auf 1 Kern
double tp = 40.0;  // ms auf 6 Kernen
int p = 6;
double speedup = t1 / tp;
double efficiencyPercent = (speedup / p) * 100.0;
```

Welchen exakten numerischen Wert (in Prozent) besitzt die Variable `efficiencyPercent`?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `50.0` (± `0.1`) → 100%:** Richtig! speedup = 120.0 / 40.0 = 3.0; efficiencyPercent = (3.0 / 6) * 100.0 = 50.0 %.
* **Wert `3.0` (± `0.05`) → 50%:** Teilpunkte: 3.0 ist nur der Speedup S(6) ohne Division durch die Kernanzahl p = 6 und Prozent-Umrechnung.
* **Wert `0.5` (± `0.01`) → 50%:** Teilpunkte: 0.5 ist die Effizienz als Dezimalwert statt in Prozent (50.0 %).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Aus $S(6) = \frac{T_1}{T_6} = \frac{120{,}0}{40{,}0} = 3{,}0$ ergibt sich die parallele Effizienz $E(6) = \frac{3{,}0}{6} = 0{,}50 = 50{,}0\,\%$.

---

## Frage 4 [Q03_T03_Q4]: C#-Code-Lückentext: Stabnormalkraft in `TrussElement.ComputeNormalForce` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie die FEM-Post-Processing-Methode `ComputeNormalForce` für einen 2D-Fachwerkstab (mit Einheitsrichtungsvektor `(c, s)`):

```csharp
public double ComputeNormalForce(Vector<double> u)
{
    var (c, s) = Direction;
    double dux = u[Node2.DofX] - u[Node1.DofX];
    double duy = u[Node2.DofY] - u[Node1.DofY];
    double deltaL = c * [[1]] + s * duy;
    return [[2]] * Area * deltaL / [[3]];
}
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `dux`
* `[[2]]` (Gruppe 2): `YoungsModulus`
* `[[3]]` (Gruppe 3): `Length`
* `[[4]]` (Gruppe 1): `duy`
* `[[5]]` (Gruppe 1): `Length`
* `[[6]]` (Gruppe 2): `Node1.DofX`
* `[[7]]` (Gruppe 2): `u.L2Norm()`
* `[[8]]` (Gruppe 3): `Area`
* `[[9]]` (Gruppe 3): `c`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** Die Längenänderung $\Delta L$ ergibt sich aus dem Skalarprodukt $\vec{n}^\top (\vec{u}_2 - \vec{u}_1) = c \cdot \text{dux} + s \cdot \text{duy}$. Über das Hooke'sche Gesetz folgt $N = E \cdot A \cdot \frac{\Delta L}{L}$.

---

## Frage 5 [Q03_T03_Q5]: Konzept-Zuordnung: Asynchrone WPF- und TPL-Bausteine (Kapitel 06) *(matching, 1.0 Pkt.)*

Ordnen Sie den vier Anforderungen einer reaktiven Multi-Core-WPF-Simulation jeweils den geeigneten .NET-Mechanismus zu (beachten Sie die zwei Überhang-Distraktoren).

**Zuordnungspaare & Überhang-Distraktoren (`matching`):**
* Lange Parallelrechnung aus einem Click-Handler auslagern, um das Einfrieren der GUI zu verhindern $\to$ **await Task.Run(...) in einer async void Event-Methode**
* Thread-sichere, gedrosselte Fortschrittsmeldung vom Worker an die ProgressBar ohne WPF-Kopplung $\to$ **IProgress<T> mit new Progress<T>(...) aus dem UI-Thread**
* Sauberer, kooperativer Abbruch einer laufenden Berechnung durch den Benutzer ohne Datenkorruption $\to$ **CancellationTokenSource mit token.ThrowIfCancellationRequested()**
* Konfliktfreie Zufallszahlen in einer Parallel.For-Schleife ohne Zustandskorruption auf System.Random $\to$ **ThreadLocal<Random> mit eindeutigem Seed oder Random.Shared**
* *(Überhang-Distraktor)* $\to$ Thread.Abort() unmittelbar beim Klick auf den Abbrechen-Button
* *(Überhang-Distraktor)* $\to$ Ungefiltertes Dispatcher.Invoke() in jedem einzelnen Partikelschritt

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** `Task.Run` befreit den STA-Dispatcher, `IProgress<T>` hält den Worker testbar und WPF-frei, `CancellationToken` bricht sauber kooperativ ab und `ThreadLocal<Random>` bzw. `Random.Shared` schützen vor korrupten Zufallsgeneratoren.

---

## Frage 6 [Q03_T03_Q6]: Numerische Lineare Algebra: Cholesky-Zerlegung vs. allgemeine LU-Zerlegung *(multichoice, 1.0 Pkt.)*

Warum ist die Cholesky-Zerlegung $\mathbf{K}_{ff} = \mathbf{L}\mathbf{L}^\top$ das Standardverfahren für elastische FEM-Steifigkeitsmatrizen gegenüber einer allgemeinen LU-Zerlegung $\mathbf{A} = \mathbf{L}\mathbf{U}$?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Sie halbiert Rechenaufwand und Speicherbedarf durch Ausnutzen der Symmetrie und arbeitet bei SPD-Matrizen stabil ohne Zeilenpivotisierung.
  * *Feedback:* Richtig! Cholesky benötigt ca. (1/3)*n^3 Operationen statt (2/3)*n^3 bei LU, speichert nur L statt L und U und erkennt fehlende positive Definitheit direkt am Radikanden <= 0.
* [ ] (0%) Sie löst auch beliebig unsymmetrische und rechteckige Matrizen ohne vorherige Blockpartitionierung automatisch durch iterative Näherung.
  * *Feedback:* Falsch. Cholesky ist ein direkter Löser und setzt zwingend eine quadratische, symmetrische und positiv definite (SPD) Matrix voraus.
* [ ] (0%) Sie reduziert das Lösen großer Gleichungssysteme stets auf lineare Komplexität O(n), sodass sich die Rechenzeit bei doppelter Knotenanzahl nur verdoppelt.
  * *Feedback:* Falsch. Auch Cholesky skaliert bei dichten Matrizen kubisch O(n^3) (mit Faktor 1/3 statt 2/3 bei LU); erst Vorwärts-/Rückwärtseinsetzen bei bestehender Faktorisierung skaliert mit O(n^2).
* [ ] (0%) Sie ersetzt in C# alle langsamen 64-Bit-double-Operationen durch ganzzahlige Bit-Shifts und benötigt deshalb keine Gleitkommaeinheit der CPU.
  * *Feedback:* Falsch. Cholesky rechnet regulär mit double-Gleitkommazahlen inklusive Quadratwurzeln auf den Hauptdiagonalelementen.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Bei symmetrisch positiv definiten Systemmatrizen ist $\mathbf{U} = \mathbf{L}^\top$. Dadurch halbiert sich die Zahl der Gleitkommaoperationen ($\frac{1}{3}n_f^3$ statt $\frac{2}{3}n_f^3$), und Zeilenvertauschungen (Pivotisierung) sind mathematisch nicht erforderlich.

---

## Frage 7 [Q03_T03_Q7]: C#-Bug-Diagnose: Vergessener MatrixMode-Wechsel in `OpenGlView_Resized` *(multichoice, 1.0 Pkt.)*

In einer SharpGL-Anwendung sieht der Event-Handler beim Vergrößern des Fensters wie folgt aus:

```csharp
private void OpenGlView_Resized(object sender, OpenGLRoutedEventArgs args)
{
    var gl = args.OpenGL;
    gl.MatrixMode(OpenGL.GL_PROJECTION);
    gl.LoadIdentity();
    double aspect = OpenGlView.ActualWidth / Math.Max(OpenGlView.ActualHeight, 1.0);
    gl.Perspective(45.0, aspect, 0.1, 100.0);
}
```

Wenn im nachfolgenden Zeichencode `gl.MatrixMode(OpenGL.GL_MODELVIEW)` versehentlich ebenfalls fehlt, bricht die komplette 3D-Szene zusammen oder verschwindet nach einem Fenster-Resize. Warum?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** OpenGL bleibt im Projektions-Modus, sodass nachfolgende LookAt- und Szenengraph-Transformationen in GL_PROJECTION statt in GL_MODELVIEW geschrieben werden.
  * *Feedback:* Exakt! Da OpenGL eine Zustandsmaschine ist, bleibt GL_PROJECTION aktiv, bis explizit wieder auf gl.MatrixMode(OpenGL.GL_MODELVIEW) umgeschaltet wird.
* [ ] (0%) Der Aufruf gl.Perspective löscht jedes Mal den gesamten Inhalt des Depth Buffers und deaktiviert dauerhaft alle aktiven Lichtquellen der Szene.
  * *Feedback:* Falsch. gl.Perspective multipliziert nur eine Projektionsmatrix auf den aktiven Stack und verändert weder Z-Buffer noch Lichtzustände.
* [ ] (0%) Das Seitenverhältnis aspect muss in OpenGL stets kleiner als 1.0 sein, weshalb ein breites Querformatfenster zu einer Division durch Null führt.
  * *Feedback:* Falsch. Bei normalen Breitbildfenstern (z. B. 16:9) ist aspect > 1.0 völlig korrekt und regulär vorgesehen.
* [ ] (0%) Die Methode OpenGlView_Resized wird von WPF in einem separaten Hintergrund-Thread ausgeführt und sperrt den Zugriff auf die ModelView-Matrix.
  * *Feedback:* Falsch. Die UI-Events OpenGLInitialized, Resized und OpenGLDraw laufen alle nacheinander auf dem WPF-UI-Thread.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Am Ende von `OpenGlView_Resized` (und zu Beginn von `OpenGLDraw`) schaltet man sicherheitshalber immer sofort mit `gl.MatrixMode(OpenGL.GL_MODELVIEW)` in den ModelView-Modus zurück.

---

## Frage 8 [Q03_T03_Q8]: Systemanalyse: WPF Thread-Affinität & Fortschritts-Drosselung *(multichoice, 1.0 Pkt.)*

Welche **zwei** Regeln müssen bei der Kommunikation zwischen parallelen Hintergrundberechnungen (`Task.Run`) und der WPF-Benutzeroberfläche zwingend eingehalten werden?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Direkte Schreibzugriffe auf UI-Elemente wie ProgressBar.Value oder WriteableBitmap aus einem Worker-Thread werfen sofort eine InvalidOperationException.
  * *Feedback:* Richtig! WPF erzwingt strenge STA-Thread-Affinität: Nur der erstellende UI-Dispatcher-Thread darf auf Controls zugreifen.
* [x] **(50%)** Meldungen über `IProgress<T>` müssen im Worker zeitlich oder per Modulo-Schritt gedrosselt werden, um den UI-Dispatcher nicht durch tausende Events zu überfluten.
  * *Feedback:* Richtig! Ungedrosseltes progress.Report() in jedem der Millionen Schritte verstopft die Windows-Message-Queue und lässt die UI einfrieren.
* [ ] (-50%) Die Simulationsmethode im Worker sollte in jeder inneren Schleifeniteration direkt synchron Dispatcher.Invoke() aufrufen, um maximale Skalierung auf 16 Kernen zu erzielen.
  * *Feedback:* Falsch. Synchrones Dispatcher.Invoke() bremst parallele Threads extrem aus (Serialisierung auf den einen UI-Thread) und koppelt die Physik hart an WPF.
* [ ] (-50%) Jeder Button-Click-Handler darf ausschließlich als blockierende void-Methode ohne async und await implementiert werden, da sonst die Thread-ID verfälscht wird.
  * *Feedback:* Falsch. Gerade async void BtnStart_Click mit await Task.Run(...) ist das empfohlene Muster, damit die UI während der Berechnung bedienbar bleibt.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Saubere UI-Entkopplung nutzt `async`/`await` + `Task.Run` im Click-Handler (inkl. Button-Sperre gegen Doppelklick), gedrosseltes `IProgress<T>` für Status-Updates und `CancellationToken` für den Abbruch.

---
