---
marp: true
theme: fhooe
header: 'Kapitel 7 (Anhang B): Numerische LGS-Löser & Cholesky'
footer: 'Dr. Georg Hackenberg, Professor für Informatik und Industriesysteme'
paginate: true
math: mathjax
---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _header: "" -->
<!-- _footer: "" -->

![bg](./Titelbild.jpg)

# Kapitel 7 (Anhang B): Numerische LGS-Löser

Detaillierte Algorithmen, Rechenbeispiele und numerische Fallstricke für lineare Gleichungssysteme zum Selbststudium:

- Direkte Löser: Gauß-Elimination, Pivotisierung & Multi-Load-Case-LU ($\mathbf{P}\mathbf{A}=\mathbf{L}\mathbf{U}$)
- Cholesky-Zerlegung ($\mathbf{K}_{ff} = \mathbf{L}\mathbf{L}^\top$) Schritt für Schritt am $3\times 3$-Beispiel + Sparse-Netze
- Iterative Löser (Jacobi, Gauß-Seidel, CG) & Konditionszahl $\kappa(\mathbf{K})$ gegen den Penalty-Fehler

---

![bg](./Illustrationen/Abschnitt_3.jpg)

## B.1: Direkte Löser: Gauß-Elimination & LU-Zerlegung

Dieser Abschnitt umfasst die folgenden Inhalte:

- Vorwärtselimination und Rückwärtseinsetzen an einem konkreten $3\times 3$-System
- Faktorisierung $\mathbf{A} = \mathbf{L}\mathbf{U}$: Warum wir bei Wanderlasten (Track A/B) nur einmal zerlegen
- Spalten-/Zeilenpivotisierung ($\mathbf{P}\mathbf{A} = \mathbf{L}\mathbf{U}$) und das Verbot expliziter Matrix-Inversion

---

### Gauß-Elimination Schritt für Schritt ($3 \times 3$-Beispiel)

Gesucht sei die Lösung von $\mathbf{A}\mathbf{x} = \mathbf{b}$ mit dem konkreten System:

$$\left(\begin{array}{ccc|c}
2 & 1 & -1 & 8 \\
-3 & -1 & 2 & -11 \\
-2 & 1 & 2 & -3
\end{array}\right)
\xrightarrow{\substack{Z_2 \leftarrow Z_2 - (-1{,}5)Z_1 \\ Z_3 \leftarrow Z_3 - (-1{,}0)Z_1}}
\left(\begin{array}{ccc|c}
2 & 1 & -1 & 8 \\
0 & 0{,}5 & 0{,}5 & 1 \\
0 & 2 & 1 & 5
\end{array}\right)
\xrightarrow{Z_3 \leftarrow Z_3 - 4\,Z_2}
\left(\begin{array}{ccc|c}
2 & 1 & -1 & 8 \\
0 & 0{,}5 & 0{,}5 & 1 \\
0 & 0 & -1 & 1
\end{array}\right)$$

1. **Vorwärtselimination ($\mathcal{O}(\frac{2}{3}n^3)$):** Unterhalb der Diagonalen stehen nur noch Nullen – wir erhalten die obere Dreiecksmatrix $\mathbf{U}$ und die umgeformte rechte Seite $\mathbf{c}$.
2. **Rückwärtseinsetzen ($\mathcal{O}(n^2)$):** Von der letzten Zeile aufwärts lösen wir direkt:
   - $x_3 = \frac{1}{-1} = -1$, $\quad x_2 = \frac{1 - 0{,}5(-1)}{0{,}5} = 3$, $\quad x_1 = \frac{8 - 1\cdot 3 - (-1)(-1)}{2} = 2$.

---

### LU-Zerlegung: Multi-Load-Case-Vorteil für Wanderlasten

Was ändert sich, wenn in Track A oder B **100 verschiedene Lastvektoren** $\mathbf{b}^{(1)}, \dots, \mathbf{b}^{(100)}$ auf **dieselbe** Tragwerksgeometrie wirken?

