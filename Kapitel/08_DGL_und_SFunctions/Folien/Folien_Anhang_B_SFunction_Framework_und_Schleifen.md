---
marp: true
theme: fhooe
header: 'Kapitel 8 (Anhang B): S-Function-Referenzklassen & Algebraische Schleifen'
footer: 'Dr. Georg Hackenberg, Professor für Informatik und Industriesysteme'
paginate: true
math: mathjax
---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _header: "" -->
<!-- _footer: "" -->

![bg](./Titelbild.jpg)

# Kapitel 8 (Anhang B): S-Function & Schleifen

Architektur-Referenz für das Block-Framework `SFunctionContinuous`, praxisnahe nichtlineare algebraische Schleifen und iterative Schleifenlöser:

- Basisklasse `Block`, Grundbausteine (`Constant`, `Gain`, `Add`, `Integrate`) & Graph-Modell
- Nichtlineare Netzwerke mit Shockley-Diode sowie hydrodynamische Zusatzmasse (*Added Mass*)
- Tiefensuche (DFS)-Zykluserkennung sowie explizite und implizite Schleifenlöser

---

![bg](./Illustrationen/Abschnitt_3.jpg)

## B.1: Konkrete Blockklassen-Referenz (`SFunctionContinuous`)

Dieser Abschnitt umfasst die folgenden Inhalte:

- Vollständiger Rahmenvertrag der Basisklasse `Block`
- Zustandslose Quellen und Senken (`ConstantBlock` und `RecordBlock`)
- Algebraische Blöcke mit `DirectFeedThrough = true` (`GainBlock` und `AddBlock`)
- Zustandsbehaftete Integration im `IntegrateBlock` sowie Graph-Verkabelung über `Model` und `Connection`

---

### Basisklasse `Block`: Vollständiger Rahmenvertrag in C#

<style scoped>
pre { font-size: 0.60em; line-height: 1.16; padding: 8px 12px; margin: 0; }
p { font-size: 0.88em; margin-bottom: 8px; }
li { font-size: 0.84em; line-height: 1.24; margin-bottom: 4px; }
</style>

<div class="columns top">
<div class="three">

```csharp
public abstract class Block
{
    public List<Block> BlocksBefore { get; } = new List<Block>();
    public List<Block> BlocksAfter { get; } = new List<Block>();
    public List<Connection> ConnectionsIn { get; } = new List<Connection>();
    public List<Connection> ConnectionsOut { get; } = new List<Connection>();
    public string Name { get; }
    public List<StateDeclaration> ContinuousStates { get; } = new();
    public List<InputDeclaration> Inputs { get; } = new();
    public List<OutputDeclaration> Outputs { get; } = new();
    public Block(string name) { Name = name; }
    virtual public void InitializeStates(double[] continuousStates) { }
    virtual public void CalculateDerivatives(
        double time, double[] continuousStates, double[] inputs, double[] derivatives) { }
    virtual public void CalculateOutputs(
        double time, double[] continuousStates, double[] inputs, double[] outputs) { }
    public override string ToString() { return Name; }
}
```

</div>
<div class="two">

Jeder Block im Graph-Framework erbt von `Block`:

- **Topologie & Name:** `BlocksBefore`, `BlocksAfter`, `ConnectionsIn`, `ConnectionsOut`, `Name` und `ToString`.
- **Deklarationen:** `ContinuousStates`, `Inputs` und `Outputs` im Konstruktor `Block(string name)` (als `List<...>` initialisiert).
- **Vertrag:** `InitializeStates` belegt `continuousStates` bei $t = 0$; `CalculateOutputs` (`outputs`) & `CalculateDerivatives` (`derivatives`) werten zur Zeit `time` nur `inputs` und `continuousStates` aus.

</div>
</div>

---

### Quellen & Senken: `ConstantBlock` und `RecordBlock`

<div class="columns top">
<div class="two">

- **`ConstantBlock` (Signalquelle):** Besitzt weder Eingänge noch kontinuierliche Zustände (`cStates`, `inputs` bleiben ungenutzt) und deklariert genau einen Ausgang `"Value"`.
- Konstruktor-Parameter legen den Blocknamen und den öffentlichen Ausgabewert `Value` fest.
- `CalculateOutputs` schreibt in jedem Berechnungsschritt den konstanten Wert direkt nach `outputs[0]` (im Beispiel `Value = 5.0`, `out = 5`).
- **`RecordBlock` (Signalsenke):** Besitzt nur Eingänge (`n` Inputs, 0 Outputs) und loggt anliegende Signale über `u(t)` für Plots.

