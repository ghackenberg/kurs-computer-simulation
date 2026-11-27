# Quiz 03: 3D-OpenGL, Multithreading & Statische FEM-Fachwerke

**Quiz-ID:** `Quiz_03_Termin_08`  
**Export-XML:** `../Moodle/Quiz_03_Termin_08.xml`  
**Prüfungszeitpunkt:** Zu Beginn von Termin 08 (erste 15 Minuten vor dem Theorie-Impuls zu Kapitel 08)  
**Stoffabgrenzung (Rückwärts-Kausalität):** Kapitel 05 (3D-OpenGL mit SharpGL, Szenengraph, OrbitCamera, Phong), Kapitel 06 (Multithreading & TPL, Amdahlsches Gesetz, Race Conditions, False Sharing, asynchrone WPF-Entkopplung) und Kapitel 07 (Statische 2D/3D-FEM-Fachwerke, Blockpartitionierung, Cholesky-Zerlegung, Euler-Knicken, SCARA-IK via Newton-Raphson & DLS)  
**Kausalitäts-Sperre:** KEINE kontinuierlichen ODE-Solver höherer Ordnung (Heun/RK4 in ODEs), Butcher-Tableaus, S-Functions oder Anti-Windup Clamping (Kapitel 08), KEINE diskreten Ereignissysteme / DES / Little's Gesetz (Kapitel 09) und KEINE Zero-Crossing-Bisektion (Kapitel 10)!

---

## Übersicht der 10 Test-Varianten

| Datei | Status | Q1 (`cloze`, 2,0 P.) | Q2 (`numerical`, 1,5 P.) | Q3 (`numerical` Code, 1,5 P.) | Q4 (`gapselect` C#, 1,0 P.) | Q5 (`matching`/`ddwtos`, 1,0 P.) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [`Test_01_Vorbereitung.md`](./Test_01_Vorbereitung.md) | 🟢 Vorbereitung | 1D-Zugstab Steifigkeit $k$ & $u_{1x}$ | Amdahl Speedup $S(4)$ bei $s=0{,}20$ | C#-Tracing `OrbitCamera.GetEyePosition` X | C# `SceneNode.Render` Matrix-Stack | FEM- & Löser-Konzepte zuordnen |
| [`Test_02_Vorbereitung.md`](./Test_02_Vorbereitung.md) | 🟢 Vorbereitung | Amdahl Speedup $S(3)$ & Effizienz $E(3)$ | SCARA-Vorwärtskinematik $z$ in OpenGL | C#-Tracing 2D-FEM-Assemblierung `K[1,1]+K[0,1]` | C# `Parallel.For` + `Interlocked.Add` | OpenGL-Renderloop `OpenGLDraw` Reihenfolge |
| [`Test_03_Vorbereitung.md`](./Test_03_Vorbereitung.md) | 🟢 Vorbereitung | SCARA-Kinematik $x$ & Pinolen-Höhe $y$ | Schrägstab unter $45^\circ$: Normalkraft $N$ | C#-Tracing `ParallelRunner` Effizienz % | C# `TrussElement.ComputeNormalForce` | TPL- & Thread-Safety-Komponenten zuordnen |
| [`Test_04_Pruefung.md`](./Test_04_Pruefung.md) | 🔴 **Prüfung** | Amdahl Inv.: Serieller Anteil $s$ & $S_{\max}$ | Zugstab Inv.: Mindestfläche $A_{\min}$ | C#-Tracing `OrbitCamera.Pan` auf `LookAtZ` | C# `CholeskySolver.Solve` Partitionierung | Asynchrone WPF-TPL-Pipeline Reihenfolge |
| [`Test_05_Pruefung.md`](./Test_05_Pruefung.md) | 🔴 **Prüfung** | $4\times 4$-Elementmatrix $K_e[0,0]$ & $N$ | Amdahl Inv.: Min. Kerne $p$ für $S=4{,}0$ | C#-Tracing SCARA-Szenengraph Welt-$Z$ | C# `OrbitCamera.GetEyePosition` Komponenten | FEM-Lagerungs- & Assemblierungsfehler zuordnen |
| [`Test_06_Pruefung.md`](./Test_06_Pruefung.md) | 🔴 **Prüfung** | SCARA Inv. $d_3$ & Jacobi $\det\mathbf{J}$ | Euler-Knicken Inv.: Max. Knicklänge $L$ | C#-Tracing `EstimateSerialFraction` in % | C# `Task.Run` & `CancellationTokenSource` | FEM-Gesamtablauf Cholesky-Solver Reihenfolge |
| [`Test_07_Pruefung.md`](./Test_07_Pruefung.md) | 🔴 **Prüfung** | 3D-Abzählkriterium $M$ & Auflagerkraft $f_{p,0}$ | Amdahl Inv.: Speedup $S(16)$ aus $S_{\max}=5$ | C#-Tracing `OrbitCamera.Pan` bei $90^\circ$ | C# `OrbitCamera.Pan` Richtungsvektor | 3D-OpenGL- & Szenengraph-Mechanik zuordnen |
| [`Test_08_Pruefung.md`](./Test_08_Pruefung.md) | 🔴 **Prüfung** | `OrbitCamera` $y_{\text{eye}}$ & `Pan` auf `LookAtY` | 2-Stab-Knoten ($0^\circ/90^\circ$) $u_{x2}$ | C#-Tracing `EstimateSerialFraction` ($12{,}5\,\%$) | C# `GlobalStiffnessMatrix` Scatter-Add | Parallelisierungs-Strategien TPL zuordnen |
| [`Test_09_Pruefung.md`](./Test_09_Pruefung.md) | 🔴 **Prüfung** | Amdahl Inv.: $s$ aus $S(4)$ & Laufzeit $T_8$ | 3D-Greifabstand TCP-Werkstück in mm | C#-Tracing `ComputeNormalForce` in kN | C# `ThreadLocal<Random>` & `Interlocked` | SCARA-Szenengraph Matrix-Kette Reihenfolge |
| [`Test_10_Pruefung.md`](./Test_10_Pruefung.md) | 🔴 **Prüfung** | Schrägstab Inv.: $\Delta L$ & Spannung $\sigma$ | SCARA Inv.: Ellbogenwinkel $\theta_2$ aus $z$ | C#-Tracing `ParallelRunner` Effizienz $75\,\%$ | C# `T03TrussImporter` Lager & Lasten | LGS- & IK-Lösungsverfahren zuordnen |
