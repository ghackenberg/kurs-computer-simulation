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

- Konkrete Blockklassen-Referenz (`ConstantBlock`, `GainBlock`, `AddBlock`, `IntegrateBlock`) & `Model`/`Connection`
- Nichtlineare Netzwerke mit Shockley-Diode sowie hydrodynamische Zusatzmasse (*Added Mass*)
- Tiefensuche (DFS)-Zykluserkennung, `EulerExplicitLoopSolver` und `EulerImplicitLoopSolver`

---

![bg](./Illustrationen/Abschnitt_3.jpg)

## B.1: Konkrete Blockklassen-Referenz (`SFunctionContinuous`)

Dieser Abschnitt umfasst die folgenden Inhalte:

- Zustandslose Quellen und Senken (`ConstantBlock` und `RecordBlock`)
- Algebraische Blöcke mit `DirectFeedThrough = true` (`GainBlock` und `AddBlock`)
- Zustandsbehaftete Integration im `IntegrateBlock` sowie Graph-Verkabelung über `Model` und `Connection`

---

### Quellen & Senken: `ConstantBlock` und `RecordBlock`

<div class="columns top">
<div class="two">

- **`ConstantBlock` (Signalquelle):** Besitzt weder Eingänge noch kontinuierliche Zustände (`cStates`, `inputs` bleiben ungenutzt) und deklariert genau einen Ausgang `Value`.
- Konstruktor-Parameter `name` und `value` legen Blocknamen und den öffentlichen Ausgabewert `Value` fest.
- `CalculateOutputs` schreibt bei jedem Aufruf zur Simulationszeit `time` den konstanten Wert direkt nach `outputs[0]` (`out = 5` im Beispiel).
- **`RecordBlock` (Signalsenke):** Besitzt nur Eingänge ohne Ausgänge und protokolliert die anliegenden Signale über die Zeit zur Darstellung im Diagramm.

</div>
<div class="two">

![](./Diagramme/SFunction_Block_SourceSink.svg)

</div>
</div>

---

### `ConstantBlock`: Implementierung in C#

<div class="columns top">
<div class="two">

- **Konstruktor:** `ConstantBlock(name, value)` speichert `Value = value`, ruft die Basisklasse mit `name` auf und deklariert den Ausgang `"Value"` per `OutputDeclaration`.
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

Algebraische Blöcke besitzen keine Zustände (`cStates`); ihre Ausgänge hängen direkt vom Eingang ab (`DirectFeedThrough = true`):

- **`GainBlock`:** Skaliert `inputs[0]` (`"U"`) mit `Factor` nach `outputs[0]` (`"Y"`).
- **`AddBlock`:** Summiert zwei `DirectFeedThrough`-Eingänge `A` und `B` zu `outputs[0] = inputs[0] + inputs[1]`.
- Weitere Grundbausteine sind `SubtractBlock`, `MultiplyBlock` und `DivideBlock`.

</div>
<div class="two">

![](./Diagramme/SFunction_Block_DirectFeedThrough.svg)

</div>
</div>

---

### `GainBlock`: Implementierung in C#

<div class="columns top">
<div class="two">

- **Konstruktor:** `GainBlock(name, factor)` setzt `Factor = factor`, deklariert Eingang `"U"` mit `DirectFeedThrough = true` (`InputDeclaration`) und Ausgang `"Y"` (`OutputDeclaration`).
- **Ausgabeberechnung:** `CalculateOutputs` multipliziert zur Zeit `time` ohne `cStates` den Wert `inputs[0]` nach `outputs[0]`.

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
- **Lebenszyklus:** `InitializeStates` belegt `cStates[0]` mit `StartValue`; `CalculateDerivatives` setzt `derivatives[0] = inputs[0]`, `CalculateOutputs` liefert `outputs[0] = cStates[0]` zur Zeit `time`.

</div>
<div class="two">

![](./Diagramme/SFunction_Block_Integrate.svg)

</div>
</div>

---

### `IntegrateBlock`: Implementierung in C#

<div class="columns top">
<div class="two">

