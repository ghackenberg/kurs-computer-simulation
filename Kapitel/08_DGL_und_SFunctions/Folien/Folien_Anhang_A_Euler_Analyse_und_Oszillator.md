---
marp: true
theme: fhooe
header: 'Kapitel 8 (Anhang A): Euler-Herleitungen, Symplektizität & Federpendel'
footer: 'Dr. Georg Hackenberg, Professor für Informatik und Industriesysteme'
paginate: true
math: mathjax
---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _header: "" -->
<!-- _footer: "" -->

![bg](./Titelbild.jpg)

# Kapitel 8 (Anhang A): Euler & Oszillator

Vertiefende Herleitungen, Vorlesungs-Tafelbilder und Phasenraum-Analysen zu Euler-Verfahren und Federpendel zum Selbststudium:

- Analytische Integration und Schritt-für-Schritt-Tafelbilder am vertikalen und schiefen Wurf
- Allgemeine lineare zeitinvariante Systeme (LTI) in Zustandsraumform ($\mathbf{A}, \mathbf{B}, \mathbf{C}, \mathbf{D}$) und Symplektizität von Euler-Cromer ($\det(\mathbf{J}) \equiv 1$)
- Analytische Energiebilanz ($1 + \omega_0^2 h^2$), implizites Federpendel und Solver-Vergleich

---

![bg](./Illustrationen/Abschnitt_2.jpg)

## A.1: Analytische Herleitung & Tafelbilder zum Wurf

Dieser Abschnitt umfasst die folgenden Inhalte:

- Analytische Doppelintegration der Differentialgleichung (DGL) $\ddot{y}(t) = -g$ mit $(y_0, v_0)$
- Originale Vorlesungs-Tafelbilder zu Prinzipskizze, Rekursionsformeln und Zustandsarray-Tabelle
- Zahlenrechnung und lokaler bzw. globaler Fehlervergleich ($\mathcal{O}(h^2)$ vs. $\mathcal{O}(h)$)

---

### Analytische Herleitung am freien Fall und vertikalen Wurf

<div class="columns top">
<div class="three">

Ausgehend von Newtons Gesetz $m \ddot{y}(t) = -m g \iff \ddot{y}(t) = -g$ mit Anfangsbedingungen $y(0) = y_0$ und $\dot{y}(0) = v_0$:

1. **Erste Integration (Geschwindigkeit):**
   $$v(t) = \dot{y}(t) = \int -g\,\mathrm{d}t = -g t + C_1 \implies v(t) = v_0 - g t$$
2. **Zweite Integration (Vertikale Position):**
   $$y(t) = \int (v_0 - g t)\,\mathrm{d}t = v_0 t - \frac{1}{2}g t^2 + C_2 \implies y(t) = y_0 + v_0 t - \frac{1}{2}g t^2$$
3. **Erweiterung zum 2D-Wurf (Tafelbild, $y(t) \equiv p_y(t)$):** Horizontal gilt $a_x = 0 \implies p_x(t) = p_{0x} + v_{0x} t$ bis zum Aufschlag $p_y(t) = 0$.

</div>
<div class="two">

![](./Tafelbilder/Schiefer_Wurf_Analytische_Loesung_Herleitung.jpg)

</div>
</div>

---

### Tafelbild: Geometrisches Prinzip des expliziten Euler-Verfahrens

<div class="columns top">
<div class="two">

**Tangenten-Polygonzug beim schiefen Wurf:**

- In jedem Zeitschritt $\Delta t$ wird mit der alten Anfangsgeschwindigkeit $\tilde{v}_y((n-1)\Delta t)$ konstant fortgeschrieben (Tangenten-Polygonzug in $\hat{p}_y$).
- Da die wahre Parabel nach unten gekrümmt ist ($a_y = -g < 0$), liegt die berechnete Höhe $\hat{p}_y(t)$ oberhalb der exakten Lösung.

</div>
<div class="three">

![](./Tafelbilder/Schiefer_Wurf_Numerische_Loesung_Prinzip.jpg)

</div>
</div>

---

### Tafelbild: Diskrete Rekursionsgleichungen am schiefen Wurf

<div class="columns top">
<div class="two">

**Schrittweise Zustandsaktualisierung:**

- Ausgehend von $\tilde{v}_y(0) = v_{0y}$ und $\hat{p}_y(0) = p_{0y}$ schreitet der Algorithmus über das Zeitintervall $\Delta t$ fort.
- Der explizite Euler berechnet Geschwindigkeit und Ort ausschließlich aus den Werten des vorherigen Schritts $(n-1)\Delta t$ mit $a_y((n-1)\Delta t) = -g$ (explizite Entkopplung: $\hat{p}_y(n\Delta t)$ nutzt noch das alte $\tilde{v}_y((n-1)\Delta t)$).

