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
- 8.2: Fallstudien: Update-Reihenfolge & Federpendel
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

> **Code-Defense (Säule 2b, 20 %, ca. 2–3 Min. je Team):** Live-Demo am Beamer. Fokus: Globales Gleichgewicht ($< 10^{-8}\,\text{N}$), exakte Blockpartitionierung ohne Penalty-Tricks und Singularität bei Stabbruch.

---

<!-- _class: recap -->

### Kontext & Einordnung: Von der Statik zur Dynamik

<div class="columns top">
<div>

In **Termin 07** lösten wir statisches Gleichgewicht ($\sum \vec{F} = \mathbf{0} \implies \mathbf{K}\mathbf{u} = \mathbf{f}$) — heute folgt Bewegung:

- **Statik $\to$ Dynamik:** Bei $\sum \vec{F} = m\ddot{\mathbf{x}} \neq \mathbf{0}$ entsteht eine **Differentialgleichung (DGL)** im Zustandsraum: $\dot{\mathbf{x}}(t) = \mathbf{f}(t, \mathbf{x}(t), \mathbf{u}(t))$.
- **Semesterbrücke:** Nach Eulers Instabilität (T01) bauen wir eine modulare **S-Function-Architektur** mit **RK4**, **PID** & Anti-Windup sowie Trajektorien in `ScottPlot 5`.

</div>
<div>

![](./Diagramme/Semester_Bruecke_T08.svg)

</div>
</div>

> **Ziel heute:** Kontinuierliche Dynamik sicher beherrschen – vom Zustandsvektor über `RK4` bis zum geregelten Servomotor (`SFunctionSimulation`).

---

![bg](./Illustrationen/Abschnitt_1.jpg)

## 8.1: Zustandsraumdarstellung & Euler-Verfahren (RK1)

Dieser Abschnitt umfasst die folgenden Inhalte:

- Dynamische Systeme als Zustandsentwicklung: $\dot{\mathbf{x}} = \mathbf{f}(t, \mathbf{x}, \mathbf{u})$
- Schrittweise Zerlegung einer DGL 2. Ordnung in zwei gekoppelte DGLs 1. Ordnung
- Expliziter Euler (RK1) als Rückblick auf Termin 01 mit Zahlenprobe
- Impliziter Euler (Euler-Rückwärts) als A-stabile Alternative

---

### Grundidee: Zustand und Änderung statt langer Formel

<div class="columns top">
<div class="two">

Wie entwickelt sich ein System ab dem Zeitpunkt $t$ weiter? Dafür genügt sein **Zustandsvektor** $\mathbf{x}(t)$:

- **Zustand $\mathbf{x}(t)$:** Speichert Energie/Vorgeschichte (Mechanik: Ort $y$, Tempo $v$, $\mathbf{x} = (y,\; v)^\top$).
- **Eingang $\mathbf{u}(t)$:** Äußere Anregung (Kraft, Spannung).
- **Rate $\dot{\mathbf{x}}(t) = \mathbf{f}(t, \mathbf{x}, \mathbf{u})$:** Das Modell liefert $\frac{\mathrm{d}\mathbf{x}}{\mathrm{d}t}$ an den Integrator ($\int \dots \mathrm{d}t$).
- **Ausgang $\mathbf{y}(t)$:** Beobachtbare Messgröße.

</div>
<div class="two">

![](./Diagramme/Zustandsraum.svg)

</div>
</div>

> **Merksatz:** Kennen wir Zustand $\mathbf{x}(t)$ und Eingang $\mathbf{u}(t)$, liegt die gesamte Zukunft des Systems fest.

---

### Schritt für Schritt: DGL 2. Ordnung zerlegen

Feder-Masse-Dämpfer ($m = 1\,\mathrm{kg},\; k = 100\,\mathrm{N/m},\; d$): $m\ddot{y} + d\dot{y} + k y = F(t)$:

<div class="columns top">
<div class="two">

![](./Diagramme/Feder_Masse_Zustandsraum.svg)

</div>
<div class="two">

1. **Zwei Zustände:** Auslenkung $x_1(t) = y(t)$ (Ort) und Tempo $x_2(t) = v(t) = \dot{y}(t)$.
2. **Zwei DGLs 1. Ordnung:**
   $$\dot{x}_1 = x_2$$
   $$\dot{x}_2 = \frac{1}{m}\big(F(t) - d x_2 - k x_1\big)$$
3. **Matrixform-Ausblick:** Für lineare Systeme schreibt man kompakt $\dot{\mathbf{x}} = \mathbf{A}\mathbf{x} + \mathbf{B}F(t)$ ([Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md)).

</div>
</div>

> **Merksatz:** Jede höhere Ableitung wird zu einem eigenen Hilfszustand im Zustandsvektor $\mathbf{x}$.

---

### Expliziter Euler (RK1): Rückblick & Rechenprobe

<div class="columns top">
<div class="two">

Aus **Termin 01** bekannt: Der explizite Euler verlängert die Starttangente $f(t_k, x_k)$ um $h$: $x_{k+1} = x_k + h \cdot f(t_k, x_k)$.

- **Probe** ($\dot{x} = -2x + 4$, Schritt $k = 0$ mit $x_k = 1{,}0$, $h = 0{,}5\,\mathrm{s}$):
  - Startsteigung: $f(t_k, x_k) = -2 \cdot 1{,}0 + 4 = 2{,}0$
  - Folgewert: $x_{k+1} = 1{,}0 + 0{,}5 \cdot 2{,}0 = \mathbf{2{,}0}$ (exakt $x(t_{k+1}) = 1{,}632$)
- **Fehler $|x_{k+1} - x(t_{k+1})|$:** Lokal $\mathcal{O}(h^2)$, global $\mathcal{O}(h)$.

</div>
<div class="two">

![](./Diagramme/Euler_Explizit.svg)

</div>
</div>

