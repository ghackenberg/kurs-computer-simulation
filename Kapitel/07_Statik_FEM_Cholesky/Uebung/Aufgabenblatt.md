# Aufgabenblatt 07: Statische Modelle, FEM-Fachwerke & Cholesky-Löser

**Lehrveranstaltung:** Systemsimulation / Digitaler Zwilling  
**Studiengang:** B.Sc. Automatisierungstechnik, 5. Semester  
**Institution:** Fachhochschule Oberösterreich – Campus Wels  
**Bearbeitungsform:** Zweistufige Hausübung im 2er-Team (1 Woche)

| Stufe | Richtwert | Thema / Inhalt |
| :--- | :--- | :--- |
| **Stufe 1 (Basisaufgabe)** | ca. 60 Min. | Stabnormalkraft, Canvas-Pfeile/-Lager, 5-Knoten-Auslegerkran & Unit-Tests auf `TrussFemSolver.sln` |
| **Stufe 2 – Track A (Industrie)** | ca. 3–4 h *(Wahl)* | Portalkran-FEM-Verformung unter Wanderlast |
| **Stufe 2 – Track B (Simulation Game)** | ca. 3–4 h *(Wahl)* | Bridge Constructor Physics Engine |

> [!IMPORTANT]
> **Technische Rahmenbedingungen**
> - **Plattform & Projekt:** C# 12 / .NET 8 oder .NET 10, bereitgestellte WPF-Projektmappe (ohne zusätzliche NuGet-Pakete)
> - **Zugelassene APIs:** `MathNet.Numerics` (`DenseMatrix`, `Vector`, `Cholesky`), `WPF Canvas`
> - **Abgrenzung:** Rein statische Gleichungslösung; keine Zeitintegration und keine zusätzlichen NuGet-Pakete


## 1. Lernziele (Intended Learning Outcomes - ILOs)

Nach erfolgreicher Bearbeitung dieser Übungseinheit sind Sie in der Lage:
1. **Elementmatrizen aufstellen:** Die Elementsteifigkeitsmatrix $\mathbf{K}_e \in \mathbb{R}^{4 \times 4}$ eines 2D-Stabelements aus Elastizitätsmodul $E$, Querschnittsfläche $A$, Stablänge $L$ und Einheitsrichtungsvektor $\vec{n}$ mathematisch herzuleiten und programmtechnisch zu kapseln.
2. **Globale Gleichungssysteme assemblieren:** Die globale Steifigkeitsmatrix $\mathbf{K} \in \mathbb{R}^{2N \times 2N}$ durch Topologie-Mapping (Freiheitsgrad-Zuordnung) korrekt aufzuakkumulieren.
3. **Randbedingungen exakt partitionieren:** Das Gesamtsystem ohne numerische Hilfskonstrukte (wie Penalty-Verfahren) mathematisch exakt in freie ($f$) und vorgeschriebene ($p$) Freiheitsgrade zu partitionieren:
   $$\mathbf{K}_{ff} \mathbf{u}_f = \mathbf{f}_f - \mathbf{K}_{fp} \mathbf{u}_p, \quad \mathbf{f}_p = \mathbf{K}_{pf} \mathbf{u}_f + \mathbf{K}_{pp} \mathbf{u}_p$$
4. **Cholesky-Zerlegung anwenden:** Die symmetrische, positiv definite Submatrix $\mathbf{K}_{ff}$ mittels Cholesky-Faktorisierung ($\mathbf{L}\mathbf{L}^\top$) über `MathNet.Numerics` hocheffizient zu invertieren bzw. zu lösen.
5. **Kräfte, Spannungen & Invarianten prüfen:** Stabnormalkräfte $N_i$, Normalspannungen $\sigma_i$ und Euler-Knicklasten $N_{\text{knick}}$ zu berechnen sowie das globale Vektorgleichgewicht ($\sum \vec{F} = \vec{0}$) als Invariante auf Maschinengenauigkeit nachzuweisen.
6. **Verheiratung mit Termin 03:** Den in Termin 03 entwickelten interaktiven WPF Canvas mit der FEM-Rechenengine zu verbinden, sodass Zug- und Druckstäbe farbkodiert und Lagerkräfte als dynamische Vektorpfeile dargestellt werden.


## 2. Mathematische Grundlagen

### 2.1 Elementsteifigkeitsmatrix des 2D-Stabes