</div>
<div class="two">

![](./Diagramme/SFunction_Block_SourceSink.svg)

</div>
</div>

---

### `ConstantBlock`: Implementierung in C#

<div class="columns top">
<div class="two">

- **Statische Deklaration im Konstruktor:** `ConstantBlock` speichert `Value = value`, übergibt `name` an die Basisklasse und registriert den Ausgang `"Value"` einmalig vor Simulationsstart per `OutputDeclaration`.
- **Ausgabeberechnung:** `CalculateOutputs` weist unabhängig von `time`, `cStates` und `inputs` direkt `outputs[0] = Value` zu.

</div>
<div class="two">

```csharp
public class ConstantBlock : Block
{
    public double Value;
    public ConstantBlock(string name, double value)
        : base(name)
    {
        Value = value;
        Outputs.Add(new OutputDeclaration("Value"));
    }
    public override void CalculateOutputs(double time,
        double[] cStates, double[] inputs, double[] outputs)
        => outputs[0] = Value;
}
```

</div>
</div>

---

### Algebraische Blöcke (`DirectFeedThrough = true`): `GainBlock` & `AddBlock`

<div class="columns top">
<div class="two">

Algebraische Blöcke besitzen 0 Zustände; ihre Ausgänge hängen direkt vom Eingang ab (`DirectFeedThrough = true`):

- **`GainBlock`:** Skaliert `U` (`inputs[0]`) mit `Factor` nach `Y` (`outputs[0]`).
- **`AddBlock`:** Summiert zwei Eingänge mit `DirectFeedThrough` zu $Y = A + B$ (`inputs[0] + inputs[1]`).
- Weitere Bausteine: `SubtractBlock`, `MultiplyBlock` und `DivideBlock`.
- **Folge:** Direkte Kopplung ohne Zustand erzeugt bei Rückkopplung algebraische Schleifen.

</div>
<div class="two">

![](./Diagramme/SFunction_Block_DirectFeedThrough.svg)

</div>
</div>

---

### `GainBlock`: Implementierung in C#

<div class="columns top">
<div class="two">

- **Konstruktor & Zyklus-Flag:** Übernimmt `name` und setzt `Factor = factor`, deklariert Ausgang `"Y"` sowie Eingang `"U"` über `new InputDeclaration("U", true)` — das `true` markiert `DirectFeedThrough = true` für die spätere Zykluserkennung!
- **Ausgabeberechnung:** `CalculateOutputs` skaliert zur Zeit `time` ohne `cStates` das Signal `inputs[0]` nach `outputs[0]`.

</div>
<div class="two">

```csharp
public class GainBlock : Block
{
    public double Factor;
    public GainBlock(string name, double factor) : base(name)
    {
        Factor = factor;
        Inputs.Add(new InputDeclaration("U", true));
        Outputs.Add(new OutputDeclaration("Y"));
    }
    public override void CalculateOutputs(double time,
        double[] cStates, double[] inputs, double[] outputs)
        => outputs[0] = Factor * inputs[0];
}
```

</div>
</div>

---

### Zustandsintegration: `IntegrateBlock` & Methoden-Lebenszyklus

<div class="columns top">
<div class="two">

Der `IntegrateBlock` ist der einzige Grundbaustein mit kontinuierlichem Zustand (`ContinuousStates`):

- **Schleifenunterbrechung:** Sein Eingang `"U"` besitzt **`DirectFeedThrough = false`** und entkoppelt dadurch Rückkopplungen.
- **Lebenszyklus:** Einmalig bei $t = 0$ belegt `InitializeStates` den Zustand `cStates[0]` mit `StartValue`; pro Zeitschritt setzt `CalculateOutputs` den Ausgang auf `cStates[0]` zur Zeit `time`, `CalculateDerivatives` schreibt `inputs[0]` nach `derivatives[0]`, und der Solver integriert `cStates[0] += h * derivatives[0]`.

</div>
<div class="two">

![](./Diagramme/SFunction_Block_Integrate.svg)

</div>
</div>

---

### `IntegrateBlock`: Implementierung in C#

<div class="columns top">
<div class="two">