> **Grenze:** Wird $h$ zu groß gewählt, schießt die Tangente bei $t_k$ über die exakte Kurve hinaus — das Verfahren wird instabil.

---

### Impliziter Euler (RK1): Am Zielpunkt ablesen

<div class="columns top">
<div class="two">

![](./Diagramme/Euler_Implizit.svg)

</div>
<div class="two">

Statt am Start $t_k$ nutzt das implizite Verfahren die unbekannte Zielsteigung $f(t_{k+1}, x_{k+1})$ ab $x(t_k)$: $x_{k+1} = x_k + h \cdot f(t_{k+1}, x_{k+1})$.

- **Auflösung** ($\dot{x} = -2x + 4$, $x_k = 1{,}0$, $h = 0{,}5\,\mathrm{s}$):
  - $x_{k+1} = 1{,}0 + 0{,}5 \cdot (-2 x_{k+1} + 4) = 3{,}0 - x_{k+1}$
  - $2 x_{k+1} = 3{,}0 \implies x_{k+1} = \mathbf{1{,}5}$ (näher an $x(t_{k+1}) = 1{,}632$)
- **A-Stabilität:** Kippt bei großem $h$ nie um, löst aber Gleichungen ([Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md), [B](./Folien_Anhang_B_SFunction_Framework_und_Schleifen.md)).

</div>
</div>

> **Trade-off:** Explizit ist pro Schritt sofort berechenbar, kippt aber bei großem $h$; implizit ist A-stabil, erfordert aber Gleichungslösung.

---

<!-- _class: activity -->

### Aufgabe: Zustandsraum & einen Euler-Schritt rechnen

Üben Sie die DGL-Zerlegung und beide Euler-Varianten an zwei kompakten Beispielen (ohne Laptop):

| Teilaufgabe | Gegeben | Gesucht |
| :--- | :--- | :--- |
| **1. Zustandsraum** | $m\ddot{y} + d\dot{y} + k y = 0$ ($m=1,\; d=2,\; k=4$) | $\dot{x}_1, \dot{x}_2$ mit $x_1 = y,\; x_2 = \dot{y}$ |
| **2. Expliziter Euler** | Start $(x_{1,0},\; x_{2,0}) = (1{,}0;\; 0)$, Schritt $h = 0{,}2\,\mathrm{s}$ | Zustand $(x_{1,1},\; x_{2,1})$ nach 1 Schritt |
| **3. Impliziter Euler** | Skalare Test-DGL $\dot{x} = -2x$, $x_0 = 1{,}0$, $h = 0{,}5\,\mathrm{s}$ | Aufgelöster Zielwert $x_1$ (vs. explizit) |

1. Überführen Sie die Schwingungsgleichung in zwei gekoppelte DGLs 1. Ordnung für $x_1$ und $x_2$.
2. Berechnen Sie einen expliziten Euler-Schritt ab $(1{,}0;\; 0)$ mit $h = 0{,}2\,\mathrm{s}$.
3. Lösen Sie für $\dot{x} = -2x$ nach dem impliziten Zielwert $x_1$ auf und vergleichen Sie mit dem expliziten Ergebnis.

> **Aufgabe:** Rechnen Sie alle drei Teilaufgaben **3 Minuten** lang im 2er-Team auf Papier!

---

<!-- _class: solution -->

### Auflösung: Zustandsvektor & Schrittwert

1. **Zustandsraum-Zerlegung ($m = 1\,\mathrm{kg},\; d = 2\,\mathrm{N\cdot s/m},\; k = 4\,\mathrm{N/m}$):**
   - Mit $x_1 = y$ und $x_2 = \dot{y}$ folgt direkt:
     $$\dot{x}_1 = x_2, \qquad \dot{x}_2 = -4 x_1 - 2 x_2$$
2. **Expliziter Euler ($h = 0{,}2\,\mathrm{s}$ ab $x_{1,0} = 1{,}0,\; x_{2,0} = 0$):**
   - Ableitungen am Start: $\dot{x}_{1,0} = 0$, $\;\dot{x}_{2,0} = -4 \cdot 1{,}0 - 2 \cdot 0 = -4{,}0$.
   - Neuer Zustand: $x_{1,1} = 1{,}0 + 0{,}2 \cdot 0 = \mathbf{1{,}0\,\mathrm{m}}$, $\quad x_{2,1} = 0 + 0{,}2 \cdot (-4{,}0) = \mathbf{-0{,}8\,\mathrm{m/s}}$.
3. **Impliziter vs. expliziter Euler ($\dot{x} = -2x$, $x_0 = 1{,}0$, $h = 0{,}5\,\mathrm{s}$):**
   - **Explizit:** $x_1 = 1{,}0 + 0{,}5 \cdot (-2 \cdot 1{,}0) = \mathbf{0{,}0}$ (überspringt die Abklingkurve stark).
   - **Implizit:** $x_1 = 1{,}0 + 0{,}5 \cdot (-2 x_1) \implies 2 x_1 = 1{,}0 \implies x_1 = \mathbf{0{,}5}$ (exakt $\mathrm{e}^{-1} \approx 0{,}368$, stabil!).

> **Übergang:** Im 2-Zustands-Schritt oben änderte sich $x_1$ noch nicht, weil wir das alte $x_{2,0}=0$ genutzt haben — lohnt sich ein Update-Reihenfolgetausch?

---

![bg](./Illustrationen/Abschnitt_2.jpg)

## 8.2: Fallstudien: Update-Reihenfolge & Federpendel

Dieser Abschnitt umfasst die folgenden Inhalte:

- Fallstudie 1: Vertikaler Wurf als Kontrollfall und die eine getauschte C#-Zeile
- Fallstudie 2: Warum der explizite Euler beim Federpendel im Zeit- und Phasenraum explodiert
- Semi-impliziter Euler (Euler-Cromer) als einfache Rettung für Schwingungssysteme

---

### Fallstudie 1: Vertikaler Wurf als Kontrollfall

