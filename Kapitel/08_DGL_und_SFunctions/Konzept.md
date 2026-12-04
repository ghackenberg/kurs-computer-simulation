# Termin-Steckbrief T08: Kontinuierliche Dynamische Systeme: ODE-Solver, S-Functions & Anti-Windup

**Dokument-ID:** `Kapitel/08_DGL_und_SFunctions/Konzept.md`  
**Rahmendokumente:** [`01_Didaktik_und_Lernziele.md`](../../Konzept/01_Didaktik_und_Lernziele.md) | [`02_Semestermatrix_und_Abhaengigkeiten.md`](../../Konzept/02_Semestermatrix_und_Abhaengigkeiten.md) | [`03_Beurteilung_und_Pruefungen.md`](../../Konzept/03_Beurteilung_und_Pruefungen.md)

---

## 1. Artefakte, Abgrenzung, Vorgreif-Sperre & Kapitel-Schnittstellen
- **Foliensätze & Abgrenzung Hauptdeck vs. Anhänge:**
  - **Hauptfoliensatz (Pflichtstoff für Vorlesung, Übung & Quiz 04):** [`Folien/Folien.md`](./Folien/Folien.md) — gestreckte 38-Folien-Einführung in 5 Abschnitten (~95–96 Min.) zu Zustandsraumdarstellung ($\dot{\mathbf{x}}=\mathbf{f}$), Euler-Verfahren (explizit, implizit, Euler-Cromer-Reihenfolge & Federpendel-Zeitverlauf), kompaktem `Block`-/`ISFunction`-Vertrag & algebraischen Schleifen ($D \neq 0$ vs. $1/s$), Heun (RK2) / klassischem RK4 (`xTemp`) & Dahlquist-Stabilität sowie dem DC-Servomotor-Leitbeispiel ($K_S$, Anti-Windup Clamping: $+60{,}13\,\%$ $\to$ $+2{,}37\,\%$).
  - **Optionale Vertiefungs-Anhänge (freiwillig fürs Selbststudium, nicht prüfungsrelevant für Stufe 1 / Quiz 04):**
    - [`Folien/Folien_Anhang_A_Euler_Analyse_und_Oszillator.md`](./Folien/Folien_Anhang_A_Euler_Analyse_und_Oszillator.md) (Analytische Wurf-Herleitung, Vorlesungs-Tafelbilder, allgemeine LTI-Form $\mathbf{A}$–$\mathbf{D}$, Euler-Cromer-Symplektizität $\det(\mathbf{J})\equiv 1$ & Federpendel-Energiebilanz inkl. Solver-Vergleich)
    - [`Folien/Folien_Anhang_B_SFunction_Framework_und_Schleifen.md`](./Folien/Folien_Anhang_B_SFunction_Framework_und_Schleifen.md) (Vollständige Basisklasse `Block`, konkrete Blockklassen `ConstantBlock`–`IntegrateBlock`, Shockley-Diode, hydrodynamische Zusatzmasse, Tiefensuche (DFS) & `EulerExplicitLoopSolver`/`EulerImplicitLoopSolver`)
    - [`Folien/Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md`](./Folien/Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md) (Butcher-Tableaus, Simpson-Quadratur, Dahlquist-$R(z)$ & Architektur-Brücke `ClosedLoopMotorBlock` ($K_S$ / Code-Property `Km`) $\leftrightarrow$ `ISFunction`/`DCMotorWithAntiWindup`)
- **Übungsblatt & Vorlage:** [`Aufgabenblatt.md`](./Uebung/Aufgabenblatt.md) | **Moodle-Text:** [`Text.md`](./Moodle/Text.md) | [`SFunctionSimulation.sln`](./Uebung/Vorlage/SFunctionSimulation.sln)
- **Assessment zu Terminbeginn:** **Moodle-Test 3** ([`Quiz/README.md`](./Quiz/README.md), 15 Min., prüft ausschließlich Kap. 05–07).
- **Vorgreif-Sperre (Technologie-Stand T08):** `ISFunction`, Butcher-Tableaus (Euler, Heun, RK4), Steifigkeit, algebraische Schleifen, PID mit Anti-Windup. *Strikte Tabus:* Noch keine DES-Warteschlangen (T09) oder Zero-Crossing-Bisektion (T10).
- **Kapitel-Brücken & Quiz-Zuordnung:**
  - **Rückwärts ($\leftarrow$):** [`T01`](../01_Kinematik_und_Euler/Konzept.md) (Expliziter Euler & Heun), [`T02`](../02_Pixelgrafik_und_FDM/Konzept.md) (Stabilitätsgrenze expliziter Zeitintegration) und [`T04`](../04_Telemetrie_und_ScottPlot/Konzept.md) (`ScottPlot 5` für Zeit- und Phasenplots).
  - **Vorwärts ($\to$):** [`T10`](../10_Hybride_Dynamik_Synthese/Konzept.md) (Kontinuierliche ODE-Integration $\dot{\mathbf{x}} = \mathbf{f}$ bildet die stetige Bewegungsphase zwischen diskreten Zero-Crossing-Ereignissen).
  - **Geprüft in:** **Quiz 04** (zu Beginn von [`T10`](../10_Hybride_Dynamik_Synthese/Konzept.md), prüft Kap. 08–09).

