---
marp: true
theme: fhooe
header: 'Kapitel 7 (Anhang A): FEM-Herleitungen & 3D-Stabmatrizen'
footer: 'Dr. Georg Hackenberg, Professor für Informatik und Industriesysteme'
paginate: true
math: mathjax
---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _header: "" -->
<!-- _footer: "" -->

![bg](./Titelbild.jpg)

# Kapitel 7 (Anhang A): FEM-Herleitungen & 3D

Vertiefende mathematische Beweise, Koordinatentransformationen und Stabilitätsnachweise zum Selbststudium:

- Exakte Taylor-Linearisierung von $\Delta L$ & Prinzip der minimalen potenziellen Energie $\Pi(\mathbf{u})$
- Kinematische Transformationsmatrix $\mathbf{T}$ (Kontragredienz) & Ausblick auf Biegebalken
- Vollständige 3D-Elementmatrix ($6\times 6$) & die 4 Euler-Knickfälle im Detail

---

![bg](./Illustrationen/Abschnitt_2.jpg)

## A.1: Mathematische Linearisierung & Prinzip der virtuellen Arbeit

Dieser Abschnitt umfasst die folgenden Inhalte:

- Exakte Längenänderung über das Quadrat $|\vec{L} + \Delta\vec{u}|^2$ und Taylor-Reihe von $\sqrt{1+\varepsilon}$
- Quantitativer Vergleich: Wann versagt die lineare Näherung (Seil unter Querlast)?
- Herleitung von $\mathbf{K}\mathbf{u} = \mathbf{f}$ über die potenzielle Energie $\Pi(\mathbf{u})$ (Symmetrie-Beweis!)

---

### Schritt-für-Schritt-Taylor-Beweis für kleine Verschiebungen

Für den unverformten Stab $\vec{L} = \vec{p}_j - \vec{p}_i$ ($L = |\vec{L}|$) gilt bei Verschiebungsdifferenz $\Delta\vec{u} = \vec{u}_j - \vec{u}_i$:

$$L'^2 = |\vec{L} + \Delta\vec{u}|^2 = L^2 + 2\,(\vec{L} \cdot \Delta\vec{u}) + |\Delta\vec{u}|^2 = L^2 \left(1 + \underbrace{\frac{2\,\vec{n} \cdot \Delta\vec{u}}{L} + \frac{|\Delta\vec{u}|^2}{L^2}}_{\varepsilon}\right)$$

1. **Taylor-Reihe um $\varepsilon = 0$:** $\sqrt{1 + \varepsilon} = 1 + \frac{1}{2}\varepsilon - \frac{1}{8}\varepsilon^2 + \dots$
2. **Einsetzen mit $\Delta\vec{u} = u_{\text{par}}\vec{n} + \vec{u}_{\text{perp}}$ ($\vec{n}\cdot\vec{u}_{\text{perp}} = 0$):**
   $$\Delta L = L' - L \approx \underbrace{\vec{n}^\top (\vec{u}_j - \vec{u}_i)}_{\text{1. Ordnung}} + \underbrace{\frac{u_{\text{perp}}^2}{2L}}_{\text{2. Ordnung}}$$

- **Zahlenprobe ($L = 2{,}0\,\text{m}$):** Axial $u_{\text{par}} = 2\,\text{mm} \implies +2{,}000\,\text{mm}$; quer $u_{\text{perp}} = 2\,\text{mm} \implies 0{,}001\,\text{mm}$ ($2000\times$ kleiner).

---

### Wann scheitert die Linearisierung? (Geometrische Nichtlinearität)

Die lineare FEM gilt nur für kleine Verformungen ($|\Delta\vec{u}| \ll L$) und kleine Drehungen ($\sin\varphi \approx \varphi$):

<div class="columns top">
<div class="two">

**1. Schlaffes Seil / querbelastete Kette**
- Ein horizontales Seil ($L = 2\,\text{m}$) hat quer zunächst **Steifigkeit Null** ($\mathbf{K}_e$ hat Rang 1).
- Erst bei merklicher Durchbiegung ($u_{\text{perp}} = 0{,}2\,\text{m}$) wird $\frac{u_{\text{perp}}^2}{2L} = 0{,}01\,\text{m}$ zu einer Rückstellkraft.
- Linear gerechnet meldet Cholesky sofort einen **Mechanismus**!

</div>
<div class="two">

**2. Große Drehungen im Kranbau**
- Dreht sich ein $2\,\text{m}$-Stab um $\varphi = 30^\circ$, beträgt der lineare Projektionsfehler bereits $\approx 13{,}4\,\%$ ($26{,}8\,\text{cm}$ Scheindehnung).
- **Abhilfe:** Last schrittweise aufbringen und die Matrix $\mathbf{K}_e(\mathbf{u})$ per **Newton-Raphson** nachführen *(siehe Anhang C)*.