<div class="columns top">
<div class="four">

Als Prüfsystem betrachten wir den vertikalen Wurf mit $\ddot{y} = -g$ ($g = 9{,}81\,\mathrm{m/s^2}$, $\dot{\mathbf{x}} = (v,\; -g)^\top$):

- **Startwerte:** Höhe $y(0) = 100\,\mathrm{m}$, Tempo $v(0) = 0\,\mathrm{m/s}$, Schrittweite $h = 0{,}1\,\mathrm{s}$.
- **Exakte Referenz nach $t = 0{,}1\,\mathrm{s}$:**
  - Tempo: $v(0{,}1) = -9{,}81 \cdot 0{,}1 = \mathbf{-0{,}981\,\mathrm{m/s}}$
  - Höhe: $y(0{,}1) = 100 - \frac{1}{2} \cdot 9{,}81 \cdot 0{,}1^2 \approx \mathbf{99{,}95\,\mathrm{m}}$
- **Expliziter Euler (Start $v_0 = 0$):** Höhe verharrt im ersten Schritt bei **$100{,}00\,\mathrm{m}$** (Tafelbilder in [Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md)).

</div>
<div class="two">

![](./Illustrationen/Wurfbeispiel.jpg)

</div>
</div>

> **Leitfrage:** Wie ändert eine getauschte C#-Zeile die Wurfhöhe und was passiert bei Schwingern?

---

### Der eine Zeilentausch: Explizit vs. Euler-Cromer

Für $h = 0{,}1\,\mathrm{s}$, $g = 9{,}81\,\mathrm{m/s^2}$ liefert Explizit $y_{k+1} = 100{,}00\,\mathrm{m}$ vs. Euler-Cromer $99{,}90\,\mathrm{m}$ ($v_{k+1} = -0{,}98\,\mathrm{m/s}$):

<div class="columns top">
<div class="two">

**Expliziter Euler (Forward Euler)**
```csharp
// Zustand (y_k, v_k) zum Zeitpunkt k
var y_kp1 = y_k + h * v_k;
var v_kp1 = v_k - h * g;
```
- Nutzt für `y_kp1` noch die **alte** Geschwindigkeit `v_k`.
- Pumpt bei Schwingungen künstliche Energie in `y_kp1`.

</div>
<div class="two">

**Semi-Impliziter Euler (Euler-Cromer)**
```csharp
// Erst v_kp1 aktualisieren, dann y_kp1!
var v_kp1 = v_k - h * g;
var y_kp1 = y_k + h * v_kp1;
```
- Aktualisiert zuerst `v_kp1` aus `v_k` für den Ort `y_kp1` ab `y_k`.
- Eine getauschte Zeile hält Schwingungsbahnen geschlossen ([Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md)).

</div>
</div>

> **Mentales Modell:** Beim freien Fall hängt $\dot{v} = -g$ nicht von $y$ ab; bei Federschwingungen entscheidet diese Zeilenfolge über Stabil vs. Explosion!

---

### Fallstudie 2: Warum der explizite Euler beim Pendel versagt

<div class="columns top">
<div class="three">

![](./Illustrationen/Pendelsimulation.png)

</div>
<div class="two">

Federpendel ($m\ddot{y}+ky=0$, $y_0=1\,\mathrm{m}, v_0=0$) über $60\,\mathrm{s}$:

- **Analytisch (blau):** Konstante Amplitude.
- **Explizit (orange):** Schaukelt über $\pm 4\,\mathrm{m}$ auf!
- **Implizit (braun):** Dämpft künstlich.
- **Energie:** $E = \frac{1}{2}ky^2 + \frac{1}{2}mv^2$ misst Drift.

</div>
</div>

> **Kernbeobachtung:** Beim Federpendel summiert sich der Schrittfehler zu einem unphysikalischen Anstieg der Energie $E$.

---

### Blick unter die Haube: Energie-Drift im Phasenraum

Tragen wir Ort $y$ gegen normiertes Tempo $v/\omega_0$ ($\omega_0 = \sqrt{k/m}$) auf, unterscheidet man Kreis (exakt), Spirale (Explizit, $E_k \to E_{k+1}$) und geschlossene Ellipse (Euler-Cromer):

![](./Diagramme/Euler_Phasenraum_Kontrast.svg)

> **Wichtig:** Kleinere Schrittweiten $h$ verlangsamen das Aufschaukeln beim expliziten Euler ($E_k \to E_{k+1}$), verhindern es für $h > 0$ aber **nie** ([Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md))!

---

<!-- _class: activity -->

### Aufgabe: Euler-Verfahren am Federpendel bewerten

Federpendel mit $m = 1{,}0\,\mathrm{kg}$, $k = 100\,\mathrm{N/m}$ ($\omega_0 = \sqrt{k/m} = 10\,\mathrm{rad/s}$), Start $(y_0 = 1{,}0\,\mathrm{m}, v_0 = 0\,\mathrm{m/s})$, $h = 0{,}05\,\mathrm{s}$ *(Gesamtenergie $E = \frac{1}{2} k y^2 + \frac{1}{2} m v^2$)*:

| Verfahren | Zustandsupdate Schritt $0 \to 1$ | Energie $E_1$ & Ratio $E_1 / E_0$ | Phasenraum-Bahn $(N \to \infty)$ |
| :--- | :---: | :---: | :---: |
| **Expliziter Euler** | $y_1 = \;?,\quad v_1 = \;?$ | $E_1 = \;?,\quad E_1/E_0 = \;?$ | $?$ |
| **Euler-Cromer (semi-implizit)** | $v_1 = \;?,\quad y_1 = \;?$ | — | $?$ |

1. Berechnen Sie für den **expliziten Euler** zuerst $(y_1, v_1)$ sowie $E_0$ und $E_1$ aus der Energieformel, und lesen Sie das Verhältnis $E_1 / E_0$ ab.
2. Warum divergiert der explizite Euler selbst bei einer sehr kleinen Schrittweite $h = 0{,}001\,\mathrm{s}$?
3. Berechnen Sie $(v_1, y_1)$ für **Euler-Cromer** und beschreiben Sie seine Bahn im Phasenraum.