</div>
<div class="three">

![](./Tafelbilder/Schiefer_Wurf_Numerische_Loesung_Formel.jpg)

</div>
</div>

---

### Durchgerechnetes Zahlenbeispiel (Expliziter Euler)

<div class="columns top">
<div class="three">

**Gegeben:** $y_0 = 100\,\mathrm{m}$, $v_0 = 0\,\mathrm{m/s}$, $g = 9{,}81\,\mathrm{m/s^2}$, Schrittweite $h = \Delta t = 0{,}1\,\mathrm{s}$ und Update-Regeln $y_{k+1} = y_k + h \cdot v_k$, $v_{k+1} = v_k - h \cdot g$:

- **Schritt $0 \to 1$ ($t = 0 \to 0{,}1\,\mathrm{s}$):**
  - $y_1 = 100 + 0{,}1 \cdot 0 = 100{,}0000\,\mathrm{m}$
  - $v_1 = 0 - 0{,}1 \cdot 9{,}81 = -0{,}981\,\mathrm{m/s}$
- **Schritt $1 \to 2$ ($t = 0{,}1 \to 0{,}2\,\mathrm{s}$):**
  - $y_2 = 100 + 0{,}1 \cdot (-0{,}981) = 99{,}9019\,\mathrm{m}$
  - $v_2 = -0{,}981 - 0{,}1 \cdot 9{,}81 = -1{,}962\,\mathrm{m/s}$

</div>
<div class="two">

| Schritt $i$ | $a_i\ [\mathrm{m/s^2}]$ | $v_i\ [\mathrm{m/s}]$ | $y_i\ [\mathrm{m}]$ |
| :---: | :---: | :---: | :---: |
| $0$ | $-9{,}81$ | $0{,}000$ | $100{,}0000$ |
| $1$ | $-9{,}81$ | $-0{,}981$ | $100{,}0000$ |
| $2$ | $-9{,}81$ | $-1{,}962$ | $99{,}9019$ |
| $3$ | $-9{,}81$ | $-2{,}943$ | $99{,}7057$ |

</div>
</div>

> **Vergleich mit der exakten Lösung:** Nach $t = 0{,}1\,\mathrm{s}$ beträgt $y(0{,}1) = 100 - 0{,}5 \cdot 9{,}81 \cdot 0{,}1^2 = 99{,}95095\,\mathrm{m}$ (expliziter Euler: Fehler $+0{,}04905\,\mathrm{m}$; semi-impliziter Euler: $y_1 = y_0 + h \cdot v_1 = 99{,}9019\,\mathrm{m}$, Fehler $-0{,}04905\,\mathrm{m}$).

---

### Fehlerordnung & Datenfluss in Zustandsarrays

<div class="columns top">
<div class="three">

![](./Tafelbilder/Schiefer_Wurf_Numerische_Loesung_Tabelle.jpg)

</div>
<div class="two">

- **Datenabhängigkeit im `double`-Array:** Jeder Zeitschritt $n$ liest ausschließlich Index $n-1$ aus `a_y`, `v_y` und `p_y` (direkt als In-Place-Update `v += a * dt; p += v_old * dt;` mit $\mathcal{O}(1)$ Speicher umsetzbar).
- **Verfahrensordnung:** Expliziter und semi-impliziter Euler besitzen einen **lokalen Abbruchfehler** $\mathcal{O}(h^2)$ und durch $N = T/h$ Zeitschritte ($\sim T/h \cdot \mathcal{O}(h^2)$) einen **globalen Verfahrensfehler** $\mathcal{O}(h)$ (1. Ordnung).

</div>
</div>

---

![bg](./Illustrationen/Abschnitt_2.jpg)

## A.2: LTI-Matrizen, Symplektizität & ungedämpftes Federpendel

Dieser Abschnitt umfasst die folgenden Inhalte:

- Allgemeine LTI-Zustandsraumform ($\mathbf{A}, \mathbf{B}, \mathbf{C}, \mathbf{D}$) für lineare zeitinvariante Systeme
- Warum Euler-Cromer stabil bleibt: Phasenraumvolumen-Erhaltung (Liouville, $\det(\mathbf{J}) \equiv 1$) & C#-Codevergleich
- Analytische Energiebilanz ($E_{k+1} = E_k (1 + \omega_0^2 h^2)$), implizites Federpendel & Vorlesungs-Demo

