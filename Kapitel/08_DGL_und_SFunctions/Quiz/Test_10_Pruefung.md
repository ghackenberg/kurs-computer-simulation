# Quiz 03 - Test 10 (Prüfungstest): Schrägstab-Spannung, SCARA-Winkel & Löser-Architektur

**Test-ID:** `Test_10_Pruefung`  
**Kategorie:** `$course$/Quiz_03_Termin_08/Test_10_Pruefung`  
**Status:** 🔴 Prüfungstest (Klausurpool)

---

## Frage 1 [Q03_T10_Q1]: Schräger Fachwerkstab (Inversion): Längenänderung und Normalspannung aus Druckkraft *(cloze, 2.0 Pkt.)*

Ein schräger Stahlstab eines ebenen Fachwerks verbindet die Knoten $(0;\; 0)\,\text{m}$ und $(3;\; 4)\,\text{m}$ (Stablänge $L = 5{,}0\,\text{m}$). Er besitzt den Elastizitätsmodul $E = 200\,\text{GPa} = 2{,}0 \cdot 10^{11}\,\text{N/m}^2$ sowie die Querschnittsfläche $A = 2{,}0\,\text{cm}^2 = 2{,}0 \cdot 10^{-4}\,\text{m}^2$. Die FEM-Auswertung liefert eine axiale Druckkraft von $N = -40{,}0\,\text{kN}$.