- **Konstruktor:** Übernimmt `name` und `startValue` in `StartValue`, deklariert Zustand `"X"`, Ausgang `"Y"` sowie Eingang `"U"` mit `false` — kein `DirectFeedThrough`, genau deshalb bricht er algebraische Schleifen auf!
- **Zustandsstart:** `InitializeStates` belegt `cStates[0] = StartValue`.
- **Ableitung & Ausgabe:** `CalculateDerivatives` setzt `derivatives[0]` aus `inputs[0]`; `CalculateOutputs` gibt `cStates[0]` zur Zeit `time` in `outputs[0]` aus.

</div>
<div class="two">

```csharp
public class IntegrateBlock : Block
{
    public double StartValue;
    public IntegrateBlock(string name, double startValue)
        : base(name)
    {
        StartValue = startValue;
        ContinuousStates.Add(new StateDeclaration("X"));
        Inputs.Add(new InputDeclaration("U", false));
        Outputs.Add(new OutputDeclaration("Y"));
    }
    public override void InitializeStates(double[] cStates)
        => cStates[0] = StartValue;
    public override void CalculateDerivatives(double time,
        double[] cStates, double[] inputs, double[] derivatives)
        => derivatives[0] = inputs[0];
    public override void CalculateOutputs(double time,
        double[] cStates, double[] inputs, double[] outputs)
        => outputs[0] = cStates[0];
}
```

</div>
</div>

---

### Graph-Topologie im `Model`- und `Connection`-Aufbau

<div class="columns top">
<div class="two">

```csharp
public class Model
{
    public List<Block> Blocks { get; } = new();
    public List<Connection> Connections { get; } = new();
    public void AddBlock(Block f) => Blocks.Add(f);
    public void AddConnection(
        Block sf, int sfy, Block tf, int tfu)
    {
        Connection c = new Connection(sf, sfy, tf, tfu);
        sf.BlocksAfter.Add(tf);
        tf.BlocksBefore.Add(sf);
        Connections.Add(c);
    }
}
```

</div>
<div class="two">

Vor Simulationsstart verdrahtet `Model` alle Bausteine (`Blocks`) und gerichteten Kanten (`Connections`):

- **Block registrieren:** `AddBlock(f)` nimmt Block `f` in `Blocks` auf.
- **Kante verknüpfen:** `AddConnection` verbindet Ausgangsport `sfy` von `sf` mit Eingangsport `tfu` von `tf`.
- **Validierung im `Connection`-Konstruktor:** `c` prüft Portgrenzen, verhindert Doppelbelegung an `tfu` und pflegt `BlocksAfter` / `BlocksBefore` für die Topologiesortierung.

</div>
</div>

---

![bg](./Illustrationen/Abschnitt_3.jpg)

## B.2: Praxisbeispiele für Algebraische Schleifen

Dieser Abschnitt umfasst die folgenden Inhalte:

- Kausale Schleife mit Integrator ($1/s$) vs. direkte algebraische Rückkopplung ($D \neq 0$)
- Nichtlineares elektrisches Netzwerk am Spannungsteiler mit Shockley-Diode
- Hydrodynamische Zusatzmasse (*Added Mass*) bei der Fluid-Struktur-Kopplung

---

### Kausale Rückkopplung vs. Algebraische Schleife ($D \neq 0$)

<style scoped>
li { margin-bottom: 4px; }
</style>

<div class="columns top">
<div class="three">

Entscheidend für jede Rückkopplung ist `DirectFeedThrough` ($D \neq 0$):

1. **Zulässige Schleife mit `IntegrateBlock` ($1/s$):** Ein Integrator entkoppelt $x$ vom aktuellen Eingang $u$ ($\dot{x} = f(x, u)$ im Schritt $dt$) — alle Werte liegen vor.
2. **Algebraische Schleife ($D \neq 0$):** Fehlt ein Speicher entlang eines Zyklus (z. B. $k_1, k_2$), entsteht im selben Zeitpunkt $y = g(y, u)$.
3. **Diagnose:** Die Graph-Visualisierung (**Microsoft Automatic Graph Layout (MSAGL)**) hebt zyklische Kanten vor Start rot hervor.

</div>
<div class="two">

![](./Diagramme/Mini_Algebraic_Loop_Mechanik.svg)

</div>
</div>

---

### Algebraische Schleife im Diodennetzwerk (Schaltbild & Signalfluss)

