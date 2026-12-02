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

- **Von Statik zu Dynamik:** Bei $\sum \vec{F} = m\ddot{\mathbf{x}} \neq \mathbf{0}$ entsteht eine **Differentialgleichung (DGL)** bzw. gewöhnliche ODE im Zustandsraum: $\dot{\mathbf{x}}(t) = \mathbf{f}(t, \mathbf{x}(t), \mathbf{u}(t))$.
- **Brücke zu T01 & T04:** Nach Eulers Instabilität (T01) bauen wir eine **S-Function-Architektur** mit **RK4** & **PID** (Anti-Windup) samt `ScottPlot 5`-Trajektorien.

</div>
<div>

![](./Diagramme/Semester_Bruecke_T08.svg)

</div>
</div>

> **Ziel heute:** Kontinuierliche Dynamik Schritt für Schritt verstehen – vom Zustandsvektor über `RK4` bis zum geregelten Servomotor (`SFunctionSimulation`).

---

![bg](./Illustrationen/Abschnitt_1.jpg)

## 8.1: Zustandsraumdarstellung & Euler-Verfahren (RK1)

Dieser Abschnitt umfasst die folgenden Inhalte:

- Dynamische Systeme als Zustandsentwicklung ($\dot{\mathbf{x}} = \mathbf{f}(t, \mathbf{x}, \mathbf{u})$)
- Schrittweise Zerlegung einer DGL 2. Ordnung in 2 gekoppelte DGLs 1. Ordnung
- Numerische Integration mit dem expliziten Runge-Kutta-Verfahren 1. Ordnung (RK1) (Euler-Vorwärts)
- Impliziter Euler (Euler-Rückwärts) als A-stabile Alternative

---

### Ergebnis zuerst: Dynamik als Zustandsentwicklung

<div class="columns top">
<div class="two">

Bei bewegten Systemen genügt der aktuelle Ort $y(t)$ nicht — Energie steckt im **Zustandsvektor** $\mathbf{x}(t)$:

- **Eingang $\mathbf{u}(t)$:** Äußere Anregung (Kraft, Spannung).
- **Dynamik $\mathbf{f}$:** Änderungsrate $\dot{\mathbf{x}}(t) = \mathbf{f}(t, \mathbf{x}, \mathbf{u})$ wird per Zeitintegral ($\int \dots dt$, $1/s$) gespeichert.
- **Ausgang $\mathbf{y}(t)$:** Messgröße $\mathbf{y}(t) = \mathbf{g}(t, \mathbf{x}, \mathbf{u})$ samt Rückkopplung.
- **Mechanik-Beispiel:** Ort $y$ und Tempo $v$ bilden $\mathbf{x} = (y, v)^\top$.

</div>
<div class="two">

![](./Diagramme/Zustandsraum.svg)

</div>
</div>

> **Standardformat:** Jede kontinuierliche Simulation – ob C#, Simulink oder Functional Mock-up Interface (FMI) – folgt diesem Rückkopplungskreis.

---

### Schritt für Schritt: DGL 2. Ordnung in 2 DGLs 1. Ordnung

Feder-Masse-Dämpfer ($m = 1\,\text{kg}, d, k = 100\,\text{N/m}$): $m \ddot{y} + d \dot{y} + k y = F(t)$.

<div class="columns top">
<div class="three">

1. **Zwei Zustände:** Auslenkung $x_1(t) = y(t)$ (Federposition) und Geschwindigkeit $x_2(t) = \dot{y}(t) = v(t)$ (Bewegungstempo).
2. **System 1. Ordnung:** $\dot{x}_1 = x_2$, $\quad \dot{x}_2 = \frac{1}{m}\big(F(t) - d x_2 - k x_1\big)$.
3. **Matrixform für Lineare zeitinvariante Systeme (LTI):**
   $$\dot{\mathbf{x}} = \mathbf{A}\mathbf{x} + \mathbf{B}F(t), \quad \mathbf{A} = \begin{pmatrix} 0 & 1 \\ -k/m & -d/m \end{pmatrix}, \quad \mathbf{B} = \begin{pmatrix} 0 \\ 1/m \end{pmatrix}$$

</div>
<div class="two">

![](./Diagramme/Feder_Masse_Zustandsraum.svg)

</div>
</div>

> **Merksatz:** Jede höhere Ableitung wird zu einem eigenen Hilfszustand im Zustandsvektor — verallgemeinerte $\mathbf{A},\mathbf{B},\mathbf{C},\mathbf{D}$-Matrizen im Überblick in [Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md).