---

### Allgemeine LTI-Zustandsraumform ($\mathbf{A}, \mathbf{B}, \mathbf{C}, \mathbf{D}$)

Für lineare, zeitinvariante Systeme (LTI) mit $n$ Zuständen, $m$ Eingängen und $p$ Ausgängen vereinfacht sich $\dot{\mathbf{x}} = \mathbf{f}(t, \mathbf{x}, \mathbf{u})$ zur Matrizenform:

$$\dot{\mathbf{x}}(t) = \mathbf{A}\mathbf{x}(t) + \mathbf{B}\mathbf{u}(t), \qquad \mathbf{y}(t) = \mathbf{C}\mathbf{x}(t) + \mathbf{D}\mathbf{u}(t)$$

- **$\mathbf{A} \in \mathbb{R}^{n \times n}$ (Systemmatrix):** Beschreibt die autonome Eigendynamik und Stabilität (Eigenwerte $\lambda_i$).
- **$\mathbf{B} \in \mathbb{R}^{n \times m}$ (Eingangsmatrix):** Koppelt die Aktorsignale $\mathbf{u}(t)$ an die Zustandsableitungen $\dot{\mathbf{x}}(t)$.
- **$\mathbf{C} \in \mathbb{R}^{p \times n}$ (Ausgangsmatrix):** Projiziert die internen Zustände $\mathbf{x}(t)$ auf die Messgrößen $\mathbf{y}(t)$.
- **$\mathbf{D} \in \mathbb{R}^{p \times m}$ (Durchgriffsmatrix):** Direkte algebraische Durchkopplung von $\mathbf{u}(t)$ auf $\mathbf{y}(t)$ ($\mathbf{D} \neq \mathbf{0}$ bei algebraischen Schleifen).

> **Bezug zum Hauptdeck (Abschnitt 8.1, Zerlegungs-Folie):** Beim Feder-Masse-Dämpfer ($n = 2, m = p = 1$) selektiert $\mathbf{C} = (1 \;\; 0)$ den Ort $x_1$ (in den Folien auch als $y$ notiert) ohne Durchgriff ($\mathbf{D} = \mathbf{0}$).

---

### Code-Prinzip (Minimalbeispiel: Freier Fall): Expliziter Euler vs. Euler-Cromer

<div class="columns top">
<div class="two">

Bei Zeitschritt `h` und Erdbeschleunigung `g` entscheidet allein die Auswertungsreihenfolge der Geschwindigkeit:

- **Expliziter Euler:** Berechnet `y_exp` und `v_exp` ausschließlich aus den alten Zuständen `y_k` und `v_k`.
- **Euler-Cromer:** Ermittelt zuerst die neue Geschwindigkeit `v_kp1` und nutzt sie sofort für die Position `y_kp1`.
- **Übertrag aufs Pendel:** Beim freien Fall hängt $\dot{v} = -g$ nicht von $y$ ab; am gekoppelten Federpendel ($\ddot{y} + (k/m) y = 0$) entscheidet diese Zeile über Aufschaukeln vs. Erhaltung.

</div>
<div class="two">

```csharp
// Expliziter Euler (nutzt altes v_k)
double y_exp = y_k + h * v_k;
double v_exp = v_k - h * g;

// Euler-Cromer (nutzt neues v_kp1!)
double v_kp1 = v_k - h * g;
double y_kp1 = y_k + h * v_kp1;
```

</div>
</div>

---

### Symplektische Eigenschaft & Satz von Liouville (Euler-Cromer)

Für ein Hamiltonisches System mit Jacobi-Matrix $\mathbf{J}$ der Schrittabbildung $(y_k, v_k) \mapsto (y_{k+1}, v_{k+1})$ gilt am Federpendel ($\omega_0^2 = k/m$):

- **Expliziter Euler:** $\det(\mathbf{J}_{\text{exp}}) = \det\begin{pmatrix} 1 & h \\ -\omega_0^2 h & 1 \end{pmatrix} = 1 + \omega_0^2 h^2 > 1 \implies$ Phasenraumfläche wächst, Energie driftet exponentiell nach oben.
- **Impliziter Euler:** $\det(\mathbf{J}_{\text{imp}}) = (1 + \omega_0^2 h^2)^{-1} < 1 \implies$ Phasenraumfläche schrumpft, künstliche numerische Dämpfung.
- **Euler-Cromer (Semi-Implizit):**
  $$\det(\mathbf{J}_{\text{Cromer}}) = \det\begin{pmatrix} 1 - \omega_0^2 h^2 & h \\ -\omega_0^2 h & 1 \end{pmatrix} \equiv 1$$
  $\implies$ **symplektisch**: Phasenraumfläche exakt erhalten; Energie $H$ oszilliert beschränkt (für $\omega_0 h < 2$) um die modifizierte Erhaltungsgröße $\tilde{H} = H + \mathcal{O}(h)$!

