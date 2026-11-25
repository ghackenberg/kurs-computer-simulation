---
marp: true
theme: fhooe
header: 'Kapitel 7: Statische Modelle'
footer: 'Dr. Georg Hackenberg, Professor für Informatik und Industriesysteme'
paginate: true
math: mathjax
---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _header: "" -->
<!-- _footer: "" -->

![bg](./Titelbild.jpg)

# Kapitel 7: Statische Modelle

Dieses Kapitel umfasst die folgenden Abschnitte:

- 7.1: Statisches Gleichgewicht & Ideales Fachwerk
- 7.2: Kinematik & Elementsteifigkeit $\mathbf{K}_e$
- 7.3: Globales System, Blockpartitionierung & Cholesky
- 7.4: Erweiterung auf 3D & Nichtlineare Gleichungssysteme
- 7.5: C#-Umsetzung in `TrussFemSolver` & Verheiratung mit T03

---

<!-- _class: showcase -->

### Live-Showcase & Code-Defense: Termin 06

Präsentation der Hausübung aus Termin 06 (**Stufe 1: Basisaufgabe** + **Stufe 2: Track A oder B**, [Aufgabenblatt 06](../../06_Multithreading_und_TPL/Uebung/Aufgabenblatt.md)):

<div class="columns">
<div class="two">

#### Track A: Toleranzanalyse (Industrie)
- Maßketten-Simulation ($10^7$ Baugruppen)
- Datenparallelität mit `Parallel.For` & TPL
- Thread-sichere Aggregation (`Interlocked`)
- Amdahl-Skalierung & `Stopwatch`-Profil
- *Code-Defense:* Cache-Lines & UI-Freigabe

</div>
<div class="two">

#### Track B: Boids & Zombie-Horde (Game)
- Craig-Reynolds-Schwarm ($50\,000+$ Agenten)
- Double-Buffering gegen Race Conditions
- Skalierung von 12 FPS auf flüssige 60 FPS
- Asynchrone UI via `IProgress<T>` & TPL
- *Code-Defense:* Abbruch & Thread-Sicherheit

</div>
</div>

> **Code-Defense (Säule 2b, 20 %):** Live-Stresstest am Beamer: Wir prüfen kooperativen Not-Aus (`CancellationToken`), Thread-Sicherheit und Amdahl-Speedup direkt im Quellcode.

---

<!-- _class: recap -->

### Kontext & Einordnung: Vom T03-Tragwerk zur FEM-Statik

<div class="columns top">
<div class="three">

Mit **Termin 06** steht unsere Rechenbasis – nun folgen die **4 Simulationsmodellarten (T07–T10)**:

- **Brücke zu T03:** Der 2D-Editor zeichnete Knoten, Stäbe und Lasten rein geometrisch – noch **ohne** Kräfte.
- **Brücke zu T05:** Die SCARA-Kinematik invertieren wir am Ende per nichtlinearem Gleichungslöser.
- **Heute (Statik):** Mit der **Finite-Elemente-Methode (FEM)** lösen wir $\mathbf{K}\mathbf{u} = \mathbf{f}$ via **Cholesky-Zerlegung**.

</div>
<div class="two">

![](./Diagramme/Semester_Bruecke_T07.svg)

</div>
</div>

> **Ziel heute:** Dem geometrischen Tragwerk aus Termin 03 physikalische Elastizität, reale Kräfte und Verformungen einhauchen – vom einzelnen 2D-Stab bis zur schnellen Cholesky-Lösung und Kraftfluss-Visualisierung in C# (`Vorlage/TrussFemSolver.sln`).

---

![bg](./Illustrationen/Abschnitt_1.jpg)

## 7.1: Statisches Gleichgewicht & Ideales Fachwerk

Dieser Abschnitt umfasst die folgenden Inhalte:

- Statisches Gleichgewicht in Natur und Technik ($\sum \vec{F} = \vec{0}, \sum \vec{M} = \vec{0}$)
- Bausteine und Annahmen des idealen 2D-Fachwerks
- Schritt 1: Kräftegleichgewicht an einem konkreten Knoten mit Zahlen
- Schritt 2: Das lineare Gleichungssystem (LGS) $\mathbf{A} \cdot \mathbf{s} = \mathbf{b}$ am 3-Knoten-Dreieck
- Statische Bestimmtheit, Überbestimmtheit und kinematische Mechanismen

---

### Ergebnis zuerst: Vom CAD-Entwurf zum Kräfteplan

<div class="columns">
<div class="two">

Ein **statisches Modell** beschreibt ein System im Ruhezustand ($\dot{\mathbf{x}} = \mathbf{0}$):

$$\sum_{i=1}^n \vec{F}_i = \vec{0}, \quad \sum_{j=1}^m \vec{M}_j = \vec{0}$$

- **Praxis:** Druckstäbe (rot) vs. Zugstäbe (blau).
- **Rechenziel:** Stabkräfte & grüne Lagerreaktionen.
- **Lernweg:** Vom Gleichgewicht am Knoten über Elementmatrizen zum LGS.

</div>
<div class="three">

![](./Screenshots/FachwerkIdeal2D_Screenshot.png)

</div>
</div>

> **Live-Ergebnis:** Farbcodierter Belastungsplan direkt aus Geometrie und Last.

---

### Bausteine & Annahmen des idealen 2D-Fachwerks

<div class="columns">
<div class="three">

![](./Diagramme/Fachwerk_Topologie_2D.svg)

</div>
<div class="two">

Ein **ideales Fachwerk** nutzt vier klare Modellannahmen (wichtig für das LGS):

- **Knoten ($N$ Gelenke):** Reibungsfreie Bolzen für alle äußeren Lastangriffe.
- **Stäbe ($M$ Elemente):** Gerade Elemente $S_1, S_2, S_3, S_4, S_5, S_6, S_7$ (nur Längskräfte, keine Biegung!).
- **Lager ($r$ Sperren):** **Festlager** ($R_{1x}, R_{1y}$), **Loslager** ($R_{3y}$); Last $F$ an Knoten 5; Regel $2N = M + r$.
- **Notation im Kurs:** Knoten zählen wir mit $N$ und Stäbe mit $M$ (so bleibt $k$ später für die Federsteifigkeit frei!).

</div>
</div>

---

### Schritt 1: Kräftegleichgewicht an einem Knoten

<div class="columns top">
<div class="two">

Wir schneiden Endknoten $K_3 = (2, 2)$ ($S_1: K_1\to K_3$, $S_2: K_2\to K_3$) frei; nach außen zeigen $-\vec{n}_1, -\vec{n}_2$ unter $45^\circ$, Last $F_{\text{ext}}$ mit $F_y = -10\,\text{kN}$ nach unten:

- **Actio = Reactio (Newton 3):** Stabkraft am anderen Ende dreht ihr Vorzeichen um.
- **Gleichgewicht ($\sum F_x = 0$, $\sum F_y = 0$):**
  - $-0{,}707\,S_1 + 0{,}707\,S_2 = 0 \implies S_1 = S_2$
  - $-0{,}707\,S_1 - 0{,}707\,S_2 - 10\,\text{kN} = 0$
  - $\implies S_1 = S_2 = -7{,}07\,\text{kN}$ (**Druck** $< 0$)

</div>
<div class="two">

![](./Diagramme/Knotengleichgewicht_2D_Zahlen.svg)

</div>
</div>

> **Merksatz:** Ein negatives Vorzeichen ($S_1 < 0$) bedeutet **Druck** (Stab stützt $K_3$), positives Vorzeichen bedeutet **Zug**!

---

### Schritt 2: Das LGS $\mathbf{A} \cdot \mathbf{s} = \mathbf{b}$ am 3-Knoten-Dreieck