Ein Stabelement zwischen Knoten $i = (x_i, y_i)$ und Knoten $j = (x_j, y_j)$ besitzt die Ausgangslänge $L = \sqrt{(x_j - x_i)^2 + (y_j - y_i)^2}$ und den Einheitsrichtungsvektor:

$$\vec{n} = \frac{1}{L} \begin{bmatrix} x_j - x_i \\ y_j - y_i \end{bmatrix} = \begin{bmatrix} \cos \alpha \\ \sin \alpha \end{bmatrix}$$

Die Elementsteifigkeitsmatrix $\mathbf{K}_e \in \mathbb{R}^{4 \times 4}$ bezogen auf den Verschiebungsvektor $\mathbf{u}_e = \begin{bmatrix} u_{xi} & u_{yi} & u_{xj} & u_{yj} \end{bmatrix}^\top$ lautet:

$$\mathbf{K}_e = \frac{E \cdot A}{L} \begin{bmatrix} \vec{n}\vec{n}^\top & -\vec{n}\vec{n}^\top \\ -\vec{n}\vec{n}^\top & \vec{n}\vec{n}^\top \end{bmatrix} = \frac{E \cdot A}{L} \begin{bmatrix} 
\cos^2\alpha & \cos\alpha\sin\alpha & -\cos^2\alpha & -\cos\alpha\sin\alpha \\
\cos\alpha\sin\alpha & \sin^2\alpha & -\cos\alpha\sin\alpha & -\sin^2\alpha \\
-\cos^2\alpha & -\cos\alpha\sin\alpha & \cos^2\alpha & \cos\alpha\sin\alpha \\
-\cos\alpha\sin\alpha & -\sin^2\alpha & \cos\alpha\sin\alpha & \sin^2\alpha
\end{bmatrix}$$

### 2.2 Exakte Blockpartitionierung & Cholesky-Verfahren

Die Knotenfreiheitsgrade werden in freie Indizes $f$ (Verschiebungen unbekannt, äußere Lasten bekannt) und vorgeschriebene Indizes $p$ (Lager: Verschiebungen $\mathbf{u}_p = \mathbf{0}$, Reaktionskräfte unbekannt) aufgeteilt:

$$\begin{bmatrix} \mathbf{K}_{ff} & \mathbf{K}_{fp} \\ \mathbf{K}_{pf} & \mathbf{K}_{pp} \end{bmatrix} \begin{bmatrix} \mathbf{u}_f \\ \mathbf{u}_p \end{bmatrix} = \begin{bmatrix} \mathbf{f}_f \\ \mathbf{f}_p \end{bmatrix}$$

1. **Verschiebungen der freien Knoten:**
   $$\mathbf{K}_{ff} \mathbf{u}_f = \mathbf{f}_f - \mathbf{K}_{fp} \mathbf{u}_p \quad \xrightarrow{\mathbf{u}_p = \mathbf{0}} \quad \mathbf{K}_{ff} \mathbf{u}_f = \mathbf{f}_f$$
   Da das Tragwerk statisch bestimmt oder überbestimmt gelagert ist, ist $\mathbf{K}_{ff}$ symmetrisch positiv definit (SPD). Die Lösung erfolgt per Cholesky:
   $$\mathbf{K}_{ff} = \mathbf{L} \mathbf{L}^\top \quad \implies \quad \mathbf{u}_f = (\mathbf{L} \mathbf{L}^\top)^{-1} \mathbf{f}_f$$
2. **Reaktionskräfte an den Auflagern:**
   $$\mathbf{f}_p = \mathbf{K}_{pf} \mathbf{u}_f + \mathbf{K}_{pp} \mathbf{u}_p \quad \xrightarrow{\mathbf{u}_p = \mathbf{0}} \quad \mathbf{f}_p = \mathbf{K}_{pf} \mathbf{u}_f$$
3. **Stabnormalkraft & Spannung:**
   Die Längenänderung $\Delta L = \vec{n}^\top (\mathbf{u}_j - \mathbf{u}_i)$ liefert Dehnung $\epsilon = \frac{\Delta L}{L}$, Normalkraft $N = E \cdot A \cdot \epsilon$ und Spannung $\sigma = E \cdot \epsilon$.
   - $N > 0$: Zugstab (im Canvas blau)
   - $N < 0$: Druckstab (im Canvas rot)


## 3. Stufe 1: Basisaufgabe (Gemeinsames Fundament auf der C#-Vorlage, Richtwert ca. 60 Min.)