> **Aufgabe:** Rechnen und diskutieren Sie die drei Punkte **3–4 Minuten** lang zu zweit (ohne Laptop)!

---

<!-- _class: solution -->

### Auflösung: Energiezuwachs & Euler-Cromer

1. **Expliziter Euler ($h = 0{,}05\,\mathrm{s}$, $\omega_0^2 = k/m = 100\,\mathrm{s}^{-2}$):**
   - $y_1 = 1{,}0 + 0{,}05 \cdot 0 = 1{,}0\,\mathrm{m}$, $\quad v_1 = 0 - 0{,}05 \cdot 100 \cdot 1{,}0 = -5{,}0\,\mathrm{m/s}$.
   - Energien: $E_0 = \frac{1}{2}\cdot 100\cdot 1{,}0^2 = \mathbf{50{,}0\,\mathrm{J}}$, $E_1 = 50 + \frac{1}{2}\cdot 1{,}0\cdot(-5)^2 = \mathbf{62{,}5\,\mathrm{J}} \implies E_1 / E_0 = \mathbf{1{,}25} = 1 + \omega_0^2 h^2$ (**+25 %**!).
2. **Warum selbst $h = 0{,}001\,\mathrm{s}$ versagt:**
   - Da $(1 + \omega_0^2 h^2) > 1$ für **jedes** $h > 0$ gilt, wächst $E_N = E_0 (1 + \omega_0^2 h^2)^N$ exponentiell — feinere $h$ verschieben die Spirale nur nach hinten.
3. **Semi-impliziter Euler (Euler-Cromer):**
   - Erst $v_1 = 0 - 0{,}05 \cdot 100 \cdot 1{,}0 = -5{,}0\,\mathrm{m/s}$, dann $y_1 = 1{,}0 + 0{,}05 \cdot (-5{,}0) = \mathbf{0{,}75\,\mathrm{m}}$.
   - Die diskrete Bahn schließt sich auf einer flächenerhaltenden Ellipse (mathematischer Nachweis in [Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md)).

> **Übergang:** Für reale mechatronische Systeme brauchen wir eine modulare Block-Architektur und höhere Integrationsordnungen (`RK4`).

---

![bg](./Illustrationen/Abschnitt_3.jpg)

## 8.3: S-Function-Architektur & Algebraische Schleifen

Dieser Abschnitt umfasst die folgenden Inhalte:

- Das S-Function-Prinzip nach Simulink: Modell strikt vom Solver trennen
- Der C#-Vertrag: `Block` und das Übungs-Interface `ISFunction`
- Ablauf im Zeitschritt: Topologische Auswertungsreihenfolge vor der Integration
- Algebraische Schleifen ($D \neq 0$) vs. Integrator-Rückkopplung ($1/s$)

---

### Warum S-Functions? Modell und Solver entkoppeln

<div class="columns top">
<div class="two">

Nach **Matrix Laboratory (MATLAB)** / Simulink trennen wir Bausteine vom Integrator:

- **Baukasten (`Model`, `Block`):** `ConstantBlock` (Quelle $u$), `GainBlock` (Durchgriff $D$), `IntegrateBlock` (Speicher $x$), `RecordBlock` (Senke $y$), `AddBlock`.
- **Tauschbarer `Solver`:** `EulerExplicitSolver`, `HeunSolver`, `RungeKutta4Solver` ($x_k \to x_{k+1}$).
- **Übung (`ISFunction`):** Kompakt ohne Graph ([Anhang B](./Folien_Anhang_B_SFunction_Framework_und_Schleifen.md)).

</div>
<div class="two">

![](./Diagramme/SFunction_Model.svg)

</div>
</div>

> **Architektur-Ziel:** Das Modell formuliert nur Gleichungen — allein der Solver integriert über die Zeit!

---

### Der Vertrag in C#: `Block` & Übungs-Interface `ISFunction`

<div class="columns top">
<div class="three">

<style scoped>
pre { font-size: 0.66em; line-height: 1.18; }
</style>

```csharp
public abstract class Block { // volle Klasse in Anhang B
    public virtual void InitializeStates(double[] x) { }
    public virtual void CalculateOutputs(double t, double[] x, double[] u, double[] y) { }
    public virtual void CalculateDerivatives(double t, double[] x, double[] u, double[] dx) { }
}
```
- **Vorlesungs-Vertrag (`Block`):** `InitializeStates` belegt `x` bei $t = 0$; `CalculateOutputs` (`y`) & `CalculateDerivatives` (`dx`) lesen `t`, `x` und `u` strikt schreibgeschützt.
- **Übungs-Interface (`ISFunction`):** `SFunctionSimulation` bündelt das identische Prinzip kompakt in `ComputeOutputs` und `ComputeDerivatives` ([Anhang C](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md)).

</div>
<div class="two">

#### Drei klare Pflichten je Baustein

1. **Startzustand setzen:** Nur `InitializeStates` schreibt zu Beginn in den Zustandsvektor `x`.
2. **Ausgänge berechnen:** `CalculateOutputs` liest `t`, `x`, `u` und schreibt ausschließlich in `y`.
3. **Ableitungen liefern:** `CalculateDerivatives` berechnet $\dot{\mathbf{x}}$ in `dx` — das Fortschreiben übernimmt allein der Solver.

</div>
</div>

> **Goldene Regel:** Blöcke kennen einander nicht — Ausgänge und Ableitungen verändern niemals Zustände `x`!

---

### Ablauf im Zeitschritt: Vom Start bis zum nächsten Zustand

<div class="columns top">
<div class="two">

![](./Diagramme/Simulationsschleife_Explizit.svg)

</div>
<div class="two">