- **Konstruktor:** `IntegrateBlock(name, startValue)` setzt `StartValue`, Zustand `"X"`, Eingang `"U"` (`false`) und Ausgang `"Y"`.
- **Zustandsstart:** `InitializeStates(cStates)` initialisiert `cStates[0] = StartValue`.
- **Ableitung & Ausgabe:** `CalculateDerivatives` schreibt `inputs[0]` in `derivatives[0]`; `CalculateOutputs` gibt `cStates[0]` zur Zeit `time` in `outputs[0]` aus.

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

- **Block registrieren:** `AddBlock(f)` nimmt `f` in `Blocks` auf.
- **Kante verknüpfen:** `AddConnection(sf, sfy, tf, tfu)` verbindet Port `sfy` von `sf` mit Port `tfu` von `tf`.
- **Validierung & Graph:** `Connection` `c` prüft Portgrenzen, verhindert Doppelbelegung an `tfu` und pflegt `BlocksAfter` / `BlocksBefore` für die Topologiesortierung.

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

<div class="columns top">
<div class="three">

Warum ist nicht jede Rückkopplung im Blockdiagramm problematisch? Entscheidend ist die Eigenschaft `DirectFeedThrough` ($D \neq 0$):

1. **Zulässige Schleife mit `IntegrateBlock` ($1/s$):** Ein Integrator entkoppelt Ausgang $x$ vom aktuellen Eingang $u$ über die Zeitintegration ($\dot{x} = f(x, u)$ im Zeitschritt $dt$). Alle Werte liegen am Schrittanfang fest.
2. **Algebraische Schleife ($D \neq 0$):** Fehlt ein Speicherbaustein entlang eines geschlossenen Zyklus (z. B. über direkte Verstärkungen $k_1$ und $k_2$), entsteht die implizite Gleichung $y = g(y, u)$ innerhalb desselben Zeitpunkts.
3. **Diagnose:** Der Graph-Layout-Renderer hebt solche zyklischen Kanten rot hervor, bevor der Solver startet.

</div>
<div class="two">

![](./Diagramme/Mini_Algebraic_Loop_Mechanik.svg)

</div>
</div>

---

### Nichtlineares elektrisches Netzwerk & Shockley-Diode

Ein Spannungsteiler mit Vorwiderstand $R_1$ und nichtlinearem Element $I = f(V_{\text{out}})$ liefert über die Maschenregel $V_{\text{in}} = I \cdot R_1 + V_{\text{out}}$ unmittelbar eine algebraische Schleife:

$$V_{\text{out}} = V_{\text{in}} - R_1 \cdot f(V_{\text{out}})$$

- **Shockley-Diodengleichung:** Mit Sperrsättigungsstrom $I_S$, Idealitätsfaktor $n$ und Temperaturspannung $V_T \approx 25\text{–}26\,\mathrm{mV}$ gilt:
  $$I = I_S \left( e^{\frac{V_{\text{out}}}{n \cdot V_T}} - 1 \right)$$
- **Lösungsmethoden:** Das Lehrframework nutzt eine gedämpfte **Banach-Fixpunktiteration** ($\alpha = 0{,}1$); Schaltungssimulatoren (SPICE) verwenden aufgrund der steilen Exponentialkennlinie das quadratisch konvergente **Newton-Raphson-Verfahren**.

---

### Algebraische Schleife im Diodennetzwerk (Signalfluss)

<div class="columns top">
<div class="two">

Im Blockdiagramm entsteht ein geschlossener Zyklus ohne Integrator (`DirectFeedThrough = true`):

- **Eingang & Knoten:** Die Spannung $V_{\text{in}}$ und der Rückkopplungsterm $I \cdot \text{R1}$ bestimmen gemeinsam die Knotenspannung $V_{\text{out}}$.
- **Nichtlinearer Zweig:** Der Baustein $I = f(V_{\text{out}})$ wertet die Diodenkennlinie aus und führt das Ergebnis über `R1` sofort an den Summationspunkt zurück.
- **Konsequenz:** Der Solver muss $V_{\text{out}}$ in jedem Zeitschritt iterativ bestimmen.

</div>
<div class="two">

![](./Diagramme/Algebraische_Schleife_Praxis.svg)

</div>
</div>

---