### Thema: „Stabnormalkräfte, Auflager-/Kraftpfeile im Canvas, 5-Knoten-Auslegerkran & Unit-Tests“

Öffnen Sie das vorbereitete WPF-Starter-Projekt `Vorlage/TrussFemSolver.sln`. Es enthält das Grundgerüst der 2D-FEM-Engine (`Fem/TrussElement.cs`, `Fem/GlobalStiffnessMatrix.cs`, `Fem/CholeskySolver.cs`, `Fem/T03TrussImporter.cs`) sowie die verformte Darstellung eines 3-Knoten-Dreiecksträgers (`CreateStage1Model`) auf dem WPF-`Canvas`.

```
+------------------------------------------------------------------------+
| STUFE 1: 3-KNOTEN-FACHWERK (DREIECKSTRÄGER IM STARTER-KIT)             |
|                                                                        |
|                      Knoten 3 (x=2m, y=2m)                             |
|                           ^                                            |
|                          /|\                                           |
|                 Stab 1  / | \  Stab 2   Last F_y = -10 kN              |
|                        /  |  \                                         |
|                       v   |   v                                        |
|  Festlager (x=0,y=0) -----+----- Loselager (x=4m, y=0)                 |
|  Knoten 1 (Id=0)      Stab 3     Knoten 2 (Id=1, nur x beweglich)      |
|  DOFs: [0, 1] fest               DOFs: [2 frei, 3 fest]                |
+------------------------------------------------------------------------+
```

#### Referenzwerte des 3-Knoten-Dreiecksträgers ($E = 210\,\text{GPa}, A = 10^{-4}\,\text{m}^2, F_y = -10\,\text{kN}$):
- **Analytische Verschiebungen:**
  - Knoten 3 vertikal: $u_{y3} = -\frac{F(2\sqrt{2} + 1)}{EA} \approx -0{,}001823\,\text{m} \quad (-1{,}823\,\text{mm})$
  - Knoten 3 horizontal: $u_{x3} = +\frac{F}{EA} \approx +0{,}000476\,\text{m} \quad (+0{,}476\,\text{mm})$
  - Knoten 2 horizontal (Loselager): $u_{x2} = +\frac{2F}{EA} \approx +0{,}000952\,\text{m} \quad (+0{,}952\,\text{mm})$
- **Stabnormalkräfte & Auflagerreaktionen:**
  - Dachstäbe 1 & 2 (Druck): $N_1 = N_2 = -\frac{F}{\sqrt{2}} \approx -7{,}071\,\text{kN}$ (rot)
  - Zugband Stab 3 (Zug): $N_3 = +\frac{F}{2} = +5{,}000\,\text{kN}$ (blau)
  - Auflagerkräfte vertikal: $F_{y1} = +5{,}000\,\text{kN}$, $F_{y2} = +5{,}000\,\text{kN}$, Gleichgewichtsfehler $|\sum F_x|, |\sum F_y| < 10^{-8}\,\text{N}$.

### Aufgabenstellung (auf Basis von `Vorlage/TrussFemSolver.sln`):
**Vorbereitung – Starter-Kit untersuchen (`Vorlage/TrussFemSolver.sln`):**
- Öffnen Sie die Solution `Vorlage/TrussFemSolver.sln`, führen Sie `dotnet test` aus (5 Basis-Tests grün) und untersuchen Sie die bereitgestellte 2D-FEM-Engine (`Fem/TrussElement.cs`, `Fem/GlobalStiffnessMatrix.cs`, `Fem/CholeskySolver.cs`, `Fem/T03TrussImporter.cs`) sowie `MainWindow.xaml.cs` (Hinweis: der `LoadSlider` steuert die eingebauten Modelle und dient als Vorlage für Track A; über `T03-JSON laden` geladene Netze behalten ihre im JSON definierten Lasten).