---

### Numerische Lösung: Expliziter Euler (Euler-Vorwärts)

<div class="columns top">
<div class="two">

Wir diskretisieren die Zeit ($t_k, t_{k+1} = t_k + h$) und halten die Startsteigung $f(t_k, x_k)$ über $h$ konstant:

- **Rekursion:** $x_{k+1} = x_k + h \cdot f(t_k, x_k)$
- **Probe:** $\dot{x} = -2x + 4$, $x(t_k) = 1$, $h = 0{,}5\,\mathrm{s} \implies x_{k+1} = 1 + 0{,}5 \cdot 2 = 2{,}0$ (exakt $x(t_{k+1}) = 1{,}632$).
- **Fehlerordnung:** Lokal $\mathcal{O}(h^2)$, global $\mathcal{O}(h)$ — $h/2$ halbiert den Fehler.
- **Vorteil:** Direkt berechenbar ohne Gleichungslöser.

</div>
<div class="two">

![](./Diagramme/Euler_Explizit.svg)

</div>
</div>

> **Explizit:** $x_{k+1}$ hängt ausschließlich vom bereits bekannten Zustand am Schrittanfang $t_k$ ab.

---

### Impliziter Euler (Euler-Rückwärts): Zukunfts-Steigung

Bei großen Schrittweiten $h$ nutzt der implizite Euler die Steigung am **Zielpunkt** $t_{k+1}$:

<div class="columns top">
<div class="two">

![](./Diagramme/Euler_Implizit.svg)

</div>
<div class="three">

$$x_{k+1} = x(t_k) + h \cdot f(t_{k+1}, x_{k+1})$$

- **Wirkung:** Die Sekante ab $x(t_k)$ richtet sich parallel zur Tangente bei $t_{k+1}$ auf $x_{k+1}$ neben $x(t_{k+1})$ aus.
- **Preis:** $x_{k+1}$ steht **beidseitig** $\implies$ Gleichungssystem je Schritt ([Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md), [Anhang B](./Folien_Anhang_B_SFunction_Framework_und_Schleifen.md)).
- **Gewinn:** Unbedingte **A-Stabilität** — kippt auch bei großem $h$ nicht.
- **Anwendung:** Standard bei steifen Systemen.

</div>
</div>

> **Trade-off:** Explizite Verfahren sind pro Schritt billig, kippen aber bei großem $h$; implizite Verfahren lösen Gleichungssysteme, bleiben dafür dauerhaft stabil.

---

![bg](./Illustrationen/Abschnitt_2.jpg)

## 8.2: Fallstudien: Vertikaler Wurf & Federpendel

Dieser Abschnitt umfasst die folgenden Inhalte:

- Fallstudie 1: Vertikaler Wurf als Zustandsraummodell mit konkreter Schrittrechnung
- Kleiner Code-Tausch mit großer Wirkung: Expliziter Euler vs. Euler-Cromer (semi-implizit)
- Fallstudie 2: Kontrast im Phasenraum am ungedämpften Federpendel

---

### Fallstudie 1: Vertikaler Wurf — Analytisch vs. Numerisch

<div class="columns top">
<div class="two">

Aus $\ddot{y} = -g$ mit $x_1 = y$, $x_2 = \dot{y} = v$ folgt:

$$\dot{\mathbf{x}} = \begin{pmatrix} x_2 \\ -g \end{pmatrix}, \quad y(t) = y_0 + v_0 t - \frac{1}{2}g t^2$$

- **Start $(y_0 = 100\,\mathrm{m}, v_0 = 0, h = 0{,}1\,\mathrm{s})$:** Beide Verfahren treffen $v_1 = -0{,}981\,\mathrm{m/s}$.
- **Ort:** Explizit $100{,}0\,\mathrm{m}$ vs. Euler-Cromer $99{,}9019\,\mathrm{m}$ (exakt $y(0{,}1) = 99{,}95095\,\mathrm{m}$).
- Tafelbilder: [Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md).

</div>
<div class="three">

![](./Screenshots/DynamischBallwurf1D_Screenshot.png)

</div>
</div>

> **Warum noch harmlos?** Beim freien Fall hängt $\dot{v} = -g$ nicht von $y$ ab — bei gekoppelten Federn kippt das Bild sofort!

---

