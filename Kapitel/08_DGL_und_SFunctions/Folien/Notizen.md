# Notizen zu Kapitel 8: Kontinuierliche Dynamische Modelle

## Didaktische Leitlinien & Numerische Schwerpunkte

### 1. Ballwurf & Euler-Cromer (Semi-Implizit)
- **Terminologie:** Die Vorschrift, erst die Geschwindigkeit $v_{k+1} = v_k - h g$ und damit den Ort $y_{k+1} = y_k + h v_{k+1}$ zu berechnen, ist der *semi-implizite Euler* (Euler-Cromer).
- **Symplektizität ([Anhang A](./Folien_Anhang_A_Euler_Analyse_und_Oszillator.md)):** Erkläre den Studierenden in Anhang A anhand der Jacobi-Matrix $\mathbf{J}$, dass $\det(\mathbf{J}) \equiv 1$ gilt. Die Fläche im Phasenraum bleibt exakt erhalten (Liouville-Theorem). Oszillatoren schaukeln weder auf (wie beim expliziten Euler mit $\det > 1$), noch werden sie künstlich gedämpft (wie beim echten impliziten Euler mit $\det < 1$).
- **Gekoppelte Systeme:** Betone auf der zusammengeführten C#-Reihenfolge-Folie (Folie 9), dass Euler-Cromer beim freien Fall nur deshalb ohne Gleichungslösen auskommt, weil $\dot{v} = -g$ nicht von $y$ abhängt. Beim Federpendel hingegen koppeln Ort und Geschwindigkeit wechselseitig.

### 2. S-Function-Architektur & Banach-Fixpunktiteration ([Anhang B](./Folien_Anhang_B_SFunction_Framework_und_Schleifen.md))
- **Hauptdeck vs. Anhang B:** Das Hauptdeck zeigt auf Folie 14 den kompakten 6-Zeilen-`Block`-Vertrag (`InitializeStates`, `CalculateOutputs`, `CalculateDerivatives`) mit Brücke zu `ISFunction` (`ComputeOutputs`, `ComputeDerivatives`). Die vollständige `abstract class Block` und alle konkreten Blöcke stehen am Anfang von Anhang B.
- **Abgrenzung zu Newton:** Im Vorlesungsframework `EulerImplicitSolver` wird *keine* Jacobi-Matrix aufgestellt und kein lineares Gleichungssystem gelöst. Stattdessen wird eine sukzessive Fixpunktiteration mit Relaxationsfaktor $\alpha = 0{,}1$ ausgeführt:
  $$x^{(m+1)} = x^{(m)} + \alpha \cdot \big(x_k + h \cdot f(t_{k+1}, x^{(m)}) - x^{(m)}\big)$$
- **Konvergenzkriterium:** Nach dem Banachschen Fixpunktsatz konvergiert die Iteration genau dann, wenn $L \cdot h < 1$ gilt (Kontraktion).
- **Industrie-Praxis:** Für stark nichtlineare oder hochgradig steife Kennlinien (z.B. Halbleiterdioden, Kontaktmechanik) wird Newton-Raphson benötigt, da Picard-Iterationen dort zu langsam konvergieren oder oszillieren.

### 3. Mehrstufenverfahren: Heun (RK2) & Runge-Kutta 4 (RK4)
- **Didaktischer Pfad:** Vom Prädiktor-Korrektor-Gedanken (Heun mit Probe $\dot{x}=-2x+4, x_0=1, h=0{,}5 \implies 1{,}5$) direkt zu RK4 mit entpackten Stufen $\mathbf{k}_1\dots\mathbf{k}_4$, Simpson-Mittel ($1:2:2:1$), Konvergenzordnung $\mathcal{O}(h^5)$ lokal / $\mathcal{O}(h^4)$ global ($h/2$: Euler $\div 2$, Heun $\div 4$, RK4 $\div 16$) sowie dem seiteneffektfreien Puffer `xTemp` (Folie 19). Butcher-Tableaus und der Log-Log-Plot (`Solver_Konvergenzordnung.png`) stehen in [Anhang C](./Folien_Anhang_C_RK4_Stabilitaet_und_Reglerdetails.md).
- **Stabilität auf der Imaginärachse:**
  - Expliziter Euler und Heun schließen die Imaginärachse $\lambda = \pm i\omega_0$ für $\beta > 0$ *nicht* ein $\implies$ ungedämpfte Schwinger schaukeln sich zwingend auf!
  - Erst RK4 umschließt ein Segment der Imaginärachse bis $|\beta| \le 2\sqrt{2} \approx 2{,}828$. Für $h \le 2{,}828 / \omega_0$ ist die Simulation ungedämpfter Schwinger absolut stabil.

### 4. Gleichstrom-Servomotor (`K_S` vs. `Km`) & Anti-Windup
- **Begriffsabgrenzung:** In der physikalischen $\text{PT}_1$-Gleichung bezeichnet $K_S$ die Streckenverstärkung ($\mathrm{rad/(s \cdot V)}$), im Unterschied zur elektromechanischen Motorkonstante $k_m$ ($\mathrm{N \cdot m/A}$); in `ClosedLoopMotorBlock` lautet die C#-Property historisch `Km` (`[Anhang C]`).
- **Exakte Vergleichswerte (`OdeKonvergenzPlotGenerator` / `AntiWindup_Vergleich.png`):** Mit $T_m = 0{,}05\,\mathrm{s}, K_S = 2{,}5, u_{\max} = 2{,}5\,\mathrm{V}$ sinkt der Überschwinger durch Clamping ($|u_{\text{raw}}| \ge u_{\max} \land e \cdot u_{\text{raw}} > 0$) von **+60,13 %** ($\max x_I = 42{,}24\,\mathrm{V}$) auf **+2,37 %** ($\max x_I = 1{,}21\,\mathrm{V}$).
- **Labor-Brücke:** Hauptdeck führt direkt von der 3-Zustands-Idee zum 4-Zustands-Interface `DCMotorWithAntiWindup` ($i_A, \omega, \theta, x_i$) und `PidController` (`TestDCMotorIdleSpeedStage1Verification`, `TestAntiWindupClampingHaltsIntegrator`).