1. **Aufgabe 1.1 – FEM-Stabnormalkraft (`ComputeNormalForce`) sowie Auflager- und Kraftpfeile in `RenderCanvas()` ergänzen:**
   - Starten Sie `TrussFemSolver`: Die Telemetrie zeigt bereits `Max. Verschiebung: 1,823 mm` und `F_y1: 5,00 kN | F_y2: 5,00 kN`, während alle Stäbe noch grau mit `0.0 kN` erscheinen.
   - Implementieren Sie in `Fem/TrussElement.cs` die Methode `ComputeNormalForce(Vector<double> globalDisplacements)` ($\Delta L = c(u_{x2}-u_{x1}) + s(u_{y2}-u_{y1})$, $\epsilon = \Delta L / L$, $N = E \cdot A \cdot \epsilon$). *Selbsttest-Tipp:* Im Starter-Modell färben sich sofort die Dachstäbe rot ($N_1 = N_2 = -7{,}07\,\text{kN}$, im Canvas gerundet auf `-7.1 kN`) und der Untergurt blau ($N_3 = +5{,}00\,\text{kN}$, im Canvas `5.0 kN`); `Max. |sigma|` springt auf exakt **`70,71 MPa`**.
   - Aktuell zeichnet `RenderCanvas()` in `MainWindow.xaml.cs` nur Stäbe und Knotenpunkte, aber **keine Lager und keine Kräfte**. Ergänzen Sie in `RenderCanvas()` *(Tipp: Wenn Sie `VectorArrow.cs` aus `Termin_03` übernehmen: unbedingt über `_currentModel.Nodes` iterieren – **nicht** je `dof`, sonst entstehen an Festlagern zwei Einzelpfeile statt der Resultierenden `(fx, fy)` – und SI-Kräfte mit `/ 1000.0` in $\text{kN}$ umrechnen sowie kleine Nullpfeile unter `1e-6 kN` ausfiltern!)*:
     - **Auflager-Dreiecke** für Knoten mit gesperrten Freiheitsgraden (`_currentModel.FixedDofs`): Festlager ($X$ und $Y$ fest) als volles Dreieck, Loselager ($Y$ fest) mit Rollenspur sowie vertikales Wandlager ($X$ fest).
     - **Kraftpfeile:** Rote Kraftpfeile für alle angreifenden äußeren Lasten (`_currentModel.ExternalForces`) und grüne Kraftpfeile für die berechneten Auflagerreaktionen (`_currentSolution.ReactionForces`).
2. **Aufgabe 1.2 – 5-Knoten-Auslegerkran (`CreateCantileverStage1Model`) modellieren:**
   - Implementieren Sie in `Fem/CholeskySolver.cs` die Methode `CreateCantileverStage1Model(double loadFy = -10_000.0)` mit $E = 210\,\text{GPa}, A = 10^{-4}\,\text{m}^2$ für einen 2-feldrigen Auslegerkran (**5 Knoten `K1`–`K5` mit `Id = 0..4`, 7 Stäbe, $2N = 10 = M + r$**):
     ```
     K2 (0,2) [FixX] ---Obergurt--- K4 (2,2)
        | \                            | \
        |  \ Diag. K2->K3              |  \ Diag. K4->K5
     Pfosten                        Pfosten
        |    \                         |    \
     K1 (0,0) --Untergurt-- K3 (2,0) --Untergurt-- K5 (4,0)  [Fy = -10 kN]
     [FixX, FixY]
     ```
   - **Knoten & Stäbe:** Wandlager `K1 (Id=0, 0, 0)` (`FixX, FixY`) und `K2 (Id=1, 0, 2)` (`FixX`), Mittelfeld `K3 (Id=2, 2, 0)` und `K4 (Id=3, 2, 2)`, Kragspitze `K5 (Id=4, 4, 0)` (`Fy = loadFy`). Verbinden Sie die 7 Stäbe: Untergurt `K1 -> K3` und `K3 -> K5`, Obergurt `K2 -> K4`, Pfosten `K1 -> K2` und `K3 -> K4` sowie die fallenden Zugdiagonalen `K2 -> K3` und `K4 -> K5`.
   - *Golden Reference Numbers (5-Sekunden-Selbsttest bei `-10,0 kN` im Dropdown `Stufe 1 (1.2)`):* Kragspitze $u_{y5} = \mathbf{-13{,}007\,\text{mm}}$ ($u_{x5} = -2{,}857\,\text{mm}$); Auflager-Telemetrie `F_x1: 20.00 kN | F_y1: 10.00 kN | F_x2: -20.00 kN` ($F_{x1} = +20{,}00\,\text{kN}, F_{y1} = +10{,}00\,\text{kN}, F_{x2} = -20{,}00\,\text{kN}$); Stäbe $N_{\text{K1-K3}} = -20{,}00\,\text{kN}$, $N_{\text{K3-K5}} = -10{,}00\,\text{kN}$, $N_{\text{K2-K4}} = +10{,}00\,\text{kN}$, $N_{\text{K1-K2}} = N_{\text{K3-K4}} = -10{,}00\,\text{kN}$, $N_{\text{K2-K3}} = N_{\text{K4-K5}} = +14{,}14\,\text{kN}$ (0 Nullstäbe).