### Reihenfolge-Effekt in C#: Expliziter Euler vs. Euler-Cromer

<div class="columns top">
<div class="two">

**Expliziter Euler (Forward Euler)**
```csharp
// Zustand (y_k, v_k) zum Zeitpunkt k
var y_kp1 = y_k + h * v_k;
var v_kp1 = v_k - h * g;
```
- Nutzt noch die **alte** Geschwindigkeit `v_k` für `y_kp1`.
- Bei gekoppelten Schwingern schießt der Tangentenvektor nach außen aus der Energiebahn heraus.
- **Folge:** Künstliche Energiezufuhr — Schwingungen schaukeln unaufhaltsam auf.

</div>
<div class="two">

**Semi-Impliziter Euler (Euler-Cromer)**
```csharp
// Erst v_kp1 aktualisieren, dann y_kp1!
var v_kp1 = v_k - h * g;
var y_kp1 = y_k + h * v_kp1;
```
- Nutzt bereits das **neue** `v_kp1` (mit `h`, `g`) für den Ortsschritt `y_kp1`.
- Eine einzige getauschte Zeile macht das Verfahren **symplektisch** (flächenerhaltend).
- **Folge:** Mechanische Bahnen bleiben dauerhaft stabil — Standard in der Game-Physik!

</div>
</div>

> **Mentales Modell:** Beim freien Fall bleibt der Unterschied klein; bei Federschwingungen entscheidet diese Update-Reihenfolge über Stabil vs. Explosion ([Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md)).

---

### Fallstudie 2: Kontrast am ungedämpften Federpendel

Beim ungedämpften Federpendel ($\ddot{y} + \omega_0^2 y = 0$, $\omega_0 = \sqrt{k/m}$) treibt die Rückstellkraft $-\omega_0^2 y$ direkt den Phasenraum $(y, v/\omega_0)$:

![](./Diagramme/Euler_Phasenraum_Kontrast.svg)

> **Wichtig:** Kleinere Schrittweiten $h$ verlangsamen das Aufschaukeln beim expliziten Euler ($E_k$), verhindern es für $h > 0$ aber **nie** ([Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md))!

---

<!-- _class: activity -->

### Aufgabe: Euler-Verfahren am Federpendel bewerten

Federpendel mit $m = 1{,}0\,\mathrm{kg}$, $k = 100\,\mathrm{N/m}$ ($\omega_0 = \sqrt{k/m} = 10\,\mathrm{rad/s}$), Start $(y_0 = 1{,}0\,\mathrm{m}, v_0 = 0\,\mathrm{m/s})$, $h = 0{,}05\,\mathrm{s}$:

| Verfahren | Zustandsupdate Schritt $0 \to 1$ | Energieverhältnis $E_1 / E_0$ | Phasenraum-Bahn $(N \to \infty)$ |
| :--- | :---: | :---: | :---: |
| **Expliziter Euler** | $y_1 = \;?,\quad v_1 = \;?$ | $?$ | $?$ |
| **Euler-Cromer (semi-implizit)** | $v_1 = \;?,\quad y_1 = \;?$ | — | $?$ |

1. Berechnen Sie für den **expliziten Euler** $(y_1, v_1)$ und den Energiezuwachs $E_1 / E_0 = 1 + \omega_0^2 h^2$.
2. Warum divergiert der explizite Euler selbst bei einer sehr kleinen Schrittweite $h = 0{,}001\,\mathrm{s}$?
3. Berechnen Sie $(v_1, y_1)$ für **Euler-Cromer** und beschreiben Sie seine Bahn im Phasenraum.

> **Aufgabe:** Rechnen und diskutieren Sie die drei Punkte **3 Minuten** lang zu zweit (ohne Laptop)!

---

<!-- _class: solution -->

### Auflösung: Energiezuwachs & Euler-Cromer

1. **Expliziter Euler ($h = 0{,}05\,\mathrm{s}, \omega_0 = 10\,\mathrm{rad/s}$):**
   - $y_1 = 1{,}0 + 0{,}05 \cdot 0 = 1{,}0\,\mathrm{m}$, $\quad v_1 = 0 - 0{,}05 \cdot 100 \cdot 1{,}0 = -5{,}0\,\mathrm{m/s}$.
   - Energieverhältnis: $E_1 / E_0 = 1 + (10 \cdot 0{,}05)^2 = 1 + 0{,}25 = \mathbf{1{,}25}$ (**+25 % unphysikalische Energie** in einem einzigen Zeitschritt!).