**a)** Berechnen Sie die elastische Längenänderung $\Delta L$ des Stabs in **Millimetern ($\text{mm}$)** (inklusive Vorzeichen): {1:NUMERICAL:=-5.0:0.05#Exakt! Mit k = 8.0e6 N/m und N = -40000 N folgt DeltaL = -40000 / 8.0e6 = -0.005 m = -5.0 mm.~%50%5.0:0.05#Teilpunkte - Betrag korrekt, aber Druckkraft erzeugt eine Verkürzung und damit negatives DeltaL.~%50%-0.005:0.0005#Teilpunkte - -0.005 m ist die Längenänderung in Metern statt in Millimetern (-5.0 mm).}

**b)** Berechnen Sie die resultierende axiale Normalspannung $\sigma$ im Stab in **Megapascal ($\text{MPa}$)** (inklusive Vorzeichen): {1:NUMERICAL:=-200.0:1.0#Richtig! sigma = N / A = -40000 N / 2.0e-4 m^2 = -200e6 Pa = -200 MPa.~%50%200.0:1.0#Teilpunkte - Betrag stimmt, aber Druckspannung trägt nach der Kurskonvention ein negatives Vorzeichen.~%50%-20.0:0.5#Teilpunkte - Zehnerpotenzfehler bei der Umrechnung der Querschnittsfläche von cm^2 in m^2.}


**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:**

  * **Normalspannung $\sigma$:** $\sigma = \frac{N}{A} = \frac{-40\,000\,\text{N}}{2{,}0 \cdot 10^{-4}\,\text{m}^2} = -2{,}0 \cdot 10^8\,\text{Pa} = -200\,\text{MPa}$.

  * **Längenänderung $\Delta L$:** Über die Steifigkeit $k = \frac{E \cdot A}{L} = \frac{2{,}0 \cdot 10^{11} \cdot 2{,}0 \cdot 10^{-4}}{5{,}0} = 8{,}0 \cdot 10^6\,\text{N/m}$ folgt $\Delta L = \frac{N}{k} = \frac{-40\,000\,\text{N}}{8{,}0 \cdot 10^6\,\text{N/m}} = -0{,}005\,\text{m} = -5{,}0\,\text{mm}$.

---

## Frage 2 [Q03_T10_Q2]: SCARA-Kinematik (Inversion): Ellbogenwinkel aus Zielkoordinate $z$ bestimmen *(numerical, 1.5 Pkt.)*

Ein SCARA-Roboter besitzt zwei gleich lange Horizontalausleger $L_1 = 1{,}0\,\text{m}$ und $L_2 = 1{,}0\,\text{m}$ im rechtshändigen OpenGL-Raum (positive Drehungen um `+Y` schwenken die `+X`-Achse Richtung `-Z`). Das Schultergelenk steht exakt auf $\theta_1 = 0^\circ$.

Berechnen Sie den gesuchten Ellbogenwinkel $\theta_2 \in [-90^\circ, +90^\circ]$ in **Grad**, sodass der TCP exakt die globale Z-Koordinate $z_{\text{TCP}} = -0{,}50\,\text{m}$ erreicht.

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `30.0` (± `0.2`) → 100%:** Exakt! Aus z = -(L1 * sin(0°) + L2 * sin(theta2)) = -sin(theta2) = -0.50 folgt sin(theta2) = +0.50 und theta2 = +30.0°.
* **Wert `-30.0` (± `0.2`) → 50%:** Teilpunkte: Betrag korrekt, aber Vorzeichenfehler! In OpenGL führt positives +theta2 zu negativem z_TCP.
* **Wert `60.0` (± `0.2`) → 50%:** Teilpunkte: Sie haben arccos(0.5) = 60° berechnet statt arcsin(0.5) = 30° für die Z-Komponente zu nutzen.

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Aus der analytischen Vorwärtskinematik $z_{\text{TCP}} = -\big(L_1\sin\theta_1 + L_2\sin(\theta_1+\theta_2)\big)$ folgt mit $\theta_1 = 0^\circ$ und $L_2 = 1{,}0\,\text{m}$:  

$-0{,}50 = -\sin\theta_2 \implies \sin\theta_2 = 0{,}50 \implies \theta_2 = +30{,}0^\circ$ im Intervall $[-90^\circ, +90^\circ]$.

---

## Frage 3 [Q03_T10_Q3]: C#-Code-Tracing: Parallele Effizienz auf 8 Kernen in `ParallelRunner` *(numerical, 1.5 Pkt.)*

Nach dem Warmup werden für eine Partikelsimulation die Laufzeiten auf einem Kern (`t1`) und auf acht Kernen (`t8`) gemessen und prozentual ausgewertet:

```csharp
double t1 = 240.0; // ms auf 1 Kern
double t8 = 40.0;  // ms auf 8 Kernen
int p = 8;
double speedup = t1 / t8;
double effPercent = (speedup / p) * 100.0;
```

Welchen exakten numerischen Wert (in Prozent) besitzt die Variable `effPercent`?

**Automatische Bewertung & Teilpunkte (`numerical`):**
* **Wert `75.0` (± `0.1`) → 100%:** Richtig! speedup = 240.0 / 40.0 = 6.0; effPercent = (6.0 / 8) * 100.0 = 75.0 %.
* **Wert `6.0` (± `0.05`) → 50%:** Teilpunkte: 6.0 ist nur der Speedup S(8) ohne Division durch die Kernanzahl p = 8 und Prozent-Faktor 100.
* **Wert `0.75` (± `0.01`) → 50%:** Teilpunkte: 0.75 ist die parallele Effizienz als Dezimalbruch statt in Prozent (75.0 %).

**Musterherleitung & Gesamt-Feedback:**

**Musterherleitung:** Der gemessene Speedup beträgt $S(8) = \frac{240{,}0}{40{,}0} = 6{,}0$. Daraus berechnet sich die parallele Effizienz zu $E(8) = \frac{6{,}0}{8} = 0{,}75 = 75{,}0\,\%$.

---

## Frage 4 [Q03_T10_Q4]: C#-Code-Lückentext: T03-JSON-Import in `T03TrussImporter` *(gapselect, 1.0 Pkt.)*

Vervollständigen Sie den Auszug aus `T03TrussImporter.FromJson`, der 2D-Knotenlagerungen und äußere Lasten aus Termin 03 (in $\text{kN}$) in das SI-FEM-Modell von Termin 07 überträgt:

```csharp
if (nDto.IsFixedSupport)
{
    model.FixDof(femNode.[[1]]);
    model.FixDof(femNode.DofY);
}
else if (nDto.IsRollerSupport)
{
    model.[[2]](femNode.DofY);
}
// ... in der anschließenden Loads-Schleife (aufgelöster Knoten: node):
model.SetExternalForce(node.DofX, model.ExternalForces[node.DofX] + lDto.Fx * [[3]]);
```

**Dropdown-Optionen (`gapselect`):**
* `[[1]]` (Gruppe 1): `DofX`
* `[[2]]` (Gruppe 2): `FixDof`
* `[[3]]` (Gruppe 3): `1000.0`
* `[[4]]` (Gruppe 1): `Id`
* `[[5]]` (Gruppe 1): `X`
* `[[6]]` (Gruppe 2): `AddNode`
* `[[7]]` (Gruppe 2): `AddElement`
* `[[8]]` (Gruppe 3): `0.001`
* `[[9]]` (Gruppe 3): `1e6`

**Musterherleitung & Gesamt-Feedback:**

**Erklärung:** Ein Festlager sperrt sowohl `femNode.DofX` als auch `femNode.DofY`, ein Loslager sperrt nur `FixDof(femNode.DofY)`. Da das T03-JSON Kräfte in $\text{kN}$ speichert, skaliert der Faktor `1000.0` exakt in die SI-Einheit Newton ($\text{N}$).

---

## Frage 5 [Q03_T10_Q5]: Konzept-Zuordnung: Wahl des mathematischen Gleichungslösers (Kapitel 07) *(matching, 1.0 Pkt.)*

Ordnen Sie den vier ingenieurwissenschaftlichen Systemklassen jeweils das numerisch am besten geeignete Lösungsverfahren aus Kapitel 07 zu (beachten Sie zwei Überhang-Distraktoren).

**Zuordnungspaare & Überhang-Distraktoren (`matching`):**
* Statisch bestimmtes ideales Fachwerk A*s = b mit unsymmetrischer Matrix A $\to$ **LU-Zerlegung (Gauß-Elimination mit Faktorisierung)**
* Elastisches 2D/3D-FEM-System K_ff*u_f = f_f moderater Größe (SPD) $\to$ **Direkte Cholesky-Zerlegung K_ff = L*L^T**
* Sehr großes, dünnbesetztes SPD-FEM-Netz mit über 100.000 Freiheitsgraden $\to$ **Sparse Cholesky oder Verfahren Konjugierter Gradienten (CG)**
* Nichtlineares kinematisches Gleichungssystem abseits von Singularitäten $\to$ **Iteratives Newton-Raphson-Verfahren mit Jacobi-Matrix**
* *(Überhang-Distraktor)* $\to$ Ungefilterte Penalty-Addition k[dof,dof] += 1e19 ohne Partitionierung
* *(Überhang-Distraktor)* $\to$ Beenden von Worker-Threads mittels Thread.Abort() bei Konvergenz

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** Unsymmetrische ideale Systeme nutzt man mit LU, kompakte elastische SPD-Systeme mit direktem Cholesky, große dünnbesetzte SPD-Systeme ($>10^5$ DOFs) mit Sparse Cholesky / CG und nichtlineare Kinematik mit Newton-Raphson.

---

## Frage 6 [Q03_T10_Q6]: Rechnerarchitektur: Prozess vs. Thread in parallelen Simulationen *(multichoice, 1.0 Pkt.)*

Worin besteht der entscheidende systemtechnische Unterschied zwischen einem **Prozess** und mehreren **Threads** innerhalb eines Simulationsprogramms (Kapitel 06)?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** Threads eines Prozesses teilen sich einen gemeinsamen Heap mit schnellem Zugriff im Mikrosekundenbereich, während Prozesse getrennte Adressräume und teure IPC nutzen.
  * *Feedback:* Exakt! Da alle Threads denselben Heap sehen, gelingt Datenaustausch in ns bis us, verlangt aber Schutz vor Schreibkonflikten wie Race Conditions.
* [ ] (0%) Jeder neu gestartete Thread reserviert einen vollständig getrennten RAM-Bereich vom Betriebssystem und kommuniziert mit anderen Threads über Netzwerk-Sockets.
  * *Feedback:* Falsch. Eigene isolierte Adressräume besitzen nur Prozesse (`.exe`); Threads teilen sich den Heap und haben lediglich jeweils einen eigenen Stack.
* [ ] (0%) In .NET besitzen Prozesse keinen eigenen Stack-Speicher für lokale Variablen, weshalb Schleifenzähler immer über Inter-Process Communication gesichert werden müssen.
  * *Feedback:* Falsch. Jeder Thread besitzt seinen eigenen privaten Stack für lokale Variablen, weshalb rein lokale Variablen völlig thread-sicher sind.
* [ ] (0%) Der Kontextwechsel zwischen zwei eigenständigen Prozessen läuft hundertfach schneller ab als zwischen zwei Threads im selben ThreadPool der Anwendung.
  * *Feedback:* Falsch. Ein Prozesswechsel erfordert den Tausch des gesamten Speicher-Mappings (ms-Bereich), während Thread-Wechsel um Größenordnungen schneller ablaufen.

**Musterherleitung & Gesamt-Feedback:**

**Begründung:** Prozesse (`.exe`) sind stark isoliert (eigener Heap/RAM, teure IPC im ms-Bereich). Threads teilen sich innerhalb eines Prozesses den Heap (schneller Austausch, aber Race-Condition-Risiko) bei jeweils eigenem Stack.

---

## Frage 7 [Q03_T10_Q7]: C#-Bug-Diagnose: Scheinwerfer (`GL_LIGHT1`) vor `_camera.Apply(gl)` gesetzt *(multichoice, 1.0 Pkt.)*

Für eine Szenenbeleuchtung positioniert ein Entwickler einen OpenGL-Spot (`GL_LIGHT1`) innerhalb von `OpenGlView_OpenGLDraw` vor dem Kamera-Aufruf:

```csharp
gl.Clear(OpenGL.GL_COLOR_BUFFER_BIT | OpenGL.GL_DEPTH_BUFFER_BIT);
gl.MatrixMode(OpenGL.GL_MODELVIEW);
gl.LoadIdentity();
gl.Light(OpenGL.GL_LIGHT1, OpenGL.GL_POSITION, spotPos);
_camera.Apply(gl);
```

Beim Drehen der Kamera mit der linken Maustaste wandert der Lichtkegel nun wie eine Stirnlampe fest mit der Kamera mit, statt am Roboterort im Raum stehenzubleiben. Warum?

**Antwortoptionen (Single-Choice):**
* [x] **(100%)** OpenGL multipliziert Lichtpositionen sofort mit der aktuellen ModelView-Matrix; vor _camera.Apply ist diese noch die Einheitsmatrix im Kamerasystem.
  * *Feedback:* Richtig! Nur wenn gl.Light(GL_LIGHT1, GL_POSITION, ...) nach _camera.Apply(gl) steht, wird die Weltposition über die View-Matrix korrekt in den Raum transformiert.
* [ ] (0%) Durch das Aktivieren von GL_LIGHT1 unmittelbar nach gl.LoadIdentity() deaktiviert OpenGL selbstständig die gesamte OrbitCamera-Rotation um den Zielpunkt.
  * *Feedback:* Falsch. Die Kamera dreht sich regulär weiter; lediglich das Licht bleibt an das Auge geheftet, weil die View-Matrix beim Aufruf von gl.Light noch fehlte.
* [ ] (0%) Die Lichtkonstante GL_LIGHT1 darf laut SharpGL-Zustandsmaschine ausschließlich direkt im Konstruktor nach gl.ClearColor aufgerufen werden und nie in Draw.
  * *Feedback:* Falsch. Bewegliche oder raumfeste Lichtpositionen werden gerade in jedem OpenGLDraw-Frame direkt nach _camera.Apply(gl) neu übergeben.
* [ ] (0%) Da spotPos noch vor der Projektionsmatrix gesetzt wird, verwandelt OpenGL die Punktlichtquelle intern automatisch in ein reines Umgebungslicht ohne Kegel.
  * *Feedback:* Falsch. GL_PROJECTION wird bereits in Resized eingerichtet; hier liegt spotPos vor der View-Transformation _camera.Apply(gl) in MODELVIEW.

**Musterherleitung & Gesamt-Feedback:**

**Lösung:** OpenGL transformiert übergebene `GL_POSITION`- und `GL_SPOT_DIRECTION`-Werte zum Zeitpunkt des `gl.Light(...)`-Aufrufs mit der aktuellen `GL_MODELVIEW`-Matrix. Soll die Lichtquelle weltfest im Hallenraum stehen, muss sie zwingend **nach** `_camera.Apply(gl)` gesetzt werden.

---

## Frage 8 [Q03_T10_Q8]: Systemanalyse: Granularität, `ConcurrentBag<T>` & `CancellationToken` (Kapitel 06) *(multichoice, 1.0 Pkt.)*

Welche **zwei** Aussagen zur sicheren und effizienten Nutzung der Task Parallel Library (TPL) in C# sind fachlich zutreffend?

**Antwortoptionen (Multiple-Select):**
* [x] **(50%)** Zu feine Arbeitspakete in Parallel.For führen durch ThreadPool-Overhead zu schlechterem Speedup (S(p) < 1) als sequentieller Code.
  * *Feedback:* Richtig! Wenn eine Iteration nur wenige Nanosekunden dauert, übersteigt die ThreadPool-Verwaltungszeit den Rechengewinn deutlich.
* [x] **(50%)** Für unabhängige parallele Ergebnisse nutzt man `ConcurrentBag<T>`, während CancellationToken einen sicheren kooperativen Abbruch ermöglicht.
  * *Feedback:* Richtig! `ConcurrentBag<T>` arbeitet threadsicher im Gegensatz zu `List<T>`, und CancellationToken vermeidet inkonsistente Abbrüche wie Thread.Abort().
* [ ] (-50%) Eine reguläre generische `List<T>` garantiert in C# automatisch threadsichere Add()-Aufrufe innerhalb einer parallelen Parallel.For-Schleife.
  * *Feedback:* Falsch. Standard-`List<T>` ist nicht threadsicher; paralleles Aufrufen von Add() führt zu Datenverlust oder internen Ausnahmen.
* [ ] (-50%) Streng sequentielle Iterationsketten wie x_{k+1} = f(x_k) lassen sich durch Parallel.For auf 16 Kernen stets unmittelbar um den Faktor 16 beschleunigen.
  * *Feedback:* Falsch. Wegen der direkten Datenabhängigkeit auf den Vorgängerschritt sind solche Schrittketten nicht ohne Weiteres parallelisierbar.

**Musterherleitung & Gesamt-Feedback:**

**Zusammenfassung:** Effiziente TPL-Nutzung verlangt hinreichend grobe Arbeits-Chunks, `ConcurrentBag<T>` statt ungeschützter `List<T>`, sowie kooperative Abbruchprüfung per `CancellationToken` statt `Thread.Abort()`.

---