3. **Aufgabe 1.3 – Singularitäts-Test (Was passiert bei unterbestimmter Lagerung?):**
   - Kommentieren Sie testweise in `CreateStage1Model` die Zeile `model.FixDof(n1.DofX);` aus (sodass beide Lager in X-Richtung verschieblich sind $\to$ horizontale Starrkörper-Bewegung möglich).
   - Beobachten Sie, warum `kff.Cholesky()` in `CholeskySolver.Solve()` eine Exception wirft (Symmetrisch Positiv Definite Matrix $\mathbf{K}_{ff}$ erfordert $\det(\mathbf{K}_{ff}) > 0$ ohne Eigenwert $0$!) und machen Sie die Änderung anschließend wieder rückgängig.
4. **Aufgabe 1.4 – Unit-Test-Verifikation & Golden-Reference-Prüfung (`TrussFemSolver.Tests/FemTests.cs` & `dotnet test`):**
   - Öffnen Sie `TrussFemSolver.Tests/FemTests.cs` und kommentieren Sie in `TestStage1NormalForcesCantileverAndSingularity()` den vorbereiteten `TODO [Stufe 1 - Aufgabe 1.4]`-Assertionsblock ein.
   - Führen Sie im Solution-Verzeichnis `dotnet test` aus und verifizieren Sie, dass alle 5 Unit-Tests (inklusive 3-Knoten-Normalkräfte, 1D-Zugstab, 5-Knoten-Auslegerkran mit Gleichgewicht $< 10^{-8}\,\text{N}$ sowie Singularitäts-Exception) fehlerfrei auf **Grün** stehen!


## 4. Stufe 2: Vertiefungsaufgabe / Track-Ausbau (Wahlmodell: Track A ODER Track B)

> [!IMPORTANT]
> **Pick your Track (Wahlmodell – KEINE Doppelbelastung!):**  
> Wählen Sie als 2er-Team für die Hausübung **GENAU EINEN** der beiden Tracks:
> - **Track A (Industrie):** Portalkran-FEM-Verformung unter Wanderlast (Verheiratet mit T03-Canvas)
> - **Track B (Simulation Game):** Bridge Constructor Physics Engine (LKW-Überfahrt & Einsturzmechanik)
> 
> Beide Aufgaben basieren auf der FEM-Cholesky-Berechnung und verheiraten die Statik-Engine nahtlos mit der WPF-Vektorvisualisierung aus Termin 03. Bearbeiten Sie **NUR EINEN** Track!


### Track A (Industrie): Portalkran-FEM-Verformung unter Wanderlast

#### Industrieller Kontext:
In Industriehallen fahren Portalkräne mit schweren Lasten über Fachwerkträger. Die Dimensionierung erfordert die Berechnung der Durchbiegung und der maximalen Stabspannungen bei wandernder Kranlaufkatze sowie den rechnerischen Knicknachweis nach Leonhard Euler.

```
+------------------------------------------------------------------------+
| TRACK A: INDUSTRIE-PORTALKRAN-TRAGWERK                                 |
|                                                                        |
|                Laufkatze F_Last = 50 kN (wandert kontinuierlich)       |
|                           v                                            |
|   o---o---o---o---o---o---o---o---o---o (Obergurt)                     |
|   | \ | / | \ | / | \ | / | \ | / | \ |                                |
|   |  \|/  |  \|/  |  \|/  |  \|/  |  \|                                |
|   o---o---o---o---o---o---o---o---o---o (Untergurt)                    |
|   ^                                   ^                                |
|   Festlager                           Loselager                        |
+------------------------------------------------------------------------+
```

#### Aufgabenstellung Track A:

1. **Arbeitspaket A.1 – Tragwerkstopologie & Verheiratung mit T03 (`T03TrussImporter`):**
   - Modellieren Sie einen Fachwerkträger mit mindestens 16 Knoten und 30–40 Stäben (z. B. Spannweite $24\,\text{m}$, Höhe $3\,\text{m}$, 8 Felder à $3\,\text{m}$) **oder** importieren Sie Ihren T03-Export über `T03TrussImporter.LoadFromFile(...)` (`1`-basierte/lückenhafte T03-`Id`s $\to$ `0..N-1`, `IsFixedSupport`/`IsRollerSupport` $\to$ `FixDof`, $\text{kN} \to \text{N}$, Standard-$E = 210\,\text{GPa}$ & $A$).
   - Binden Sie die Vektorvisualisierung aus Termin 03 (WPF Canvas) als Frontend ein:
     - Welt-zu-Bildschirm-Transformation mit Y-Achse nach oben.
     - Darstellung von Knoten (Punkte/Kreise), Stäben (`Line`) und Auflagern (Dreieckssymbole).