1. **Start ($t = 0$):** `InitializeStates` lädt den Startzustand $x_0$ in alle Speicherblöcke.
2. **Topologische Ordnung:** `CalculateOutputs` wertet Blöcke erst dann aus, sobald alle Eingänge bereitstehen.
3. **Schleife ($t \le t_{\max}$):** `CalculateDerivatives(t)` liefert $\mathrm{d}x/\mathrm{d}t$; `Solver.Step(h)` bildet $x_{k+1} = x_k + h\dot{x}$ (RK4: 4 Stufen), $t \mathrel{+}= h$.
4. **Alarm:** Stockt die Auswertungsreihe vor $t_{\max}$, liegt eine **algebraische Schleife** vor!

</div>
</div>

> **Merke:** Jeder Block muss zuerst seine Eingänge kennen, bevor sein Ausgang berechnet werden kann — außer er speichert einen Zustand!

---

### Algebraische Schleife vs. Integrator-Rückkopplung

<div class="columns top">
<div class="three">

Wann lässt sich ein gekoppeltes Blockdiagramm Schritt für Schritt auflösen und wann entsteht eine Schleife?

- **1. Zulässig (Mit Integrator $1/s$):** Ein `IntegrateBlock` hängt am Ausgang nur vom gespeicherten Zustand $x$ ab ($D = 0$, `DirectFeedThrough = false`), nicht vom aktuellen Eingang (`k` mit $\mathrm{d}x/\mathrm{d}t = f(x, u)$) — explizit lösbar!
- **2. Algebraische Schleife ($D \neq 0$):** Koppeln rein direkte Blöcke ($k_1, k_2$, `DirectFeedThrough = true`) ohne Speicher im Kreis, entsteht im selben Zeitschritt die implizite Gleichung $y = g(y, u)$.
- **Diagnose & Lösung ([Anhang B](./Folien_Anhang_B_SFunction_Framework_und_Schleifen.md)):** Vor Simulationsstart markiert MSAGL Zykluskanten rot; Detailbeispiele und Loop-Solver stehen in Anhang B.

</div>
<div>

![](./Diagramme/Mini_Algebraic_Loop_Mechanik.svg)

</div>
</div>

> **Faustregel:** Jede geschlossene Signal-Schleife **ohne** mindestens einen Integrator ($1/s$) im Kreis bildet eine algebraische Schleife!

---

![bg](./Illustrationen/Abschnitt_4.jpg)

## 8.4: Höhere Verfahren: Heun (RK2), RK4 & Stabilität

Dieser Abschnitt umfasst die folgenden Inhalte:

- Schritt 1: Prädiktor-Korrektor-Idee von Heun (RK2, Fehlerordnung $\mathcal{O}(h^2)$)
- Schritt 2: Klassisches Runge-Kutta 4. Ordnung (RK4, $\mathcal{O}(h^4)$) & Puffer `xTemp`
- Dahlquist-Stabilitätsgebiete für Oszillatoren und steife Systeme

---

### Schritt 1: Heun (RK2) — Rückbrücke zu T01 & Rechenprobe

<div class="columns top">
<div class="two">

Wie in **T01** (`StepHeun`): Euler nutzt nur $\mathbf{k}_1$ — **Heun (RK2)** mittelt zwei Steigungen:

1. **Prädiktor:** $\tilde{\mathbf{x}}_1 = \mathbf{x}_k + h\mathbf{k}_1$ ($\mathbf{k}_1 = \mathbf{f}(t_k, \mathbf{x}_k)$)
2. **Endsteigung:** $\mathbf{k}_2 = \mathbf{f}(t_{k+1}, \tilde{\mathbf{x}}_1)$
3. **Korrektor:** $\mathbf{x}_{k+1} = \mathbf{x}_k + \frac{h}{2}(\mathbf{k}_1 + \mathbf{k}_2)$

- **Probe ($\dot{x}=-2x+4,\; x_k=1,\; h=0{,}5$):** $k_1=2 \to \tilde{x}_1=2{,}0 \to k_2=0 \implies x_{k+1}=\mathbf{1{,}5}$ (exakt $1{,}632$).
- **Vorteil:** Zwei explizite Steigungen ohne Gleichungslöser.

</div>
<div class="two">

![](./Diagramme/Heun_Verfahren_Geometrie.svg)

</div>
</div>

> **Fehlerordnung $\mathcal{O}(h^2)$:** Eine Halbierung der Schrittweite ($h \to h/2$) senkt den globalen Fehler beim Heun-Verfahren um Faktor **$4$**.

---

### Schritt 2: Klassisches RK4 — Vier Steigungen ($1:2:2:1$)

<div class="columns top">
<div class="two">

![](./Diagramme/RK4_Vier_Steigungen.svg)

</div>
<div class="two">

**RK4** tastet $[t_k, t_k + h]$ viermal ab und mittelt per Simpson ($1:2:2:1$):

$$\mathbf{k}_1 = \mathbf{f}(t_k, \mathbf{x}_k), \quad \mathbf{k}_2 = \mathbf{f}\!\left(t_k + \tfrac{h}{2}, \mathbf{x}_k + \tfrac{h}{2}\mathbf{k}_1\right)$$
$$\mathbf{k}_3 = \mathbf{f}\!\left(t_k + \tfrac{h}{2}, \mathbf{x}_k + \tfrac{h}{2}\mathbf{k}_2\right), \quad \mathbf{k}_4 = \mathbf{f}(t_k + h, \mathbf{x}_k + h\mathbf{k}_3)$$
- **Update:** $\mathbf{x}_{k+1} = \mathbf{x}_k + \frac{h}{6}\left(\mathbf{k}_1 + 2\mathbf{k}_2 + 2\mathbf{k}_3 + \mathbf{k}_4\right)$
- **Ordnung:** Lokal $\mathcal{O}(h^5)$, global **$\mathcal{O}(h^4)$** — $h \to h/2$: Euler $\div\,2$, Heun $\div\,4$, **RK4 $\div\,16$** ([Anhang C](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md)).