- **Idee ($\mathbf{A} = \mathbf{L} \cdot \mathbf{U}$):** Wir speichern die Eliminations-Multiplikatoren $\ell_{ij}$ direkt in $\mathbf{L}$ und das Ergebnis in $\mathbf{U}$:
  $$\mathbf{A} = \begin{pmatrix} 2 & 1 & -1 \\ -3 & -1 & 2 \\ -2 & 1 & 2 \end{pmatrix} = \underbrace{\begin{pmatrix} 1 & 0 & 0 \\ -1{,}5 & 1 & 0 \\ -1 & 4 & 1 \end{pmatrix}}_{\mathbf{L}} \cdot \underbrace{\begin{pmatrix} 2 & 1 & -1 \\ 0 & 0{,}5 & 0{,}5 \\ 0 & 0 & -1 \end{pmatrix}}_{\mathbf{U}}$$
- **Zwei schnelle Dreiecks-Schritte pro Lastfall ($\mathcal{O}(2 n^2)$):**
  1. **Vorwärtseinsetzen:** $\mathbf{L}\mathbf{y} = \mathbf{b}$ lösen ($\approx n^2$ FLOPs).
  2. **Rückwärtseinsetzen:** $\mathbf{U}\mathbf{x} = \mathbf{y}$ lösen ($\approx n^2$ FLOPs).
- **Laufzeitgewinn ($n = 1000$, $100$ Lastfälle):** Statt $100 \times \frac{2}{3} \cdot 10^9$ Operationen nur **$1 \times$ Zerlegen + $100 \times 2\cdot 10^6$** ($\approx 77\times$ schneller!).

---

### Pivotisierung ($\mathbf{P}\mathbf{A} = \mathbf{L}\mathbf{U}$) & Nie `A.Inverse()` aufrufen!

<div class="columns top">
<div class="two">

**1. Partielle Pivotisierung ($\mathbf{P}\mathbf{A} = \mathbf{L}\mathbf{U}$)**
- Steht auf der Diagonalen $a_{jj} = 0$ oder $10^{-16}$, führt die Division zu `NaN` bzw. starkem Rundungsfehler.
- **Lösung:** Vor jedem Schritt tauscht man per Permutationsmatrix $\mathbf{P}$ das betragsmäßig größte Pivot-Element in die Diagonale (`A.LU()`).

</div>
<div class="two">

**2. Warum niemals `A.Inverse() * b`?**
- **3× langsamer:** Inversion kostet $\mathcal{O}(2n^3)$ statt $\mathcal{O}(\frac{2}{3}n^3)$ bei LU bzw. $\mathcal{O}(\frac{1}{3}n^3)$ bei Cholesky.
- **Speicherexplosion:** $\mathbf{K}_{ff}$ ist zu $>90\,\%$ Null, $\mathbf{K}_{ff}^{-1}$ dagegen **vollbesetzt**.
- **Rundungsfehler:** Substitution über $\mathbf{L}, \mathbf{U}$ bleibt deutlich genauer als explizites Invertieren.

</div>
</div>

> **Merksatz:** Schreiben Sie immer `A.LU().Solve(b)` bzw. `kff.Cholesky().Solve(ff)` – niemals `.Inverse()`!

---

![bg](./Illustrationen/Abschnitt_3.jpg)

## B.2: Cholesky-Zerlegung im Detail (Algorithmus & Definitheit)

Dieser Abschnitt umfasst die folgenden Inhalte:

- Formeln $L_{jj}, L_{ij}$ & Vergleich zu LU ($\frac{1}{3}n^3$ vs. $\frac{2}{3}n^3$)
- Schritt-für-Schritt durchgerechnetes $3\times 3$-Zahlenbeispiel bis $\mathbf{u}_f$
- Mechanische Bedeutung positiver Definitheit & Sparse-Netze (Cuthill-McKee)

---

### Prinzip & Strukturvergleich: Cholesky vs. LU

<div class="columns">
<div class="two">

Gegenüber der allgemeinen LU-Zerlegung ($\mathbf{A} = \mathbf{L}\mathbf{U}$) nutzt Cholesky bei **symmetrisch positiv definten (SPD)** Matrizen $\mathbf{K}_{ff}$ aus, dass der obere Faktor exakt $\mathbf{L}^\top$ ist:

$$\mathbf{K}_{ff} = \mathbf{L} \cdot \mathbf{L}^\top$$

