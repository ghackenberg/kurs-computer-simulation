---
marp: true
theme: fhooe
header: 'Kapitel 8 (Anhang C): RK4-Theorie, Dahlquist-Stabilität & ISFunction-Architektur'
footer: 'Dr. Georg Hackenberg, Professor für Informatik und Industriesysteme'
paginate: true
math: mathjax
---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _header: "" -->
<!-- _footer: "" -->

![bg](./Titelbild.jpg)

# Kapitel 8 (Anhang C): RK4 & Regler-Architektur

Theoretische Grundlagen höherer Integrationsverfahren, Dahlquist-Stabilitätsanalyse und die Architektur-Brücke in die Übungsvorlage:

- Butcher-Tableaus (Euler, Heun, RK4), Simpson-Quadratur-Herleitung und Konvergenzordnung $\mathcal{O}(h^4)$
- Dahlquist-Stabilitätsfunktion $R(z)$ auf Real- und Imaginärachse ($2\sqrt{2}$) sowie Systemsteifigkeit<br>($T_{\text{el}} \ll T_m$)
- Architektur-Brücke: `Block`-Graph (`ClosedLoopMotorBlock`) $\leftrightarrow$ flache Vektoren in `ISFunction` (`DCMotorWithAntiWindup`)

---

![bg](./Illustrationen/Abschnitt_4.jpg)

## C.1: Butcher-Tableaus, Simpson-Herleitung & Konvergenzordnung

Dieser Abschnitt umfasst die folgenden Inhalte:

- Allgemeines $s$-stufiges explizites Runge-Kutta-Verfahren in Butcher-Darstellung ($\mathbf{c}, \mathbf{A}, \mathbf{b}^\top$)
- Zusammenhang zwischen klassischem RK4 und der Simpsonschen Quadraturregel auf $[t_k, t_k + h]$
- Experimentelle Bestätigung der Konvergenzordnung $p \in \{1, 2, 4\}$ im Log-Log-Plot

---

### Allgemeines Butcher-Tableau & Vergleich Euler / Heun (RK2) / RK4

Ein $s$-stufiges explizites Runge-Kutta-Verfahren — wie in Simulink oder über das Functional Mock-up Interface (FMI) — berechnet Stufen $\mathbf{k}_i$ aus Stützstellen $c_i$, Butcher-Matrix $\mathbf{A} = (a_{ij})$ und Endgewichten $b_i$:

$$\mathbf{k}_i = \mathbf{f}\left(t_k + c_i h,\; \mathbf{x}_k + h \sum_{j=1}^{i-1} a_{ij} \mathbf{k}_j\right), \qquad \mathbf{x}_{k+1} = \mathbf{x}_k + h \sum_{i=1}^s b_i \mathbf{k}_i$$

<div class="columns top">
<div class="two">

**Euler (RK1) & Heun (RK2)**

$$\text{Euler: } \begin{array}{c|c} 0 & 0 \\ \hline & 1 \end{array} \qquad \text{Heun: } \begin{array}{c|cc} 0 & 0 & 0 \\ 1 & 1 & 0 \\ \hline & 1/2 & 1/2 \end{array}$$

- Explizite Verfahren besitzen eine strikte untere Dreiecksmatrix $\mathbf{A}$ ($a_{ij} = 0$ für $j \ge i$).

</div>
<div class="two">

**Klassisches RK4 (4 Stufen)**

$$\begin{array}{c|cccc} 0 & 0 & 0 & 0 & 0 \\ 1/2 & 1/2 & 0 & 0 & 0 \\ 1/2 & 0 & 1/2 & 0 & 0 \\ 1 & 0 & 0 & 1 & 0 \\ \hline & 1/6 & 1/3 & 1/3 & 1/6 \end{array}$$

- Vier Auswertungen sichern lokale Ordnung $\mathcal{O}(h^5)$ und globale Ordnung $\mathcal{O}(h^4)$.

</div>
</div>

---

### Von der Simpson-Quadratur zur RK4-Formel

Hängt die Differentialgleichung (DGL) nur von der Zeit ab ($\dot{x} = f(t)$), fallen die beiden Mittelpunktssteigungen $k_2 = k_3 = f(t_k + \frac{h}{2})$ zusammen:

$$x_{k+1} = x_k + \frac{h}{6}\Big(f(t_k) + 4 f\!\left(t_k + \tfrac{h}{2}\right) + f(t_k + h)\Big)$$

- **Simpson-Quadratur:** Integriert Polynome bis Grad $3$ exakt und erreicht dadurch globale Fehlerordnung $\mathcal{O}(h^4)$.
- **Skalierungseffekt:** Eine Halbierung der Schrittweite $h \to h/2$ senkt den Fehler beim expliziten Euler um Faktor $2$, bei Heun um Faktor $4$ und bei **RK4 um Faktor $16$**.

