# Quiz 03 - Test 01 (Vorbereitungstest): 1D-FEM-Stab, Amdahl-Speedup & 3D-Kamera

**Test-ID:** `Test_01_Vorbereitung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_01_Vorbereitung`  
**Status:** 🟢 Vorbereitungstest (Freigegeben zum Üben)

---

## Frage 1 [Q03_T01_Q1]: Elastischer 1D-Fachwerkstab: Axiale Federsteifigkeit und Knotenverschiebung *(cloze, 2.0 Pkt.)*

Ein horizontaler Stahl-Zugstab eines ebenen Fachwerks ist am linken Knoten $0$ fest eingespannt ($u_{0x} = 0$, $u_{0y} = 0$) und wird am rechten Knoten $1$ in positiver X-Richtung mit einer statischen Horizontalkraft von $F_x = 84\,\text{kN}$ belastet. Die Material- und Geometriekennwerte betragen: Elastizitätsmodul $E = 210\,\text{GPa} = 2{,}1 \cdot 10^{11}\,\text{N/m}^2$, Querschnittsfläche $A = 2{,}0\,\text{cm}^2 = 2{,}0 \cdot 10^{-4}\,\text{m}^2$ und unverformte Stablänge $L = 2{,}5\,\text{m}$.

**a)** Berechnen Sie die axiale Stabsteifigkeit $k$ in **Meganewton pro Meter ($\text{MN/m}$)**: {1:NUMERICAL:=16.8:0.1#Exakt! k = (2.1e11 * 2.0e-4) / 2.5 = 4.2e7 / 2.5 = 1.68e7 N/m = 16.8 MN/m.~%50%16800000:1000#Teilpunkte: 16800000 ist der Wert in N/m statt in MN/m (Faktor 10^6).~%50%168:1#Teilpunkte: Einheitenfehler bei der Querschnittsfläche (cm^2 zu m^2 ist Faktor 10^-4, nicht 10^-3).}

**b)** Berechnen Sie die resultierende horizontale Knotenverschiebung $u_{1x}$ in **Millimetern ($\text{mm}$)**: {1:NUMERICAL:=5.0:0.05#Richtig! u_1x = 84000 N / 1.68e7 N/m = 0.005 m = 5.0 mm.~%50%0.005:0.0005#Teilpunkte: 0.005 m ist die Verschiebung in Metern statt in Millimetern (5.0 mm).~%50%50:0.5#Teilpunkte: Folgefehler aus der Zehnerpotenz-Umrechnung von kN oder cm^2.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Axiale Stabsteifigkeit:** $k = \frac{E \cdot A}{L} = \frac{2{,}1 \cdot 10^{11}\,\text{N/m}^2 \cdot 2{,}0 \cdot 10^{-4}\,\text{m}^2}{2{,}5\,\text{m}} = \frac{4{,}2 \cdot 10^7\,\text{N}}{2{,}5\,\text{m}} = 1{,}68 \cdot 10^7\,\text{N/m} = 16{,}8\,\text{MN/m}$.

  * **Knotenverschiebung:** Aus $k \cdot u_{1x} = F_x$ folgt mit $F_x = 84\,000\,\text{N}$: $u_{1x} = \frac{8{,}4 \cdot 10^4\,\text{N}}{1{,}68 \cdot 10^7\,\text{N/m}} = 0{,}005\,\text{m} = 5{,}0\,\text{mm}$.

---

## Frage 2 [Q03_T01_Q2]: Amdahlsches Gesetz: Parallelen Speedup auf 4 Kernen berechnen *(numerical, 1.5 Pkt.)*

Ein simulationsgestützter Berechnungsalgorithmus benötigt für einen Lauf auf einem einzelnen Prozessorkern genau $100\,\text{ms}$. Eine Profiling-Analyse ergibt, dass $20\,\%$ dieser Laufzeit auf zwingend sequentielle Vorbereitungs- und Synchronisationsroutinen entfallen ($s = 0{,}20$). Der verbleibende Anteil von $80\,\%$ ($f_{\text{par}} = 0{,}80$) lässt sich ohne Kommunikationsverlust parallelisieren.

Berechnen Sie den theoretisch maximal erreichbaren Gesamt-Speedup $S(4)$ bei Ausführung auf einer Workstation mit $p = 4$ identischen Prozessorkernen.

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `2.5` (± `0.05`) → 100%:** Exakt! S(4) = 1 / (0.20 + 0.80 / 4) = 1 / 0.40 = 2.50.
* **Wert `3.2` (± `0.05`) → 50%:** Teilpunkte: Sie haben f_par * p = 0.80 * 4 = 3.2 gerechnet statt die sequentielle Basiszeit im Nenner von Amdahls Gesetz zu berücksichtigen.
* **Wert `0.4` (± `0.01`) → 50%:** Teilpunkte: 0.40 ist die relative Laufzeit T(4)/T(1), gefragt war aber deren Kehrwert (Speedup S = 1 / 0.40 = 2.5).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung (Amdahlsches Gesetz):**

Die normierte Laufzeit auf $p = 4$ Kernen beträgt $\frac{T_4}{T_1} = s + \frac{1 - s}{p} = 0{,}20 + \frac{0{,}80}{4} = 0{,}20 + 0{,}20 = 0{,}40$.  

Der Speedup ist der Kehrwert: $S(4) = \frac{1}{0{,}40} = 2{,}50$.

---

## Frage 3 [Q03_T01_Q3]: C#-Code-Tracing: Kartesische Kameraposition aus Kugelkoordinaten (`OrbitCamera`) *(numerical, 1.5 Pkt.)*

Eine `OrbitCamera` in einer `SharpGL`-Anwendung blickt auf den Zielpunkt `(2.0, 1.0, 3.0)` und ermittelt ihre kartesische Augenposition mit folgendem C#-Code:

```csharp
double lookAtX = 2.0;
double distance = 10.0;
double azRad = 30.0 * Math.PI / 180.0; // Azimut theta = 30 Grad
double elRad = 60.0 * Math.PI / 180.0; // Elevation phi = 60 Grad
double eyeX = lookAtX + distance * Math.Cos(elRad) * Math.Sin(azRad);
```

Welchen exakten numerischen Wert (in Metern) besitzt die Variable `eyeX` nach Ausführung dieses Ausschnitts?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `4.5` (± `0.02`) → 100%:** Richtig! cos(60°) = 0.5 und sin(30°) = 0.5; eyeX = 2.0 + 10.0 * 0.5 * 0.5 = 4.5 m.
* **Wert `2.5` (± `0.02`) → 50%:** Teilpunkte: Sie haben den Zielpunkt-Offset lookAtX = 2.0 m vergessen (0 + 2.5 = 2.5 m).
* **Wert `7.0` (± `0.02`) → 50%:** Teilpunkte: Sie haben den Faktor cos(60°) = 0.5 der Elevation vergessen (2.0 + 10.0 * 0.5 = 7.0 m).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Mit $\cos(60^\circ) = 0{,}5$ und $\sin(30^\circ) = 0{,}5$ ergibt sich $x_{\text{eye}} = x_{\text{look}} + r \cdot \cos\phi \cdot \sin\theta = 2{,}0 + 10{,}0 \cdot 0{,}5 \cdot 0{,}5 = 4{,}5\,\text{m}$.

---

## Frage 4 [Q03_T01_Q4]: C#-Code-Lückentext: Matrix-Stack-Isolation in `SceneNode.Render` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie die rekursive Methode `Render(OpenGL gl)` der Klasse `SceneNode`, damit die Transformation eines Elternknotens korrekt auf alle Kindknoten wirkt, Geschwisterknoten jedoch isoliert bleiben:

```csharp
public virtual void Render(OpenGL gl)
{
    gl.[[1]]();
    gl.Translate(Tx, Ty, Tz);
    // Rotationen & Skalierung ...
    RenderCustomGeometry?.Invoke(gl);
    foreach (var child in Children)
    {
        child.[[2]](gl);
    }
    gl.[[3]]();
}
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `PushMatrix`
* `[[2]]` (Gruppe 2): `Render`
* `[[3]]` (Gruppe 3): `PopMatrix`
* `[[4]]` (Gruppe 1): `LoadIdentity`
* `[[5]]` (Gruppe 1): `MatrixMode`
* `[[6]]` (Gruppe 2): `RemoveChild`
* `[[7]]` (Gruppe 2): `GetWorldMatrix`
* `[[8]]` (Gruppe 3): `Flush`
* `[[9]]` (Gruppe 3): `Clear`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** `gl.PushMatrix()` sichert die aktuelle ModelView-Matrix des Elternknotens auf dem OpenGL-Matrix-Stack. Nach dem Zeichnen des Knotens und dem rekursiven Aufruf `child.Render(gl)` für alle Kinder stellt `gl.PopMatrix()` exakt die ursprüngliche Elternmatrix für nachfolgende Geschwisterknoten wieder her.

---

## Frage 5 [Q03_T01_Q5]: Konzept-Zuordnung: Statik-Modelle & Lösungsverfahren (Kapitel 07) *(matching, 1.0 Pkt.)*

Ordnen Sie den vier ingenieurwissenschaftlichen Problemstellungen aus Kapitel 07 jeweils den passenden mathematischen Ansatz bzw. Löser zu (beachten Sie die zwei Überhang-Distraktoren).

**Zuordnungspaare & Überhang-Distraktoren (`matching`):**
* Stabkräfte eines statisch bestimmten idealen Fachwerks aus Knotengleichgewichten mit unsymmetrischer Geometriematrix berechnen $\to$ **LU-Zerlegung für reguläre unsymmetrische Systeme A*s = b**
* Verschiebungen eines auch statisch überbestimmten elastischen Fachwerks nach Blockpartitionierung lösen $\to$ **Cholesky-Zerlegung K_ff = L*L^T für symmetrisch positiv definite Matrizen**
* Iterative Lösung nichtlinearer Gleichungen der inversen SCARA-Kinematik abseits von Singularitäten $\to$ **Newton-Raphson-Verfahren mit Jacobi-Matrix J*delta = -r**
* Numerisch stabiles Lösen der SCARA-Inverskinematik nahe der gestreckten Singularität det(J) = 0 $\to$ **Damped Least Squares (J^T*J + lambda^2*I)*delta = -J^T*r**
* *(Überhang-Distraktor)* $\to$ Unbeschränkte Strafzahl-Addition k_global[dof,dof] += 1e19 (Penalty-Verfahren)
* *(Überhang-Distraktor)* $\to$ Explizites Umstellen jeder Spalte ohne Partitionierung per Matrix.Inverse()

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Ideale Fachwerke liefern eine unsymmetrische Matrix $\mathbf{A}$ (LU), elastische FEM-Systeme eine SPD-Matrix $\mathbf{K}_{ff}$ (Cholesky), nichtlineare Kinematik nutzt Newton-Raphson und nahe Singularitäten stabilisiert Damped Least Squares.

---

## Frage 6 [Q03_T01_Q6]: 3D-Orbitkamera: Schutz vor Pol-Singularität (Gimbal Lock) *(multichoice, 1.0 Pkt.)*

In der Klasse `OrbitCamera` bewegt sich die Kamera in Kugelkoordinaten um `LookAt`, während `gl.LookAt` den festen Welt-Up-Vektor $\vec{e}_{\text{up}} = (0, 1, 0)^\top$ übergibt. Warum wird `ElevationDeg` per `Math.Clamp(value, -85.0, 85.0)` begrenzt?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Bei genau 90 Grad verläuft der Sehstrahl parallel zum festen Up-Vektor, sodass das Kreuzprodukt für den Kamera-Rechtsvektor zum Nullvektor kollabiert.
  * *Feedback:* Richtig! Wenn Blickrichtung f und Up-Vektor e_up kollinear sind, verschwindet f x e_up und die View-Matrix entartet bzw. springt unkontrolliert um 180 Grad.
* [ ] (0%) Oberhalb von 85 Grad schneidet die hintere Clipping-Ebene zFar immer direkt den Weltursprung, sodass alle Dreiecke vor dem Zeichnen verworfen werden.
  * *Feedback:* Falsch. Die Clipping-Ebenen zNear und zFar hängen vom Kamera-Abstand Distance ab und nicht vom Elevationswinkel ElevationDeg.
* [ ] (0%) Die Methoden Math.Sin und Math.Cos sind in der .NET-Runtime nur bis maximal 85 Grad definiert und werfen bei genau 90 Grad eine ArithmeticException.
  * *Feedback:* Falsch. Trigonometrische Standardfunktionen sind in .NET für beliebige reelle Winkel im Bogenmaß ohne Ausnahme definiert.
* [ ] (0%) Ab einem Winkel von 90 Grad vertauscht die Grafikkarte automatisch alle Normalenvektoren nach innen, wodurch das Backface-Culling das gesamte Modell ausblendet.
  * *Feedback:* Falsch. Eine Kameradrehung ändert nur die Sichtmatrix, invertiert jedoch keine Oberflächennormalen oder den Umlaufsinn von Polygonen.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** `gl.LookAt` bildet ein orthonormales Kamerasystem über $\vec{s} = \vec{f} \times \vec{e}_{\text{up}}$. Im Zenit oder Nadir ($\phi = \pm 90^\circ$) gilt $\vec{f} \parallel \vec{e}_{\text{up}}$, damit $\vec{s} = \vec{0}$ (Pol-Singularität / Gimbal Lock). Die $5^\circ$-Polkappe $[-85^\circ, +85^\circ]$ verhindert diese Entartung zuverlässig.

---

## Frage 7 [Q03_T01_Q7]: C#-Bug-Diagnose: Race Condition (Lost Update) in `Parallel.For` *(multichoice, 1.0 Pkt.)*

In einer Monte-Carlo-Simulation soll gezählt werden, wie viele von $10\,000$ zufälligen Baugruppen die Toleranzprüfung bestehen:

```csharp
int validCount = 0;
Parallel.For(0, 10_000, i =>
{
    if (IsWithinTolerance(i))
        validCount++;
});
```

Obwohl alle Einzelprüfungen deterministisch sind, liefert `validCount` bei jedem Programmstart unterschiedliche, zu niedrige Werte. Was ist die exakte Ursache und welche Behebung nutzt die Vorlesung?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Das Inkrement validCount++ ist eine nicht-atomare Read-Modify-Write-Folge mit Lost Updates; die Lösung ist eine atomare Operation wie Interlocked.Increment.
  * *Feedback:* Exakt! Mehrere Threads lesen gleichzeitig denselben alten Zählerstand, erhöhen lokal um 1 und überschreiben beim Zurückschreiben gegenseitig ihre Erhöhungen.
* [ ] (0%) Die Methode Parallel.For beendet alle Worker-Threads vorzeitig nach 50 Millisekunden, weshalb am Ende viele Schleifendurchläufe ausgelassen werden.
  * *Feedback:* Falsch. Parallel.For blockiert so lange, bis wirklich sämtliche Iterationen von 0 bis 9999 vollständig abgearbeitet wurden.
* [ ] (0%) In C# werden lokale int-Variablen vom Garbage Collector verschoben, wenn sie innerhalb eines Lambda-Ausdrucks mehr als tausendmal verändert werden.
  * *Feedback:* Falsch. Der Garbage Collector erzeugt keine Lost Updates; die Ursache ist der ungeschützte gleichzeitige Schreibzugriff mehrerer CPU-Kerne.
* [ ] (0%) Ein vorangestelltes volatile vor validCount genügt in C#, damit zusammengesetzte Inkremente auf allen Prozessorkernen vollständig atomar ablaufen.
  * *Feedback:* Falsch. Das Schlüsselwort volatile verhindert nur Compiler-Caching in Registern, macht Lesen-Ändern-Schreiben aber niemals atomar.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** `validCount++` zerfällt in Lesen, Addieren und Schreiben. Für reine Zähler nutzt man `Interlocked.Increment(ref validCount)` bzw. noch schneller: einen thread-lokalen Zwischenzähler je Partition mit abschließendem `Interlocked.Add`.

---

## Frage 8 [Q03_T01_Q8]: Systemanalyse: 2D- vs. 3D-FEM-Fachwerke, Starrkörpermoden & Cholesky *(multichoice, 1.0 Pkt.)*

Welche **zwei** Aussagen zu statischen 2D- und 3D-FEM-Fachwerken sowie zur Cholesky-Zerlegung sind mathematisch zutreffend?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Während ein freies 2D-Fachwerk 3 Starrkörpermoden besitzt, erfordert ein 3D-Fachwerk mit 6x6-Elementmatrizen die Sperrung aller 6 räumlichen Starrkörpermoden.
  * *Feedback:* Richtig! In 2D gibt es 2 Translationen plus 1 Drehung (2N = M + r), im 3D-Raum 3 Translationen plus 3 Drehungen (3N = M + r).
* [x] **(50%)** Nach sauberer Blockpartitionierung auf K_ff ist die reduzierte Steifigkeitsmatrix eines stabil gelagerten Fachwerks symmetrisch positiv definit und per Cholesky lösbar.
  * *Feedback:* Richtig! Alle freien Freiheitsgrade liefern dann strikt positive Eigenwerte und positive Formänderungsenergie für jede Auslenkung u_f != 0.
* [ ] (-50%) Die ungelagerte Gesamtsteifigkeitsmatrix K besitzt bereits vor dem Einbau der Auflager nur strikt positive Eigenwerte und ist direkt regulär invertierbar.
  * *Feedback:* Falsch. Ohne Lagerungen sind Starrkörperbewegungen ohne Dehnung möglich, sodass K singulär ist (3 bzw. 6 Null-Eigenwerte, nur positiv semidefinit).
* [ ] (-50%) Das topologische Abzählkriterium 2N = M + r hängt direkt von Betrag und Angriffsrichtung der äußeren Lasten F ab und ändert sich bei Verdopplung der Last.
  * *Feedback:* Falsch. Statische Bestimmtheit ist eine reine Eigenschaft von Knotenanzahl N, Stabanzahl M und Lagerreaktionen r unabhängig von F.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Für eine erfolgreiche Cholesky-Zerlegung $\mathbf{K}_{ff} = \mathbf{L}\mathbf{L}^\top$ müssen alle Starrkörpermoden (3 in 2D, 6 in 3D) ohne innere Mechanismen durch nicht-kollineare Auflager gesperrt sein.

---
