# Quiz 03 - Test 02 (Vorbereitungstest): Amdahl-Lastskalierung, SCARA-3D & FEM-Assemblierung

**Test-ID:** `Test_02_Vorbereitung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_02_Vorbereitung`  
**Status:** 🟢 Vorbereitungstest (Freigegeben zum Üben)

---

## Frage 1 [Q03_T02_Q1]: Parallele Skalierung: Speedup und Verhalten bei verdoppelter Problemgröße *(cloze, 2.0 Pkt.)*

Eine Partikelsimulation mit $N = 10^6$ Partikeln benötigt auf einem Kern genau $T_1 = 150\,\text{ms}$. Davon entfallen $20\,\%$ ($s = 0{,}20$) auf die feste serielle Vor- und Nachbereitung ($T_{\text{ser}} = 30\,\text{ms}$), während die übrige Laufzeit parallelisiert ohne Kommunikationsverlust auf $p = 4$ CPU-Kernen abläuft.

**a)** Berechnen Sie den theoretischen Speedup $S(4)$ bei der Ausgangsgröße $N = 10^6$ als Dezimalzahl ohne Einheit: {1:NUMERICAL:=2.5:0.02#Exakt! S(4) = 1 / (0.20 + 0.80 / 4) = 1 / 0.40 = 2.5.~%50%0.4:0.01#Teilpunkte: 0.40 ist das Laufzeitverhältnis T_4 / T_1, gesucht war aber der Kehrwert S(4).~%50%3.2:0.02#Teilpunkte: 3.2 multipliziert 0.80 mit 4 ohne Berücksichtigung des seriellen Nenners.}

**b)** Nun wird die Partikelzahl auf $N = 2 \cdot 10^6$ verdoppelt: Der serielle Vorbereitungsanteil bleibt konstant bei $T_{\text{ser}} = 30\,\text{ms}$, während sich der parallelisierbare Rechenaufwand verdoppelt. Berechnen Sie die neue Gesamtlaufzeit $T_4$ auf $p = 4$ Kernen in **Millisekunden ($\text{ms}$)**: {1:NUMERICAL:=90.0:0.5#Richtig! Der parallele Anteil wächst auf 2 * 120 ms = 240 ms, verteilt auf 4 Kerne sind das 60 ms; plus 30 ms seriell ergibt T_4 = 90.0 ms.~%50%120.0:0.5#Teilpunkte: 120.0 ms verdoppelt fälschlicherweise auch den konstanten seriellen Teil (60 + 240/4 = 120).~%50%75.0:0.5#Teilpunkte: 75.0 ms skaliert die gesamte Laufzeit ideal linear mit 150 * 2 / 4 ohne konstanten seriellen Anteil.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Speedup bei $N = 10^6$:** $S(4) = \frac{1}{s + \frac{1 - s}{4}} = \frac{1}{0{,}20 + \frac{0{,}80}{4}} = \frac{1}{0{,}40} = 2{,}5$.

  * **Laufzeit bei $N = 2 \cdot 10^6$:** Der parallele Ausgangsaufwand beträgt $0{,}80 \cdot 150\,\text{ms} = 120\,\text{ms}$ und verdoppelt sich auf $240\,\text{ms}$. Auf $4$ Kernen ergibt das $\frac{240}{4} = 60\,\text{ms}$, zuzüglich der festen seriellen $30\,\text{ms}$ also $T_4 = 90{,}0\,\text{ms}$.

---

## Frage 2 [Q03_T02_Q2]: SCARA-Vorwärtskinematik: 3D-Abstand des Greifers zum Ursprung *(numerical, 1.5 Pkt.)*

Ein 4-Achs-SCARA-Roboter besitzt die geometrischen Abmessungen $H_{\text{Base}} = 0{,}60\,\text{m}$, $L_1 = 1{,}00\,\text{m}$ und $L_2 = 0{,}80\,\text{m}$. In der aktuellen Pose stehen die beiden Schwenkwinkel um $+Y$ auf $\theta_1 = +30^\circ$ und $\theta_2 = +30^\circ$, während die Pinole um $d_3 = 0{,}20\,\text{m}$ nach unten ausgefahren ist.

Berechnen Sie den euklidischen 3D-Abstand $\|\vec{p}_{\text{TCP}}\|_2 = \sqrt{x_{\text{TCP}}^2 + y_{\text{TCP}}^2 + z_{\text{TCP}}^2}$ des Greifers vom Hallenursprung $(0;\;0;\;0)\,\text{m}$ in **Metern** (auf drei Nachkommastellen gerundet).

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `1.785` (± `0.01`) → 100%:** Exakt! p_TCP = (1.2660, 0.40, -1.1928) m und ||p_TCP||_2 = sqrt(1.2660^2 + 0.40^2 + 1.1928^2) = 1.785 m.
* **Wert `1.844` (± `0.01`) → 50%:** Teilpunkte: Sie haben für den zweiten Arm mit theta2 = 30° statt des Summenwinkels theta1 + theta2 = 60° gerechnet.
* **Wert `1.739` (± `0.01`) → 50%:** Teilpunkte: 1.739 m ist nur der ebene Abstand sqrt(x^2 + z^2) ohne die vertikale Koordinate y = HBase - d3 = 0.40 m.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

1. Ebene Greiferkoordinaten mit $\theta_1 + \theta_2 = 60^\circ$:
   $x_{\text{TCP}} = 1{,}00\cos(30^\circ) + 0{,}80\cos(60^\circ) = 0{,}8660 + 0{,}4000 = 1{,}2660\,\text{m}$,  
   $z_{\text{TCP}} = -\big(1{,}00\sin(30^\circ) + 0{,}80\sin(60^\circ)\big) = -(0{,}5000 + 0{,}6928) = -1{,}1928\,\text{m}$.

2. Höhe und Gesamtabstand: $y_{\text{TCP}} = 0{,}60 - 0{,}20 = 0{,}400\,\text{m}$, daraus $\|\vec{p}_{\text{TCP}}\|_2 = \sqrt{1{,}2660^2 + 0{,}400^2 + (-1{,}1928)^2} = 1{,}785\,\text{m}$.

---

## Frage 3 [Q03_T02_Q3]: C#-Code-Tracing: 1D-FEM-Assemblierung einer 4×4-Matrix (Scatter-Add) *(numerical, 1.5 Pkt.)*

Drei 1D-Federelemente verbinden insgesamt vier Knoten (`4 × 4`-Systemmatrix `K`) in einer verzweigten Federkette:

```csharp
double[,] K = new double[4, 4];
double[] kElem = { 100.0, 250.0, 150.0 };
int[,] nodes = { { 0, 1 }, { 1, 2 }, { 1, 3 } };

for (int e = 0; e < 3; e++)
{
    int i = nodes[e, 0];
    int j = nodes[e, 1];
    double ke = kElem[e];

    K[i, i] += ke;
    K[i, j] -= ke;
    K[j, i] -= ke;
    K[j, j] += ke;
}

double traceCenter = K[1, 1] + K[1, 2] + K[0, 1];
```

Welchen exakten numerischen Wert besitzt die Variable `traceCenter` nach Beendigung der Schleife?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `150.0` (± `0.1`) → 100%:** Richtig! Am Verzweigungsknoten 1 summieren sich alle drei Elemente auf K[1,1] = 100 + 250 + 150 = 500; mit K[1,2] = -250 und K[0,1] = -100 folgt 500 - 250 - 100 = 150.0.
* **Wert `500.0` (± `0.1`) → 50%:** Teilpunkte: 500.0 ist nur der Diagonaleintrag K[1,1] ohne Addition der beiden negativen Kopplungsterme K[1,2] und K[0,1].
* **Wert `-200.0` (± `0.1`) → 50%:** Teilpunkte: Sie haben K[1,1] beim letzten Element auf 150.0 überschrieben statt += zu addieren (150 - 250 - 100 = -200).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Knoten $1$ ist an allen drei Elementen beteiligt, weshalb $K[1,1] = 100 + 250 + 150 = 500{,}0$ beträgt. Die Kopplungsglieder lauten $K[1,2] = -250{,}0$ (Element 1) und $K[0,1] = -100{,}0$ (Element 0). Damit ergibt sich `traceCenter = 500.0 + (-250.0) + (-100.0) = 150.0`.

---

## Frage 4 [Q03_T02_Q4]: C#-Code-Lückentext: Thread-lokale Reduktion in `Parallel.For` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie die folgende Methode zur parallelen Berechnung der gesamten kinetischen Energie ohne Race Conditions und ohne unnötige Cache-Invalidierungen pro Schleifenschritt:

```csharp
double ComputeTotalKineticEnergy(Particle[] particles, double mass)
{
    double totalKin = 0.0;
    object syncObj = new object();

    Parallel.For(0, particles.Length, () => [[1]], (i, state, localSum) =>
    {
        double vSq = particles[i].Vx * particles[i].Vx + particles[i].Vy * particles[i].Vy;
        return [[2]] + 0.5 * mass * vSq;
    },
    localSum => { lock (syncObj) { [[3]] += localSum; } });

    return totalKin;
}
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `0.0`
* `[[2]]` (Gruppe 2): `localSum`
* `[[3]]` (Gruppe 3): `totalKin`
* `[[4]]` (Gruppe 1): `1.0`
* `[[5]]` (Gruppe 1): `-1.0`
* `[[6]]` (Gruppe 2): `totalKin`
* `[[7]]` (Gruppe 2): `vSq`
* `[[8]]` (Gruppe 3): `localSum`
* `[[9]]` (Gruppe 3): `mass`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** Die Überladung von `Parallel.For` initialisiert für jeden Worker-Thread einen privaten Akkumulator (`() => 0.0`), summiert innerhalb der Partition lokal in `localSum + 0.5 * mass * vSq` ohne Synchronisation und überträgt erst in `localFinally` genau einmal unter `lock (syncObj)` in die Gesamtsumme `totalKin`.

---

## Frage 5 [Q03_T02_Q5]: Pipeline-Reihenfolge: Frame-Aufbau in `OpenGlView_OpenGLDraw` *(ddwtos, 1.0 Pkt.)*

Bringen Sie die **vier zwingenden Ausführungsphasen eines einzelnen 3D-Frames** in der Render-Methode `OpenGlView_OpenGLDraw` in die richtige zeitliche Reihenfolge:

**Phase 1:** [[1]] (Bildinhalt und Tiefeninformation aus dem vorigen Durchlauf verwerfen)  

**Phase 2:** [[2]] (Aktiven Transformationszustand neutral für den neuen Szenenaufbau initialisieren)  

**Phase 3:** [[3]] (Globale Beobachterperspektive für das aktuelle Einzelbild einbringen)  

**Phase 4:** [[4]] (Hierarchische Roboter- und Werkstückgeometrie rekursiv durchlaufen)

**Drag-and-Drop-Bausteine (`ddwtos`):**
* `[[1]]` (Gruppe 1): `gl.Clear(GL_COLOR_BUFFER_BIT | GL_DEPTH_BUFFER_BIT)`
* `[[2]]` (Gruppe 1): `gl.MatrixMode(GL_MODELVIEW) und gl.LoadIdentity()`
* `[[3]]` (Gruppe 1): `_camera.Apply(gl)`
* `[[4]]` (Gruppe 1): `_rootNode.Render(gl)`
* `[[5]]` (Gruppe 1): `gl.LoadIdentity() erst nach _camera.Apply(gl)`
* `[[6]]` (Gruppe 1): `gl.MatrixMode(GL_PROJECTION) und gl.Perspective(...) ohne Rückwechsel`

**Musterherleitung & Gesamt-Feedback:**

**Render-Reihenfolge:** Erst müssen Farb- und Tiefenpuffer gelöscht werden, danach wird `GL_MODELVIEW` per `LoadIdentity()` zurückgesetzt. Anschließend lädt `_camera.Apply(gl)` die globale Sichtmatrix, auf die `_rootNode.Render(gl)` alle lokalen Objekttransformationen per Stack aufmultipliziert.

---

## Frage 6 [Q03_T02_Q6]: Hardware-Effizienz: Leistungseinbruch bei parallelem Array-Zähler *(multichoice, 1.0 Pkt.)*

Um bei $4$ Threads ohne `lock` zu zählen, legt ein Entwickler `long[] partialCounts = new long[4];` an und lässt Thread `t` in jeder Iteration `partialCounts[t]++` ausführen. Das Ergebnis ist exakt, aber der parallele Lauf dauert deutlich länger als die sequentielle Version. Was ist die Hauptursache?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Alle vier benachbarten 8-Byte-Werte liegen in derselben 64-Byte-Cache-Line, sodass sich die Kerne fortlaufend den Cache invalidieren.
  * *Feedback:* Exakt! Da CPU-Kerne nur ganze 64-Byte-Blöcke kohärent halten, erzwingt jeder Schreibzugriff auf partialCounts[t] teures Cache-Line-Ping-Pong (False Sharing).
* [ ] (0%) Jeder Zugriff über den Index [t] erzwingt in .NET eine Synchronisationssperre auf dem Array-Kopf, die alle Threads serialisiert.
  * *Feedback:* Falsch. Indexzugriffe auf verwaltete Arrays führen zwar Bounds Checks durch, setzen jedoch keine impliziten Locks oder Sperren auf das Array.
* [ ] (0%) Die wiederholte Inkrementierung innerhalb der Schleife unterbindet die Registerzuweisung und schreibt alle lokalen Zähler direkt ins RAM.
  * *Feedback:* Falsch. Der Effekt entsteht auch bei aktiver Registeroptimierung nicht wegen fehlender Register, sondern durch Hardware-Kohärenzkonflikte zwischen den L1-Caches.
* [ ] (0%) Bei einem Array der Länge vier verteilt der ThreadPool alle Aufgaben unsymmetrisch und lässt drei Worker-Threads untätig im Leerlauf warten.
  * *Feedback:* Falsch. Bei vier Partitionen arbeiten alle vier Threads gleichzeitig; gerade diese gleichzeitigen Schreibzugriffe in dieselbe Cache-Line lösen die Verlangsamung aus.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Vier `long`-Einträge belegen zusammen $4 \times 8 = 32\,\text{Bytes}$ und fallen somit gemeinsam in eine einzelne $64\,\text{Byte}$-Cache-Line. Trotz disjunkter Indizes (*False Sharing*) invalidiert jeder Schreibzugriff eines Kerns die Cache-Line bei den übrigen Kernen.

---

## Frage 7 [Q03_T02_Q7]: C#-Code-Diagnose: Geometrische Verzerrung im SCARA-Szenengraphen *(multichoice, 1.0 Pkt.)*

Ein Entwickler baut den Szenengraphen für die beiden SCARA-Ausleger wie folgt auf, um Arm 1 doppelt so lang darzustellen:

```csharp
var root = new SceneNode("Root");
var arm1 = new SceneNode("UpperArm") { Ty = 0.5f, Ry = 30.0f, Sx = 2.0f };
var arm2 = new SceneNode("ForeArm")  { Tx = 1.0f, Ry = -45.0f };
var pinole = new SceneNode("Pinole") { Tx = 0.8f, Ty = -0.15f };

root.AddChild(arm1);
arm1.AddChild(arm2);
arm2.AddChild(pinole);

root.Render(gl);
```

Nach dem Aufruf `root.Render(gl)` erscheinen nicht nur Arm 1, sondern auch die Gelenkkugel von Arm 2 und die zylindrische Pinole entlang einer Achse auf das Doppelte in die Breite gezogen. Was ist die exakte Ursache in `SceneNode.Render`?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Die lokale Skalierung Sx auf dem Elternknoten bleibt auf dem Matrix-Stack aktiv, während alle Children rekursiv gezeichnet werden.
  * *Feedback:* Richtig! Da SceneNode.Render gl.Scale vor der Schleife über Children aufruft, vererbt sich die Dehnung multiplikativ auf den gesamten Teilbaum.
* [ ] (0%) Durch die Verknüpfung über AddChild überschreibt das Child-Property intern die Skalierungswerte aller nachfolgenden Geschwisterknoten.
  * *Feedback:* Falsch. AddChild setzt ausschließlich die Parent/Children-Referenzen, verändert jedoch keine lokalen Sx-, Sy- oder Sz-Felder anderer Knoten.
* [ ] (0%) In der Matrixkette verliert gl.Rotate durch das vorherige gl.Scale die Orthogonalität und bildet jeden nachfolgenden Zylinder als Ellipse ab.
  * *Feedback:* Falsch. In SceneNode.Render steht gl.Rotate zwar vor gl.Scale, aber die Verzerrung entsteht durch die Vererbung der Skalierung an die Kinder.
* [ ] (0%) Da GL_NORMALIZE nach einer Skalierung im Szenengraphen fehlt, verschiebt OpenGL auch die lokalen X-Abstände aller Kindknoten nach außen.
  * *Feedback:* Falsch. GL_NORMALIZE korrigiert lediglich Normalenvektoren für die Beleuchtung, hat aber keinen Einfluss auf Bauteilabmessungen oder Ellipsenform.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Gelenkknoten im Szenengraphen müssen die Skalierung `(1, 1, 1)` beibehalten. Die Abmessungen eines einzelnen Bauteils werden ausschließlich lokal innerhalb von `RenderCustomGeometry` von einem eigenen `gl.PushMatrix()` / `gl.PopMatrix()`-Block gekapselt.

---

## Frage 8 [Q03_T02_Q8]: Systemanalyse: Einbau von Auflagerbedingungen in FEM-Matrizen (Kapitel 07) *(multichoice, 1.0 Pkt.)*

Welche **zwei** Aussagen begründen fachlich korrekt, weshalb in `CholeskySolver` eine explizite **Blockpartitionierung** statt vereinfachter Matrix-Modifikationen eingesetzt wird?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Ein hoher Penalty-Diagonaleintrag (z. B. 10^19) verschlechtert die Konditionszahl drastisch und erzeugt Gleitkomma-Auslöschung.
  * *Feedback:* Richtig! Differenzen über mehr als zwölf Größenordnungen führen in 64-Bit-double zum Verlust signifikanter Nachkommastellen bei den Verschiebungen.
* [x] **(50%)** Das bloße Nullsetzen einer Lagerzeile mit Eins auf der Diagonale verletzt ohne Spaltenelimination die Symmetrie für Cholesky.
  * *Feedback:* Richtig! Cholesky setzt zwingend eine symmetrische Matrix K_ff = K_ff^T voraus; asymmetrische Modifikationen machen die Zerlegung ungültig.
* [ ] (-50%) Eine direkte Lösung des Gesamtsystems ohne Partitionierung gelingt nur, wenn alle Knotenkoordinaten ganzzahlig im JSON-Modell stehen.
  * *Feedback:* Falsch. Die Lösbarkeit hängt nicht von Ganzzahligkeit ab, sondern von der mathematischen Regularität und Symmetrie nach Entfernung gelagerter DOFs.
* [ ] (-50%) Ohne Penalty-Addition auf die Diagonale könnten einzelne Elementsteifigkeiten bei Druckstäben negativ in der Matrix erscheinen.
  * *Feedback:* Falsch. Die axiale Federsteifigkeit E*A/L ist für jeden Stab positiv; auch unter Druck bleiben die Diagonalen einer Elementmatrix positiv semidefinit.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Saubere Blockpartitionierung ($\mathbf{K}_{ff}\mathbf{u}_f = \mathbf{f}_f$, $\mathbf{f}_p = \mathbf{K}_{pf}\mathbf{u}_f$ bei $\mathbf{u}_p=\mathbf{0}$) bewahrt exakte Symmetrie, natürliche Konditionszahl und liefert präzise Auflagerreaktionen ohne Zahlenauslöschung.