---

### Experimentelle Konvergenzordnung ($p \in \{1, 2, 4\}$)

<div class="columns top">
<div class="two">

Im doppelt-logarithmischen Fehlerplot bestätigt die Geradensteigung $\log_{10}(\text{Fehler}) = p \log_{10}(h) + C$ direkt die jeweilige Verfahrensordnung $p$:

- **Expliziter Euler ($p = 1$):** Fehler fällt linear mit $h$.
- **Heun / RK2 ($p = 2$):** Fehler fällt quadratisch ($\mathcal{O}(h^2)$).
- **Klassisches RK4 ($p = 4$):** Fehler fällt mit $h^4$ — bei $h = 0{,}01\,\mathrm{s}$ liegt RK4 über $7$ Zehnerpotenzen unter Euler!

</div>
<div class="two">

![](./Illustrationen/Solver_Konvergenzordnung.png)

</div>
</div>

---

![bg](./Illustrationen/Abschnitt_4.jpg)

## C.2: Dahlquist-Stabilitätsfunktion & Steife Systeme

Dieser Abschnitt umfasst die folgenden Inhalte:

- Stabilitätsanalyse mittels Dahlquist-Testgleichung $\dot{x} = \lambda x$ und Stabilitätsfunktion $R(z)$
- Verhalten auf der reellen Achse sowie der Imaginärachse ($|h\omega| \le 2\sqrt{2}$)
- Zeitskalenspreizung (Steifigkeit) beim geregelten Gleichstrom-Servomotor (DC)

---

### Dahlquist-Stabilitätsfunktion $R(z)$ & Reelle Stabilitätsintervalle

Angewandt auf die lineare skalare Testgleichung $\dot{x} = \lambda x$ ($\lambda \in \mathbb{C}$, komplexe Zeitschrittgröße $z = \lambda \cdot h \in \mathbb{C}$) liefert ein $s$-stufiges explizites Runge-Kutta-Verfahren die Iterationsvorschrift $x_{k+1} = R(z) \cdot x_k$:

| Verfahren | Stabilitätsfunktion $R(z)$ | Ordnung $p$ | Reelles Stabilitätsintervall ($z \in \mathbb{R}_{\le 0}$) |
| :--- | :--- | :---: | :--- |
| **Expliziter Euler (RK1)** | $1 + z$ | $1$ | $[-2 \;;\; 0]$ |
| **Heun (RK2)** | $1 + z + \frac{z^2}{2}$ | $2$ | $[-2 \;;\; 0]$ |
| **Klassisches RK4** | $1 + z + \frac{z^2}{2} + \frac{z^3}{6} + \frac{z^4}{24}$ | $4$ | $[-2{,}785 \;;\; 0]$ |

- **Stabilitätsgebiet $\mathcal{S} = \{z \in \mathbb{C} : |R(z)| \le 1\}$:** Jedes explizite Verfahren bricht seine Taylor-Reihe für $e^z$ nach Grad $s$ ab und besitzt daher zwingend ein **beschränktes** Stabilitätsgebiet.
- **Konsequenz für stark gedämpfte Pole ($\lambda \ll 0$):** Die Zeitschrittweite $h$ wird nicht durch die gewünschte Genauigkeit, sondern durch den schnellsten negativen Eigenwert ($h \le |z_{\min}| / |\lambda_{\max}|$) nach oben begrenzt!

---

### Imaginärachse (Oszillatoren) vs. Steifigkeit beim Gleichstrom-Servomotor (DC)

<div class="columns top">
<div class="two">

**1. Ungedämpfte Oszillatoren ($\lambda = \pm i\omega_0$)**

Mit $z = i\beta$ ($\beta = \omega_0 h > 0$) entscheidet $|R(i\beta)| \le 1$:

- **Expliziter Euler:** $|1 + i\beta| = \sqrt{1 + \beta^2} > 1 \implies$ **immer instabil!**
- **Heun (RK2):** $|1 - \frac{\beta^2}{2} + i\beta| = \sqrt{1 + \frac{\beta^4}{4}} > 1 \implies$ **immer instabil!**
- **RK4:** $|R(i\beta)| = \sqrt{1 - \frac{\beta^6}{72} + \frac{\beta^8}{576}} \le 1$ für $|\beta| \le 2\sqrt{2} \approx 2{,}828 \implies$ **bedingt stabil** für $h \le \frac{2{,}828}{\omega_0}$!

</div>
<div class="two">