</div>
</div>

> **Faustregel:** Solange $|\Delta\vec{u}| / L < 0{,}01$ bleibt, liegt der Linearisierungsfehler im Sub-Promille-Bereich.

---

### Warum ist $\mathbf{K}$ immer symmetrisch? (Minimum der Energie $\Pi$)

Jede elastische Stabfeder speichert Formänderungsenergie $W_e = \frac{1}{2} k (\Delta L)^2 = \frac{1}{2} \mathbf{u}_e^\top \mathbf{K}_e \mathbf{u}_e$. Über alle $M$ Stäbe addiert sich das gesamte potenzielle Energiefunktional $\Pi(\mathbf{u})$ eines konservativen Systems:

$$\Pi(\mathbf{u}) = \underbrace{\frac{1}{2}\,\mathbf{u}^\top \mathbf{K} \mathbf{u}}_{\text{innere Federenergie}} - \underbrace{\mathbf{u}^\top \mathbf{f}}_{\text{Arbeit der äußeren Lasten}}$$

1. **Gleichgewicht als Energieminimum:** Im Gleichgewicht verschwindet der Gradient von $\Pi(\mathbf{u})$ in jede virtuelle Richtung:
   $$\nabla_{\mathbf{u}} \Pi(\mathbf{u}) = \frac{1}{2}(\mathbf{K} + \mathbf{K}^\top)\mathbf{u} - \mathbf{f} = \mathbf{0}$$
2. **Symmetrie-Garantie:** Da gemischte zweite Ableitungen vertauschbar sind ($K_{rs} = \frac{\partial^2 W}{\partial u_r \partial u_s} = K_{sr}$), ist $\mathbf{K} = \mathbf{K}^\top$ **zwangsläufig symmetrisch** – und bei sicherer Lagerung gilt $W(\mathbf{u}) > 0$, also **positiv definit**!

---

![bg](./Illustrationen/Abschnitt_2.jpg)

## A.2: Allgemeine FEM-Transformationsmatrix $\mathbf{T}$ & Balken-Ausblick

Dieser Abschnitt umfasst die folgenden Inhalte:

- Lokales $2\times 2$-Stabelement $\mathbf{k}_{\text{loc}}$ mit Matrix $\mathbf{T}$
- Kontragredienz-Beweis $\mathbf{K}_e = \mathbf{T}^\top \mathbf{k}_{\text{loc}} \mathbf{T}$ am $45^\circ$-Stab
- Modellgrenzen: Fachwerkstab vs. biegesteifer Euler-Bernoulli-Balken

---

### Vom lokalen 1D-Stab zur globalen $4 \times 4$-Matrix über $\mathbf{T}$

<div class="columns top">
<div class="two">

In der allgemeinen FEM startet jedes Element im lokalen 1D-System ($\mathbf{k}_{\text{loc}}$, Steifigkeit $k = \frac{E \cdot A}{L}$, Verschiebungen $\mathbf{u}_e = (u_{xi}, u_{yi}, u_{xj}, u_{yj})^\top$):

1. **Lokal:** $\mathbf{k}_{\text{loc}} = k \begin{pmatrix} +1 & -1 \\ -1 & +1 \end{pmatrix}$ für $u_{\text{loc1}}, u_{\text{loc2}}$.
2. **Projektion $\mathbf{u}_{\text{loc}} = \mathbf{T}\mathbf{u}_e$:** Mit $c=\cos\alpha, s=\sin\alpha$:
   $$\mathbf{T} = \begin{pmatrix} c & s & 0 & 0 \\ 0 & 0 & c & s \end{pmatrix}$$
3. **Kontragredienz ($\mathbf{K}_e$):** $\mathbf{f}_e = \mathbf{T}^\top \mathbf{f}_{\text{loc}} = \underbrace{(\mathbf{T}^\top \mathbf{k}_{\text{loc}} \mathbf{T})}_{\mathbf{K}_e}\,\mathbf{u}_e$.

</div>
<div class="two">

![](./Diagramme/AnhangA_Kontragredienz_Lokal_Global.svg)

</div>
</div>

---

### Nachgerechnete Kontragredienz-Probe am $45^\circ$-Stab

Überzeugen wir uns per konkreter Matrixmultiplikation mit $c = s = \frac{1}{\sqrt{2}} \approx 0{,}7071$ ($c^2 = s^2 = cs = 0{,}5$) und Federsteifigkeit $k = \frac{E \cdot A}{L}$:

1. **Schritt 1 ($\mathbf{k}_{\text{loc}} \cdot \mathbf{T}$):**
   $$\mathbf{k}_{\text{loc}} \cdot \mathbf{T} = k \begin{pmatrix} 1 & -1 \\ -1 & 1 \end{pmatrix} \begin{pmatrix} c & s & 0 & 0 \\ 0 & 0 & c & s \end{pmatrix} = k \begin{pmatrix} +c & +s & -c & -s \\ -c & -s & +c & +s \end{pmatrix}$$
2. **Schritt 2 ($\mathbf{T}^\top \cdot (\mathbf{k}_{\text{loc}} \mathbf{T})$):**
   $$\mathbf{K}_e = \mathbf{T}^\top \mathbf{k}_{\text{loc}} \mathbf{T} = k \begin{pmatrix} c & 0 \\ s & 0 \\ 0 & c \\ 0 & s \end{pmatrix} \begin{pmatrix} +c & +s & -c & -s \\ -c & -s & +c & +s \end{pmatrix} = k \begin{pmatrix} +0{,}5 & +0{,}5 & -0{,}5 & -0{,}5 \\ +0{,}5 & +0{,}5 & -0{,}5 & -0{,}5 \\ -0{,}5 & -0{,}5 & +0{,}5 & +0{,}5 \\ -0{,}5 & -0{,}5 & +0{,}5 & +0{,}5 \end{pmatrix}$$

- **Fazit:** Beide Wege liefern **identische** Zahlen – der Transformationsansatz skaliert direkt auf beliebige Elemente!

---

### Modellgrenze: Fachwerkstab vs. Euler-Bernoulli-Balken

Wann reicht das reine Fachwerkmodell aus Termin 07 **nicht** mehr aus und muss durch ein Balkenelement ersetzt werden?

| Kriterium | 2D-Fachwerkstab (Termin 07) | 2D-Euler-Bernoulli-Balken (Ausblick) |
| :--- | :--- | :--- |
| **Knoten-Verbindung** | Reibungsfreie **Gelenke** | **Biegesteife** Schweiß-/Schraubknoten |
| **DOFs pro Knoten** | $2$ ($u_x, u_y$) | **$3$** ($u_x, u_y$ + Verdrehung $\varphi_z$) |
| **Elementmatrix $\mathbf{K}_e$** | $4 \times 4$ (nur Dehnung $E \cdot A / L$) | **$6 \times 6$** (Dehnung + Biegung $E \cdot I / L^3$) |
| **Lastangriff** | Ausschließlich an den **Knoten** | Auch **Streckenlasten** mitten auf dem Stab! |
| **Innere Schnittgrößen** | Nur Normalkraft $N_e$ | Normalkraft $N$, Querkraft $Q$, **Biegemoment $M$** |

- **Praxisbeispiel Brücke (Track B):** Fährt der Lastkraftwagen zwischen zwei Knoten auf einen Fahrbahnträger, verteilt man in Fachwerkmodellen die Radlast anteilig per Hebelgesetz auf die Nachbarknoten!

---

![bg](./Illustrationen/Abschnitt_4.jpg)

## A.3: Vollständige 3D-Steifigkeitsmatrix & Euler-Knickung im Detail

Dieser Abschnitt umfasst die folgenden Inhalte:

- Ausmultiplizierte $6\times 6$-Steifigkeitsmatrix im 3D-Raum & konkrete 3D-Lagerung (`FachwerkElastisch3D`)
- Die 4 Euler-Knickfälle (Einspannung vs. Gelenk) und Flächenträgheitsmoment $I$ verschiedener Profile
- Schlankheitsgrad $\lambda$ und rechnerische Abgrenzung zwischen Fließen und Knicken

---

### Die ausmultiplizierte $6 \times 6$-Elementsteifigkeitsmatrix in 3D

Für einen räumlichen Stab zwischen $i=(x_i,y_i,z_i)$ und $j=(x_j,y_j,z_j)$ lautet der 3D-Einheitsrichtungsvektor $\vec{n} = (c_x, c_y, c_z)^\top = \frac{1}{L}(x_j-x_i,\; y_j-y_i,\; z_j-z_i)^\top$ und die Verschiebungen $\mathbf{u}_e = (u_{xi}, u_{yi}, u_{zi}, u_{xj}, u_{yj}, u_{zj})^\top$:

$$\mathbf{K}_e = \frac{E \cdot A}{L} \begin{pmatrix}
 c_x^2 & c_x c_y & c_x c_z & -c_x^2 & -c_x c_y & -c_x c_z \\
 c_y c_x & c_y^2 & c_y c_z & -c_y c_x & -c_y^2 & -c_y c_z \\
 c_z c_x & c_z c_y & c_z^2 & -c_z c_x & -c_z c_y & -c_z^2 \\
