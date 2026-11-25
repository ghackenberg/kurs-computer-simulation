---
marp: true
theme: fhooe
header: 'Kapitel 7 (Anhang C): Nichtlineare LGS & Newton-Raphson'
footer: 'Dr. Georg Hackenberg, Professor für Informatik und Industriesysteme'
paginate: true
math: mathjax
---

<!-- _class: title -->
<!-- _paginate: false -->
<!-- _header: "" -->
<!-- _footer: "" -->

![bg](./Titelbild.jpg)

# Kapitel 7 (Anhang C): Nichtlineare LGS

Vollständige Herleitung, Zahleniteration und C#-Implementierung für nichtlineare Gleichungssysteme am Beispiel der SCARA-Kinematik:

- Vom linearen $\mathbf{K}\mathbf{u}=\mathbf{f}$ zum nichtlinearen Residuum $\mathbf{r}(\boldsymbol{\theta}) = \mathbf{0}$ (Brücke zu Termin 05)
- Mehrdimensionales Newton-Raphson-Verfahren mit der analytischen $2\times 2$-Jacobi-Matrix $\mathbf{J}$
- Kinematische Singularität ($\det\mathbf{J}=0$), Damped Least Squares & C#-Code mit `Math.NET`

---

![bg](./Illustrationen/Abschnitt_4.jpg)

## C.1: Wenn $\mathbf{K}\mathbf{u} = \mathbf{f}$ nicht mehr reicht — Nichtlineare Residuen

Dieser Abschnitt umfasst die folgenden Inhalte:

- Rückblick auf die SCARA-Vorwärtskinematik aus Termin 05 ($x, z$ in Abhängigkeit von $\theta_1, \theta_2$)
- Formulierung als mehrdimensionales Nullstellenproblem $\mathbf{r}(\boldsymbol{\theta}) = \mathbf{0}$

---

### Brücke zu Termin 05: Die SCARA-Vorwärtskinematik

In **Termin 05** haben wir für den 4-Achs-SCARA-Roboter mit Oberarmlänge $L_1 = 1{,}00\,\text{m}$, Unterarmlänge $L_2 = 0{,}80\,\text{m}$ und Gelenkwinkeln $(\theta_1, \theta_2)$ die horizontale **Werkzeugposition (TCP)** hergeleitet *(bei Draufsicht dreht $+\theta$ in Richtung $-Z$)*:

$$x(\theta_1, \theta_2) = L_1 \cos\theta_1 + L_2 \cos(\theta_1 + \theta_2)$$
$$z(\theta_1, \theta_2) = -\big(L_1 \sin\theta_1 + L_2 \sin(\theta_1 + \theta_2)\big)$$

- **Vorwärtsrichtung (Termin 05):** Gelenkwinkel $(\theta_1, \theta_2)$ vorgeben $\implies$ Position $\mathbf{f}(\boldsymbol{\theta}) = (x, z)^\top$ direkt einsetzen und ausrechnen!
- **Startpose aus T05 prüfen:** Für $\theta_1 = 30^\circ, \theta_2 = -45^\circ$ (Summe $-15^\circ$) folgt $x = 1{,}0\cos 30^\circ + 0{,}8\cos(-15^\circ) = 1{,}639\,\text{m}$ und $z = -(1{,}0\sin 30^\circ + 0{,}8\sin(-15^\circ)) = -0{,}293\,\text{m}$.
- **Rückwärtsrichtung (Inverse Kinematik):** Jetzt soll der Roboter einen Werkstück-Punkt $\mathbf{p}_{\text{soll}} = (x_{\text{soll}}, z_{\text{soll}})^\top$ anfahren – gesucht sind $(\theta_1, \theta_2)$!

---

### Formulierung als nichtlineares Residuum $\mathbf{r}(\boldsymbol{\theta}) = \mathbf{0}$

Warum können wir die gesuchten Gelenkwinkel $\boldsymbol{\theta} = (\theta_1, \theta_2)^\top$ nicht einfach wie in Abschnitt 7.3 als $\mathbf{A}\boldsymbol{\theta} = \mathbf{b}$ schreiben?