</div>
</div>

> **Vorgriff auf den Code:** Alle Zwischenstufen $\mathbf{k}_1\dots\mathbf{k}_4$ müssen stets vom unveränderten Startzustand $\mathbf{x}_k$ ausgehen!

---

### Der Code zu RK4: Warum `xTemp` unverzichtbar ist

<style scoped>
pre { font-size: 0.54em; line-height: 1.14; }
</style>

`RungeKutta4Solver.Step` integriert `system` (`ISFunction`, `n`) ab `t, x, u` und `h` (`hHalf`, `hSixth`) über `k1`..`k4` nach `xNext`:

```csharp
public static double[] Step(ISFunction system, double t, double[] x, double[] u, double h)
{
    int n = system.StateDimension;
    double hHalf = h * 0.5;
    double hSixth = h / 6.0;
    double[] k1 = system.ComputeDerivatives(t, x, u);
    double[] xTemp = new double[n];
    for (int i = 0; i < n; i++)
        xTemp[i] = x[i] + hHalf * k1[i];
    double[] k2 = system.ComputeDerivatives(t + hHalf, xTemp, u);
    for (int i = 0; i < n; i++)
        xTemp[i] = x[i] + hHalf * k2[i];
    double[] k3 = system.ComputeDerivatives(t + hHalf, xTemp, u);
    for (int i = 0; i < n; i++)
        xTemp[i] = x[i] + h * k3[i];
    double[] k4 = system.ComputeDerivatives(t + h, xTemp, u);
    double[] xNext = new double[n];
    for (int i = 0; i < n; i++)
        xNext[i] = x[i] + hSixth * (k1[i] + 2.0 * k2[i] + 2.0 * k3[i] + k4[i]);
    return xNext;
}
```

> **Was passiert ohne `xTemp`?** Würden Zwischenschritte direkt in `x` geschrieben, läsen `k2`..`k4` verfälschte Startwerte — die $\mathcal{O}(h^4)$-Genauigkeit bricht zusammen!

---

### Blick unter die Haube: Dahlquist-Stabilitätsgebiete

<div class="columns top">
<div class="two">

Für $\dot{x} = \lambda x$ ($z = \lambda h$) gilt $x_{k+1} = R(z)x_k$, stabil für $|R(z)| \le 1$:

- **Euler & Heun:** Reell $[-2; 0]$ — auf der $i$-Achse ($\lambda = \pm i\omega_0$, $z = i\omega_0 h$) stets $|1 + i h\omega_0| > 1 \implies$ **instabil**!
- **RK4:** Reell $[-2{,}79; 0]$ **UND** $i$-Achse stabil bis **$|\beta| = |h\omega_0| \le 2\sqrt{2}$**!
- **Faustformel:** $h \le |z_{\min}| / |\lambda|$, z. B. Ankerkreis $\lambda = -R_A / L_A \implies$ Euler $h \le 2 L_A / R_A$ (Polynome $R(z)$ in [Anhang C](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md)).

</div>
<div class="two">

![](./Diagramme/Dahlquist_Stabilitaetsgebiete.svg)

</div>
</div>

> **Durchbruch:** Erst **RK4** fängt rein imaginäre Schwingungseigenwerte ($\lambda = \pm i\omega_0$) stabil ein!

---

<!-- _class: activity -->

### Frage: Stabilitätsgrenze & Solver-Auswahl

Ermitteln Sie $h_{\max}$ via Dahlquist ($|1+z|\le 1$ für Euler; für RK4 reell $[-2{,}785; 0]$ bzw. imaginär $|\operatorname{Im}(z)| \le 2\sqrt{2}$):

| System | Dominanter Eigenwert $\lambda$ | Euler $(h_{\max})$ | RK4 $(h_{\max})$ |
| :--- | :--- | :---: | :---: |
| **1. Ungedämpftes Federpendel** | $\lambda = \pm i \cdot 10\,\mathrm{s}^{-1}$ ($\omega_0 = 10\,\mathrm{rad/s}$) | $?$ | $?$ |
| **2. Ankerkreis (Laborvorlage)** | $R_A = 2{,}0\,\Omega,\; L_A = 0{,}05\,\mathrm{H}$ $(\lambda_{\text{el}} = -40\,\mathrm{s}^{-1})$ | $?$ | $?$ |
| **3. Steifes Diodennetzwerk** | $\lambda = -10\,000\,\mathrm{s}^{-1}$ | $?$ | $?$ |

1. Berechnen Sie $h_{\max}$ für **Euler (RK1)** und **RK4** bei System 1 & 2 (**Übungsaufgabe 1.1**!).
2. Warum versagt bei System 3 jeder explizite Solver und verlangt einen **impliziten** Solver?

> **Aufgabe:** Ermitteln und begründen Sie alle Grenzwerte **3 Minuten** lang im 2er-Team!

---

<!-- _class: solution -->

### Auflösung: Stabilitätsgrenzen & Steifigkeits-Diagnose

<style scoped>
table { font-size: 0.92em; line-height: 1.34; }
</style>

Vergleich der maximal zulässigen Zeitschrittweiten $h_{\max}$ nach Dahlquist:

| System | Dominanter Eigenwert $\lambda$ | Euler $(h_{\max})$ | RK4 $(h_{\max})$ | Einordnung |
| :--- | :--- | :---: | :---: | :--- |
| **1. Federpendel** | $\pm i \cdot 10\,\mathrm{s}^{-1}$ ($\omega_0 = 10$) | **$0$** (immer instabil) | $\frac{2\sqrt{2}}{10} \approx \mathbf{0{,}283\,\mathrm{s}}$ | Euler: $\sqrt{1 + \omega_0^2 h^2} > 1$ |
| **2. Ankerkreis** | $\lambda_{\text{el}} = -R_A/L_A = -40\,\mathrm{s}^{-1}$ | $\frac{2}{40} = \mathbf{50\,\mathrm{ms}}$ | $\frac{2{,}785}{40} \approx \mathbf{69{,}6\,\mathrm{ms}}$ | Vorlage nutzt sicher $h = 0{,}5\,\mathrm{ms}$ |
| **3. Diodennetz** | $\lambda = -10\,000\,\mathrm{s}^{-1}$ | $0{,}2\,\mathrm{ms}$ | $\approx \mathbf{0{,}28\,\mathrm{ms}}$ | Implizit (A-stabil) entkoppelt $h$ von $\lvert \lambda \rvert_{\max}$ |

