---
marp: true
theme: fhooe
header: 'Kapitel 8: Kontinuierliche Dynamische Modelle'
footer: 'Dr. Georg Hackenberg, Professor für Informatik und Industriesysteme'
paginate: true
math: mathjax
---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _header: "" -->
<!-- _footer: "" -->

![bg](./Titelbild.jpg)

# Kapitel 8: Kontinuierliche Dynamische Modelle

Dieses Kapitel umfasst die folgenden Abschnitte:

- 8.1: Zustandsraumdarstellung & Euler-Verfahren (RK1)
- 8.2: Fallstudien: Vertikaler Wurf & Federpendel
- 8.3: S-Function-Architektur & Algebraische Schleifen
- 8.4: Höhere Verfahren: Heun (RK2), RK4 & Stabilität
- 8.5: Mechatronisches Leitbeispiel: Gleichstrom-Servomotor (DC) & Anti-Windup

---

<!-- _class: showcase -->

### Live-Showcase & Code-Defense: Termin 07

Präsentation der Hausübung aus Termin 07 (**Stufe 1: Basisaufgabe** + **Stufe 2: Track A oder B**, [Aufgabenblatt 07](../../07_Statik_FEM_Cholesky/Uebung/Aufgabenblatt.md)):

<div class="columns">
<div class="two">

#### Stufe 2 – Track A: Portalkran-FEM (Industrie)
- Erweckung der T03-Geometrie via Cholesky
- Wandernde Kranlast ($F_{\text{Last}} = 50\,\text{kN}$)
- Überhöhte Verformungsdarstellung im Canvas
- Reale Normalkräfte (Zug blau, Druck rot)
- *Code-Defense:* Knicknachweis & Gleichgewicht

</div>
<div class="two">

#### Stufe 2 – Track B: Bridge Constructor (Game)
- Interaktive Fachwerkbrücke mit LKW-Überfahrt
- Schrittweise Cholesky-LGS-Lösung
- Bauteilversagen bei Grenzlast $N_{\text{zul}}$
- Physikalischer Kollaps & Trägerwerk-Einsturz
- *Code-Defense:* Singularität bei Ausfall eines einzelnen Stabs

</div>
</div>

> **Code-Defense (Säule 2b, 20 %):** Live-Demonstration am Beamer. Fokus: Globales Gleichgewicht ($< 10^{-8}\,\text{N}$), exakte Blockpartitionierung ohne Penalty-Tricks und Singularität bei Stabbruch.

---

<!-- _class: recap -->

### Kontext & Einordnung: Von der Statik zur Dynamik

<div class="columns top">
<div>

In **Termin 07** lösten wir statisches Gleichgewicht ($\sum \vec{F} = \mathbf{0} \implies \mathbf{K}\mathbf{u} = \mathbf{f}$) — nun folgt Bewegung:

- **Von Statik zu Dynamik:** Bei $\sum \vec{F} = m\ddot{\mathbf{x}} \neq \mathbf{0}$ entsteht eine **Differentialgleichung (DGL)** / gewöhnliche ODE im Zustandsraum: $\dot{\mathbf{x}}(t) = \mathbf{f}(t, \mathbf{x}(t), \mathbf{u}(t))$.
- **Brücke zu T01 & T04:** Nach Eulers Instabilität (T01) bauen wir eine **S-Function-Architektur** mit **RK4** & **PID** (Anti-Windup) samt `ScottPlot 5`-Trajektorien.

</div>
<div>

![](./Diagramme/Semester_Bruecke_T08.svg)

</div>
</div>