1. **Kopplung über Winkelfunktionen:** $\theta_1$ und $\theta_2$ stecken nichtlinear in $\cos(\theta_1 + \theta_2)$ und $\sin(\theta_1 + \theta_2)$ – es existiert für allgemeine Mehrachs-Roboter keine einfache globale Matrixfaktorisierung.
2. **Umformulierung in eine Nullstellensuche:** Wir definieren den **Residuenvektor (Positionsfehler)** $\mathbf{r}(\boldsymbol{\theta}) \in \mathbb{R}^2$:
   $$\mathbf{r}(\boldsymbol{\theta}) = \mathbf{f}(\boldsymbol{\theta}) - \mathbf{p}_{\text{soll}} = \begin{pmatrix} L_1\cos\theta_1 + L_2\cos(\theta_1+\theta_2) - x_{\text{soll}} \\ -\big(L_1\sin\theta_1 + L_2\sin(\theta_1+\theta_2)\big) - z_{\text{soll}} \end{pmatrix} \stackrel{!}{=} \begin{pmatrix} 0 \\ 0 \end{pmatrix}$$
3. **Verallgemeinerung auf nichtlineare FEM:** Exakt dasselbe Schema $\mathbf{r}(\mathbf{u}) = \mathbf{f}_{\text{int}}(\mathbf{u}) - \mathbf{f}_{\text{ext}} = \mathbf{0}$ löst auch Seilbrücken oder Kontaktprobleme mit großen Verformungen!

> **Idee des Newton-Raphson-Verfahrens:** Statt das krumme Problem global zu lösen, ersetzen wir $\mathbf{r}(\boldsymbol{\theta})$ in jedem Schritt lokal durch seine **Tangentenebene** (lineares LGS!).

---

![bg](./Illustrationen/Abschnitt_4.jpg)

## C.2: Mehrdimensionales Newton-Raphson-Verfahren mit Jacobi-Matrix $\mathbf{J}$

Dieser Abschnitt umfasst die folgenden Inhalte:

- Taylor-Linearisierung im Arbeitspunkt $\boldsymbol{\theta}^{(k)}$ und Update-Regel $\mathbf{J}\Delta\boldsymbol{\theta} = -\mathbf{r}$
- Analytische $2\times 2$-Jacobi-Matrix des SCARA-Arms & durchgerechnetes Zahlenbeispiel
- Kinematische Singularität ($\det \mathbf{J} = 0$) und Damped Least Squares als Schutzmaßnahme

---

### Taylor-Linearisierung & Mehrdimensionaler Newton-Schritt

<div class="columns">
<div class="two">

Ausgehend von $\theta_0$ liefert die Tangente $\mathbf{r}(\boldsymbol{\theta}) + \mathbf{J}(\boldsymbol{\theta}) \cdot \Delta\theta = \mathbf{0}$ den verbesserten Winkel $\theta_1$:

1. **LGS pro Schritt $k$:** $\mathbf{J}(\boldsymbol{\theta}^{(k)}) \cdot \Delta\theta = -\mathbf{r}(\boldsymbol{\theta}^{(k)})$
2. **Update:** $\boldsymbol{\theta}^{(k+1)} = \boldsymbol{\theta}^{(k)} + \Delta\theta$ bis $\|\mathbf{r}\| < 10^{-6}\,\text{m}$.
3. **Singularität:** Bei gestrecktem Arm ($L_1, L_2$ mit $\theta_2 = 0^\circ$) wird $\det\mathbf{J} = 0$ $\implies$ *Damped Least Squares* schützt mit $\lambda$!

</div>
<div class="three">

![](./Diagramme/AnhangC_Newton_Konvergenz_und_Singularitaet.svg)

</div>
</div>

---

### Analytische $2 \times 2$-Jacobi-Matrix $\mathbf{J}(\theta_1, \theta_2)$ des SCARA

Die **Jacobi-Matrix $\mathbf{J}$** sammelt alle partiellen Ableitungen der TCP-Koordinaten $(x, z)$ nach den Gelenkwinkeln $(\theta_1, \theta_2)$ *(in Radiant!)*:

$$\mathbf{J}(\theta_1, \theta_2) = \begin{pmatrix} \dfrac{\partial x}{\partial \theta_1} & \dfrac{\partial x}{\partial \theta_2} \\[6pt] \dfrac{\partial z}{\partial \theta_1} & \dfrac{\partial z}{\partial \theta_2} \end{pmatrix} = \begin{pmatrix}
-L_1\sin\theta_1 - L_2\sin(\theta_1+\theta_2) & -L_2\sin(\theta_1+\theta_2) \\
-L_1\cos\theta_1 - L_2\cos(\theta_1+\theta_2) & -L_2\cos(\theta_1+\theta_2)
\end{pmatrix}$$