2. **Arbeitspaket A.2 – Dynamische Wanderlast (Nennbetrieb & Überlast):**
   - Auf den oberen Knoten verfährt eine Wanderlast mit **Nennbetrieb $F_{\text{Last}} = 50\,\text{kN}$** bzw. steuerbarem **Überlast-Test bis $F_{\text{Last}} = 100\text{--}150\,\text{kN}$** über den `LoadSlider` schrittweise von links nach rechts ($x = 0 \to 24\,\text{m}$).
   - In jedem Inkrement wird die Last auf die benachbarten Knoten interpoliert, $\mathbf{f}_f$ aktualisiert und das LGS via Cholesky gelöst.
3. **Arbeitspaket A.3 – Echtzeit-Farbcodierung & Verformung:**
   - **Spannungs-Farbcodierung:**
     - Zugstäbe ($N > 0$): Blau, Linienstärke $w = 2 + 3 \cdot \frac{|N|}{N_{\max}}$.
     - Druckstäbe ($N < 0$): Rot, Linienstärke $w = 2 + 3 \cdot \frac{|N|}{N_{\max}}$.
   - **Skalierte Verformungsanzeige:** Knotenpositionen werden für die Visualisierung mit einem Überhöhungsfaktor (z. B. $100\times$) animiert dargestellt (`Line.X1, Y1, X2, Y2` angepasst).
   - **Lagerkraft-Pfeile:** An den Auflagern werden die berechneten Reaktionskräfte $\mathbf{f}_p$ als grüne Pfeile mit Pfeilspitzen eingeblendet.
4. **Arbeitspaket A.4 – Euler-Knicknachweis & Gleichgewichtskontrolle:**
   - Implementieren Sie in `TrussElement.ComputeEulerBucklingLoad(...)` für jeden Druckstab ($N < 0$) die kritische Euler-Knicklast:
     $$N_{\text{knick}} = \frac{\pi^2 E I}{L^2}$$
     wobei das Flächenträgheitsmoment für ein Kreisrohr ($D = 80\,\text{mm}, t = 5\,\text{mm}$) $I = \frac{\pi}{64}(D^4 - (D - 2t)^4)$ beträgt ($N_{\text{knick}} = 191{,}6\,\text{kN}$ bei $L = 3\,\text{m}$).
   - Prüfen Sie Nennbetrieb ($50\,\text{kN} \implies |N_{\max}| = 100\,\text{kN} < 191{,}6\,\text{kN}$, sicher) gegen Überlast ($\ge 100\,\text{kN} \implies |N_{\max}| \ge 200\,\text{kN} > 191{,}6\,\text{kN}$): Überschreitet die Druckkraft die Knicklast ($|N| \ge N_{\text{knick}}$), blinkt der entsprechende Stab im Canvas gelb/orange als Warnanzeige.
   - Überprüfen Sie in jedem Simulationsschritt automatisiert $\sum \vec{F}_{\text{Lager}} + \sum \vec{F}_{\text{Last}} = \vec{0}$ ($< 10^{-8}\,\text{N}$) und dokumentieren Sie die Ergebnisse im Markdown-Bericht.


### Track B (Simulation Game): Bridge Constructor Physics Engine

#### Game-Kontext:
Im Simulationsspiel-Klassiker *Bridge Constructor* entwerfen Spieler Brücken über Schluchten. Fährt ein schwerer LKW über das Bauwerk, steigen die Stabspannungen. Wird die Streckgrenze überschritten, reißen Stäbe mit lautem Knall – wird das Resttragwerk kinematisch instabil, stürzt die gesamte Brücke in die Tiefe.

```
+------------------------------------------------------------------------+
| TRACK B: BRIDGE CONSTRUCTOR - LKW-ÜBERFAHRT & BRUCH                    |
|                                                                        |
|             Schwerer LKW (F_1 = 15 kN, F_2 = 25 kN)                    |
|                [ o====o ] ---> rollt nach rechts                       |
|   =============+========+==========================================    |
|              / | \    / | \                                            |
|             /  |  \  /  |  \   <-- Stabbruch bei |N| > N_zul!          |
|            /   |   \/   |   \                                          |
|           o----o----o---o----o                                         |
|          Felswand A         Felswand B                                 |
+------------------------------------------------------------------------+
```