> **Ziel heute:** Kontinuierliche Dynamik mit Zustandsraum, \`RK4\` und Anti-Windup in C# meistern (\`SFunctionContinuous\` & \`SFunctionSimulation\`).

---

![bg](./Illustrationen/Abschnitt_1.jpg)

## 8.1: Zustandsraumdarstellung & Euler-Verfahren (RK1)

Dieser Abschnitt umfasst die folgenden Inhalte:

- Kontinuierliche dynamische Systeme in nichtlinearer und linearer Zustandsraumform
- Überführung von Differentialgleichungen höherer Ordnung in Systeme 1. Ordnung
- Numerische Integration über Taylor-Reihenentwicklung
- Expliziter Euler (Euler-Vorwärts) vs. impliziter Euler (Euler-Rückwärts)

---

### Zustandsraumdarstellung: Nichtlinear & LTI-Systeme

<div class="columns top">
<div class="three">

Kontinuierliche Systeme entwickeln ihre Zustände über die Zeit $t$ gemäß einer ODE 1. Ordnung:

- **Allgemeine nichtlineare Zustands- und Ausgangsgleichung:**
  $$\dot{\mathbf{x}}(t) = \mathbf{f}\big(t, \mathbf{x}(t), \mathbf{u}(t)\big), \qquad \mathbf{y}(t) = \mathbf{g}\big(t, \mathbf{x}(t), \mathbf{u}(t)\big)$$
  - $\mathbf{x}(t) \in \mathbb{R}^n$: Zustand ($n$ Speicher), $\mathbf{u}(t) \in \mathbb{R}^m$: Eingang, $\mathbf{y}(t) \in \mathbb{R}^p$: Ausgang
- **Lineare zeitinvariante Systeme (LTI) in Matrizenform:**
  $$\dot{\mathbf{x}}(t) = \mathbf{A}\mathbf{x}(t) + \mathbf{B}\mathbf{u}(t), \qquad \mathbf{y}(t) = \mathbf{C}\mathbf{x}(t) + \mathbf{D}\mathbf{u}(t)$$
  mit Systemmatrix $\mathbf{A}$, Eingangs-, Ausgangs- und Durchgriffsmatrix $\mathbf{B}, \mathbf{C}, \mathbf{D}$.

</div>
<div>

![](./Diagramme/Zustandsraum.svg)

</div>
</div>

> *Standardformat für Regelungstechnik, Simulink & Functional Mock-up Interface (FMI).*

---

### DGLs höherer Ordnung im Zustandsraum (Matrixform)

<div class="columns top">
<div class="three">

Jede DGL $n$-ter Ordnung zerfällt mit Hilfszuständen in $n$ DGLs 1. Ordnung.

**Feder-Masse-System:** $m \ddot{y}(t) + d \dot{y}(t) + k y(t) = F(t)$

1. **Zustände:** $x_1(t) = y(t)$, $x_2(t) = \dot{y}(t)$.
2. **Ableitungen:** $\dot{x}_1 = x_2$, $\dot{x}_2 = \frac{1}{m}(F(t) - d x_2 - k x_1)$.
3. **LTI-Matrixform ($\dot{\mathbf{x}} = \mathbf{A}\mathbf{x} + \mathbf{B}\mathbf{u}$):**
   $$\begin{pmatrix} \dot{x}_1 \\ \dot{x}_2 \end{pmatrix} = \begin{pmatrix} 0 & 1 \\ -\frac{k}{m} & -\frac{d}{m} \end{pmatrix} \begin{pmatrix} x_1 \\ x_2 \end{pmatrix} + \begin{pmatrix} 0 \\ \frac{1}{m} \end{pmatrix} F(t)$$
4. **Anfangszustand:** Startposition und -geschwindigkeit legen $\mathbf{x}(0)$ eindeutig fest.

</div>
<div class="two">

![](./Illustrationen/Bewegungsgleichung.jpg)

</div>
</div>

> **Merksatz:** Jeder physikalische Energiespeicher ($y, \dot{y}, i$) liefert eine Zustandsvariable in $\mathbf{x}$.

---

### Numerische Lösung: Expliziter Euler (Euler-Vorwärts)

<div class="columns top">
<div>

Für diskrete Zeitpunkte $t_k, t_{k+1} = t_k + h$ liefert der Taylor-Abbruch ($\mathcal{O}(h^2)$ lokal):

- **Rekursion:** $x_{k+1} = x_k + h \cdot f(t_k, x_k)$
- Schreibt ausgehend von $x(t_k)$ bei $t_k$ die Startsteigung $f(t_k, x_k)$ direkt bis $t_{k+1}$ fort.
- Fehler zur exakten Lösung $x(t)$ am Ziel $x(t_{k+1})$ wächst global mit $\mathcal{O}(h)$ (1. Ordnung).
- **Vorteil:** Direkt berechenbar ohne Gleichungslöser.

</div>
<div>

![](./Diagramme/Euler_Explizit.svg)

</div>
</div>

> **Explizit:** $x_{k+1}$ hängt ausschließlich vom bereits bekannten Zustand am Schrittanfang $t_k$ ab.

---

### Impliziter Euler (Euler-Rückwärts) & Gleichungslösen

<div class="columns top">
<div>

![](./Diagramme/Euler_Implizit.svg)

</div>
<div>

Nutzt statt der Startsteigung die unbekannte Tangente am Intervallende $t_{k+1}$:

$$x_{k+1} = x(t_k) + h \cdot f(t_{k+1}, x_{k+1})$$

- Ausgehend von $x(t_k)$ bei $t_k$ zielt die Sekante auf $(t_{k+1}, x_{k+1})$ neben dem exakten Wert $x(t_{k+1})$ von $x(t)$.
- Da $x_{k+1}$ auf **beiden Seiten** steht, ist pro Schritt ein (nichtlineares) Gleichungssystem zu lösen.
- **Vorteil:** Unbedingte **A-Stabilität** für steife Systeme.

</div>
</div>

> **Trade-off:** Explizit ist pro Schritt billig, kippt aber bei großem $h$; implizit iteriert, bleibt aber stabil.

---

![bg](./Illustrationen/Abschnitt_2.jpg)

## 8.2: Fallstudien: Vertikaler Wurf & Federpendel

Dieser Abschnitt umfasst die folgenden Inhalte:

- Vertikaler Wurf: Zustandsraummodell, analytische Referenz & Tafelbilder
- Expliziter Euler vs. semi-impliziter Euler (Euler-Cromer) & Symplektizität ($\det(\mathbf{J}) \equiv 1$)
- Ungedämpftes Federpendel: Analytische Energiebilanz ($1 + \omega_0^2 h^2$) & Instabilität

---

### Vertikaler Wurf: Zustandsraum & analytische Referenz

<div class="columns top">
<div class="two">

Aus $\ddot{y}(t) = -g$ folgt mit $x_1 = y(t)$ und $x_2 = \dot{y}(t) = v(t)$:

$$\dot{\mathbf{x}} = \begin{pmatrix} \dot{x}_1 \\ \dot{x}_2 \end{pmatrix} = \begin{pmatrix} x_2 \\ -g \end{pmatrix}, \quad y(t) = y_0 + v_0 t - \frac{1}{2}g t^2$$

- Bei $h = 0{,}1\,\mathrm{s}$ ($y_0 = 100\,\mathrm{m}, v_0 = 0$) treffen beide $v_1 = -0{,}981\,\mathrm{m/s}$.
- Expliziter Euler ($100{,}0\,\mathrm{m}$) und Euler-Cromer ($99{,}9019\,\mathrm{m}$) klammern $y(0{,}1) = 99{,}95095\,\mathrm{m}$ ein.
- Details & 5 Tafelbilder: [Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md).

</div>
<div class="three">

![](./Screenshots/DynamischBallwurf1D_Screenshot.png)

</div>
</div>

> **Unterschied:** Beim freien Fall entkoppeln $y$ und $v$; bei gekoppelten Systemen entscheidet die Update-Reihenfolge!

---

### Expliziter Euler vs. Euler-Cromer (Semi-Implizit) in C#

<div class="columns top">
<div class="two">

**Expliziter Euler (Forward Euler)**
```csharp
// Zustand (y_k, v_k) zum Zeitpunkt k
var y_kp1 = y_k + h * v_k;
var v_kp1 = v_k - h * g;
```
- Nutzt alte Geschwindigkeit `v_k` für `y_kp1`.
- Jacobi-Determinante $\det(\mathbf{J}) > 1$ (für Schwingungen): künstliche Energiezufuhr.
- **Folge in Langzeitsimulationen:** Oszillatoren driften künstlich und instabil auf.

</div>
<div class="two">

**Semi-Impliziter Euler (Euler-Cromer)**
```csharp
// Erst v_kp1 aktualisieren, dann y_kp1!
var v_kp1 = v_k - h * g;
var y_kp1 = y_k + h * v_kp1;
```
- Nutzt aktualisiertes `v_kp1` mit `h`, `g` für `y_kp1`.
- Jacobi-Determinante $\det(\mathbf{J}) \equiv 1$: Phasenraum-erhaltend (symplektisch!).
- **Folge in Langzeitsimulationen:** Ideal für mechanische Systeme & Game-Physik.

</div>
</div>

> **Satz von Liouville:** Während expliziter Euler den Phasenraum aufbläht ($\det > 1$) und echter impliziter Euler künstlich dämpft ($\det < 1$), erhält Euler-Cromer die Phasenraumfläche exakt (Details in [Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md)).

---

### Ungedämpftes Federpendel: Analytische Energie-Drift

<div class="columns top">
<div class="two">

Ungedämpftes Federpendel ($\omega_0 = \sqrt{k/m}$):

$$\ddot{y} + \omega_0^2 y = 0$$

- **Explizit:** $y_{k+1}=y_k+h v_k$, $v_{k+1}=v_k-h\omega_0^2 y_k$
- **Energie ($\forall h > 0$):** $E_{k+1} = E_k(1 + \omega_0^2 h^2) \implies E_N = E_0(1+\omega_0^2 h^2)^N \to \infty$
- **Implizit:** $(1+\omega_0^2 h^2)y_{k+1}=y_k+h v_k$ dämpft künstlich ab.

</div>
<div class="three">

![](./Illustrationen/Pendelsimulation.png)

</div>
</div>

> **Fazit:** Kleinere Schrittweiten $h$ verlangsamen beim expliziten Euler das Aufschaukeln, verhindern es aber nie ([Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md))!

---

<!-- _class: activity -->

### Aufgabe: Euler-Verfahren am Federpendel bewerten

Federpendel mit $m = 1{,}0\,\mathrm{kg}$, $k = 100\,\mathrm{N/m}$ ($\omega_0 = \sqrt{k/m} = 10\,\mathrm{rad/s}$), Start $(y_0 = 1{,}0\,\mathrm{m}, v_0 = 0\,\mathrm{m/s})$, $h = 0{,}05\,\mathrm{s}$:

| Verfahren | Zustandsupdate Schritt $0 \to 1$ | Energieverhältnis $E_1 / E_0$ | Langzeitverhalten ($N \to \infty$) |
| :--- | :---: | :---: | :---: |
| **Expliziter Euler** | $y_1 = \;?,\quad v_1 = \;?$ | $?$ | $?$ |
| **Euler-Cromer (semi-implizit)** | $v_1 = \;?,\quad y_1 = \;?$ | — | $?$ |

1. Berechnen Sie für den **expliziten Euler** $(y_1, v_1)$ und den Energiezuwachs $E_1 / E_0 = 1 + \omega_0^2 h^2$.
2. Warum divergiert der explizite Euler selbst bei $h = 0{,}001\,\mathrm{s}$?
3. Berechnen Sie $(v_1, y_1)$ für **Euler-Cromer** und begründen Sie die Stabilität via $\det(\mathbf{J})$.

> **Aufgabe:** Rechnen und diskutieren Sie die drei Punkte **3 Minuten** lang zu zweit (ohne Laptop)!

---

<!-- _class: solution -->

### Auflösung: Energiezuwachs, Instabilität & Euler-Cromer

1. **Expliziter Euler ($h = 0{,}05\,\mathrm{s}, \omega_0 = 10\,\mathrm{rad/s}$):**
   - $y_1 = 1{,}0 + 0{,}05 \cdot 0 = 1{,}0\,\mathrm{m}$, $\quad v_1 = 0 - 0{,}05 \cdot 100 \cdot 1{,}0 = -5{,}0\,\mathrm{m/s}$.
   - Energieverhältnis: $E_1 / E_0 = 1 + (10 \cdot 0{,}05)^2 = 1 + 0{,}25 = \mathbf{1{,}25}$ (**+25 % unphysikalische Energie** in einem einzigen Zeitschritt!).
2. **Warum selbst $h = 0{,}001\,\mathrm{s}$ versagt:**
   - Da $(1 + \omega_0^2 h^2) > 1$ für **jedes** $h > 0$ gilt, wächst $E_N = E_0 (1 + \omega_0^2 h^2)^N$ exponentiell über alle Grenzen – feinere $h$ verschieben die Divergenz nur zeitlich nach hinten.
3. **Semi-impliziter Euler (Euler-Cromer):**
   - Erst $v_1 = 0 - 0{,}05 \cdot 100 \cdot 1{,}0 = -5{,}0\,\mathrm{m/s}$, dann $y_1 = 1{,}0 + 0{,}05 \cdot (-5{,}0) = \mathbf{0{,}75\,\mathrm{m}}$.
   - Wegen $\det(\mathbf{J}) = 1 - 0 + \omega_0^2 h^2 - \omega_0^2 h^2 \equiv 1$ bleibt das Phasenraumvolumen exakt erhalten; die Lösung kreist dauerhaft stabil ohne Energie-Drift.

> **Übergang:** Für komplexe mechatronische Systeme brauchen wir eine modulare Block-Architektur und höhere Integrationsordnungen (`RK4`).

---

![bg](./Illustrationen/Abschnitt_3.jpg)

## 8.3: S-Function-Architektur & Algebraische Schleifen

Dieser Abschnitt umfasst die folgenden Inhalte:

- Blockbasierte Modellarchitektur (`Model`, `Block`, `Connection`) nach Simulink S-Functions
- Schnittstellen-Lebenszyklus (`InitializeStates`, `CalculateOutputs`, `CalculateDerivatives`) & `DirectFeedThrough`
- Topologische Sortierung im `EulerExplicitSolver` vs. algebraische Schleifen ($D \neq 0$)
- Zykluserkennung via Tiefensuche (DFS) & Auflösung per Banach-Fixpunktiteration

---

### Die Kernklassen der S-Function-Architektur

<div class="columns top">
<div class="three">

Nach dem Vorbild von **Matrix Laboratory (MATLAB)** und Simulink trennt `SFunctionContinuous` Struktur, Logik und Solver:

- **`Block`:** Basisklasse mit `StateDeclaration`, `InputDeclaration` und `OutputDeclaration`.
- **`Connection`:** Gerichtete Verbindung vom Ausgangs- zum Eingangsport zweier Blöcke.
- **`Model`:** Verwaltet `Blocks` und `Connections` (`AddBlock`, `AddConnection`).
- **`DirectFeedThrough`:** Markiert algebraische Blöcke (z. B. `GainBlock`), deren Ausgang sofort vom Eingang abhängt (`ConstantBlock`–`IntegrateBlock` in [Anhang B](./Folien_Anhang_B_SFunction_Framework_und_Schleifen.md)).

</div>
<div>

![](./Diagramme/SFunction_Model.svg)

</div>
</div>

> **Architekturprinzip:** Dieselbe `Model`-Topologie läuft mit Euler, Heun oder RK4, ohne Blöcke zu ändern.

---

### Die `Block`-Schnittstelle & Vertrags-Methoden in C#

<div class="columns top">
<div class="two">

```csharp
public abstract class Block
{
    public string Name { get; }
    public List<StateDeclaration> ContinuousStates { get; } = new();
    public List<InputDeclaration> Inputs { get; } = new();
    public List<OutputDeclaration> Outputs { get; } = new();