<div class="columns top">
<div class="two">

Ein Spannungsteiler aus Quelle $V_{\text{in}} = 5{,}0\,\mathrm{V}$, Vorwiderstand $R_1 = 100\,\Omega$ und nichtlinearer Diode ($U_T = 26\,\mathrm{mV}$) erzeugt eine Schleife ohne Integrator (`DirectFeedThrough = true`):

- **Maschenregel:** Knoten- und Ausgangsspannung $V_{\text{out}} = V_{\text{in}} - U_{R_1}$ hängt sofort vom Spannungsabfall $U_{R_1} = I \cdot R_1$ ab.
- **Nichtlinearer Zweig:** Die Shockley-Diode bestimmt $I = f(V_{\text{out}})$ und speist $U_{R_1}$ im selben Zeitschritt zurück (Arbeitspunkt $V_{\text{out}} \approx 0{,}7\,\mathrm{V},\; I \approx 43\,\mathrm{mA}$).

</div>
<div class="two">

![](./Diagramme/Algebraische_Schleife_Praxis.svg)

</div>
</div>

---

### Nichtlineares Netzwerk: Shockley-Gleichung & Lösungsverfahren

Aus der Maschenregel $V_{\text{in}} = I \cdot R_1 + V_{\text{out}}$ am Schaltbild folgt unmittelbar die implizite Fixpunktgleichung:

$$V_{\text{out}} = V_{\text{in}} - R_1 \cdot f(V_{\text{out}})$$

- **Shockley-Diodengleichung:** Mit Sperrsättigungsstrom $I_S$, Idealitätsfaktor $n$ und Temperaturspannung $V_T$ ($U_T = 26\,\mathrm{mV}$) gilt:
  $$I = I_S \left( e^{\frac{V_{\text{out}}}{n \cdot V_T}} - 1 \right)$$
- **Lösungsmethoden:** Das Lehrframework nutzt eine gedämpfte **Banach-Fixpunktiteration** ($\alpha = 0{,}1$); Schaltungssimulatoren (**Simulation Program with Integrated Circuit Emphasis (SPICE)**) verwenden aufgrund der steilen Exponentialkennlinie das quadratisch konvergente **Newton-Raphson-Verfahren**.

---

### Hydrodynamische Zusatzmasse (*Added Mass*) im Fluid

<div class="columns top">
<div class="two">

Beschleunigt ein Körper im Fluid, muss umgebendes Fluid mitbeschleunigt werden (*Added Mass*):

1. **Bewegungsgleichung:** $m \cdot a = F_{\text{Netto}} = F_{\text{Antrieb}} - F_{\text{Widerstand}} - F_{\text{Zusatz}}$
2. **Widerstand & Zusatzmasse:** Neben $F_{\text{Widerstand}} = c \cdot v^2$ (über $1/s$ aus dem Zustand $v$ bekannt) wirkt direkt proportional zur Beschleunigung $a$: $F_{\text{Zusatz}} = m_{\text{Zusatz}} \cdot a$.
3. **Impliziter Zyklus:** Mit $m \cdot a = F_{\text{Antrieb}} - c v^2 - m_{\text{Zusatz}} \cdot a$ schätzt der Solver $a$, berechnet $F_{\text{Zusatz}}$ sowie $F_{\text{Netto}}$ und iteriert $a' = F_{\text{Netto}} / m$.

</div>
<div class="two">

![](./Diagramme/Algebraische_Schleife_Mechanik.svg)

</div>
</div>

---

![bg](./Illustrationen/Abschnitt_3.jpg)

## B.3: DFS-Zyklussuche & Iterative Schleifen-Solver

Dieser Abschnitt umfasst die folgenden Inhalte:

- Tiefensuche (DFS) mit 3-Farben-Markierung zur Zykluserkennung vor Simulationsbeginn
- `EulerExplicitLoopSolver`: Master/Slave-Schätzung mit Relaxationsfaktor $\alpha = 0{,}1$
- `EulerImplicitSolver` (Steifigkeits-Paradoxon) und geschachtelte Schleifen in `EulerImplicitLoopSolver`

---

### Tiefensuche (DFS)-Zyklussuche mit 3-Farben-Markierung

<div class="columns top">
<div class="three">

Zur strukturellen Voranalyse prüft eine **Tiefensuche (DFS)** den Blockgraphen über alle Kanten mit `DirectFeedThrough = true`:

1. **Weiß (Unbesucht):** Knoten wurde noch nicht besucht (z. B. offen zu $v_6$).
2. **Grau (Im Stack):** Knoten liegt auf dem aktiven Pfad ($v_1 \to v_2 \to v_3 \to v_4$).
3. **Schwarz (Fertig):** Alle Nachfolger untersucht (z. B. Kante $v_3 \to v_5$: OK!).

- **Zyklen-Bedingung:** Trifft eine ausgehende Kante (z. B. $v_4 \to v_1$) auf einen **grauen** Knoten im Stack, liegt garantiert eine **Rückwärtskante** (Schleife) vor!

</div>
<div class="two">

![](./Diagramme/Mini_DFS_Zyklussuche.svg)

</div>
</div>

---

### `EulerExplicitLoopSolver`: Master/Slave-Schätzung & Dämpfung

<div class="columns top">
<div class="three">

Stagnieren Blöcke in `CalculateOutputs`, wählt `EulerExplicitLoopSolver` einen Anker (`InputGuessMasterFlags`):

1. **Port aufbrechen:** Setze Schätzwert (`guess`) am Master auf `guess_0 = 0` und markiere abhängige Ports (`SlaveFlags`).
2. **Fehlermaß & Oszillation:** Prüfe $|new - guess| < \varepsilon$ ($10^{-4}$). Ungedämpft oszilliert $y = 1 - y$ endlos (`0 → 1 → 0 → …`)!
3. **Gedämpftes Update ($\alpha = 0{,}1$):** `guess += 0,1 · (new − guess)` konvergiert stabil (`0 → 0,1 → 0,18 → … → y* = 0,5`).

</div>
<div class="two">

![](./Diagramme/SFunction_Solver_Explicit_Loop.svg)

</div>
</div>

---

### `EulerImplicitSolver`: Fixpunktiteration & Steifigkeits-Paradoxon

<div class="columns top">
<div class="three">

`EulerImplicitSolver` löst $\mathbf{x}_{k+1} = \mathbf{x}_k + h \cdot \mathbf{f}(t_{k+1}, \mathbf{x}_{k+1})$ per gedämpfter **Banach-Fixpunktiteration**:

1. **Zustand sichern:** Vor der Schleife wird der Zustand $x_k$ gesichert (`RememberInternalVariables()` $\to$ `ContinuousStatesPrevious`).
2. **Fixpunktschleife:** Testet $x^{(m)}$ bei $t_{k+1} = t + h$, bildet $\tilde{x} = x_k + h \cdot \dot{x}(t+h, x^{(m)})$ und prüft `ImplicitErrorThreshold` ($10^{-4}$).
3. **Glättung ($\alpha = 0{,}1$):** Aktualisiert $x^{(m+1)} = x^{(m)} + \alpha (\tilde{x} - x^{(m)})$.

</div>
<div class="two">

![](./Diagramme/Simulationsschleife_Implizit.svg)

</div>
</div>

> **Steifigkeits-Paradoxon:** Banach konvergiert nur für $L \cdot h < 1$; bei steifen DGLs nutzen Produktionslöser wie MATLAB `ode15s` daher Newton-Raphson $(\mathbf{I} - h\mathbf{J})$.

---

### `EulerImplicitLoopSolver`: Vererbung & geschachtelte Iteration

<div class="columns top">
<div class="three">

Kombination aus **steifem System** und **algebraischer Schleife**:

- **Vererbungsdesign (keine Mehrfachvererbung in C#):** `EulerImplicitLoopSolver` erbt die äußere $x_{k+1}$-Schleife von `EulerImplicitSolver` (`ContinuousStatesPrevious`, Zustandssicherung).
- **Komposition / Logikübernahme:** Er überschreibt `CalculateOutputs` mit der Master/Slave-Schätzung aus `EulerExplicitLoopSolver` (`AlgebraicLoopLearningRate`).
- **Geschachtelter Aufwand:** Pro äußerem Test $x^{(m)}$ (bis $M$ Schritte) läuft innen die Schleife (bis $N$ Schritte) $\implies$ bis $M \cdot N$ Auswertungen; Limits begrenzen beide auf 100 000 Schritte.

</div>
<div class="two">

![](./Diagramme/SFunction_Solver_Implicit_Loop.svg)

</div>
</div>