- **Halbe Laufzeit:** $\frac{1}{3}n_f^3$ statt $\frac{2}{3}n_f^3$ FLOPs.
- **Halber Speicher:** Nur die untere Dreiecksmatrix $\mathbf{L}$ mit Diagonale $L_{jj} > 0$ aus $K_{jj}$ wird gespeichert.
- **Mechanismus-Erkennung:** Sobald der Radikand unter der Wurzel $\le 0$ wird, bricht `Cholesky()` sofort ab!

</div>
<div class="three">

![](./Diagramme/AnhangB_Cholesky_vs_LU_Struktur.svg)

</div>
</div>

---

### Nachgerechnetes $3\times 3$-Cholesky-Zahlenbeispiel

Rekursive Konstruktionsformeln ($L_{jj} = \sqrt{K_{jj} - \sum_{m<j} L_{jm}^2}$ und $L_{ij} = \frac{1}{L_{jj}}(K_{ij} - \sum_{m<j} L_{im} L_{jm})$) angewandt auf $\mathbf{K}_{ff} = \begin{pmatrix} 4 & 2 & 0 \\ 2 & 5 & 2 \\ 0 & 2 & 5 \end{pmatrix}$ und $\mathbf{f}_f = \begin{pmatrix} 4 \\ 12 \\ 14 \end{pmatrix}$:

1. **Faktorisierung $\mathbf{K}_{ff} = \mathbf{L}\mathbf{L}^\top$ Spalte für Spalte:**
   - **Spalte 0:** $L_{00} = \sqrt{4} = 2$, $\quad L_{10} = \frac{2}{2} = 1$, $\quad L_{20} = \frac{0}{2} = 0$.
   - **Spalte 1:** $L_{11} = \sqrt{5 - 1^2} = 2$, $\quad L_{21} = \frac{2 - 0\cdot 1}{2} = 1$.
   - **Spalte 2:** $L_{22} = \sqrt{5 - 0^2 - 1^2} = 2 \implies \mathbf{L} = \begin{pmatrix} 2 & 0 & 0 \\ 1 & 2 & 0 \\ 0 & 1 & 2 \end{pmatrix}$.
2. **Vorwärtseinsetzen $\mathbf{L}\mathbf{y} = \mathbf{f}_f$:** $y_0 = 2, \; y_1 = 5, \; y_2 = 4{,}5$.
3. **Rückwärtseinsetzen $\mathbf{L}^\top\mathbf{u}_f = \mathbf{y}$:** $u_2 = 2{,}25, \; u_1 = 1{,}375, \; u_0 = 0{,}3125$.

---

### Positive Definitheit & Sparse-Cholesky (Große FEM-Netze)

<div class="columns top">
<div class="two">

**Mechanik hinter „positiv definit“:**
- Die elastische Energie $W = \frac{1}{2}\mathbf{u}_f^\top \mathbf{K}_{ff} \mathbf{u}_f$ ist bei jeder echten Verformung $\mathbf{u}_f \neq \mathbf{0}$ positiv ($W > 0$).
- Gibt es eine Bewegung ohne Stabdehnung (fehlendes Lager), existiert $\mathbf{u}_f \neq \mathbf{0}$ mit $W = 0 \implies$ Wurzel in $L_{jj}$ wird $\le 0$!
- `Cholesky()` entdeckt Mechanismen exakt während der Zerlegung in $\mathcal{O}(\frac{1}{3}n_f^3)$.

</div>
<div class="two">

**Von Dense (`Math.NET`) zu Sparse-Netzen:**
- Bei $N = 10\,000$ Knoten ($n_f \approx 20\,000$) belegt eine `DenseMatrix` bereits $3{,}2\,\text{Gigabyte (GB)}$ RAM – obwohl über **$99{,}9\,\%$ der Einträge Null** sind!
- **Fill-in vermeiden:** Der **Cuthill-McKee-Algorithmus** nummeriert Knoten so um, dass alle Einträge eng an der Diagonalen liegen (**Bandmatrix**).
- Industrielle FEM-Werkzeuge (z. B. Ansys) lösen Millionen DOFs so per *Sparse Cholesky*.

</div>
</div>

---