## 2. Lernziele der Vorlesung (Bloom-Kaskade)
1. **Verstehen:** Zustandsraumdarstellung $\dot{\mathbf{x}} = \mathbf{f}(t, \mathbf{x}, \mathbf{u})$, Konsistenz-/Konvergenzordnung $\mathcal{O}(\Delta t^4)$ von RK4, Stabilitätsgebiete bei steifen Systemen und Ursache von Integrator-Windup bei Aktor-Sättigung.
2. **Anwenden:** Seiteneffektfreien `RungeKutta4Solver`, modulare S-Function-Blöcke und bedingte Integration (*Anti-Windup Clamping*) implementieren.
3. **Erschaffen & Evaluieren:** Einen geregelten DC-Servomotor unter Lastsprung bzw. eine landende Raketenstufe (Falcon Hop) simulieren und RK4 vs. Euler sowie Mit vs. Ohne Anti-Windup quantitativ vergleichen.

## 3. Zweistufige Hausübung (`Einheit 08`) & Showcase-Fokus
- **Stufe 1 – Basisaufgabe (`1.1`–`1.4` auf `SFunctionSimulation.sln`):**
  - `1.1`: Expliziten Euler-Solver (`EulerExplicitSolver.Step`) implementieren und Stabilitätsgrenze ($h_{\max,\text{Euler}} \approx 50\,\text{ms}$) gegen den vorbereiteten `RungeKutta4Solver` testen.
  - `1.2`: Eigenständige Klasse `PidController` mit Stellgrößenbegrenzung $\operatorname{clamp}(u, u_{\min}, u_{\max})$ aus `DCMotorWithAntiWindup` extrahieren.
  - `1.3`: Direktvergleich MIT vs. OHNE Anti-Windup Clamping ($\dot{x}_i = 0$ bei Sättigung und $e \cdot u_{\text{raw}} > 0$) im `ScottPlot`-Diagramm (`MainWindow.xaml.cs`).
  - `1.4`: Unit-Test-Verifikation in `SFunctionSimulation.Tests/SFunctionTests.cs` (`TestHarmonicOscillatorEnergyConservationRK4` $< 10^{-4}$, `TestDCMotorIdleSpeedStage1Verification` $\omega_\infty = 200{,}0\,\text{rad/s}$, `TestAntiWindupClampingHaltsIntegrator`) plus eigener Euler-Stabilitätstest via `dotnet test`.
- **Stufe 2 – Wahlmodell (10 Pkt.):**
  - **Track A (`A.1`–`A.4` – DC-Servomotor-Regelung mit Thermomodell):** Verfahrensvergleich (Euler RK1, Heun RK2, RK4), elektro-mechanisch-thermisches 5-Zustands-Modell ($i_A, \omega, \theta, x_i, T_{\text{Cu}}$) unter $\pm 24\,\text{V}$-Sättigung, Lastmomentsprung, linearem Derating ab $T_{\text{Cu}} > 80\,^\circ\text{C}$ sowie thermischer Validierung und Unit-Tests in `SFunctionSimulation.Tests`.
  - **Track B (`B.1`–`B.4` – SpaceX Falcon Hop / Booster Landing):** Planare 3-DOF-Flugdynamik (6 Zustände) mit variabler Treibstoffmasse $\dot{m} = -\frac{F}{I_{\text{sp}} g_0}$, Schubmodulation $[30, 80]\,\text{kN}$, Gimbal-Sättigung $[-15^\circ, +15^\circ]$, kaskadiertem PID mit Anti-Windup Clamping und Windböe vor Touchdown ($|v_y| \le 1\,\text{m/s}$, $|\theta| \le 2^\circ$).
- **Showcase- & Code-Defense-Fokus (zu Beginn von T09):** Live-Deaktivierung von Anti-Windup unter Lastsprung; warum muss der Integrator sofort wieder freigegeben werden, sobald der Fehler $e$ sein Vorzeichen wechselt?