- **Solver-Wahl:** Explizite Verfahren scheitern an stark negativen $\lambda$ — nur **A-stabile implizite** erlauben große $h$.

> **Steifigkeit (Stiffness):** Liegen schnelle ($T_{\text{el}} = L_A / R_A = 25\,\text{ms}$) und langsame Zeitkonstanten weit auseinander, limitiert stets $|\lambda|_{\max}$ den expliziten Zeitschritt.

---

![bg](./Illustrationen/Abschnitt_5.jpg)

## 8.5: Mechatronisches Leitbeispiel: Gleichstrom-Servomotor (DC) & Anti-Windup

Dieser Abschnitt umfasst die folgenden Inhalte:

- Elektromechanische Modellbildung des Gleichstrom-Servomotors (DC) als Verzögerungsglied 1. Ordnung (PT) bzw. $\text{PT}_1$-Modell
- Geschlossener PID-Regelkreis, Aktor-Sättigung und Entstehung von Integrator-Windup
- Anti-Windup Clamping und C#-Umsetzung

---

### Physikalisches Modell: Vom DC-Servomotor zur $\text{PT}_1$-Strecke

Vollmodell ($4$ Zustände mit Ankerinduktivität $L$, **Elektromotorische Kraft (EMK)** $u_{\text{ind}} = k_e\omega$) vs. $\text{PT}_1$ ($u = u_R + u_L + u_{\text{ind}}$, $u_R = R i$, $J\dot{\omega} = k_m i - d\omega - M_L = M_m - M_{\text{fric}} - M_L$, $K_S$, $\theta = \int\omega\,\mathrm{d}t$):

![](./Diagramme/DC_Motor_Ersatzschaltbild.svg)

> **Modell-Brücke:** $\text{PT}_1$-Demo ($T_e \approx 0{,}5\,\mathrm{ms} \ll T_m = 50\,\mathrm{ms},\; L \approx 0$) reduziert auf $\theta, \omega$; Laborvorlage ($L = 0{,}05\,\mathrm{H} \implies T_e = 25\,\mathrm{ms},\; T_m \approx 833\,\mathrm{ms}$) integriert $4$ Zustände inkl. $i(t)$ ([Anhang C](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md)).

---

### Regelkreis, Windup & Anti-Windup Clamping in C#

<style scoped>
pre { font-size: 0.70em; line-height: 1.28; }
</style>

Bei $e(t) = w(t) - \theta(t)$ klebt $u = \operatorname{clamp}(u_{\text{raw}}, -u_{\max}, +u_{\max})$ ($u_{\max} = 2{,}5\,\mathrm{V}$) am Anschlag — $x_I$ läuft über (**+60,13 %** statt **+2,37 %**):

<div class="columns top">
<div class="two">

![](./Diagramme/Blockschaltbild_DCServo.svg)

</div>
<div class="two">

$$\dot{x}_I = 0 \;\text{ bei }\; |u_{\text{raw}}| \ge u_{\max} \land e \cdot u_{\text{raw}} > 0 \quad (\text{sonst } e)$$

```csharp
// PidController / DCMotorWithAntiWindup
double uRaw = Kp * e + Ki * xi + Kd * eDot;
double uA = Math.Clamp(uRaw, UMin, UMax);
bool isSaturated = (uRaw > UMax) || (uRaw < UMin);
double dxi_dt = (AntiWindupEnabled && isSaturated
    && (e * uRaw) > 0.0) ? 0.0 : e;
```
- `uRaw` ($K_p, K_i, K_d, x_I, \dot{e}$), `uA` (`[UMin, UMax]`), `dxi_dt` bei `AntiWindupEnabled` einfrieren ($e \cdot u_{\text{raw}} > 0$), bei Vorzeichenwechsel ($e \cdot u_{\text{raw}} < 0$) sofort freigeben ([Anhang C](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md)).

</div>
</div>

> **Kernregel:** Integrator bei Sättigung ($e \cdot u_{\text{raw}} > 0$) einfrieren — sonst sofort freigeben!

---

<!-- _class: activity -->

### Frage: Code-Defense-Check zu Anti-Windup & Labor-Vorlage

Beim Live-Showcase zu Beginn von Termin 09 prüfen wir Sättigung, Clamping und das 4-Zustands-Motormodell:

1. **Warum reicht `if (isSaturated) dxi_dt = 0;` NICHT aus?**  
   Was passiert physikalisch und regelungstechnisch, wenn der Integrator auch bei Vorzeichenwechsel ($e \cdot u_{\text{raw}} < 0$) blockiert bleibt?
2. **Live-Stresstest am Beamer (`AntiWindupEnabled = false`):**  
   Woran erkennen Sie den Windup-Effekt sofort im `ScottPlot`-Verlauf von $x_i(t)$ und $\theta(t)$ unter Lastsprung?

*(Brückenhinweis zur Laborvorlage `SFunctionSimulation`: Warum besitzt `DCMotorWithAntiWindup` **4** kontinuierliche Zustände gegenüber dem reduzierten $\text{PT}_1$-Modell?)*

> **Aufgabe:** Diskutieren Sie beide Fragen und den Brückenhinweis **3 Minuten** lang im 2er-Team!

---

<!-- _class: solution -->

### Auflösung: Anti-Windup-Wirkung & Labor-Brücke