![bg](./Illustrationen/Abschnitt_3.jpg)

## B.3: Iterative Löser & Konditionierung (Jacobi, Gauß-Seidel, CG)

Dieser Abschnitt umfasst die folgenden Inhalte:

- Splitting $\mathbf{A} = \mathbf{D} + \mathbf{R}$: Jacobi- und Gauß-Seidel-Iteration mit Zahlenbeispiel
- Konjugierte Gradienten (CG) für große Systeme ($n > 10^5$)
- Konditionszahl $\kappa(\mathbf{K})$ und warum der Penalty-Trick mit $10^{12}$ Stellenauslöschung erzeugt

---

### Jacobi- & Gauß-Seidel-Iteration ($\mathbf{A} = \mathbf{D} + \mathbf{R}$)

Iterative Verfahren spalten $\mathbf{A}$ in Diagonale $\mathbf{D}$ und Rest $\mathbf{R} = \mathbf{A} - \mathbf{D}$ auf:

$$\mathbf{x}^{(k+1)} = \mathbf{D}^{-1}\big(\mathbf{b} - \mathbf{R}\mathbf{x}^{(k)}\big) \quad \text{bzw. zeilenweise:} \quad x_i^{(k+1)} = \frac{1}{A_{ii}}\left(b_i - \sum_{j \neq i} A_{ij} x_j^{(k)}\right)$$

- **Jacobi vs. Gauß-Seidel:** Jacobi nutzt auf der rechten Seite nur alte Werte $\mathbf{x}^{(k)}$ (parallelisierbar); Gauß-Seidel verwendet neue $x_j^{(k+1)}$ für $j < i$ sofort (meist $2\times$ schneller).
- **Zahlenbeispiel ($4 x_1 + x_2 = 9$, $x_1 + 3 x_2 = 7$, exakt $(2, 1)^\top$, Start $(0, 0)^\top$):**
  - **Schritt 1 (Jacobi):** $x_1^{(1)} = \frac{9}{4} = 2{,}25$, $\quad x_2^{(1)} = \frac{7}{3} = 2{,}33$.
  - **Schritt 2 (Jacobi):** $x_1^{(2)} = \frac{9 - 2{,}33}{4} = 1{,}67$, $\quad x_2^{(2)} = \frac{7 - 2{,}25}{3} = 1{,}58$.
- **Konvergenz:** Strikte Diagonaldominanz ($|A_{ii}| > \sum_{j \neq i} |A_{ij}|$) garantiert Konvergenz.

---

### Konjugierte Gradienten (CG) & Konditionszahl $\kappa(\mathbf{K})$

<div class="columns top">
<div class="two">

**Verfahren der Konjugierten Gradienten (CG)**
- Für sehr große 3D-FEM-Systeme ($n_f > 10^5$) ersetzt das **CG-Verfahren** direkte Faktorisierungen.
- Es minimiert $\Pi(\mathbf{u}) = \frac{1}{2}\mathbf{u}^\top\mathbf{K}_{ff}\mathbf{u} - \mathbf{u}^\top\mathbf{f}_f$ entlang paarweise $\mathbf{K}_{ff}$-orthogonaler Suchrichtungen – in der Praxis genügen oft $< 100$ Matrix-Vektor-Produkte!

</div>
<div class="two">

**Konditionszahl $\kappa(\mathbf{K})$ & Penalty-Katastrophe**
- $\kappa(\mathbf{K}) = \frac{\lambda_{\max}}{\lambda_{\min}}$ misst die Empfindlichkeit gegen Rundungsfehler (bei 64-Bit-`double` mit $16$ Stellen verliert man $\approx \log_{10}(\kappa)$ Ziffern!).
- **Normalfall (`Partition()`):** $\kappa(\mathbf{K}_{ff}) \approx 10^2 \dots 10^4 \implies 12$ sichere Ziffern!
- **Penalty-Hack (`+= 1e12 * k`):** $\kappa$ springt auf **$10^{12}$** $\implies$ es bleiben nur **$4$ Stellen**!

</div>
</div>

> **Goldene Regel:** Saubere Blockpartitionierung hält $\kappa(\mathbf{K}_{ff})$ minimal – für Cholesky wie für CG!