#### Aufgabenstellung Track B:

1. **Arbeitspaket B.1 – Verheiratung mit dem T03 Blueprint Sketcher (`T03TrussImporter`):**
   - Laden Sie eine in T03 entworfene Brückentopologie (Pratt- oder Warren-Fachwerk mit $L = 20\,\text{m}$, zwei feste Felswand-Auflager links und rechts) über `T03TrussImporter.LoadFromFile(...)` (inkl. 1-basierter ID-Konvertierung, `kN -> N` und Ergänzung von $E, A$).
   - Visualisierung auf dem WPF Canvas: Fahrbahn, Diagonalen, Pfosten und Knoten.
2. **Arbeitspaket B.2 – Kontinuierliche LKW-Überfahrt:**
   - Ein zweiachsiger LKW (Vorderachse $15\,\text{kN}$, Hinterachse $25\,\text{kN}$, Achsabstand $3\,\text{m}$) fährt mit konstanter Geschwindigkeit über die Brückenfahrbahn.
   - Die Achslasten werden proportional zur Position auf die Fahrbahnknoten eingeleitet.
   - In jedem Zeitschritt ($50\,\text{ms}$) wird das statische Gleichgewicht via Math.NET Cholesky berechnet.
3. **Arbeitspaket B.3 – Echtzeit-Spannungsanzeige:**
   - Stäbe ändern flüssig ihre Farbe: Grün ($< 50\,\%$ Belastung) $\to$ Gelb ($50\text{--}80\,\%$) $\to$ Rot ($80\text{--}99\,\%$).
4. **Arbeitspaket B.4 – Stabbruch, Kollaps-Dynamik & Gleichgewichtsnachweis:**
   - Jeder Stab besitzt eine maximale Zug-/Druckfestigkeit $N_{\text{zul}} = 30\,\text{kN}$.
   - Übersteigt $|N_i| > N_{\text{zul}}$, **bricht der Stab**:
     - Der Stab wird aus der Topologie und der Steifigkeitsmatrix gelöscht.
     - Es wird versucht, das verbleibende System neu zu lösen.
     - **Abfangen von Instabilitäten:** Wird das Resttragwerk kinematisch instabil (Mechanismus), ist $\mathbf{K}_{ff}$ nicht mehr positiv definit! Fangen Sie die `ArgumentException` (von `MathNet.Numerics` bei `Cholesky()`) bzw. `InvalidOperationException` (aus `CholeskySolver.Solve()`) sauber ab:
       ```csharp
       try {
           uf = K_ff.Cholesky().Solve(f_f);
       } catch (Exception ex) when (ex is ArgumentException or InvalidOperationException) {
           TriggerBridgeCollapse();
       }
       ```
     - Bei Kollaps: Animieren Sie den Einsturz (Knoten fallen unter Gravitation nach unten).
   - Bis zum Bruch muss das Vektorgleichgewicht in jedem Zeitschritt exakt $\sum \vec{F} = \vec{0}$ erfüllen.


## 5. Akzeptanzkriterien & Bewertungsrubrik (10 Punkte)

Für die volle Punktzahl (10 Punkte) müssen folgende Kriterien erfüllt sein:

| Kriterium | Punkte | Beschreibung |
| :--- | :---: | :--- |
| **FEM-Modell & Cholesky-Solver** | 3 P. | Korrekte Elementmatrizen, fehlerfreie Assemblierung und exakte Blockpartitionierung; robuster Cholesky-Solve über `MathNet.Numerics`. |
| **Verheiratung mit T03-Canvas** | 3 P. | Nahtlose grafische Darstellung im Canvas; Verformungsüberhöhung, Farbcodierung der Zug-/Druckkräfte und dynamische Lastdarstellung. |
| **Erweiterte Tragwerksmechanik** | 2 P. | **Track A:** Euler-Knicknachweis mit Querschnittswerten.<br>**Track B:** Physikalischer Stabbruch bei $N_{\text{zul}}$, sicheres Abfangen nicht-SPD-Matrizen und Einsturzanimation. |
| **Gleichgewichtsnachweis & Bericht** | 2 P. | Automatisierter Invarianten-Check ($\sum F_x = 0, \sum F_y = 0$ auf Maschinengenauigkeit); sauberer Markdown-Bericht mit Diagrammen und Verformungsbildern. |
| **Gesamt** | **10 P.** | **100 % der Übungseinheit** |