<div class="columns top">
<div class="two">

1. **Vorzeichen (`e * uRaw > 0`):** Nur bei $e \cdot u_{\text{raw}} > 0$ blockieren; bei $e \cdot u_{\text{raw}} < 0$ sofort freigeben — sonst klebt der Aktor!
2. **Vergleichsplot ($u_{\max} = 2{,}5\,\mathrm{V}$):** Ohne Clamping wächst $x_I$ auf **$42{,}24\,\mathrm{V}$** (**+60,13 %**); mit Clamping bleibt $x_I \le \mathbf{1{,}21\,\mathrm{V}}$ bei **+2,37 %** ($\theta = 1{,}0003\,\mathrm{rad}$).
3. **4 Zustände (`DCMotorWithAntiWindup`):** $L_A = 0{,}05\,\mathrm{H}$ ergänzt $i_A(t)$ ($T_{\text{el}} = 25\,\mathrm{ms}$) neben $\omega, \theta, x_i$.

</div>
<div class="two">

![](./Illustrationen/AntiWindup_Vergleich.png)

</div>
</div>

> **Praxistransfer (`PidController`):** `TestDCMotorIdleSpeedStage1Verification` & `TestAntiWindupClampingHaltsIntegrator` (Details zu `ClosedLoop_RK4_StepResponse.png` in [Anhang C](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md)).

---

<!-- _class: summary -->

# Zusammenfassung Kapitel 8

- **Zustandsraum & Euler (RK1):** Höhere DGLs $\to$ DGLs 1. Ordnung ($\dot{\mathbf{x}} = \mathbf{f}$); explizit $\mathcal{O}(h)$, implizit A-stabil.
- **Update-Reihenfolge (Euler-Cromer):** Expliziter Euler pumpt Oszillatoren auf ($1 + \omega_0^2 h^2$); das Vorziehen von $v_{k+1}$ (Euler-Cromer) erhält geschlossene Bahnen ([Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md)).
- **S-Functions & Schleifen:** `Model` & `Block` trennen Struktur vom `Solver`; Zyklen ohne $1/s$ bilden Schleifen ($D \neq 0$).
- **Heun & RK4:** $\mathcal{O}(h^2)$ / $\mathcal{O}(h^4)$ ($h/2 \implies \div\,4$ bzw. $\div\,16$); erst RK4 stabil auf $i$-Achse ($|h\omega_0| \le 2\sqrt{2}$).
- **Anti-Windup:** Clamping friert Integrator nur bei $|u_{\text{raw}}| \ge u_{\max} \land e \cdot u_{\text{raw}} > 0$ ein (`+60,13 %` $\to$ `+2,37 %`).

> **Kernbotschaft:** Wähle Integrator und Schrittweite stets passend zum schnellsten Eigenwert $|\lambda|_{\max}$ — und sichere jeden begrenzten PID-Regelkreis mit Anti-Windup ab!

---

<!-- _class: appendix -->

### Vertiefung im Selbststudium: Anhänge A–C

<div class="columns top">
<div>

Für wen lohnt sich welcher optionale Vertiefungs-Anhang?

- **[Anhang A: Euler & Oszillator](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md)** — Wurf-Tafelbilder, Zustandsraum-Matrizen ($\mathbf{A}$–$\mathbf{D}$) & Symplektizität / Liouville ($\det(\mathbf{J}) \equiv 1$).
- **[Anhang B: S-Functions & Schleifen](./Folien_Anhang_B_SFunction_Framework_und_Schleifen.md)** — Volle `Block`-Klasse, Diode, *Added Mass*, Zyklussuche & iterative Loop-Solver.
- **[Anhang C: RK4 & Reglerdetails](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md)** — Butcher-Tableaus, Konvergenzplot, $R(z)$ & `Block` $\leftrightarrow$ `ISFunction`.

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

> **Nächste Woche (T09):** Ereignisbasierte Simulation mit `PriorityQueue` für Produktions- & Logistiksysteme sowie parallele Monte-Carlo-Szenarien!

---

<!-- _class: homework -->

### Hausübung Termin 08: DGL-Solver, S-Functions & Anti-Windup

**Stufe 1 (`SFunctionSimulation.sln`):** `EulerExplicitSolver.Step` ($h_{\max} \approx 50\,\text{ms}$), Extraktion von `PidController` mit Clamping & `dotnet test` ([Aufgabenblatt 08](../Uebung/Aufgabenblatt.md)) $\to$ **Stufe 2 (Wahlmodell, 10 Pkt.):**

<div class="columns">
<div class="two">

#### Stufe 2 – Track A: DC-Servomotor (Industrie)
- **Verfahrensvergleich:** `Euler (RK1)`, `Heun (RK2)` & `RK4`
- **5-Zustands-Modell:** $i_A, \omega, \theta, x_i$ + Wicklungstemperatur $T_{\text{Cu}}$
- **Lastprofil & Derating:** Lastsprung + Abregeln ab $T_{\text{Cu}} > 80\,^\circ\text{C}$
- **Validierung:** Konvergenzordnung $p \in \{1,2,4\}$ & `dotnet test`

</div>
<div class="two">

#### Stufe 2 – Track B: SpaceX Falcon Hop (Game)
- **Flugdynamik:** 3-DOF-Booster (6 Zustände) mit variabler Masse $\dot{m}$
- **Aktorgrenzen:** Schub- & Gimbal-Sättigung am Booster
- **Kaskaden-PID:** Lageregelung mit Anti-Windup Clamping
- **Windböe:** Störung vor Touchdown sicher ausregeln

</div>
</div>

> **Fahrplan & Code-Defense:** **Quiz 04** in **T10** (Kap. 08–09) · **HÜ-Abgabe & Showcase** zu Beginn von **T09** (Anti-Windup live deaktivieren, Vorzeichen-Freigabe $e \cdot u_{\text{raw}} < 0$, 4 RK4-Stufen & `dotnet test`).