Schreiben wir $\sum (S \cdot \vec{n}) = -\vec{F}_{\text{ext}}$ für das 3-Knoten-Dreieck ($K_1=(0,0)$ Festlager, $K_2=(4,0)$ Loslager, $K_3=(2,2)$ Last; $S_1: K_1\to K_3$, $S_2: K_2\to K_3$, $S_3: K_1\to K_2$), entsteht direkt ein konkretes $6 \times 6$-LGS:

$$\underbrace{\begin{pmatrix}
+\tfrac{1}{\sqrt{2}} & 0 & +1 & 1 & 0 & 0 \\
+\tfrac{1}{\sqrt{2}} & 0 & 0 & 0 & 1 & 0 \\
0 & -\tfrac{1}{\sqrt{2}} & -1 & 0 & 0 & 0 \\
0 & +\tfrac{1}{\sqrt{2}} & 0 & 0 & 0 & 1 \\
-\tfrac{1}{\sqrt{2}} & +\tfrac{1}{\sqrt{2}} & 0 & 0 & 0 & 0 \\
-\tfrac{1}{\sqrt{2}} & -\tfrac{1}{\sqrt{2}} & 0 & 0 & 0 & 0
\end{pmatrix}}_{\mathbf{A} \in \mathbb{R}^{6 \times 6} \text{ (Geometrie, unsymmetrisch!)}}
\cdot
\underbrace{\begin{pmatrix} S_1 \\ S_2 \\ S_3 \\ R_{1x} \\ R_{1y} \\ R_{2y} \end{pmatrix}}_{\mathbf{s} \text{ (Unbekannte)}}
=
\underbrace{\begin{pmatrix} 0 \\ 0 \\ 0 \\ 0 \\ 0 \\ +10\,\text{kN} \end{pmatrix}}_{\mathbf{b} = -\mathbf{f}_{\text{ext}}}$$

- **Vorzeichenflip & Lösung:** Startknoten erhält $+\vec{n}$, Endknoten $-\vec{n}$; da $\mathbf{A}$ unsymmetrisch ist, löst man per Gauß oder Lower-Upper-Zerlegung (LU) ([Anhang B](./Folien_Anhang_B_LGS_Algorithmen_und_Cholesky.md)).

---

<!-- _class: activity -->

### Frage: Statische Bestimmtheit & Lager-Falle

Prüfen Sie drei Fachwerk-Varianten ($2N$ Gleichungen vs. $M$ Stäbe + $r$ Lagerreaktionen):

| Szenario | Knoten $N$ | Stäbe $M$ | Lager $r$ | Gleichungen $2N$ vs. $M+r$ |
| :--- | :---: | :---: | :---: | :---: |
| **A: Standard-Dreieck** (Festlager + Loslager) | $3$ | $3$ | $3$ | $6 = 6$ |
| **B: Überkreuzte Halle** (+1 Diagonalstab) | $4$ | $6$ | $3$ | $8 < 9$ |
| **C: Dreieck ohne X-Sperre** (2 Loslager!) | $3$ | $3$ | $2$ | $6 > 5$ |

1. Welches Szenario führt zu einer **singulären Matrix** ($\det \mathbf{A} = 0$) und einem Mechanismus?
2. Warum liefert `A.Solve(b)` bei **Szenario B** keine eindeutige Kraftverteilung mehr?
3. Wie viele Stäbe braucht ein 5-Knoten-Auslegerkran (Aufgabe 1.2) bei $r = 3$ Lagern?

> **Aufgabe:** Diskutieren Sie zu zweit **3 Minuten** lang und begründen Sie mechanisch und algebraisch!

---

<!-- _class: solution -->

### Auflösung: Mechanismus, Bestimmtheit & Überbestimmtheit

1. **Szenario C (Unterbestimmt / Mechanismus, $M + r < 2N$):** Ohne horizontale Sperre rollt das gesamte Fachwerk widerstandslos weg. Die Matrix $\mathbf{A}$ besitzt nur Rang $5 < 6$ ($\det \mathbf{A} = 0$) – keine eindeutige Lösung möglich.
2. **Szenario B (Statisch überbestimmt, $M + r > 2N$):** Bei $9$ Unbekannten auf $8$ Gleichgewichtsgleichungen ist $\mathbf{A}$ rechteckig ($8 \times 9$). Ohne Stabsteifigkeiten gibt es **unendlich viele** mathematische Gleichgewichtslösungen!
3. **5-Knoten-Auslegerkran (Aufgabe 1.2):** Aus $2N = M + r$ folgt $2 \cdot 5 = M + 3 \implies M = 7$ Stäbe.
4. **Konsequenz für das Modell:** Um auch statisch überbestimmte Bauwerke (wie Kran- und Brücken-Fachwerke) eindeutig zu lösen, müssen wir die **elastische Dehnung** jedes Stabes berücksichtigen!
5. **Übergang zur FEM:** Genau das liefert die direkte Steifigkeitsmethode in Abschnitt 7.2.

> **Merksatz:** Das ideale Fachwerk ($\mathbf{A}\mathbf{s}=\mathbf{b}$) scheitert bei Überbestimmtheit – die **elastische FEM** in Abschnitt 7.2 löst jedes stabile System eindeutig!

---

![bg](./Illustrationen/Abschnitt_2.jpg)

## 7.2: Kinematik der Verformung & Elementsteifigkeit $\mathbf{K}_e$

Dieser Abschnitt umfasst die folgenden Inhalte:

- Vom idealen zum elastischen Fachwerk (Hooke'sches Gesetz)
- Schritt 1: Längenänderung $\Delta L$ durch Vektorprojektion auf die Stabachse
- Schritt 2: Von der Stabkraft $N$ zu 4 Knotenkräften (Vorzeichen verständlich hergeleitet)
- Schritt 3: Äußeres Produkt — Aufbau der $4 \times 4$-Elementsteifigkeitsmatrix $\mathbf{K}_e$
- Konkretes $45^\circ$-Zahlenbeispiel und 1:1-Umsetzung in `TrussElement.cs`

---

### Vom idealen zum elastischen Fachwerk (Hooke'sches Gesetz)

<div class="columns">
<div class="two">

Jeder Stab wirkt wie eine **lineare Feder** nach **Hooke**:

$$N = \underbrace{\frac{E \cdot A}{L}}_{k} \cdot \Delta L$$

- $E=210\,\text{GPa},\; A=10^{-4}\,\text{m}^2,\; L=2\,\text{m} \implies k=1{,}05\cdot 10^7\,\text{N/m}$
- **Gesucht:** **Knotenverschiebungen $\mathbf{u}$** ($N \equiv S$); großes $k$ hält $\Delta L$ klein.
- **Praxis-Analogie:** Großer Querschnitt $A$ und kurzes $L$ liefern hohe Steifigkeit $k$.

</div>
<div class="three">

![](./Screenshots/FachwerkElastisch2D_Screenshot.png)

</div>
</div>

> **Fazit:** $\mathbf{K}\mathbf{u}=\mathbf{f}$ löst auch statisch überbestimmte Bauwerke eindeutig!

---

### Schritt 1: Längenänderung durch Projektion auf die Stabachse

<div class="columns">
<div class="two">

Wie stark dehnt sich ein Stab ($L = 2{,}0\,\text{m}$) bei kleinen Verschiebungen $\vec{u}_i, \vec{u}_j$?

- **Projektion auf Stabachse $\vec{n}$:**
  $$\Delta L \approx \vec{n}^\top (\vec{u}_j - \vec{u}_i)$$
- **Axial ($u_{\text{par}} = 2\,\text{mm}$):** Wirkt $1:1$ direkt als $\Delta L = +2{,}000\,\text{mm}$ Dehnung.
- **Quer ($u_{\text{perp}} = 2\,\text{mm}$):** $\vec{n}^\top \vec{u}_{\text{perp}} = 0 \implies \approx 0{,}001\,\text{mm}$ (2. Ordnung).
- **Taylor-Beweis:** Siehe [Anhang A](./Folien_Anhang_A_FEM_Herleitungen_und_3D.md).

</div>
<div class="three">

![](./Diagramme/Stabdehnung_Projektion_Kontrast.svg)

</div>
</div>

---

### Schritt 2: Von der Stabkraft $N$ zu 4 Knotenkräften (Vorzeichen!)

<div class="columns top">
<div class="two">

Ein 2D-Stab hat vier Verschiebungen $\mathbf{u}_e = (u_{xi}, u_{yi}, u_{xj}, u_{yj})^\top$ und Richtung $\vec{n} = (\cos\alpha, \sin\alpha)^\top = (c, s)^\top$ *(wie $\vec{n}_1, \vec{n}_2$ in 7.1)*:

1. **Zugtest ($\Delta L > 0 \implies N > 0$):** Für Gleichgewicht am gedehnten Stab zieht $\mathbf{f}_i = -N\vec{n}$ an Knoten $i$ entgegen $\vec{n}$ und $\mathbf{f}_j = +N\vec{n}$ an Knoten $j$ entlang $\vec{n}$.
2. **Zeilenvektor $\mathbf{b}$:** $\Delta L = \begin{bmatrix} -c & -s & c & s \end{bmatrix} \mathbf{u}_e = \mathbf{b}\mathbf{u}_e$.
3. **Kraftvektor:** $\mathbf{f}_e = N \cdot \mathbf{b}^\top = \frac{E \cdot A}{L}\,\Delta L\,\mathbf{b}^\top$.

</div>
<div class="two">

![](./Diagramme/Stabkraefte_4DOF_Schema.svg)

</div>
</div>

> **Eselsbrücke:** „Endknoten $j$ minus Startknoten $i$“ bei $\Delta L$ und „Zug nach außen“ bei $\mathbf{f}_e$ ergeben denselben Vektor $\mathbf{b}$ *(äußere Kräfte auf den Stab — nach Newton 3 entgegengesetzt zu $+\vec{n}/-\vec{n}$ auf den Knoten in 7.1)*!

---

### Schritt 3: Äußeres Produkt — die $4 \times 4$-Elementmatrix $\mathbf{K}_e$

<div class="columns top">
<div class="two">

Setzt man $\Delta L = \mathbf{b}\mathbf{u}_e$ in $\mathbf{f}_e = \frac{E \cdot A}{L}\mathbf{b}^\top \Delta L$ ein, entsteht durch äußeres Produkt (`4×1` mal `1×4`) die Elementmatrix $\mathbf{K}_e$:

$$\mathbf{f}_e = \underbrace{\left(\frac{E \cdot A}{L} \mathbf{b}^\top \mathbf{b}\right)}_{\mathbf{K}_e \in \mathbb{R}^{4 \times 4}} \mathbf{u}_e$$

- **Blockstruktur mit dyadischem Produkt $\vec{n}\vec{n}^\top$:**
  $$\mathbf{K}_e = \frac{E \cdot A}{L} \begin{bmatrix} \vec{n}\vec{n}^\top & -\vec{n}\vec{n}^\top \\ -\vec{n}\vec{n}^\top & \vec{n}\vec{n}^\top \end{bmatrix}$$

</div>
<div class="two">

**Ausgeschriebene $4 \times 4$-Elementsteifigkeitsmatrix:**

$$\mathbf{K}_e = \frac{E \cdot A}{L} \begin{pmatrix}
 c^2 &  c s & -c^2 & -c s \\
 c s &  s^2 & -c s & -s^2 \\
-c^2 & -c s &  c^2 &  c s \\
-c s & -s^2 &  c s &  s^2
\end{pmatrix}$$

- **Symmetrie:** $\mathbf{K}_e = \mathbf{K}_e^\top$ (Basis für Cholesky!).
- **Rang 1:** Ein 1D-Stab liefert in 4 Koordinaten nur **1** axiale Federsteifigkeit.
- **Singularität frei schwebend:** Ohne Lagerung existiert für jede Verschiebung eine Nullmode.

</div>
</div>

> **Alternative FEM-Sicht:** Über die Transformationsmatrix folgt exakt dasselbe $\mathbf{K}_e = \mathbf{T}^\top \mathbf{k}_{\text{loc}} \mathbf{T}$ – siehe [Anhang A](./Folien_Anhang_A_FEM_Herleitungen_und_3D.md).

---

### Rechenprobe ($45^\circ$-Stab) & C#-Code in `TrussElement.cs`

<div class="columns top">
<div class="two">

Für einen $45^\circ$-Stab ($c = s = \frac{1}{\sqrt{2}}$) gilt $c^2 = c s = s^2 = 0{,}5$. Mit $k = \frac{E \cdot A}{L}$ (`YoungsModulus`, `Area`, `l`) lautet $\mathbf{K}_e$:

$$\mathbf{K}_e = k \begin{pmatrix}
+0{,}5 & +0{,}5 & -0{,}5 & -0{,}5 \\
+0{,}5 & +0{,}5 & -0{,}5 & -0{,}5 \\
-0{,}5 & -0{,}5 & +0{,}5 & +0{,}5 \\
-0{,}5 & -0{,}5 & +0{,}5 & +0{,}5
\end{pmatrix}$$

- **`Direction`:** Liefert `(c, s)` aus `Length`.

</div>
<div class="three">

```csharp
public Matrix<double> ComputeElementStiffnessMatrix()
{
    double l = Length;
    var (c, s) = Direction;
    double k = (YoungsModulus * Area) / l;

    var ke = DenseMatrix.OfArray(new double[,] {
        {  c * c * k,  c * s * k, -c * c * k, -c * s * k },
        {  c * s * k,  s * s * k, -c * s * k, -s * s * k },
        { -c * c * k, -c * s * k,  c * c * k,  c * s * k },
        { -c * s * k, -s * s * k,  c * s * k,  s * s * k }
    });
    return ke;
}
```

</div>
</div>

> **1:1-Deckung:** Vergleichen Sie jede einzelne Zeile und jedes Vorzeichen von `ke` in `TrussElement.cs` direkt mit der $4\times 4$-Formel – null Abstraktionslücke!

---

<!-- _class: activity -->

### Aufgabe: Stabsteifigkeit & Dehnung von Hand prüfen

Ein horizontaler Stahlstab eines 2D-Fachwerks ist links fest eingespannt ($u_{0x} = u_{0y} = 0$) und wird rechts am Knoten $1$ durch eine horizontale Zugkraft belastet:

| Parameter | Symbol | Zahlenwert (SI-Einheiten) |
| :--- | :---: | :--- |
| Elastizitätsmodul (Baustahl) | $E$ | $210\,\text{GPa} = 2{,}1 \cdot 10^{11}\,\text{N/m}^2$ |
| Querschnittsfläche | $A$ | $1{,}0\,\text{cm}^2 = 1{,}0 \cdot 10^{-4}\,\text{m}^2$ |
| Unverformte Stablänge | $L$ | $2{,}0\,\text{m}$ |
| Äußere Horizontalkraft | $F_x$ | $+31{,}5\,\text{kN} = +3{,}15 \cdot 10^4\,\text{N}$ |

1. Berechnen Sie die axiale Federsteifigkeit $k = \frac{E \cdot A}{L}$ in $\text{N/m}$.
2. Bestimmen Sie die horizontale Verschiebung $u_{1x} = F_x / k$ in Millimetern ($\text{mm}$).
3. Ist die Annahme kleiner Verschiebungen ($|\Delta L| \ll L$) für die Linearisierung erfüllt?

> **Aufgabe:** Rechnen Sie die drei Schritte **ohne Laptop** in **3 Minuten** durch!

---

<!-- _class: solution -->

### Auflösung: Steifigkeit $k$ und Knotenverschiebung $u_{1x}$

1. **Axiale Federsteifigkeit $k$:**
   $$k = \frac{E \cdot A}{L} = \frac{2{,}1 \cdot 10^{11}\,\text{N/m}^2 \cdot 1{,}0 \cdot 10^{-4}\,\text{m}^2}{2{,}0\,\text{m}} = \frac{2{,}1 \cdot 10^7\,\text{N}}{2{,}0\,\text{m}} = 1{,}05 \cdot 10^7\,\frac{\text{N}}{\text{m}}$$
2. **Knotenverschiebung $u_{1x}$:**
   $$u_{1x} = \frac{F_x}{k} = \frac{3{,}15 \cdot 10^4\,\text{N}}{1{,}05 \cdot 10^7\,\text{N/m}} = 3{,}0 \cdot 10^{-3}\,\text{m} = 3{,}0\,\text{mm}$$
3. **Prüfung der Linearisierung:** Mit $\Delta L / L = 0{,}15\,\%$ gilt $|\Delta\vec{u}| \ll L$; dieses Prinzip prüft `TestSingleBarTension()` ($20\,\text{kN} \to 2\,\text{mm}$), ein analoges Zahlenbeispiel prüft **Quiz 03**!
4. **Lagerkraft-Probe:** Die Stabnormalkraft $N_e = k \cdot \Delta L = +31{,}5\,\text{kN}$ (Zug) steht im exakten Gleichgewicht mit der Gegenkraft $-31{,}5\,\text{kN}$ an der Wand.

> **Merksatz:** Zehnerpotenzfehler bei $\text{cm}^2 \to \text{m}^2$ ($10^{-4}$) oder $\text{kN} \to \text{N}$ ($10^3$) sind in FEM-Programmen Fehlerursache Nummer 1!

---

![bg](./Illustrationen/Abschnitt_3.jpg)

## 7.3: Globales System, Blockpartitionierung & Cholesky

Dieser Abschnitt umfasst die folgenden Inhalte:

- Schritt 4: Assemblierung (*Scatter-Add*) der globalen Steifigkeitsmatrix $\mathbf{K}$
- Der Code der Assemblierung in `GlobalStiffnessMatrix.cs`
- Starrkörpermoden & Kontrast: Warum Penalty-Hacks scheitern und Blockpartitionierung gewinnt
- Zweischritt-Lösung per Cholesky auf $\mathbf{K}_{ff}$ und Auflagerreaktionen $\mathbf{f}_p$
- Post-Processing: Normalkräfte $N_e$, Euler-Knicknachweis und Gleichgewichtsinvariante

---

### Schritt 4: Assemblierung (Scatter-Add) zur Gesamtmatrix $\mathbf{K}$

<div class="columns">
<div class="two">

Wie verschmelzen Elementmatrizen $\mathbf{K}_{e1}, \mathbf{K}_{e2}$ ($\mathbf{K}_e$) zur Gesamtmatrix $\mathbf{K} \in \mathbb{R}^{2N \times 2N}$?

- **Freiheitsgrad (DOF)-Mapping:** `DofX = 2*Id`, `DofY = 2*Id+1` (`[0,1]`, `[2,3]`, `[4,5]`).
- **Scatter-Add (`+=`):** An Knoten 1 addieren sich $k_1 = 150$ und $k_2 = 250$ zu **`150 + 250 = 400`** *(1D-X-Blöcke)*.
- **Wichtig:** Ohne Lager bleibt $\mathbf{K}$ noch **singulär**!

</div>
<div class="three">

![](./Diagramme/Assemblierung_DOF_Mapping.svg)

</div>
</div>

---

### Der Code der Assemblierung (`GlobalStiffnessMatrix.cs`) *(fertig in der Vorlage)*

Jeder Knoten besitzt einen globalen Freiheitsgrad (`Node.DofX`, `Node.DofY`), den `AssembleGlobalMatrix()` direkt aufsummiert (`TotalDofs` $= 2N$):

```csharp
public Matrix<double> AssembleGlobalMatrix()
{
    var kGlobal = new DenseMatrix(TotalDofs, TotalDofs); // N Knoten -> 2*N Freiheitsgrade

    foreach (var elem in Elements)
    {
        var ke = elem.ComputeElementStiffnessMatrix(); // 4x4 Elementmatrix K_e
        int[] dofs = { elem.Node1.DofX, elem.Node1.DofY, elem.Node2.DofX, elem.Node2.DofY };

        for (int r = 0; r < 4; r++)
            for (int c = 0; c < 4; c++)
                kGlobal[dofs[r], dofs[c]] += ke[r, c]; // Scatter-Add am gemeinsamen Knoten!
    }
    return kGlobal;
}
```

- **Achtung:** Überschreiben (`=`) statt Addieren (`+=`) löscht alle vorherigen Stäbe am gemeinsamen Knoten!

---

### Starrkörpermoden & Kontrast: Penalty-Hack vs. Blockpartitionierung

Ohne Lager besitzt $\mathbf{K}$ **3 Starrkörpermoden** ($\Delta x, \Delta y, \Delta\varphi$). Die Partitionierung trennt freie ($f$ = *free*) von gesperrten ($p$ = *prescribed* / vorgeschrieben) DOFs ($\mathbf{K}_{ff}, \mathbf{K}_{fp}, \mathbf{K}_{pf}, \mathbf{K}_{pp}, \mathbf{u}_f, \mathbf{u}_p, \mathbf{f}_f, \mathbf{f}_p$):

![](./Diagramme/LGS_Partitionierung_Kontrast.svg)

---

### Zweischritt-Lösung: Cholesky auf $\mathbf{K}_{ff}$ & Lagerreaktionen $\mathbf{f}_p$

<div class="columns top">
<div class="three">

Wegen starrer Lager ($\mathbf{u}_p = \mathbf{0}$) entfällt $\mathbf{K}_{fp}\mathbf{u}_p$ *(deutsch oft $B \equiv f$ „beweglich“, $A \equiv p$ „Auflager“)*:

1. **Verschiebungen:** $\mathbf{K}_{ff}\mathbf{u}_f = \mathbf{f}_f$ (`uf`)
   - $\mathbf{K}_{ff}$ ist **symmetrisch positiv definit (SPD)** $\implies$ **Cholesky** $\mathbf{K}_{ff} = \mathbf{L}\mathbf{L}^\top$.
   - $\mathcal{O}(\frac{1}{3}n^3)$ (**2× schneller** als LU; $n = 300 \implies 9\cdot 10^6$ vs. $18\cdot 10^6$ FLOPs); einmaliges $\mathbf{L}$ spart bei Lastserien.
2. **Auflagerkräfte:** $\mathbf{f}_p = \mathbf{K}_{pf}\mathbf{u}_f$ (`fp` exakt aus den berechneten Knotenverschiebungen).
3. **Vertiefung:** $3\times 3$-Zahlenbeispiel und Konditionszahl $\kappa(\mathbf{K})$ in [Anhang B](./Folien_Anhang_B_LGS_Algorithmen_und_Cholesky.md).

</div>
<div class="two">

```csharp
// 1. K_ff = L * L^T -> u_f
var uf = kff.Cholesky().Solve(ff);

// 2. Exakte Lagerkräfte f_p
var fp = kpf.Multiply(uf);
```

| Merkmal | LU | Cholesky |
| :--- | :---: | :---: |
| Matrix-Typ | Beliebig | **SPD** |
| Aufwand | $\frac{2}{3}n^3$ | **$\frac{1}{3}n^3$** |
| Speicher | $L, U$ | **Nur $L$** |
| Stabilitätscheck | Nein | **Ja (Radikand)** |

</div>
</div>

---

### Post-Processing: Normalkräfte $N_e$, Euler-Knickung & Gleichgewicht

<div class="columns">
<div class="two">

Aus den Verschiebungen $\mathbf{u}_f$ (alle $\vec{u}_i, \vec{u}_j$) folgen drei zentrale Nachweise:

1. **Stabnormalkraft $N_e$:** $N_e = \frac{E \cdot A}{L}\,\Delta L = \frac{E \cdot A}{L}\,\vec{n}^\top(\vec{u}_j - \vec{u}_i)$ *(Zug $N_e > 0$: $\sigma_e = N_e / A \le R_{p02}$, z. B. $235\,\text{MPa}$)*
2. **Euler-Knicklast:** $N_{\text{knick}} = \frac{\pi^2 E I}{L^2}$, $I = \frac{\pi}{64}(D^4-(D-2t)^4)$ *(Rohr $80\times 5\,\text{mm}, L=3\,\text{m} \implies 191{,}6\,\text{kN}$; Kranlast $\ge 100\,\text{kN} \implies |N_{\max}| \ge 200\,\text{kN}$!)*
3. **Invariante:** $\|\sum \vec{F}_{\text{ext}} + \sum \vec{F}_{\text{Lager}}\| < 10^{-8}\,\text{N}$.

</div>
<div class="two">

![](./Diagramme/Normalkraft_und_Knickung_Schema.svg)

</div>
</div>

> **Showcase-Tipp:** Prüfen Sie die Gleichgewichtssumme in Track A & B in jedem Zeitschritt automatisiert!

---

<!-- _class: activity -->

### Frage: Bug-Hunt bei Lagerung & Penalty-Methode

Ein Kommilitone hat in seinem Solver testweise zwei Änderungen vorgenommen und beobachtet Abstürze sowie stark verfälschte Lagerkräfte:

```csharp
// Stelle 1 (Dreiecksträger mit Knoten 0 bei (0,0) und Knoten 1 bei (4,0)):
// model.FixDof(n1.DofX);  // <-- testweise auskommentiert!
model.FixDof(n1.DofY);
model.FixDof(n2.DofY);

// Stelle 2 (Eigener Randbedingungs-Versuch anstelle von Partition()):
kGlobal[dof, dof] += 1.0e19; // Penalty ~10^12 * k statt K_ff und K_pf zu extrahieren
```

1. Warum wirft `kff.Cholesky()` bei **Stelle 1** eine Exception? Welche Starrkörpermode entsteht?
2. Warum verrauscht **Stelle 2** (Penalty-Trick) die Verschiebungen und Lagerkräfte $\mathbf{f}_p$?
3. Was passiert bei einem Zeilen-Hack `kGlobal[dof, *] = 0` und `kGlobal[dof, dof] = 1` mit Cholesky?

> **Aufgabe:** Analysieren Sie alle drei Fragen in **3 Minuten** zu zweit (direkte Vorbereitung auf Aufgabe 1.3!).

---

<!-- _class: solution -->

### Auflösung: Starrkörper-Modus & Symmetrie-Verlust

1. **Stelle 1 (Horizontale Starrkörpermode):** Mit nur zwei Y-Sperren fehlt jegliche horizontale Festhaltung. Das gesamte Dreieck gleitet starr in $X$-Richtung ($\Delta L = 0$, Formänderungsenergie $0$), sodass $\mathbf{K}_{ff}$ einen Null-Eigenwert hat ($\det \mathbf{K}_{ff} = 0$) und nicht mehr SPD ist (`ArgumentException` in `Math.NET`).
2. **Stelle 2 (Penalty-Konditionierung):** Die riesigen $10^{19}$-Einträge ($\sim 10^{12}\cdot k$) neben $k \approx 10^7$ treiben die Konditionszahl $\kappa(\mathbf{K}) \sim 10^{12}$ hoch und erzeugen **Stellenauslöschung** bei den kleinen Verschiebungen in 64-Bit-Gleitkommaarithmetik.
3. **Zeilen-Überschreiben:** Nullt man nur Zeile `dof` ohne die zugehörige Spalte zu eliminieren, wird $\mathbf{K} \neq \mathbf{K}^\top$ **unsymmetrisch** – die Cholesky-Faktorisierung bricht sofort ab!
4. **Konsequenz:** Immer über `free`- und `prescribed`-Indexmengen exakt in $\mathbf{K}_{ff}$ und $\mathbf{K}_{pf}$ partitionieren.
5. **Übungstest (`Aufgabe 1.3`):** `CholeskySolver.Solve()` fängt die `Math.NET`-Exception sauber ab und meldet den kinematischen Mechanismus explizit an die Anwendung weiter.

> **Merksatz:** Submatrix-Partitionierung schützt Symmetrie und Konditionszahl gleichermaßen!

---

![bg](./Illustrationen/Abschnitt_4.jpg)

## 7.4: Erweiterung auf 3D & Nichtlineare Gleichungssysteme

Dieser Abschnitt umfasst die folgenden Inhalte:

- Dimensionsunabhängige FEM: Vom 2D- ($4\times 4$) zum 3D-Stab ($6\times 6$)
- 3D-Kräftegleichgewicht am Raumknoten ($3N$ Freiheitsgrade)
- Brücke zu Termin 05: Wenn $\mathbf{K}\mathbf{u} = \mathbf{f}$ nichtlinear wird (Inverse Kinematik (IK) via Newton-Raphson)
- Verfahrens-Überblick: Wann nutze ich LU, Cholesky oder Newton-Raphson?

---

### Dimensionsunabhängige FEM: Vom 2D- ($4\times 4$) zum 3D-Stab ($6\times 6$)

<div class="columns">
<div class="two">

3D-Erweiterung über Raumvektor $\vec{n} = (c_x, c_y, c_z)^\top$:

| Kennwert | 2D | 3D |
| :--- | :---: | :---: |
| DOFs / Knoten | $2$ | **$3$:** $u_x, u_y, u_z$ |
| Starrkörpermoden | $3$ | **$6$:** $3\,\text{T}, 3\,\text{R}$ |
| Matrix $\mathbf{K}_e$ | $4 \times 4$ | **$6 \times 6$** |
| System $\mathbf{K}$ | $2N \times 2N$ | **$3N \times 3N$** |

</div>
<div class="three">

![](./Screenshots/FachwerkElastisch3D_Screenshot.png)

</div>
</div>

> **Skalierungsprinzip:** Der 3D-Stab nutzt exakt dasselbe dyadische Produkt $\frac{E\cdot A}{L}\vec{n}\vec{n}^\top$, nur mit 3D-Vektor $\vec{n} \in \mathbb{R}^3$!

---

### 3D-Kräftegleichgewicht am Raumknoten

<div class="columns">
<div class="three">

An jedem Knoten $i$ stehen für die Stäbe $j = 1, 2, 3$ nun **drei** Gleichgewichtsbedingungen in $x, y, z$ (Kräfte $N_1, N_2, N_3$ bzw. $N_j$ und Richtungen $\vec{n}_1, \vec{n}_2, \vec{n}_3$):

$$\sum N_j \cdot \vec{n}_j + \vec{F}_{\text{ext}} = \vec{0}$$

$$\begin{bmatrix} \vec{n}_1 & \vec{n}_2 & \vec{n}_3 \end{bmatrix} \begin{pmatrix} N_1 \\ N_2 \\ N_3 \end{pmatrix} = -\vec{F}_{\text{ext}}$$

</div>
<div class="two">

![](./Diagramme/Kraeftegleichgewicht_3D.svg)

</div>
</div>

> **Mindestlagerung 3D & Dimension:** Ein räumliches Fachwerk (Abzählkriterium 3·N = M + r, jede Elementmatrix besitzt die Dimension 6×6) erfordert mindestens **6** Auflagerreaktionen in nicht-kollinearen Richtungen, sonst bleibt eine Drehachse im Raum frei ([Anhang A](./Folien_Anhang_A_FEM_Herleitungen_und_3D.md)).

---

### Brücke zu T05: Wenn $\mathbf{K}\mathbf{u} = \mathbf{f}$ nichtlinear wird (Newton-Raphson)

<div class="columns top">
<div class="two">

In **Termin 05** berechneten wir die SCARA-Vorwärtskinematik ($L_1, L_2$, Winkel $\theta_1, \theta_2$):

$$x = L_1\cos\theta_1 + L_2\cos(\theta_1+\theta_2)$$
$$z = -\big(L_1\sin\theta_1 + L_2\sin(\theta_1+\theta_2)\big)$$

- **Residuum zu $\mathbf{p}_{\text{soll}}$:** $\mathbf{r}(\boldsymbol{\theta}) = (x, z)^\top - \mathbf{p}_{\text{soll}} = \mathbf{0}$.
- **Newton-Schritt:** Analog zu 1D ($f'\delta = -f$) löst $\mathbf{J}(\boldsymbol{\theta}) \cdot \boldsymbol{\delta} = -\mathbf{r}(\boldsymbol{\theta})$ nach $\boldsymbol{\delta} = (\Delta\theta_1, \Delta\theta_2)^\top$.
- **Konvergenz:** Abseits von Singularitäten sinkt $\|\mathbf{r}\|_2$ in 4–6 Schritten unter $10^{-6}\,\text{m}$.

</div>
<div class="two">

![](./Diagramme/Newton_Raphson_SCARA_IK.svg)

</div>
</div>

> **Kreis geschlossen:** Newton-Raphson ersetzt ein nichtlineares System schrittweise durch lineare Tangenten-LGS!

---

### Jacobi-Matrix $\mathbf{J}$, Singularität & Damped Least Squares (DLS)

<div class="columns top">
<div class="three">

Die **Jacobi-Matrix $\mathbf{J}$** sammelt alle partiellen Ableitungen des TCP $(x, z)$ nach $(\theta_1, \theta_2)$ als lokale Tangente:

$$\mathbf{J}(\boldsymbol{\theta}) = \begin{pmatrix} \frac{\partial x}{\partial \theta_1} & \frac{\partial x}{\partial \theta_2} \\ \frac{\partial z}{\partial \theta_1} & \frac{\partial z}{\partial \theta_2} \end{pmatrix}, \quad \det\mathbf{J} = -L_1 L_2 \sin\theta_2$$

- **Singularität ($\theta_2 = 0^\circ / 180^\circ$):** $\det\mathbf{J} = 0 \implies$ reine Newton-Schritte explodieren!
- **Rettung (DLS):** $\lambda > 0 \implies \big(\mathbf{J}^\top\mathbf{J} + \lambda^2\mathbf{I}\big)\boldsymbol{\delta} = -\mathbf{J}^\top\mathbf{r}$ ist SPD.
- **Einheiten (T05):** Winkel in Radiant ([Anhang C](./Folien_Anhang_C_Nichtlineare_LGS_Newton_Raphson.md)).

</div>
<div class="two">

```csharp
// Normalfall vs. Singularitätsschutz (DLS)
// J(theta_1, theta_2) mit L_1, L_2 und det(J) = -L_1 * L_2 * sin(theta_2)
var delta = Math.Abs(J.Determinant()) > 1e-3
    ? J.Solve(-r)
    : (J.TransposeThisAndMultiply(J)
       + lambda * lambda * DenseMatrix.CreateIdentity(2))
      .Cholesky().Solve(-J.TransposeThisAndMultiply(r));
```

- **Cholesky im IK-Loop:** Selbst am Arbeitsraum-Rand bleibt das gedämpfte System positiv definit.
- **Dämpfung ($\lambda = 0{,}05$):** Hält die Schrittweite $\boldsymbol{\delta}$ auch exakt auf $\det\mathbf{J} = 0$ beschränkt.

</div>
</div>

> **Merksatz:** Damped Least Squares (DLS) verwandelt eine singuläre $\mathbf{J}$ in ein garantiert lösbares SPD-System!

---

### Cholesky vs. LU vs. Newton-Raphson im Verfahrens-Überblick

Welcher numerische Löser passt zu welcher Aufgabenstellung?

| Problemklasse | Beispiel | Matrix-Eigenschaft | Bester Löser | Besonderheit |
| :--- | :--- | :--- | :--- | :--- |
| **Ideales Fachwerk** | $\mathbf{A}\mathbf{s} = \mathbf{b}$ (7.1) | Regulär, **unsymmetrisch** | **LU** (`A.Solve(b)`) | $\mathcal{O}(\frac{2}{3}n^3)$, Pivotisierung |
| **Elastische FEM** | $\mathbf{K}_{ff}\mathbf{u}_f = \mathbf{f}_f$ (7.3) | **SPD** (symm. pos. def.) | **Cholesky** (`kff.Cholesky()`) | $\mathcal{O}(\frac{1}{3}n_f^3)$, prüft Stabilität |
| **Große Netze** | $n_f > 10^5$ DOFs | SPD, dünn besetzt | **Sparse Cholesky / CG** | Konjugierte Gradienten (CG) |
| **Nichtlinear** | **SCARA-IK**, große Seile | Abhängig von $\boldsymbol{\theta}, \mathbf{u}$ | **Newton-Raphson** ($\mathbf{J}$) | $\mathbf{J}\boldsymbol{\delta} = -\mathbf{r}$ iterativ |

> **Merksatz:** Einmaliges Faktorisieren ($\mathbf{L}$) spart bei **Wanderlasten (Track A & B)** Zeit, weil $\mathbf{L}$ für alle Lastpositionen wiederverwendet wird!

---

<!-- _class: activity -->

### Frage: Solver-Wahl & SCARA-Singularität

Ordnen Sie den drei praxisnahen Problemstellungen aus Termin 05 und Termin 07 jeweils den passenden Gleichungslöser zu und prüfen Sie die numerischen Grenzbereiche:

1. **Elastischer 3D-Portalkran ($120$ Stäbe, wandernde Last $\mathbf{f}_f(t)$):**  
   Welcher Algorithmus (**LU**, **Cholesky** oder **Newton-Raphson**) ist hier optimal – und wie oft muss $\mathbf{K}_{ff}$ faktorisiert werden, solange kein Stab bricht?
2. **Ideales 2D-Dreieck ($\mathbf{A}\mathbf{s} = \mathbf{b}$, $6\times 6$, unsymmetrisch):**  
   Warum lässt sich hier `Cholesky()` nicht einsetzen, und welches Verfahren nutzt `A.Solve(b)` stattdessen?
3. **SCARA-Roboterarm im Grenzbereich ($\theta_2 = 0^\circ$, gestreckt):**  
   Was passiert geometrisch und algebraisch mit dem Newton-Schritt $\mathbf{J}\boldsymbol{\delta} = -\mathbf{r}$ bei radialen Zielpunkten außerhalb der Reichweite?

> **Aufgabe:** Diskutieren und begründen Sie alle drei Fälle in **3 Minuten** mit Ihrem Team-Partner *(prüfen Sie dabei Symmetrie, Rechenzeit und Singularität)*!

---

<!-- _class: solution -->

### Auflösung: Passender Löser, Multi-Load-Case & Singularität

1. **3D-Portalkran (Elastische FEM):** Da $\mathbf{K}_{ff}$ symmetrisch positiv definit (SPD) ist, gewinnt **Cholesky** ($2\times$ schneller als LU, prüft Stabilität). Solange kein Stab bricht, genügt **eine einzige** Zerlegung $\mathbf{K}_{ff} = \mathbf{L}\mathbf{L}^\top$ für alle Lastpositionen – danach kosten $100$ Wanderlasten nur noch Vorwärts-/Rückwärtseinsetzen mit $\mathcal{O}(n_f^2)$!
2. **Ideales 2D-Dreieck ($\mathbf{A}\mathbf{s}=\mathbf{b}$):** Da die Geometriematrix $\mathbf{A}$ nicht symmetrisch ist, scheitert Cholesky; `A.Solve(b)` verwendet die **LU-Zerlegung** mit partieller Pivotisierung ($\mathbf{P}\mathbf{A}=\mathbf{L}\mathbf{U}$).
3. **SCARA-Singularität ($\theta_2 = 0^\circ$ oder $180^\circ$):** Bei gestrecktem bzw. komplett eingefaltetem Arm werden die Spalten der Jacobi-Matrix $\mathbf{J}$ kollinear ($\det\mathbf{J} = -L_1 L_2 \sin\theta_2 = 0$). *Damped Least Squares* $(\mathbf{J}^\top\mathbf{J}+\lambda^2\mathbf{I})\boldsymbol{\delta} = -\mathbf{J}^\top\mathbf{r}$ stabilisiert die Iteration auch am Rand des Arbeitsraums ([Anhang C](./Folien_Anhang_C_Nichtlineare_LGS_Newton_Raphson.md)).
4. **Praxisregel für `TrussFemSolver`:** Prüfen Sie vor dem Löseraufruf stets Symmetrie, Matrixstruktur und ob sich die Zerlegung $\mathbf{L}$ cachen lässt.

> **Merksatz:** Die Struktur der Matrix ($\mathbf{A}$ vs. SPD $\mathbf{K}_{ff}$ vs. nichtlinear $\mathbf{r}$) diktiert immer die Wahl des Lösers – und entscheidet über Faktorisierungs-Caching sowie Konvergenz!

---

![bg](./Illustrationen/Abschnitt_5.jpg)

## 7.5: C#-Umsetzung in `TrussFemSolver` & Verheiratung mit T03

Dieser Abschnitt umfasst die folgenden Inhalte:

- Saubere Software-Architektur der Übungsvorlage (`TrussFemSolver.sln`)
- Blockpartitionierung in C# (`GlobalStiffnessMatrix.Partition`)
- Cholesky-Lösung, Fehlerfang und Gleichgewichtscheck (`CholeskySolver.Solve`)
- Verheiratung mit Termin 03: Canvas-Koordinaten, Einheiten und Verformungsüberhöhung

---

### Software-Architektur der Vorlage (`TrussFemSolver.sln`)

<div class="columns">
<div class="two">

Strikte Trennung von **FEM-Kern** (`Fem/`) und UI:

- **`Node` & `TrussElement`:** `DofX`, `DofY`, $\mathbf{K}_e$, Stabkraft.
- **`GlobalStiffnessMatrix`:** Assemblierung & Blöcke (`Kff`, `Kpf`, `Ff`).
- **`CholeskySolver` & `FemSolution`:** Lösen $\mathbf{u}_f$, $\mathbf{f}_p$ + Check.
- **Übung:** `TrussFemSolver.sln` (nicht `Beispiele/`).

</div>
<div class="three">

![](./Diagramme/TrussFemSolver_Architektur.svg)

</div>
</div>

---

### Blockpartitionierung (`Partition()`) *(fertig in der Vorlage)*

<div class="columns top">
<div class="two">

So trennt `Partition()` in `GlobalStiffnessMatrix.cs` die Gesamtmatrix `kGlobal` sauber auf:

- **`prescribed` & `free`:** Sortierte Indizes der gesperrten (`FixedDofs`) und freien DOFs (`TotalDofs`).
- **`kff` & `ff`:** Submatrix $\mathbf{K}_{ff}$ und Lasten `ExternalForces` (`i`, `j`).
- **`kpf`:** Koppelblock $\mathbf{K}_{pf}$ für die Auflagerkräfte.

</div>
<div class="three">

```csharp
var prescribed = FixedDofs.OrderBy(d => d).ToArray();
var free = Enumerable.Range(0, TotalDofs)
                     .Except(FixedDofs).OrderBy(d => d).ToArray();

var kGlobal = AssembleGlobalMatrix();
var kff = new DenseMatrix(free.Length, free.Length);
var ff  = new DenseVector(free.Length);
for (int i = 0; i < free.Length; i++) {
    ff[i] = ExternalForces[free[i]];
    for (int j = 0; j < free.Length; j++)
        kff[i, j] = kGlobal[free[i], free[j]];
}
var kpf = new DenseMatrix(prescribed.Length, free.Length);
for (int i = 0; i < prescribed.Length; i++)
    for (int j = 0; j < free.Length; j++)
        kpf[i, j] = kGlobal[prescribed[i], free[j]];
```

</div>
</div>

> **Sauberkeit zahlt sich aus:** Kein einziger Penalty-Wert verunreinigt `kff` – volle Symmetrie bleibt bitgenau erhalten!

---

### Cholesky-Lösung & Gleichgewicht (`Solve()`) *(fertig in der Vorlage)*

In `CholeskySolver.Solve(model)` folgen auf `model.Partition()` exakt drei Schritte – inklusive Absicherung gegen einen kinematischen Mechanismus (`try / catch`):

```csharp
var (freeDofs, prescribedDofs, kff, kpf, ff) = model.Partition();

Vector<double> uf;
try {
    uf = kff.Cholesky().Solve(ff); // K_ff = L * L^T
} catch (Exception ex) {           // Falls K_ff nicht positiv definit (z. B. Aufgabe 1.3 / Stabbruch!)
    throw new InvalidOperationException("Tragwerk kinematisch instabil (Mechanismus)!", ex);
}

var uGlobal = new DenseVector(model.TotalDofs);
for (int i = 0; i < freeDofs.Length; i++) uGlobal[freeDofs[i]] = uf[i]; // u_p bleibt 0

Vector<double> fp = kpf.Multiply(uf); // Exakte Auflagerkräfte f_p = K_pf * u_f
// Danach: Elementkräfte N_e berechnen & |SumFx|, |SumFy| < 1e-8 N in FemSolution prüfen!
```

- **Track-B-Brücke:** Reißt bei Fahrzeug-Überfahrt ein zentraler Stab, fangen Sie diese Exception ab und lösen die **Einsturz-Animation** aus (`TriggerBridgeCollapse()`).

---

### Verheiratung mit Termin 03: JSON-Schnittstelle, Einheiten & Überhöhung

<div class="columns top">
<div class="two">

Vom T03-Canvas in den FEM-Solver:

- **JSON (`T03TrussImporter`):** `Id` $1 \dots N \to 0 \dots N-1$; `IsFixedSupport`/`IsRollerSupport` $\to$ `FixDof`.
- **Einheiten:** Lasten $\text{kN} \to \text{N}$ ($\cdot 1000$); $E = 210\,\text{GPa}, A = 10^{-4}\,\text{m}^2$ ergänzen.
- **Überhöhung:** $+Y$ oben $\to$ `ToScreen`; $\vec{p}_{\text{vis}} = \vec{p}_i + \alpha_{\text{scale}} \cdot \vec{u}_i$ ($u_f, f_p, N_e$).
- **Farbcode:** Zug ($N_e > 0$) blau, Druck ($N_e < 0$) rot, Last rot, Lager grün.

</div>
<div class="two">

![](./Diagramme/T03_Canvas_T07_FEM_Pipeline.svg)

</div>
</div>

> **Showcase-Check:** Prüfen Sie nach dem Spiegeln von $Y$, dass alle grünen Auflagerpfeile in die physikalisch richtige Richtung zeigen!

---

<!-- _class: summary -->

# Zusammenfassung Kapitel 7

- **Statisches Gleichgewicht:** Ein System ruht, wenn $\sum \vec{F} = \vec{0}$ und $\sum \vec{M} = \vec{0}$ gelten; im idealen Fachwerk ($\mathbf{A}\mathbf{s}=\mathbf{b}$) scheitern wir bei Überbestimmtheit ($M+r > 2N$).
- **Kinematik & Elementsteifigkeit:** Projektion $\Delta L \approx \vec{n}^\top(\vec{u}_j - \vec{u}_i)$ und Hooke'sches Gesetz ($N = \frac{E \cdot A}{L}\Delta L$) ergeben die symmetrische $4\times 4$-Matrix $\mathbf{K}_e = \frac{E \cdot A}{L}\mathbf{b}^\top\mathbf{b}$.
- **Assemblierung & Blockpartitionierung:** *Scatter-Add* (`+=`) baut $\mathbf{K}$ auf; saubere $f/p$-Partitionierung erhält die SPD-Eigenschaft von $\mathbf{K}_{ff}$ für Cholesky ($\mathbf{L}\mathbf{L}^\top$, $\frac{1}{3}n^3$) und liefert Lagerkräfte $\mathbf{f}_p = \mathbf{K}_{pf}\mathbf{u}_f$.
- **3D & Nichtlineare Systeme:** Das Blockschema $\vec{n}\vec{n}^\top$ skaliert nahtlos auf $6\times 6$; nichtlineare Probleme (SCARA-IK) lösen wir iterativ mit Newton-Raphson ($\mathbf{J}\boldsymbol{\delta} = -\mathbf{r}$).
- **Verheiratung mit T03:** `TrussFemSolver.sln` rechnet rein in SI-Einheiten und koppelt Ergebnisse über `FemSolution` mit überhöhten Verformungen und Farbcodes an den WPF-Canvas.

---

<!-- _class: appendix -->

### Vertiefung im Selbststudium: Anhänge A–C

Vertiefende Herleitungen, Zahlenbeispiele und C#-Code finden Sie in drei optionalen Anhängen:

<div class="columns">
<div class="two">

- **[Anhang A: FEM-Herleitungen & 3D](./Folien_Anhang_A_FEM_Herleitungen_und_3D.md)**  
  Taylor-Reihe, Energie $\Pi(\mathbf{u})$, Transformation $\mathbf{T}^\top\mathbf{k}_{\text{loc}}\mathbf{T}$, $6\times 6$-Matrix und alle 4 Euler-Knickfälle.
- **[Anhang B: LGS & Cholesky im Detail](./Folien_Anhang_B_LGS_Algorithmen_und_Cholesky.md)**  
  Gauß & LU ($3\times 3$), Cholesky $L_{jj}$, Sparse-Netze (Cuthill-McKee), Jacobi, CG & Kondition $\kappa$.
- **[Anhang C: Nichtlineare LGS & Newton](./Folien_Anhang_C_Nichtlineare_LGS_Newton_Raphson.md)**  
  SCARA-IK aus T05, analytische Jacobi-Matrix $\mathbf{J}$, Singularitätsschutz & `Math.NET`-Code.

</div>
<div class="two">

![](./Diagramme/Anhang_Uebersicht_T07.svg)

</div>
</div>

---

<!-- _class: outlook -->

### Ausblick: Vom Gleichgewicht zur Bewegung (Termin 08)

Mit der FEM-Steifigkeitsmatrix $\mathbf{K}\mathbf{u} = \mathbf{f}$ und der Cholesky-Zerlegung beherrschen wir nun das **zeitunabhängige statische Gleichgewicht** ($\sum \vec{F} = \mathbf{0}$):

- **Wo Statik endet:** Sobald Antriebskräfte, Massenträgheit und Dämpfung wirken ($\sum \vec{F} = m \cdot \ddot{\mathbf{x}} \neq \mathbf{0}$), verändert sich der Zustand kontinuierlich über die Zeit $t$.
- **Nächster Schritt (Termin 08):** Wir steigen ein in **kontinuierliche gewöhnliche Differentialgleichungen (ODEs)** im Zustandsraum, modulare `ISFunction`-Bausteine, **Runge-Kutta 4 (RK4)** und geschlossene PID-Regelkreise mit Anti-Windup!

```csharp
// T07 Statik (heute):         uf = kff.Cholesky().Solve(ff); // sum(F) = 0, zeitunabhängig
// T08 Dynamik (nächste Woche): x = rk4.Step(t, x, dt);        // dx/dt = f(t, x, u), m * x'' = sum(F)
```

> **Showcase-Fokus (T08):** Vorführung von Portalkran (Track A) / Bridge Constructor (Track B) inkl. Live-Stabbruch-Stresstest auf `K_ff`!

---

<!-- _class: homework -->

### Hausübung Termin 07: Statik, FEM & Cholesky

**Stufe 1 (Basisaufgabe `1.1`–`1.4` auf `TrussFemSolver.sln`):** Stabnormalkraft (`ComputeNormalForce`) + Canvas-Pfeile/-Lager, 5-Knoten-Auslegerkran, Singularitäts-Test & `dotnet test` ([Aufgabenblatt 07](../Uebung/Aufgabenblatt.md)) $\to$ **Stufe 2 (Vertiefung im Wahlmodell – Track A ODER Track B, 10 Pkt.):**

<div class="columns">
<div class="two">

#### Stufe 2 – Track A: Portalkran-FEM (Industrie)
- **T03-Brücke:** 2D-WPF-Canvas & JSON ($24\,\text{m}$)
- Laufkatze ($50\,\text{kN}$ Nenn-, $\ge 100\,\text{kN}$ Überlast)
- Cholesky-Lösung für Verschiebungen $\mathbf{u}$
- Überhöhte Verformung & Zug-/Druck-Farben
- Euler-Knicknachweis ($N_{\text{knick}}$) & $\sum\vec{F}=\vec{0}$

</div>
<div class="two">

#### Stufe 2 – Track B: Bridge Constructor (Game)
- **T03-Brücke:** Interaktive Brücke & JSON ($20\,\text{m}$)
- Lastkraftwagen (LKW)-Überfahrt (15 + 25 kN)
- Schrittweise Cholesky-Statik alle $50\,\text{ms}$
- Stabbruch bei $|N_e| > N_{\text{zul}}$ & Re-Assemblierung
- Einsturz-Animation bei singulärer $\mathbf{K}_{ff}$

</div>
</div>

> **Code-Defense (Säule 2b, 20 %):** Live am Beamer prüfen wir das globale Kräftegleichgewicht ($\|\sum\vec{F}\| < 10^{-8}\,\text{N}$), die exakte Blockpartitionierung ohne Penalty-Tricks und das saubere Abfangen singulärer Matrizen bei Stabbruch!