**2. Steifigkeit im 4-Zustands-Ankermodell**<br>**($T_{\text{el}} \ll T_m$)**

- Elektrischer Ankerkreis ($R_A = 2{,}0\,\Omega$, $L_A = 0{,}05\,\mathrm{H}$):
  $$T_{\text{el}} = \frac{L_A}{R_A} = 0{,}025\,\mathrm{s} = 25\,\mathrm{ms} \implies \lambda_{\text{el}} \approx -40\,\mathrm{s}^{-1}$$
- Mechanisches Rotorverhalten läuft deutlich langsamer als $T_{\text{el}}$.
- **Schrittweiten-Effekt:** Bereits ab $h > 0{,}025\,\mathrm{s}$ alterniert explizites Euler (Stabilitätsgrenze $2 / 40 = 0{,}05\,\mathrm{s}$); $h = 0{,}5\,\mathrm{ms}$ liefert dagegen sichere Reserve.

</div>
</div>

---

![bg](./Illustrationen/Abschnitt_5.jpg)

## C.3: Architektur-Brücke: Block-Graph vs. `ISFunction`

Dieser Abschnitt umfasst die folgenden Inhalte:

- Gegenüberstellung von `SFunctionContinuous` (Graph mit `Block`, 3 Zustände) und der Übungsvorlage `SFunctionSimulation` (`ISFunction`, 4 Zustände)
- Speicherlayout: `Dictionary<Block, double[]>` vs. flache Vektoren auf `double[]`
- Elektromechanisches 4-Zustands-Modell (`DCMotorWithAntiWindup`) und Extraktion von `PidController`

---

### Architektur-Vergleich: Vorlesung (`Block`) vs. Übung (`ISFunction`)

<style scoped>
table { font-size: 0.78em; line-height: 1.28; }
table th, table td { padding: 5px 10px; }
blockquote { margin-top: 12px; }
</style>

| Kriterium | Vorlesung (`SFunctionContinuous`) | Laborvorlage (`SFunctionSimulation`) |
| :--- | :--- | :--- |
| **System-Abstraktion** | Graph (`Model`, `Block`, `Connection`) | `ISFunction` (`ComputeDerivatives`,<br>`ComputeOutputs`) |
| **Motorklasse** | `ClosedLoopMotorBlock` ($L \approx 0$) | `DCMotorWithAntiWindup` ($L_A = 0{,}05\,\mathrm{H}$) |
| **Zustandsvektor** | **3 Zustände:** $\theta, \omega, x_I$ | **4 Zustände:** $i_A, \omega, \theta, x_i$<br>(Stufe 2 Track A: $+T_{\text{Cu}}$ Wicklungstemp.) |
| **Streckenparameter** | $T_m = 0{,}05\,\mathrm{s}$, $K_S = 2{,}5\,\mathrm{rad/(s\cdot V)}$ (Code-Property: `Km`), $u_{\max} = 10\,\mathrm{V}$ (Plot: $2{,}5\,\mathrm{V}$) | $R_A = 2{,}0\,\Omega$, $L_A = 0{,}05\,\mathrm{H}$,<br>$K_m = K_e = 0{,}1$, $U_{\max} = 24\,\mathrm{V}$ |
| **I-Anteil-Skalierung** | $\dot{x}_I = K_i \cdot e$,<br>$u_{\text{raw}} = K_p e + x_I - K_d \omega$ | $\dot{x}_i = e$,<br>$u_{\text{raw}} = K_p e + K_i x_i + K_d \dot{e}$ |
| **Solver-Aufruf** | `new RungeKutta4Solver(model)`<br>`.Solve(dt, tMax)` | `RungeKutta4Solver.Step(`<br>`system, t, x, u, h)` |

> **Didaktischer Zusammenhang:** Bei konstantem Sollwert gilt $\dot{e} = -\omega$; das Auslagern von $K_i$ in $u_{\text{raw}}$ erlaubt direktes Clamping auf $\dot{x}_i = e$ (Plot-Szenario: $u_{\max} = 2{,}5\,\mathrm{V}$, $K_p=55$, $K_i=345$, $K_d=1{,}3 \implies +60{,}13\,\%$ vs. $+2{,}37\,\%$).

---

### Kompaktes `ISFunction`-Interface (Laborvorlage)

<div class="columns top">
<div class="two">

In der Laborvorlage `SFunctionSimulation` trennt `ISFunction` strikt die festen Dimensionen von den reinen Auswertungsmethoden:

- **Dimensionen:** `StateDimension` (z. B. 4 Zustände), `InputDimension` (2 Eingänge: Sollwert, Last) und `OutputDimension` definieren die Array-Größen.
- **Reine Vektormethoden:** `ComputeDerivatives` und `ComputeOutputs` verarbeiten Zeit `t`, Zustand `x` und Eingang `u` direkt ohne Graph-Traversal oder `Dictionary<Block, double[]>`.

</div>
<div class="two">

```csharp
public interface ISFunction
{
    int StateDimension { get; }
    int InputDimension { get; }
    int OutputDimension { get; }
    double[] ComputeDerivatives(
        double t, double[] x, double[] u);
    double[] ComputeOutputs(
        double t, double[] x, double[] u);
}
```

</div>
</div>

---

### `RungeKutta4Solver.Step`: Flacher RK4-Schritt auf `double[]`

<div class="columns top">
<div class="two">

- **Signatur:** `Step` berechnet für `system` zur Zeit `t` mit Zustand `x`, Eingang `u` und Schrittweite `h` den Folgezustand `xNext` der Dimension `n` (Schleifenindex `i`).
- **Stufen & Puffer:** Die Hilfswerte `hHalf` (h/2) und `hSixth` (h/6) steuern die vier Stufen `k1`, `k2`, `k3` und `k4` über den Puffer `xTemp`.
- **Speicherlayout:** Im Vergleich zum Vorlesungs-`Block`-Graph mit `Dictionary<Block, double[]>` adressiert `Step` alle Stufen direkt über flache `double[]`-Indizes mit geringerem Objekt-Overhead.

</div>
<div class="two">

```csharp
public static double[] Step(
    ISFunction system, double t, double[] x, double[] u, double h)
{
    int n = system.StateDimension;
    double hHalf = h * 0.5, hSixth = h / 6.0;
    double[] k1 = system.ComputeDerivatives(t, x, u);
    double[] xTemp = new double[n];
    for (int i = 0; i < n; i++) xTemp[i] = x[i] + hHalf * k1[i];
    double[] k2 = system.ComputeDerivatives(t + hHalf, xTemp, u);
    for (int i = 0; i < n; i++) xTemp[i] = x[i] + hHalf * k2[i];
    double[] k3 = system.ComputeDerivatives(t + hHalf, xTemp, u);
    for (int i = 0; i < n; i++) xTemp[i] = x[i] + h * k3[i];
    double[] k4 = system.ComputeDerivatives(t + h, xTemp, u);
    double[] xNext = new double[n];
    for (int i = 0; i < n; i++)
        xNext[i] = x[i] + hSixth * (k1[i] + 2*k2[i] + 2*k3[i] + k4[i]);
    return xNext;
}
```

</div>
</div>

---

### 4-Zustands-Ankerdynamik & `PidController`-Kapselung (Aufgabe 1.2)

<div class="columns top">
<div class="two">

- **Schnittstelle (`x`, `u`):** Zustand `x` umfasst `[iA, wMotor, theta, xi]`; Eingang `u` liefert Soll-Drehwinkel `wTarget` (regeltechnischer Sollwert $w$ aus der Vorlage, nicht $\omega$) und Störlast `mLoad`.
- **Aufgabe 1.2 (`PidController`):** Aus `e` und `eDot` folgen `uRaw` (`Kp, Ki, Kd`), die in `[UMin, UMax]` begrenzte Stellspannung `uA` sowie das Clamping `dxi_dt` bei `AntiWindupEnabled`, `isSaturated` und `sameSign` — diesen Block in `Models/PidController.cs` kapseln.
- **Motor-Physik:** Ankerkreis (`RA, LA, Ke`) und Rotor (`Km, D, J`) bestimmen `diA_dt`, `dw_dt` und `dtheta_dt`.

</div>
<div class="two">

```csharp
double iA = x[0], wMotor = x[1], theta = x[2], xi = x[3];
double wTarget = u[0], mLoad = u[1];
// Regler -> Aufgabe 1.2: PidController
double e = wTarget - theta, eDot = -wMotor;
double uRaw = Kp * e + Ki * xi + Kd * eDot;
double uA = Math.Clamp(uRaw, UMin, UMax);
bool isSaturated = (uRaw > UMax) || (uRaw < UMin);
bool sameSign = (e * uRaw) > 0.0;
double dxi_dt = (AntiWindupEnabled && isSaturated && sameSign)
    ? 0.0 : e;
// Motor-Physik (Ankerkreis + Rotor)
double diA_dt = (uA - RA * iA - Ke * wMotor) / LA;
double dw_dt = (Km * iA - D * wMotor - mLoad) / J;
double dtheta_dt = wMotor;
return new double[] { diA_dt, dw_dt, dtheta_dt, dxi_dt };
```

</div>
</div>