2. **Warum selbst $h = 0{,}001\,\mathrm{s}$ versagt:**
   - Da $(1 + \omega_0^2 h^2) > 1$ für **jedes** $h > 0$ gilt, wächst $E_N = E_0 (1 + \omega_0^2 h^2)^N$ exponentiell — feinere $h$ verschieben die Spirale nur nach hinten.
3. **Semi-impliziter Euler (Euler-Cromer):**
   - Erst $v_1 = 0 - 0{,}05 \cdot 100 \cdot 1{,}0 = -5{,}0\,\mathrm{m/s}$, dann $y_1 = 1{,}0 + 0{,}05 \cdot (-5{,}0) = \mathbf{0{,}75\,\mathrm{m}}$.
   - Die diskrete Bahn schließt sich auf einer flächenerhaltenden Ellipse (Details zu $\det(\mathbf{J}) \equiv 1$ in [Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md)).

> **Übergang:** Für reale mechatronische Systeme brauchen wir eine modulare Block-Architektur und höhere Integrationsordnungen (`RK4`).

---

![bg](./Illustrationen/Abschnitt_3.jpg)

## 8.3: S-Function-Architektur & Algebraische Schleifen

Dieser Abschnitt umfasst die folgenden Inhalte:

- Das S-Function-Prinzip nach Simulink: Modell strikt vom Solver trennen
- Die `Block`-Schnittstelle in C# (`InitializeStates`, `CalculateOutputs`, `CalculateDerivatives`)
- Topologische Auswertungsreihenfolge vs. algebraische Schleifen ($D \neq 0$)

---

### Das S-Function-Prinzip: Modell strikt vom Solver trennen

`SFunctionContinuous` trennt Struktur, Blocklogik und Integration nach **Matrix Laboratory (MATLAB)** / Simulink:

<div class="columns top">
<div class="three">

- **`Model` (`Blocks`, `Connections`):** `ConstantBlock`, `GainBlock`, `AddBlock`, `IntegrateBlock`, `RecordBlock` (`DirectFeedThrough`; [Anhang B](./Folien_Anhang_B_SFunction_Framework_und_Schleifen.md)).
- **`Block`/`ISFunction`:** `InitializeStates`, `CalculateOutputs` & `CalculateDerivatives` (ohne `x`-Mutation!).
- **Solver:** `EulerExplicitSolver`, `HeunSolver`, `RungeKutta4Solver` lösen $x_{k+1}$.
- **Vorteil:** Modell bleibt bei Solver-Wechsel unverändert.

</div>
<div class="two">

![](./Diagramme/SFunction_Model.svg)

</div>
</div>