- **Vorzeichenkontrolle gegen Termin 05:**
  - Da $x = L_1\cos\theta_1 + L_2\cos(\theta_1+\theta_2)$, ergibt $\frac{\partial\cos}{\partial\theta} = -\sin$ die Minuszeichen in Zeile 1.
  - Da in unserem OpenGL-Koordinatensystem $z = -(L_1\sin\theta_1 + L_2\sin(\theta_1+\theta_2))$ gilt, erhält $\frac{\partial z}{\partial \theta}$ durch die Kettenregel das globale Minuszeichen vor allen $\cos$-Termen in Zeile 2!
- **Anschauliche Bedeutung:** Die $j$-te Spalte von $\mathbf{J}$ ist exakt der **Geschwindigkeitsvektor**, in den sich der TCP bewegt, wenn nur Achse $j$ gedreht wird!

---

### Durchgerechneter Newton-Schritt mit Zahlenwerten

Gegeben: SCARA ($L_1 = 1{,}0\,\text{m}, L_2 = 0{,}8\,\text{m}$). Aktuell steht der Arm bei $\theta_1^{(0)} = 60^\circ$ ($1{,}0472\,\text{rad}$), $\theta_2^{(0)} = -90^\circ$ ($-1{,}5708\,\text{rad}$). Neues Ziel ist das Werkstück aus T05: $\mathbf{p}_{\text{soll}} = (1{,}10;\; -0{,}40)^\top\,\text{m}$.

1. **Aktuelle Lage & Residuum ($k=0$):**
   - $x^{(0)} = 1{,}0\cos 60^\circ + 0{,}8\cos(-30^\circ) = 0{,}5000 + 0{,}6928 = 1{,}1928\,\text{m}$
   - $z^{(0)} = -(1{,}0\sin 60^\circ + 0{,}8\sin(-30^\circ)) = -(0{,}8660 - 0{,}4000) = -0{,}4660\,\text{m}$
   - $\mathbf{r}^{(0)} = (1{,}1928 - 1{,}10;\; -0{,}4660 - (-0{,}40))^\top = (+0{,}0928;\; -0{,}0660)^\top\,\text{m}$, $\|\mathbf{r}^{(0)}\|_2 = 113{,}9\,\text{mm}$.
2. **Jacobi-Matrix bei $(60^\circ, -90^\circ)$ auswerten & LGS lösen:**
   $$\mathbf{J}^{(0)} = \begin{pmatrix} -0{,}8660 - (-0{,}4000) & +0{,}4000 \\ -0{,}5000 - 0{,}6928 & -0{,}6928 \end{pmatrix} = \begin{pmatrix} -0{,}4660 & +0{,}4000 \\ -1{,}1928 & -0{,}6928 \end{pmatrix}$$
   Lösen von $\mathbf{J}^{(0)}\Delta\boldsymbol{\theta} = -\mathbf{r}^{(0)}$ ergibt $\Delta\theta_1 = +0{,}0474\,\text{rad}$ ($+2{,}71^\circ$), $\Delta\theta_2 = -0{,}1769\,\text{rad}$ ($-10{,}13^\circ$).
3. **Nach Update $\boldsymbol{\theta}^{(1)} = (62{,}71^\circ, -100{,}13^\circ)$:** Residuum fällt in **1 Schritt** von $113{,}9\,\text{mm}$ auf **$6{,}73\,\text{mm}$**; nach 3 Schritten $< 0{,}001\,\text{mm}$!

---

### Kinematische Singularität ($\det \mathbf{J} = 0$) & Damped Least Squares

Die Determinante der $2\times 2$-Jacobi-Matrix vereinfacht sich über das Additionstheorem exakt zu:

$$\det\big(\mathbf{J}(\theta_1, \theta_2)\big) = L_1 L_2 \big[\sin\theta_1\cos(\theta_1+\theta_2) - \cos\theta_1\sin(\theta_1+\theta_2)\big] = -L_1 L_2 \sin\theta_2$$