-c_x^2 & -c_x c_y & -c_x c_z &  c_x^2 & c_x c_y & c_x c_z \\
-c_y c_x & -c_y^2 & -c_y c_z &  c_y c_x & c_y^2 & c_y c_z \\
-c_z c_x & -c_z c_y & -c_z^2 &  c_z c_x & c_z c_y & c_z^2
\end{pmatrix} \in \mathbb{R}^{6 \times 6}$$

- **Zahlenbeispiel Raumdiagonale:** Mit $\vec{L} = (0, 3, 4)^\top \implies L = 5\,\text{m}$ und $\vec{n} = (0;\; 0{,}6;\; 0{,}8)^\top$ gilt $c_y^2 = 0{,}36$, $c_y c_z = 0{,}48$, $c_z^2 = 0{,}64$.
- **3D-Lagerungskonzept:** Mindestens **3 nicht-kollineare Lagerpunkte** nötig (z. B. $xyz$, $yz$ und $z$ gesperrt $\implies r = 6$).

---

### Euler-Knickfälle & Flächenträgheitsmoment $I$

Schlanke Druckstäbe knicken seitlich aus, bevor sie plastisch fließen: $N_{\text{knick}} = \frac{\pi^2 \cdot E \cdot I}{(\beta \cdot L)^2}$ mit Knicklängenbeiwert $\beta$ und Flächenträgheitsmoment $I$:

<div class="columns top">
<div class="two">

**Die 4 Euler-Knickfälle (Lagerung):**
- **Fall 1 (eingespannt / frei):** $\beta = 2{,}0$ ($25\,\%$)
- **Fall 2 (beidseitig gelenkig — Standard!):** $\beta = 1{,}0$
- **Fall 3 (eingespannt / gelenkig):** $\beta = 0{,}7$ ($2\times$)
- **Fall 4 (beidseitig eingespannt):** $\beta = 0{,}5$ ($4\times$)

</div>
<div class="two">

**Querschnitte mit gleicher Fläche $A = 1\,178\,\text{mm}^2$:**
- **Vollkreis** ($d = 38{,}7\,\text{mm}$):
  $I_{\text{voll}} = \frac{\pi}{64} d^4 = 1{,}10 \cdot 10^{-7}\,\text{m}^4$ ($25{,}4\,\text{kN}$)
- **Kreisrohr** ($D = 80\,\text{mm}, t = 5\,\text{mm}$):  
  $d_{\text{i}} = 70\,\text{mm}$, $I_{\text{rohr}} = \frac{\pi}{64}(D^4 - d_{\text{i}}^4) = 8{,}32 \cdot 10^{-7}\,\text{m}^4$  
  Bei $E = 210\,\text{GPa}, L = 3\,\text{m}$: **$191{,}6\,\text{kN}$** ($7{,}5\times$)!

</div>
</div>

> **Konstruktionslehre für Track A:** Ein Hohlprofil verlagert Material nach außen ($r^4$-Term in $I$) und vervielfacht die Knickfestigkeit bei gleichem Stahlgewicht!

---

### Fließgrenze vs. Knicklast (Schlankheitsgrad $\lambda$)

Wie entscheidet man in Track A (`A.4`), ob Fließen oder Knicken zuerst auftritt?

1. **Werkstoff-Fließen:** Baustahl S235 besitzt Streckgrenze $R_{p02} = 235\,\text{MPa}$ ($N_{\text{plast}} = A \cdot R_{p02} \approx 276{,}9\,\text{kN}$ für das $80\times 5$-Rohr).
2. **Euler-Knicken ($\lambda = \frac{\beta \cdot L}{\sqrt{I / A}}$):** Mit Trägheitsradius $26{,}6\,\text{mm}$ liegt $\lambda = 113 > 93 \implies$ das Rohr versagt bei **$191{,}6\,\text{kN}$** ($30\,\%$ unterhalb der Fließgrenze)!

```csharp
// Track A.4: Euler-Knicknachweis & Fließgrenze R_p02 (D = Außendurchmesser, t = Wandstärke, Knicklänge lk)
double lk = 1.0 * L, R_p02 = 235e6; // Euler-Fall 2: beta = 1.0, Baustahl S235
double inertiaI = Math.PI / 64.0 * (Math.Pow(D, 4) - Math.Pow(D - 2.0 * t, 4));
double nCrit    = (Math.PI * Math.PI * elem.YoungsModulus * inertiaI) / (lk * lk);
bool   isYield  = Math.Abs(normalForce) / elem.Area >= R_p02;
bool   isBucklingWarning = normalForce < 0.0 && Math.Abs(normalForce) >= nCrit;
```