> **Goldene Regel:** `CalculateOutputs` und `CalculateDerivatives` sind reine Lese-/Rechenfunktionen — nur der Solver schreibt Zustände fort!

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

    public virtual void InitializeStates(
        double[] continuousStates) { }

    public virtual void CalculateOutputs(
        double time, double[] continuousStates,
        double[] inputs, double[] outputs) { }

    public virtual void CalculateDerivatives(
        double time, double[] continuousStates,
        double[] inputs, double[] derivatives) { }
}
```

</div>
<div class="two">

- **Deklaration:** `Name`, `ContinuousStates`, `Inputs` (`DirectFeedThrough`), `Outputs`.
- **`InitializeStates`:** Belegt `continuousStates` bei $t = 0$.
- **`CalculateOutputs`:** Setzt zur Zeit `time` nur `outputs` (ohne `continuousStates`-Mutation!).
- **`CalculateDerivatives`:** Setzt `derivatives` ($\dot{\mathbf{x}}$) für den Solver.
- **Übung (`ISFunction`):** `SFunctionSimulation` nutzt `ComputeOutputs` & `ComputeDerivatives`.

</div>
</div>

> **Trennungsregel:** Blöcke kennen einander nicht — jeder Austausch läuft sauber über `inputs` und `outputs`.

---

### Simulationsschleife & topologische Auswertung

<div class="columns top">
<div class="two">

`EulerExplicitSolver` arbeitet Blöcke streng kausal ab:

1. **Start (`t = 0`):** `InitializeStates()` lädt `x_0`.
2. **Sortierung (`CalculateOutputs`):** Liste `open` via `AreAllInputsReady` und `Forward` abarbeiten.
3. **Schleife (`while (time <= timeMax)`):** `CalculateDerivatives(time)` liefert $\dot{\mathbf{x}}$, $\mathbf{x}_{k+1} = \mathbf{x}_k + h\dot{\mathbf{x}}_k$, `time += dt`.
4. **Alarm:** Stockt `open`, blockiert eine **algebraische Schleife** vor `tMax`!

</div>
<div class="two">

![](./Diagramme/Simulationsschleife_Explizit.svg)

</div>
</div>

> **Merke:** Jeder Block muss zuerst seine Eingänge kennen, bevor sein Ausgang berechnet werden kann — außer er speichert einen Zustand!

---

### Algebraische Schleifen ($D \neq 0$) vs. Integrator ($1/s$)

<div class="columns top">
<div>

![](./Diagramme/Mini_Algebraic_Loop_Mechanik.svg)

</div>
<div class="three">

- **1. Zulässig (Mit Integrator $1/s$):** Ein `IntegrateBlock` hängt am Ausgang nur vom gespeicherten Zustand $x$ ab (`DirectFeedThrough = false`), nicht vom aktuellen Eingang (`k` mit $\mathrm{d}x/\mathrm{d}t = f(x, u)$) — explizit lösbar!
- **2. Algebraische Schleife ($D \neq 0$):** Koppeln rein direkte Blöcke ($k_1, k_2$, `DirectFeedThrough = true`) ohne Speicher im Kreis, entsteht im selben Zeitschritt eine implizite Gleichung $y = g(y, u)$ (z. B. $y = 1 - y \implies y = 0{,}5$).
- **Diagnose & Lösung ([Anhang B](./Folien_Anhang_B_SFunction_Framework_und_Schleifen.md)):** **Microsoft Automatic Graph Layout (MSAGL)** färbt Schleifenkanten rot; eine 3-Farben-**Tiefensuche (DFS)** erkennt Zyklen in $\mathcal{O}(V+E)$, und ein Loop-Solver löst sie iterativ (inkl. Dioden- & *Added-Mass*-Beispielen).

</div>
</div>

> **Faustregel:** Jede geschlossene Signal-Schleife **ohne** mindestens einen Integrator ($1/s$) im Kreis bildet eine algebraische Schleife!

---

![bg](./Illustrationen/Abschnitt_4.jpg)

## 8.4: Höhere Verfahren: Heun (RK2), RK4 & Stabilität

Dieser Abschnitt umfasst die folgenden Inhalte:

- Schritt 1: Prädiktor-Korrektor-Idee von Heun (RK2, Fehlerordnung $\mathcal{O}(h^2)$)
- Schritt 2: Klassisches Runge-Kutta 4. Ordnung (RK4) mit vier Steigungen ($\mathcal{O}(h^4)$)
- Experimentelle Konvergenzordnung & Dahlquist-Stabilitätsgebiete
- Seiteneffektfreie C#-Umsetzung (`RungeKutta4Solver`)

---

### Schritt 1: Heun (RK2) — Zwei Steigungen mitteln

<div class="columns top">
<div class="two">

Euler nutzt nur $\mathbf{k}_1$ und driftet bei Kurven ab — **Heun (RK2)** misst zweimal:

1. **Prädiktor:** $\tilde{\mathbf{x}}_1 = \mathbf{x}_k + h\mathbf{k}_1$ ($\mathbf{k}_1 = \mathbf{f}(t_k, \mathbf{x}_k)$)
2. **Endsteigung:** $\mathbf{k}_2 = \mathbf{f}(t_{k+1}, \tilde{\mathbf{x}}_1)$
3. **Korrektor:** $\mathbf{x}_{k+1} = \mathbf{x}_k + \frac{h}{2}(\mathbf{k}_1 + \mathbf{k}_2)$

- **Probe ($\dot{x}=-2x+4, x_k=1, h=0{,}5$):** $k_1=2 \to \tilde{x}_1=2{,}0 \to k_2=0 \implies x_{k+1}=\mathbf{1{,}5}$ (exakt $1{,}632$).
- **Vorteil:** Zwei rein explizite Steigungen ohne Gleichungslöser.

</div>
<div class="two">

![](./Diagramme/Heun_Verfahren_Geometrie.svg)

</div>
</div>

> **Fehlerordnung $\mathcal{O}(h^2)$:** Eine Halbierung der Schrittweite ($h \to h/2$) senkt den globalen Fehler beim Heun-Verfahren um Faktor **$4$**.

---

### Schritt 2: Klassisches RK4 — Vier Steigungen & Simpson

Für hohe Genauigkeit tastet das **Runge-Kutta-Verfahren 4. Ordnung (RK4)** den Zeitschritt an vier Stellen ab:

<div class="columns top">
<div class="two">

![](./Diagramme/RK4_Vier_Steigungen.svg)

</div>
<div class="three">

**RK4** nutzt vier Steigungen auf $[t_k, t_k + h]$:

- $\mathbf{k}_1 = \mathbf{f}(t_k, \mathbf{x}_k)$, $\;\mathbf{k}_{2,3} = \mathbf{f}\!\left(t_k + \tfrac{h}{2}, \mathbf{x}_k + \tfrac{h}{2}\mathbf{k}_{1,2}\right)$, $\;\mathbf{k}_4 = \mathbf{f}(t_k + h, \mathbf{x}_k + h\mathbf{k}_3)$
- **Simpson-Mittel ($1 : 2 : 2 : 1$):**
  $$\mathbf{x}_{k+1} = \mathbf{x}_k + \frac{h}{6}\left(\mathbf{k}_1 + 2\mathbf{k}_2 + 2\mathbf{k}_3 + \mathbf{k}_4\right)$$
- **Ordnung $\mathcal{O}(h^4)$:** $h \to h/2$ senkt Fehler um Faktor **$16$** ([Anhang C](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md)).

</div>
</div>

> **Arbeitspferd der Simulation:** Vier Steigungsauswertungen je Schritt liefern um Größenordnungen höhere Genauigkeit als Euler oder Heun und gelten als industrieller Standard.

---

### Konvergenzordnung im Experiment: Faktor 2 vs. 4 vs. 16

<div class="columns top">
<div class="two">

Schwinger (`OdeKonvergenzPlotGenerator`):

| Verfahren | Stufen | Ordnung | $h \to h/2$ |
| :--- | :---: | :---: | :---: |
| **Euler (RK1)** | $1$ | $\mathcal{O}(h^1)$ | **$\div\,2$** |
| **Heun (RK2)** | $2$ | $\mathcal{O}(h^2)$ | **$\div\,4$** |
| **RK4** | $4$ | $\mathcal{O}(h^4)$ | **$\div\,16$** |

- $h = 0{,}01\,\mathrm{s}$: **RK4 > 7 Dekaden** besser!

</div>
<div class="three">

![](./Illustrationen/Solver_Konvergenzordnung.png)

</div>
</div>

> **Doppelt-logarithmischer Check:** Die Steigung im Log-Log-Fehlerplot zeigt unmittelbar die Ordnung $p \in \{1, 2, 4\}$.

---

### Blick unter die Haube: Dahlquist-Stabilitätsgebiete

<div class="columns top">
<div class="two">

Für $\dot{x} = \lambda x$ ($z = \lambda h$) gilt $x_{k+1} = R(z)x_k$, stabil für $|R(z)| \le 1$:

- **Euler ($1+z$):** Kreis $[-2; 0]$ — $i$-Achse $(\lambda = \pm i\omega_0)$ instabil!
- **Heun ($1+z+\frac{z^2}{2}$):** Reell $[-2; 0]$ — $i$-Achse ebenso instabil!
- **RK4:** Reell $[-2{,}79; 0]$ **UND** $i$-Achse bis **$|\beta| = |h\omega_0| \le 2\sqrt{2}$**!
- **Ankerkreis ($\lambda = -R_A / L_A$):** Begrenzt $h \le |z_{\min}| / |\lambda|$.

</div>
<div class="two">

![](./Diagramme/Dahlquist_Stabilitaetsgebiete.svg)

</div>
</div>

> **Durchbruch:** Erst **RK4** fängt rein imaginäre Schwingungseigenwerte ($\lambda = \pm i\omega_0$) stabil ein ([Anhang C](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md))!

---

<!-- _class: activity -->

### Frage: Stabilitätsgrenze & Solver-Auswahl

Ermitteln Sie $h_{\max}$ via Dahlquist ($|1+z|\le 1$ für Euler, $[-2{,}785; 0]$ bzw. $2\sqrt{2}$ für RK4):

| System | Dominanter Eigenwert $\lambda$ | Euler $(h_{\max})$ | RK4 $(h_{\max})$ |
| :--- | :--- | :---: | :---: |
| **1. Ungedämpftes Federpendel** | $\lambda = \pm i \cdot 10\,\mathrm{s}^{-1}$ ($\omega_0 = 10\,\mathrm{rad/s}$) | $?$ | $?$ |
| **2. Ankerkreis (Laborvorlage)** | $R_A = 2{,}0\,\Omega,\; L_A = 0{,}05\,\mathrm{H}$ $(\lambda_{\text{el}} = -40\,\mathrm{s}^{-1})$ | $?$ | $?$ |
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

### C#-Umsetzung: Seiteneffektfreier RK4-Schritt (`RungeKutta4Solver`)

<div class="columns top">
<div class="two">

```csharp
// Aus Beispiele/SFunctionContinuous/.../RungeKutta4Solver.cs
BackupStates(); // x_k in _statesBackup sichern
CalculateOutputs(time);
CalculateDerivatives(time); CopyDerivativesTo(_k1);