    // 1. Anfangszustände setzen (t = 0)
    public virtual void InitializeStates(
        double[] continuousStates) { }

    // 2. Ausgangssignale aus Zustand & Eingang
    public virtual void CalculateOutputs(
        double time, double[] continuousStates,
        double[] inputs, double[] outputs) { }

    // 3. Zustandsableitungen x' berechnen
    public virtual void CalculateDerivatives(
        double time, double[] continuousStates,
        double[] inputs, double[] derivatives) { }
}
```

</div>
<div class="two">

- **`Name` & Ports:** Meldet `ContinuousStates`, `Inputs` (inkl. `DirectFeedThrough`) und `Outputs` an.
- **`InitializeStates`:** Initialisiert `continuousStates` bei $t = 0$.
- **`CalculateOutputs`:** Berechnet zur Zeit `time` aus `continuousStates` und `inputs` die `outputs`.
- **`CalculateDerivatives`:** Liefert `derivatives` ($\dot{\mathbf{x}}$) für den Integrationsschritt.
- *(Laborvorlage `SFunctionSimulation`: Bündelt diesen Vertrag in `ISFunction`.)*

</div>
</div>

> **Trennungsregel:** Blöcke kennen einander nicht — jeder Austausch läuft über `inputs` und `outputs`.

---

### Simulationsschleife & Topologie (`EulerExplicitSolver`)

<div class="columns top">
<div class="three">

Der `EulerExplicitSolver` wertet das Blocknetzwerk pro Schritt kausal aus:

1. **Start:** `InitializeStates()` pro Block, dann erstes `CalculateOutputs(time)` und `CalculateDerivatives(time)`.
2. **Topologische Sortierung (`CalculateOutputs`):** Blöcke in Liste `open`; sobald `AreAllInputsReady(f)` gilt, Ausgänge via `ForwardOutputs` weiterleiten und Block abhaken.
3. **Zeitschleife (`while (time <= timeMax)`):** Zustände integrieren ($\mathbf{x}_{k+1} = \mathbf{x}_k + h\dot{\mathbf{x}}_k$), bei `time + timeStep` neu auswerten und `time += timeStep`.
4. **Schleifen-Alarm:** Bleibt `open` konstant, blockiert eine **algebraische Schleife**!

</div>
<div>

![](./Diagramme/Simulationsschleife_Explizit.svg)

</div>
</div>

> **Merke:** Ein `IntegrateBlock` unterbricht Abhängigkeiten (`DirectFeedThrough = false`), da er nur von $\mathbf{x}$ abhängt.

---

### Algebraische Schleifen: Ursache ($D \neq 0$) & Praxis

<div class="columns top">
<div>

![](./Diagramme/Mini_Algebraic_Loop_Mechanik.svg)

</div>
<div class="three">

- **1. Kausale Rückkopplung (Integrator $1/s$):** Ein Speicherbaustein wie $1/s$ mit Verstärkung $k$ trennt Ein- und Ausgang zeitlich ($\mathrm{d}x/\mathrm{d}t = f(x, u)$) — explizit lösbar (`BasicLoopExample`: $\dot{x}=x \implies x(t)=e^t$).
- **2. Algebraische Schleife ($D \neq 0$):** Koppeln rein algebraische Blöcke (z. B. $k_1$ und $k_2$ mit `DirectFeedThrough = true`) zyklisch aufeinander, entsteht eine implizite Gleichung $y = g(y, u)$ (z. B. $y = 1 - y \implies y = 0{,}5$).
- **MSAGL-Diagnose:** Zyklische Schleifenkanten werden im Blockgraphen rot hervorgehoben, bevor der Solver startet.
- **Praxisbeispiele:** Nichtlineare Diodennetzwerke und hydrodynamische Zusatzmasse (*Added Mass*) in [Anhang B](./Folien_Anhang_B_SFunction_Framework_und_Schleifen.md).

</div>
</div>

> **Faustregel:** Jede geschlossene Signal-Schleife **ohne** mindestens einen Integrator ($1/s$) im Kreis bildet eine algebraische Schleife!

---

### Erkennung (DFS) & Auflösung per Fixpunktiteration

<div class="columns top">
<div class="three">

- **Zykluserkennung via DFS:** 3-Farben-Markierung (`Weiß` = unbesucht, `Grau` = aktiv, `Schwarz` = fertig) in $\mathcal{O}(V + E)$:
  - Läuft $v_1 \to v_2 \to v_3 \to v_1$ (Abzweig $v_4$) auf einen **grauen** Knoten zurück, liegt ein Zyklus vor.
- **Banach-Fixpunkt (`EulerExplicitLoopSolver`):**
  - Schätzt `InputGuessMaster` (`guess`) und dämpft mit $\alpha = 0{,}1$: `guess += alpha * (newValue - guess)`.
  - Konvergiert unter Kontraktion $L \cdot h < 1$ ([Anhang B](./Folien_Anhang_B_SFunction_Framework_und_Schleifen.md)).
  - Bricht bei Erreichen der Toleranzschwelle oder nach maximaler Iterationszahl ab.

</div>
<div>

![](./Diagramme/Mini_DFS_Zyklussuche.svg)

</div>
</div>

> **Abgrenzung:** Banach-Iteration braucht keine Jacobi-Matrix; steife Kennlinien erfordern Newton-Raphson.

---

![bg](./Illustrationen/Abschnitt_4.jpg)

## 8.4: Höhere Verfahren: Heun (RK2), RK4 & Stabilität

Dieser Abschnitt umfasst die folgenden Inhalte:

- Prädiktor-Korrektor-Verfahren von Heun (RK2, Fehlerordnung $\mathcal{O}(h^2)$)
- Butcher-Tableaus & klassisches Runge-Kutta-Verfahren 4. Ordnung (RK4, $\mathcal{O}(h^4)$)
- Dahlquist-Stabilitätsanalyse auf Real- und Imaginärachse (ungedämpfte Oszillatoren)
- Konvergenzordnung im Log-Log-Plot & C#-Implementierung `RungeKutta4Solver`

---

### Vom Euler-Verfahren zu Heun (RK2) und RK4

<div class="columns top">
<div class="two">

**Heun (RK2) – Prädiktor-Korrektor ($\mathcal{O}(h^2)$)**

Statt nur am Start $t_k$ abzutasten, mittelt Heun Start- und Zielsteigung (Trapezregel):

$$\mathbf{k}_1 = \mathbf{f}(t_k, \mathbf{x}_k), \quad \mathbf{k}_2 = \mathbf{f}(t_k + h, \mathbf{x}_k + h\mathbf{k}_1)$$
$$\mathbf{x}_{k+1} = \mathbf{x}_k + \frac{h}{2}(\mathbf{k}_1 + \mathbf{k}_2)$$

**Butcher-Tableau (Heun):**
$$\begin{array}{c|cc} 0 & 0 & 0 \\ 1 & 1 & 0 \\ \hline & 1/2 & 1/2 \end{array}$$

</div>
<div class="two">

**Klassisches RK4 – 4 Stufen ($\mathcal{O}(h^4)$)**

Simpson-Quadratur über vier Steigungen innerhalb von $[t_k, t_k + h]$:

$$\mathbf{k}_1 = \mathbf{f}(t_k, \mathbf{x}_k), \quad \mathbf{k}_{2,3} = \mathbf{f}\!\left(t_k + \tfrac{h}{2}, \mathbf{x}_k + \tfrac{h}{2}\mathbf{k}_{1,2}\right)$$
$$\mathbf{k}_4 = \mathbf{f}(t_k + h, \mathbf{x}_k + h\mathbf{k}_3)$$
$$\mathbf{x}_{k+1} = \mathbf{x}_k + \frac{h}{6}\left(\mathbf{k}_1 + 2\mathbf{k}_2 + 2\mathbf{k}_3 + \mathbf{k}_4\right)$$

- Halbierung $h \to h/2$ senkt RK4-Fehler um Faktor **$2^4 = 16$** (Butcher-Tableau & Simpson-Herleitung in [Anhang C](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md)).

</div>
</div>

> **Arbeitspferd der Simulation:** RK4 liefert bei moderatem Mehraufwand (4 Auswertungen/Schritt) um Größenordnungen höhere Genauigkeit als Euler (RK1) oder Heun (RK2).

---

### Dahlquist-Stabilitätsfunktion & Konvergenz im Vergleich

<div class="columns top">
<div class="two">

$\dot{x} = \lambda x$ ($z = \lambda h$): $x_{k+1} = R(z) x_k$, $|R(z)| \le 1$:

| Typ | $R(z)$ | Reell | Imag. $i\beta$ |
| :--- | :--- | :---: | :---: |
| **Euler** | $1 + z$ | $[-2; 0]$ | instabil |
| **Heun** | $1 + z + \tfrac{z^2}{2}$ | $[-2; 0]$ | instabil |
| **RK4** | $1+z+\dots+\tfrac{z^4}{24}$ | $[-2{,}79; 0]$ | $|\beta|\le 2\sqrt{2}$ |

- Ordnung $p \in \{1,2,4\}$; $h=0{,}01\,\mathrm{s}$: **RK4 > 7 Dek.** unter Euler!

</div>
<div class="three">

![](./Illustrationen/Solver_Konvergenzordnung.png)

</div>
</div>

> **Durchbruch:** Erst **RK4** deckt die Imaginärachse ($|h\omega_0| \le 2\sqrt{2}$) für Oszillatoren ab!

---

### C#-Umsetzung: `RungeKutta4Solver` (Block-Graph & `ISFunction`)

<div class="columns top">
<div class="two">

```csharp
// Aus Beispiele/SFunctionContinuous/.../RungeKutta4Solver.cs
BackupStates(); // x_k in _statesBackup sichern
CalculateOutputs(time); CalculateDerivatives(time); CopyDerivativesTo(_k1);