---

### Ungedämpftes Federpendel: Analytische Lösung & Energie-Drift

Harmonische Schwingung $m\ddot{y} + k y = 0$ ($\omega_0 = \sqrt{k/m}$) mit Startwert $(y_0, v_0)$:

$$y(t) = y_0 \cos(\omega_0 t) + \frac{v_0}{\omega_0}\sin(\omega_0 t), \qquad E(t) = \frac{1}{2} k y(t)^2 + \frac{1}{2} m v(t)^2 = E_0 = \text{const.}$$

**Beweis der unbedingten Instabilität des expliziten Eulers ($y_{k+1} = y_k + h v_k$, $v_{k+1} = v_k - h \omega_0^2 y_k$):**

$$E_{k+1} = \frac{1}{2} k (y_k + h v_k)^2 + \frac{1}{2} m \left(v_k - h \frac{k}{m} y_k\right)^2$$

Ausmultiplizieren hebt die gemischten Kreuzterme $+k h y_k v_k$ und $-k h y_k v_k$ exakt gegeneinander auf:

$$E_{k+1} = \frac{1}{2} k y_k^2 \left(1 + \omega_0^2 h^2\right) + \frac{1}{2} m v_k^2 \left(1 + \omega_0^2 h^2\right) = E_k \left(1 + \omega_0^2 h^2\right) > E_k \quad \forall h > 0$$

- **Langzeitfolge:** Nach $N$ Schritten wächst die Gesamtenergie auf $E_N = E_0 (1 + \omega_0^2 h^2)^N \to \infty$; kleinere Schrittweiten $h$ verlangsamen das Aufschaukeln lediglich, beseitigen es aber nie!

---

### Impliziter Euler am Federpendel: Analytische Auflösung vs. Fixpunkt

Beim impliziten Euler $\mathbf{x}_{k+1} = \mathbf{x}_k + h \cdot \mathbf{f}(\mathbf{x}_{k+1})$ treten Auslenkung und Geschwindigkeit gekoppelt auf:

$$y_{k+1} - h \cdot v_{k+1} = y_k, \qquad \frac{k h}{m}\,y_{k+1} + v_{k+1} = v_k$$

<div class="columns top">
<div class="two">

**1. Geschlossene Auflösung (lineares $2\times 2$-System):**
- Einsetzen von $y_{k+1} = y_k + h v_{k+1}$ in Zeile 2 ergibt ($\omega_0^2 = k/m$):
  $$v_{k+1} = \frac{v_k - h \omega_0^2 y_k}{1 + \omega_0^2 h^2}, \qquad y_{k+1} = y_k + h v_{k+1}$$
- **Energiebilanz:** $E_{k+1} = E_k / (1 + \omega_0^2 h^2) < E_k \implies$ **A-stabil** für alle $h > 0$, erzeugt jedoch spürbare numerische Dämpfung bei großen Schritten.

</div>
<div class="two">

**2. Allgemeine nichtlineare DGLs:**
- Existiert kein lineares System, muss pro Zeitschritt iteriert werden:
  - **Banach-Fixpunktiteration** (einfach, konvergiert aber nur bei $h \cdot L < 1$).
  - **Newton-Raphson** mit Jacobi-Matrix $(\mathbf{I} - h\mathbf{J})$ (Standard für steife Systeme; Details in [Anhang B](./Folien_Anhang_B_SFunction_Framework_und_Schleifen.md)).

</div>
</div>

---

### Vorlesungs-Demo: Federpendel im Solver-Vergleich

<div class="columns top">
<div class="two">

Verlauf von Federkraft, Beschleunigung, Geschwindigkeit und Ort über $60\,\mathrm{s}$:

- **Analytisch (blau):** Konstante Amplitude bei exakt erhaltenem $E_0$.
- **Expliziter Euler (orange):** Aufschaukeln durch $(1 + \omega_0^2 h^2)$ auf über $\pm 4\,\mathrm{m}$.
- **Implizit & Newton (`Implizit + N`):** Künstliche Dämpfung durch $E_k / (1 + \omega_0^2 h^2)$ (bei linearem System exakt deckungsgleich mit `Implizit`).

</div>
<div class="three">

![h:380](./Screenshots/DynamischFederpendel1D_Screenshot.png)

</div>
</div>