ApplyIntermediateStates(0.5 * timeStep, _k1);
CalculateOutputs(time + 0.5 * timeStep);
CalculateDerivatives(time + 0.5 * timeStep); CopyDerivativesTo(_k2);

ApplyIntermediateStates(0.5 * timeStep, _k2);
CalculateOutputs(time + 0.5 * timeStep);
CalculateDerivatives(time + 0.5 * timeStep); CopyDerivativesTo(_k3);

ApplyIntermediateStates(timeStep, _k3);
CalculateOutputs(time + timeStep);
CalculateDerivatives(time + timeStep); CopyDerivativesTo(_k4);

// Simpson-Mittel über alle 4 Steigungen
FinalizeStates(timeStep); // _statesBackup + (dt/6)*(_k1+2*_k2+2*_k3+_k4)
```

</div>
<div class="two">

Ablauf in `RungeKutta4Solver`:

- **`BackupStates()`:** Sichert $\mathbf{x}_k$ vorab in `_statesBackup`.
- **Stufen `_k1`..`_k4`:** `ApplyIntermediateStates` rückt ab `time` um `0.5 * timeStep` / `timeStep` vor; `CopyDerivativesTo` merkt jede Steigung.
- **`FinalizeStates(timeStep)`:** Mittelt die vier Steigungen per Simpson ($\frac{1}{6}$).
- **Labor (`ISFunction`):** `RungeKutta4Solver.Step` arbeitet identisch mit `xTemp` ([Anhang C](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md)).

</div>
</div>

> **Seiteneffektfreiheit:** Zwischenstufen dürfen den Original-Zustand $\mathbf{x}_k$ vor Abschluss von $\mathbf{k}_1\dots\mathbf{k}_4$ niemals überschreiben!

---

![bg](./Illustrationen/Abschnitt_5.jpg)

## 8.5: Mechatronisches Leitbeispiel: Gleichstrom-Servomotor (DC) & Anti-Windup

Dieser Abschnitt umfasst die folgenden Inhalte:

- Elektromechanische Modellbildung des Gleichstrom-Servomotors (DC) und Verzögerungsglied 1. Ordnung (PT) als $\text{PT}_1$-Modell
- Geschlossener PID-Regelkreis, Aktor-Sättigung und Entstehung von Integrator-Windup
- Anti-Windup Clamping ($e \cdot u_{\text{raw}} > 0$) und C#-Umsetzung

---

### Physikalisches Modell: Vom DC-Servomotor zur $\text{PT}_1$-Strecke

1. **Ankerkreis:** $u = u_R + u_L + u_{\text{ind}} = R i + L\dot{i} + k_e \omega$ — Gegen-**Elektromotorische Kraft (EMK)**, $T_e = L/R$.
2. **Drallsatz:** $J\dot{\omega} = M_m - M_{\text{fric}} - M_L$ ($M_m = k_m i$, $M_{\text{fric}} = d\omega$, $k_m \equiv k_e$, $\theta(t) = \int \omega\,\mathrm{d}t$).
3. **$\text{PT}_1$-Modell ($L \approx 0$):** Für $T_e \ll T_m$ gilt ($T_m, K_m$); Labor nutzt $L = 0{,}05\,\mathrm{H}$ (4 Zustände).

![](./Diagramme/DC_Motor_Ersatzschaltbild.svg)

---

### Geschlossener Regelkreis & das Windup-Problem

<div class="columns top">
<div class="two">

Wie entsteht **Integrator-Windup** am Motor?

1. **Fehler $e = w - \theta$:** Speist den PID $(u_{\text{raw}})$.
2. **Anschlag ($\pm u_{\max}$):** Aktor begrenzt hart auf $u = \operatorname{clamp}(u_{\text{raw}}, -u_{\max}, +u_{\max})$.
3. **Windup:** Solange der Motor nachläuft ($e > 0$), lädt sich $x_I$ wie ein Stausee auf.
4. **Folge (Motor + $1/s$):** $\implies$ **+60 % Überschwinger** am Ziel!

</div>
<div class="three">

![](./Diagramme/Blockschaltbild_DCServo.svg)

</div>
</div>

> **Kernursache:** Der Regler integriert $e(t)$ weiter, obwohl der reale Aktor bereits an $\pm u_{\max}$ klebt.

---

### Die Lösung: Anti-Windup Clamping (Conditional Integration)

<div class="columns top">
<div class="two">

![](./Illustrationen/AntiWindup_Vergleich.png)

</div>
<div class="two">

Friere $\dot{x}_I = 0$ **nur** ein, wenn beide Bedingungen zutreffen:

$$\dot{x}_I = \begin{cases} 0, & |u_{\text{raw}}| \ge u_{\max} \land e \cdot u_{\text{raw}} > 0 \\ K_i \cdot e, & \text{sonst} \end{cases}$$

- **1. Aktor-Sättigung:** $|u_{\text{raw}}| \ge u_{\max}$ (Stellgröße klebt am Anschlag).
- **2. Gleichsinn ($e \cdot u_{\text{raw}} > 0$):** Weiteres Integrieren verschärft Windup; bei $e \cdot u_{\text{raw}} < 0$ sofort wieder freigeben ([Anhang C](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md))!

</div>
</div>

> **Wirkung:** Clamping (grün) eliminiert den +60 %-Überschwinger vollständig ohne jede Verlangsamung des Anlaufs.

---

### C#-Umsetzung: `ClosedLoopMotorBlock` & Brücke zu `ISFunction`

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

> **Code-Hygiene (Aufgabe 1.2):** In der Übung kapselt `PidController` die Berechnung von `e`, `eDot`, `uRaw`, `uA` und Clamping.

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

- **Zustandsraum & Euler (RK1):** Kontinuierliche Systeme folgen $\dot{\mathbf{x}} = \mathbf{f}(t, \mathbf{x}, \mathbf{u})$ — höhere DGLs zerfallen in DGLs 1. Ordnung; expliziter Euler ($\mathcal{O}(h)$) rechnet vorwärts, impliziter Euler bleibt A-stabil.
- **Fallstudien & Symplektizität:** Expliziter Euler pumpt Oszillatoren auf ($E_{k+1} = E_k(1+\omega_0^2 h^2)$); Euler-Cromer erhält die Phasenraumfläche durch Vorziehen des Geschwindigkeitsupdates.
- **S-Functions & Schleifen:** `Model`, `Block` und `Connection` trennen Modell und `Solver` (`CalculateOutputs` ändert nie `x`); Zyklen ohne Integrator $1/s$ erzeugen algebraische Schleifen ($D \neq 0$).
- **Mehrstufenverfahren & Stabilität:** Heun (RK2, $\mathcal{O}(h^2)$) und RK4 ($\mathcal{O}(h^4)$) steigern die Genauigkeit massiv; erst RK4 umschließt die imaginäre Achse ($|h\omega_0| \le 2\sqrt{2}$).
- **Mechatronik & Anti-Windup:** Bei Aktorsättigung verhindert Clamping ($|u_{\text{raw}}| \ge u_{\max} \land e \cdot u_{\text{raw}} > 0$) Integrator-Windup am Gleichstrom-Servomotor.

> **Kernbotschaft:** Wähle Integrator und Schrittweite stets passend zum schnellsten Eigenwert $\lambda_{\max}$ — und sichere jeden begrenzten PID-Regelkreis mit Anti-Windup ab!

---

<!-- _class: appendix -->

### Vertiefung im Selbststudium: Anhänge A–C

<div class="columns top">
<div>

Drei optionale Selbststudium-Decks vertiefen Herleitungen, C#-Interna und Muster:

- **[Anhang A: Euler, Symplektizität & Oszillator](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md)**  
  LTI-Matrizen ($\mathbf{A}$–$\mathbf{D}$), alle 5 Wurf-Tafelbilder, Liouville & Federpendel.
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