### Hydrodynamische Zusatzmasse (*Added Mass*) im Fluid

<div class="columns top">
<div class="two">

Beschleunigt ein Körper im Fluid, muss umgebendes Fluid mitbeschleunigt werden (*Added Mass*):

1. **Bewegungsgleichung:** $m \cdot a = F_{\text{Netto}} = F_{\text{Antrieb}} - F_{\text{Widerstand}} - F_{\text{Zusatz}}$
2. **Widerstand & Zusatzmasse:** Neben $F_{\text{Widerstand}} = c \cdot v^2$ wirkt $F_{\text{Zusatz}} = m_{\text{Zusatz}} \cdot a$ direkt proportional zur aktuellen Beschleunigung $a$.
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

1. **Weiß (Neu):** Knoten wurde noch nicht besucht.
2. **Grau (Stack):** Knoten liegt aktuell auf dem aktiven Rekursionspfad (z. B. Durchlauf $v_1 \to v_2 \to v_3 \to v_4$).
3. **Schwarz (Fertig):** Alle ausgehenden Nachfolger wurden vollständig untersucht.

- **Zyklen-Bedingung:** Trifft eine ausgehende Kante (z. B. von $v_4$ zurück auf $v_1$) auf einen bereits **grauen** Knoten im Stack, liegt garantiert eine geschlossene **Rückwärtskante** (algebraische Schleife) vor!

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

1. **Initialisierung:** Setze offene Eingänge (`InputGuessValues`) auf `0`, markiere Nachfolger (`InputGuessSlaveFlags`).
2. **Fehlermaß:** `ComputeInputGuessMasterError()` summiert $|x_{\text{guess}} - x_{\text{neu}}|$ an Master-Ports.
3. **Dämpfung:** Über `AlgebraicLoopErrorThreshold` ($10^{-4}$) glättet `AlgebraicLoopLearningRate` ($\alpha = 0{,}1$): `guess += (new_value - guess) * 0.1`.
4. **Beispiel:** `BasicAlgebraicLoopExample` ($y = 1 - y$) konvergiert stabil gegen $y = 0{,}5$.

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

1. `RememberInternalVariables()` sichert `ContinuousStates` in `ContinuousStatesPrevious`.
2. Die innere Schleife integriert $\dot{\mathbf{x}}$, wertet Ausgänge und Ableitungen bei $t + h$ aus und prüft `ImplicitErrorThreshold` ($10^{-4}$).
3. Bei Abweichung glättet `ImplicitLearningRate` ($\alpha = 0{,}1$): $\dot{\mathbf{x}}^{(m+1)} = \dot{\mathbf{x}}^{(m)} + \alpha (\mathbf{f}(t_{k+1}, \mathbf{x}^{(m)}) - \dot{\mathbf{x}}^{(m)})$.

</div>
<div class="two">

![](./Diagramme/Simulationsschleife_Implizit.svg)

</div>
</div>

> **Steifigkeits-Paradoxon:** Banach konvergiert nur für $h \cdot L < 1$; bei steifen DGLs nutzen Produktionslöser wie Matrix Laboratory (MATLAB) `ode15s` daher Newton-Raphson $(\mathbf{I} - h\mathbf{J})$.

---

### `EulerImplicitLoopSolver`: Vererbung & geschachtelte Iteration

<div class="columns top">
<div class="three">

Kombination aus **steifem System** und **algebraischer Schleife**:

- **Vererbungsdesign:** `EulerImplicitLoopSolver` erbt die äußere Zeitschritt-Iteration von `EulerImplicitSolver` (`ContinuousStatesPrevious`, `ImplicitLearningRate`).
- **Signalauswertung:** Er überschreibt `CalculateOutputs` mit der Master/Slave-Schätzung aus `EulerExplicitLoopSolver` (`InputGuessMasterFlags`, `AlgebraicLoopLearningRate`).
- **Abbruchschutz:** Sowohl `AlgebraicLoopIterationCountLimit` als auch `ImplicitIterationCountLimit` begrenzen die Iterationen auf $100\,000$ Schritte.

</div>
<div class="two">

![](./Diagramme/SFunction_Solver_Implicit_Loop.svg)

</div>
</div>