ApplyIntermediateStates(0.5 * timeStep, _k1);
CalculateOutputs(time + 0.5 * timeStep);
CalculateDerivatives(time + 0.5 * timeStep); CopyDerivativesTo(_k2);

ApplyIntermediateStates(0.5 * timeStep, _k2);
CalculateOutputs(time + 0.5 * timeStep);
CalculateDerivatives(time + 0.5 * timeStep); CopyDerivativesTo(_k3);

ApplyIntermediateStates(timeStep, _k3);
CalculateOutputs(time + timeStep);
CalculateDerivatives(time + timeStep);
CopyDerivativesTo(_k4);

// Abschließender Simpson-Mittelwert aus _k1.._k4
FinalizeStates(timeStep); // _statesBackup + (dt/6)*(_k1+2*_k2+2*_k3+_k4)
```

</div>
<div class="two">

- **`BackupStates()` (`_statesBackup`):** Sichert den Ausgangszustand vor Zwischenstufen.
- **Vier Stufen (`_k1`..`_k4`):** `ApplyIntermediateStates` schaltet ab `time` mit `0.5 * timeStep` bzw. `timeStep` fort; `CopyDerivativesTo` speichert die Steigung.
- **`FinalizeStates(timeStep)`:** Mittelt `_k1`..`_k4` per Simpson ($\frac{1}{6}$).
- **Labor (`ISFunction`):** `RungeKutta4Solver.Step` rechnet identisch ([Anhang C](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md)).

</div>
</div>

> **Seiteneffektfreiheit:** Zwischenstufen dürfen Original-Zustandsarrays vor Abschluss von $\mathbf{k}_1\dots\mathbf{k}_4$ nicht mutieren!

---

<!-- _class: activity -->

### Frage: Stabilitätsgrenze & Solver-Auswahl

Ermitteln Sie $h_{\max}$ via Dahlquist ($|1+z|\le 1$ für Euler, $[-2{,}785; 0]$ bzw. $2\sqrt{2}$ für RK4):

| System | Dominanter Eigenwert $\lambda$ | Euler ($h_{\max}$) | RK4 ($h_{\max}$) |
| :--- | :--- | :---: | :---: |
| **1. Ungedämpftes Federpendel** | $\lambda = \pm i \cdot 10\,\mathrm{s}^{-1}$ ($\omega_0 = 10\,\mathrm{rad/s}$) | $?$ | $?$ |
| **2. Ankerkreis (Laborvorlage)** | $R_A = 2{,}0\,\Omega,\; L_A = 0{,}05\,\mathrm{H}$ ($\lambda_{\text{el}} = -40\,\mathrm{s}^{-1}$) | $?$ | $?$ |
| **3. Steifes Diodennetzwerk** | $\lambda = -10\,000\,\mathrm{s}^{-1}$ | $?$ | $?$ |

1. Berechnen Sie $h_{\max}$ für **Euler (RK1)** und **RK4** bei System 1 & 2 (**Übungsaufgabe 1.1**!).
2. Warum wählt man bei System 3 einen **impliziten** Solver (z. B. `ode15s` in **MATLAB** mit Newton-Raphson)?

> **Aufgabe:** Ermitteln und begründen Sie alle Grenzwerte **3 Minuten** lang im 2er-Team!

---

<!-- _class: solution -->

### Auflösung: Stabilitätsgrenzen & Steifigkeits-Diagnose

1. **System 1 – Ungedämpftes Federpendel ($\omega_0 = 10\,\mathrm{rad/s}$):**
   - **Expliziter Euler:** Immer instabil ($h_{\max} = 0$), da $|1 + i\omega_0 h| = \sqrt{1 + \omega_0^2 h^2} > 1$ für jedes $h > 0$.
   - **RK4:** Stabil bis $h_{\max} = \frac{2\sqrt{2}}{\omega_0} \approx \frac{2{,}828}{10} \approx \mathbf{0{,}283\,\mathrm{s}}$ (für gute Kurvenglätte in der Praxis feiner wählen).
2. **System 2 – Elektrischer Ankerkreis (Übungsaufgabe 1.1, $\lambda_{\text{el}} = -R_A / L_A = -40\,\mathrm{s}^{-1}$):**
   - **Expliziter Euler:** Stabilitätsgrenze $h_{\max,\text{Euler}} = \frac{2}{|\lambda_{\text{el}}|} = \frac{2}{40} = \mathbf{0{,}05\,\mathrm{s} = 50\,\mathrm{ms}}$ — genau darüber explodiert die Simulation!
   - **RK4:** Erträgt bis $\frac{2{,}785}{40} \approx \mathbf{69{,}6\,\mathrm{ms}}$ (mit $h = 0{,}5\,\mathrm{ms}$ in `SFunctionSimulation` weit im sicheren Bereich).
3. **System 3 – Steifes Netzwerk ($\lambda = -10\,000\,\mathrm{s}^{-1}$):**
   - Explizites RK4 würde aus reiner Stabilitätsangst auf $h \le \frac{2{,}785}{10\,000} \approx 0{,}28\,\mathrm{ms}$ gezwungen; A-stabile **implizite** Verfahren (Newton-Raphson) entkoppeln $h$ von $\lambda_{\min}$!

> **Steifigkeit (Stiffness):** Liegen elektrische ($T_{\text{el}} = 25\,\mathrm{ms}$) und mechanische Zeitkonstanten weit auseinander, limitiert stets der schnellste Eigenwert den expliziten Zeitschritt.

---

![bg](./Illustrationen/Abschnitt_5.jpg)

## 8.5: Mechatronisches Leitbeispiel: Gleichstrom-Servomotor (DC) & Anti-Windup

Dieser Abschnitt umfasst die folgenden Inhalte:

- Elektromechanische Modellbildung und Verzögerungsglied 1. Ordnung (PT) als $\text{PT}_1$-Näherung des DC-Servomotors
- Geschlossener PID-Regelkreis, Aktorsättigung und Integrator-Windup
- Dynamisches Anti-Windup Clamping ($e \cdot u_{\text{raw}} > 0$) und C#-Umsetzung (`ClosedLoopMotorBlock` vs. `ISFunction`)

---

### DC-Servomotor: Elektromechanische Modellbildung

- **Ankerkreis:** $u = u_R + u_L + u_{\text{ind}}$ ($u_R = R i$, $u_L = L\dot{i}$, Gegen-Elektromotorische Kraft (EMK) $u_{\text{ind}} = k_e \omega$, $T_e = L/R$).
- **Drallsatz:** $J\dot{\omega} = M_m - M_{\text{fric}} - M_L$ mit $M_m = k_m i$ ($k_m \equiv k_e$), $M_{\text{fric}} = d\omega$, $\theta(t) = \int \omega\,\mathrm{d}t$.
- **$\text{PT}_1$-Strecke ($L \approx 0$):** $\dot{\omega} = -\frac{\omega}{T_m} + \frac{K_m}{T_m} u - \frac{M_L}{J}$ mit $T_m = \frac{J R}{k_m k_e + d R}$, $K_m = \frac{k_m}{k_m k_e + d R}$.

![](./Diagramme/DC_Motor_Ersatzschaltbild.svg)

---

### DC-Servomotor: Streckenmodell & Anti-Windup Clamping

<div class="columns top">
<div class="two">

- **3-Zustands-Strecke:** $\dot{\theta} = \omega$, $\dot{\omega} = -\frac{1}{T_m}\omega + \frac{K_m}{T_m} u$ ($T_m = 0{,}05\,\mathrm{s}$, $K_m = 2{,}5\,\frac{\mathrm{rad}}{\mathrm{s\cdot V}}$, $u \in \pm 10\,\mathrm{V}$).
- **PID-Stellgröße:** $u_{\text{raw}} = K_p e + x_I - K_d \omega$, $u = \operatorname{clamp}(u_{\text{raw}}, -u_{\max}, +u_{\max})$.
- **Clamping:**
  $$\dot{x}_I = \begin{cases} 0, & |u_{\text{raw}}| \ge u_{\max} \land e \cdot u_{\text{raw}} > 0 \\ K_i \cdot e, & \text{sonst} \end{cases}$$
- **Vergleich:** Clamping (grün) vermeidet 60 % Überschwinger ([Anhang C](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md)).

</div>
<div class="three">

![](./Illustrationen/AntiWindup_Vergleich.png)

</div>
</div>

> **Prinzip:** Solange der Aktor am Anschlag hängt und $e$ weiter in die Sättigung treibt, bleibt der Integrator eingefroren.

---

### C#-Umsetzung: `ClosedLoopMotorBlock` & `RungeKutta4Solver`

<div class="columns top">
<div class="two">

```csharp
public override void CalculateDerivatives(
    double time, double[] cStates, double[] inputs, double[] derivatives)
{
    // Zustände und Sollwert einlesen
    double theta = cStates[0], omega = cStates[1], xI = cStates[2];
    double target = ConnectionsIn.Count > 0 ? inputs[0] : TargetPosition;
    double error = target - theta;
    double uRaw = _kp * error + xI - _kd * omega;
    double uSat = Math.Clamp(uRaw, -_uMax, _uMax);
    bool isSat = Math.Abs(uRaw) >= _uMax, sameSign = (error * uRaw) > 0.0;
    double dxI = (EnableAntiWindup && isSat && sameSign) ? 0.0 : _ki * error;
    derivatives[0] = omega;
    derivatives[1] = (-1.0 / _tm) * omega + (_km / _tm) * uSat;
    derivatives[2] = dxI;
}