## 6. Online-Recherche-Box

Nutzen Sie zur Vorbereitung und Vertiefung folgende Quellen:

- **Offizielle Dokumentation:**
  - [Math.NET Numerics: Linear Algebra & Matrix Decomposition](https://numerics.mathdotnet.com/LinearEquations)
  - [Math.NET Numerics: Cholesky Decomposition API](https://numerics.mathdotnet.com/api/MathNet.Numerics.LinearAlgebra.Factorization/Cholesky%601.htm)
  - [Microsoft Learn: WPF Shapes overview](https://learn.microsoft.com/de-de/dotnet/desktop/wpf/graphics-multimedia/shapes-and-basic-drawing-in-wpf-overview)
- **Gezielte englische Suchbegriffe:**
  - `Math.NET Numerics Cholesky Solve SPD matrix C#`
  - `Direct stiffness method 2D truss block partitioning free prescribed DOFs`
  - `Euler critical buckling load pin-ended column formula`
  - `truss reaction forces global equilibrium verification`


## 7. Vibe-Coding Prompting-Tipps

Falls Sie KI-Assistenten verwenden, beachten Sie folgende Vorgaben zur Vermeidung typischer KI-Fehler:

> [!TIP]
> **Prompt-Vorlage 1: Saubere Blockpartitionierung ohne Penalty-Pfusch**  
> *„Erstelle mir in C# unter Nutzung von `MathNet.Numerics.LinearAlgebra.Double.DenseMatrix` eine Methode `Partition()` zur Blockpartitionierung eines LGS $K \cdot u = f$ mit $\mathbf{u}_p = \mathbf{0}$. Gegeben sind `freeDofs` und `prescribedDofs`. Verwende KEINE Penalty-Methode (keine riesigen Zahlen auf der Diagonale), sondern liefere `(freeDofs, prescribedDofs, kff, kpf, ff)` und löse $u_f = K_{ff}.\text{Cholesky}().\text{Solve}(f_f)$ sowie $f_p = K_{pf} \cdot u_f$.“*

> [!WARNING]
> **Prompt-Vorlage 2: Stabkräfteberechnung mit Vorzeichenkonsistenz**  
> *„Zeige mir die C#-Formel zur Berechnung der Stabnormalkraft $N$ aus den Knotenverschiebungen $\mathbf{u}_i$ und $\mathbf{u}_j$. Achte strikt auf das Vorzeichen: Verlängerung $\Delta L > 0$ muss Zugkraft ($N > 0$) ergeben, Verkürzung $\Delta L < 0$ Druckkraft ($N < 0$). Berechne auch die Euler-Knicklast $N_{\text{crit}} = \pi^2 E I / L^2$ und prüfe auf Versagen.“*


## 8. 🔍 Leitfragen für den Live-Showcase & Code-Defense (Säule 2b)

Beim wöchentlichen Live-Showcase am Beamer prüfen wir die vorgeführten Lösungen anhand folgender Kernfragen und Stresstests:

1. **Globales Gleichgewicht & Invarianten-Check:** Ergibt die Vektorsumme aller Auflagerkräfte $\mathbf{f}_p$ plus der aktuellen Wanderlast exakt $\vec{0}$? *(Live-Stresstest: Abfrage von $\sum F_y$ am Beamer – weicht der Wert um mehr als $10^{-8}\,\text{N}$ ab?)*
2. **Mathematische Partitionierung vs. Diagonale-Tricks:** Wurde das LGS sauber über Submatrizen partitioniert, oder wurden Lagerbedingungen durch Überschreiben von Zeilen mit $1{,}0$ und $0$ erzwungen (was die Cholesky-Symmetrie zerstören kann)?
3. **Verhalten bei Mechanismen / Stabbruch:** Was geschieht in Track B, wenn ein zentraler Stab entfernt wird? Fängt der Code die singuläre Matrix sauber über einen Try-Catch-Block (`ArgumentException` / `InvalidOperationException`) ab, oder stürzt die WPF-Anwendung mit einem unbehandelten Fehler ab?
4. **Physikalische Plausibilität der Verformung:** Verformen sich die Stäbe stetig unter der wandernden Last, oder springen Knoten sprunghaft hin und her (was auf falsche Indizierung in der Assemblierungsschleife hinweist)?