- **Kollaps bei $\theta_2 = 0^\circ$ oder $\pm 180^\circ$:** Arm liegt komplett gestreckt bzw. eingeklappt $\implies \sin\theta_2 = 0 \implies \det\mathbf{J} = 0$! Radiale Zielschritte liefern riesige Gelenksprünge oder `NaN`.
- **Schutz (Damped Least Squares):** Wir addieren einen kleinen Dämpfungsterm $\lambda^2 \mathbf{I}$ (z. B. $\lambda = 0{,}05$):
  $$\big(\mathbf{J}^\top \mathbf{J} + \lambda^2 \mathbf{I}\big)\,\Delta\boldsymbol{\theta} = -\mathbf{J}^\top \mathbf{r}$$
  Die Matrix $\mathbf{J}^\top\mathbf{J} + \lambda^2 \mathbf{I}$ ist **garantiert symmetrisch positiv definit** – und direkt per **Cholesky** lösbar!

---

![bg](./Illustrationen/Abschnitt_5.jpg)

## C.3: C#-Umsetzung mit `Math.NET Numerics`

Dieser Abschnitt umfasst die folgenden Inhalte:

- Robuste Methode `SolveInverseKinematics(...)` mit Residuen-Check und Singularitäts-Dämpfung
- Verifikation gegen die `CalculateAnalyticTcp`-Referenz aus Termin 05

---

### C#-Implementierung: `SolveInverseKinematics` (mit `Math.NET`)

So binden Sie Newton-Raphson inkl. Damped Least Squares (`|det J| < 1e-3`) mit `MathNet.Numerics` an:

```csharp
public static (double Theta1Rad, double Theta2Rad, bool Converged) SolveInverseKinematics(
    double targetX, double targetZ, double L1 = 1.0, double L2 = 0.8,
    double initTheta1Rad = 0.5, double initTheta2Rad = -0.8, double tol = 1e-6, int maxIter = 25) {
    double t1 = initTheta1Rad, t2 = initTheta2Rad;
    for (int iter = 0; iter < maxIter; iter++) {
        double x = L1 * Math.Cos(t1) + L2 * Math.Cos(t1 + t2);
        double z = -(L1 * Math.Sin(t1) + L2 * Math.Sin(t1 + t2));
        var r = DenseVector.OfArray(new[] { x - targetX, z - targetZ });
        if (r.L2Norm() < tol) return (t1, t2, true); // < 1 Mikrometer
        var jMat = DenseMatrix.OfArray(new[,] {
            { -L1 * Math.Sin(t1) - L2 * Math.Sin(t1 + t2), -L2 * Math.Sin(t1 + t2) },
            { -L1 * Math.Cos(t1) - L2 * Math.Cos(t1 + t2), -L2 * Math.Cos(t1 + t2) } });
        Vector<double> delta = Math.Abs(jMat.Determinant()) > 1e-3 ? jMat.Solve(-r)
            : (jMat.TransposeThisAndMultiply(jMat) + 0.0025 * DenseMatrix.CreateIdentity(2))
              .Cholesky().Solve(-jMat.TransposeThisAndMultiply(r));
        t1 += delta[0];
        t2 += delta[1];
    }
    return (t1, t2, false);
}
```

---

### Verifikation & Praxistipps für das Zusammenspiel von T05 & T07

1. **Einheiten-Disziplin (`Grad` vs. `Radiant`):** OpenGL (`gl.Rotate`) und die UI-Slider in Termin 05 arbeiten in **Grad**, während sämtliche Ableitungen in der Jacobi-Matrix $\mathbf{J}$ strikt **Radiant** voraussetzen (`rad = deg * Math.PI / 180.0`)!
2. **Doppelte Ellbogen-Lösung (*Elbow-Up* vs. *Elbow-Down*):** Ein 2-Achs-SCARA kann die meisten Zielpunkte auf **zwei** Arten erreichen ($\theta_2 > 0$ oder $\theta_2 < 0$). Die Initialschätzung `(initTheta1Rad, initTheta2Rad)` entscheidet, auf welcher Seite der Konfigurationsgrenze Newton konvergiert.
3. **Reichweiten-Grenze prüfen:** Liegt der Zielpunkt außerhalb der Kreisscheibe $|L_1 - L_2| \le \sqrt{x_{\text{soll}}^2 + z_{\text{soll}}^2} \le L_1 + L_2$, ist $\mathbf{r}(\boldsymbol{\theta}) = \mathbf{0}$ unlösbar; *Damped Least Squares* hält den Arm trotzdem stabil auf dem Rand!

> **Kreis geschlossen:** In Termin 05 bewegten wir Winkel $\to$ TCP; mit Newton-Raphson und Cholesky in Termin 07 berechnet der Roboter nun umgekehrt die passenden Gelenkwinkel zu jedem Werkstück!