// Aufruf in MainWindow / Beispiel (Block + RK4):
var model = new Model();
var motor = new ClosedLoopMotorBlock();
model.AddBlock(motor);
var solver = new RungeKutta4Solver(model);
solver.Solve(0.0005, 0.6); // dt = 0,5 ms, tMax = 0,6 s
```

</div>
<div class="two">

- **Signatur:** Liest `time`, `cStates` (`theta`, `omega`, `xI`), `inputs` (`target`) und setzt via `error` `derivatives` (`uSat`, `dxI`).
- **Clamping:** Prüft `uRaw`, `isSat` & `sameSign` vor Einfrieren von `dxI`.
- **Ausführung:** `model.AddBlock(motor)` und `solver.Solve(0.0005, 0.6)`.
- **Brücke (`ISFunction`):** `ClosedLoopMotorBlock` hat **3 Zustände** ($\theta, \omega, x_I$, $L \approx 0$); `DCMotorWithAntiWindup` **4 Zustände** (Ankerstrom + $\omega, \theta, x_i$; $2{,}0\,\Omega$, $0{,}05\,\mathrm{H}$, $\pm 24\,\mathrm{V}$, [Anhang C](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md)).

</div>
</div>

> **Code-Hygiene (Aufgabe 1.2):** In der Übung kapselt `PidController` `e`, `eDot`, `uRaw`, `uA` und Clamping.

---

<!-- _class: activity -->

### Frage: Code-Defense-Check zu Anti-Windup & Architektur-Brücke

Beim Live-Showcase zu Beginn von Termin 09 prüfen wir Ihr Verständnis von Sättigung, Clamping und der 4-Zustands-Ankerdynamik:

1. **Warum reicht `if (isSaturated) dxI = 0;` NICHT aus?**  
   Was passiert physikalisch und regelungstechnisch, wenn der Regler den Integrator auch dann blockiert, wenn der Fehler $e$ bereits das Vorzeichen gewechselt hat ($e \cdot u_{\text{raw}} < 0$)?
2. **Live-Stresstest am Beamer:**  
   Sie deaktivieren `AntiWindupEnabled = false` kurz vor einem Lastmomentsprung ($M_{\text{Last}} = 2{,}5\,\mathrm{Nm}$). Woran erkennen Sie den Windup-Effekt sofort im `ScottPlot`-Verlauf von $x_i(t)$ und $\theta(t)$?
3. **Schnittstellen-Abgleich (`Block` vs. `ISFunction`):**  
   Warum besitzt `DCMotorWithAntiWindup` in der Laborvorlage `SFunctionSimulation` **4** kontinuierliche Zustände statt nur **3** wie `ClosedLoopMotorBlock`?

> **Aufgabe:** Beantworten Sie alle drei Code-Defense-Fragen **3 Minuten** lang im 2er-Team – genau so werden Sie in der nächsten Woche geprüft!

---

<!-- _class: solution -->

### Auflösung: Vorzeichen-Freigabe & Labor-Brücke

<div class="columns top">
<div>

1. **Vorzeichen (`e * uRaw > 0`):** Bei $e \cdot u_{\text{raw}} < 0$ wirkt der Fehler gegen die Sättigung — ohne Freigabe klebt der Aktor!
2. **Stresstest (`ScottPlot`):** Ohne Clamping rampt $x_i(t)$ hoch ($\implies \theta(t)$ schwingt über); sonst friert $x_i(t)$ ein.
3. **4 Zustände (`DCMotorWithAntiWindup`):** Induktivität $L_A = 0{,}05\,\mathrm{H}$ ergänzt Ankerstrom $i_A(t)$ ($T_{\text{el}} = 25\,\mathrm{ms}$) neben $\omega, \theta, x_i$.

</div>
<div>

![](./Screenshots/ClosedLoop_RK4_StepResponse.png)

</div>
</div>

> **Praxistransfer:** Aufgabe 1.2 (`PidController`): `TestDCMotorIdleSpeedStage1Verification` & `TestAntiWindupClampingHaltsIntegrator`.

---

<!-- _class: summary -->

# Zusammenfassung Kapitel 8

- **Zustandsraum & Euler (RK1):** Kontinuierliche Systeme folgen $\dot{\mathbf{x}} = \mathbf{f}(t, \mathbf{x}, \mathbf{u})$; expliziter Euler ($\mathcal{O}(h)$) rechnet billig vorwärts, impliziter Euler bleibt A-stabil.
- **Fallstudien & Symplektizität:** Expliziter Euler pumpt ungedämpfte Oszillatoren auf ($E_{k+1} = E_k(1+\omega_0^2 h^2)$); semi-impliziter Euler-Cromer erhält mit $\det(\mathbf{J}) \equiv 1$ das Phasenraumvolumen.
- **S-Functions & Schleifen:** `Model`, `Block` und `Connection` trennen Modell und `Solver`; Zyklussuche per DFS entlarvt algebraische Schleifen ($D \neq 0$), die wir iterativ per Banach-Fixpunkt auflösen.
- **Mehrstufenverfahren & Stabilität:** Heun (RK2, $\mathcal{O}(h^2)$) und klassisches RK4 ($\mathcal{O}(h^4)$) verbessern die Genauigkeit massiv; erst RK4 stabilisiert ungedämpfte Oszillatoren ($|h\omega_0| \le 2\sqrt{2}$).
- **Mechatronik & Anti-Windup:** Bei Stellgrößenbegrenzung verhindert Clamping ($|u_{\text{raw}}| \ge u_{\max} \land e \cdot u_{\text{raw}} > 0$) Integrator-Windup am geregelten Gleichstrom-Servomotor.

> **Kernbotschaft:** Wähle Integrator und Schrittweite immer passend zum schnellsten System-Eigenwert $\lambda_{\max}$ — und sichere jeden begrenzten PID-Regelkreis mit Anti-Windup ab!

---

<!-- _class: appendix -->

### Vertiefung im Selbststudium: Anhänge A–C

<div class="columns top">
<div>

Drei optionale Selbststudium-Decks vertiefen Herleitungen, C#-Interna und Muster:

- **[Anhang A: Euler, Symplektizität & Oszillator](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md)**  
  Doppelintegration, alle 5 Tafelbilder zum Wurf, Liouville-Beweis und implizites Federpendel.
- **[Anhang B: S-Function-Framework & Schleifen](./Folien_Anhang_B_SFunction_Framework_und_Schleifen.md)**  
  `ConstantBlock`–`IntegrateBlock`, Shockley-Diode, *Added Mass*, DFS & Loop-Solver.
- **[Anhang C: RK4-Stabilität & Reglerdetails](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md)**  
  Butcher-Tableaus, Simpson-Quadratur, Dahlquist-$R(z)$ & `Block` $\leftrightarrow$ `ISFunction`.

</div>
<div>

![](./Diagramme/Anhang_Uebersicht_T08.svg)

</div>
</div>

> **Prüfungshinweis:** Alle Pflichtinhalte für Laborübung 08 & **Quiz 04** stehen im Hauptfoliensatz; Anhänge A–C vertiefen optional.

---

<!-- _class: outlook -->

### Ausblick: Von stetigen Zeitschritten zu diskreten Ereignissen (Termin 09)

Mit S-Functions, RK4 und PID-Regelung simulieren wir nun beliebige **kontinuierliche Systeme** im festen Zeittakt $h$ – wann stößt dieses Zeitraster an Effizienzgrenzen?

- **Leerlauf-Problem:** In Produktionslinien oder Logistiknetzen geschieht oft minutenlang nichts, bis zu einem exakten Zeitpunkt $t$ ein Auftrag eintrifft oder eine Maschine ausfällt.
- **Nächster Schritt (Termin 09):** Wir springen per Ereignis-Warteschlange (`PriorityQueue`) direkt von Event zu Event (**Discrete Event Simulation (DES)**) statt jeden Zeitschritt abzutasten.
- **Monte-Carlo-Skalierung:** Unabhängige Simulationsläufe mit reproduzierbaren Zufalls-Seeds parallel auf alle Prozessorkerne verteilen.

```csharp
// T08 Kontinuierlich (heute):    x = rk4.Step(t, x, u, dt);      // Fester Zeitschritt dt
// T09 Ereignisdiskret (nächste): t = eventQueue.Dequeue().Time; // Sprung zum nächsten Ereignis
```

> **Showcase-Fokus (T09):** Vorführung von Stufe 1 & Track A/B inkl. Live-Deaktivierung von Anti-Windup unter Lastsprung und RK4-vs.-Euler-Stresstest!

---

<!-- _class: homework -->

### Hausübung Termin 08: DGL-Solver, S-Functions & Anti-Windup

**Stufe 1 (`1.1`–`1.4`, `SFunctionSimulation.sln`):** `EulerExplicitSolver.Step`, $h_{\max} \approx 50\,\text{ms}$, `PidController`, Clamping & `dotnet test` ([Aufgabenblatt 08](../Uebung/Aufgabenblatt.md)) $\to$ **Stufe 2 (Track A/B, 10 Pkt.):**

<div class="columns">
<div class="two">

#### Stufe 2 – Track A: DC-Servomotor (Industrie)
- **Verfahrensvergleich (`A.1`):** `Euler (RK1)`, `Heun (RK2)` & `RK4`
- **5-Zustands-Modell (`A.2`):** $i_A, \omega, \theta, x_i$ + Wicklungstemperatur $T_{\text{Cu}}$
- **Lastprofil & Derating (`A.3`):** Lastsprung + lineares Abregeln ab $T_{\text{Cu}} > 80\,^\circ\text{C}$
- **Validierung (`A.4`):** Konvergenzordnung $p \in \{1,2,4\}$ & `dotnet test`

</div>
<div class="two">

#### Stufe 2 – Track B: SpaceX Falcon Hop (Game)
- **Flugdynamik (`B.1`):** 6-DOF-Booster mit variabler Masse $\dot{m}$
- **Aktorgrenzen (`B.2`):** Schub $[30, 80]\,\text{kN}$ & Gimbal $\delta \in [-15^\circ, +15^\circ]$
- **Kaskaden-PID (`B.3`):** Lageregelung mit Anti-Windup Clamping
- **Windböe (`B.4`):** Störung vor Touchdown ($|v_y| \le 1\,\text{m/s}, |\theta| \le 2^\circ$)

</div>
</div>

> **Code-Defense (Säule 2b, 20 %):** Fokus auf Einfrieren von $x_i(t)$, Vorzeichen-Freigabe ($e \cdot u_{\text{raw}} < 0$), 4 RK4-Stufen & `dotnet test`.
