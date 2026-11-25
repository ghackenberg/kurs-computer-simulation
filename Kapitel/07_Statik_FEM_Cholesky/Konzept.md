# Termin-Steckbrief T07: Statische Systeme: FEM-Fachwerke, Cholesky & Newton-Raphson

**Dokument-ID:** `Kapitel/07_Statik_FEM_Cholesky/Konzept.md`  
**Rahmendokumente:** [`01_Didaktik_und_Lernziele.md`](../../Konzept/01_Didaktik_und_Lernziele.md) | [`02_Semestermatrix_und_Abhaengigkeiten.md`](../../Konzept/02_Semestermatrix_und_Abhaengigkeiten.md) | [`03_Beurteilung_und_Pruefungen.md`](../../Konzept/03_Beurteilung_und_Pruefungen.md)

---

## 1. Artefakte, Abgrenzung, Vorgreif-Sperre & Kapitel-Schnittstellen
- **Foliensätze & Abgrenzung Hauptdeck vs. Anhänge:**
  - **Hauptfoliensatz (Pflichtstoff für Vorlesung, Übung & Quiz 03):** [`Folien/Folien.md`](./Folien/Folien.md) — in sich geschlossene Einführung von idealen Fachwerken ($\mathbf{A}\mathbf{s}=\mathbf{b}$), 2D-FEM ($\mathbf{K}_e$, Assemblierung, Blockpartitionierung, Cholesky, Euler-Knicken), 3D-Skalierung ($6\times 6$, 6 Starrkörpermoden), SCARA-IK via Newton-Raphson/DLS ($\mathbf{J}$) sowie der T03-JSON-Schnittstelle.
  - **Optionale Vertiefungs-Anhänge (freiwillig fürs Selbststudium, nicht prüfungsrelevant für Stufe 1 / Quiz 03):**
    - [`Folien/Folien_Anhang_A_FEM_Herleitungen_und_3D.md`](./Folien/Folien_Anhang_A_FEM_Herleitungen_und_3D.md) (Taylor-Linearisierung $\Delta L$, Energieminimum $\Pi(\mathbf{u})$, Kontragredienz $\mathbf{T}^\top\mathbf{k}_{\text{loc}}\mathbf{T}$, vollständige $6\times 6$-3D-Matrix & alle 4 Euler-Knickfälle)
    - [`Folien/Folien_Anhang_B_LGS_Algorithmen_und_Cholesky.md`](./Folien/Folien_Anhang_B_LGS_Algorithmen_und_Cholesky.md) (Gauß & Multi-Load-Case-LU, Cholesky-$3\times 3$-Beispiel, Sparse-Netze/Cuthill-McKee, Jacobi, CG & Konditionszahl $\kappa$)
    - [`Folien/Folien_Anhang_C_Nichtlineare_LGS_Newton_Raphson.md`](./Folien/Folien_Anhang_C_Nichtlineare_LGS_Newton_Raphson.md) (Nichtlineare Residuen, durchgerechneter SCARA-IK-Schritt mit Jacobi-Matrix $\mathbf{J}$, Singularitätsschutz & vollständige `Math.NET`-Implementierung)
- **Übungsblatt & Vorlage:** [`Aufgabenblatt.md`](./Uebung/Aufgabenblatt.md) | **Moodle-Text:** [`Text.md`](./Moodle/Text.md) | [`TrussFemSolver.sln`](./Uebung/Vorlage/TrussFemSolver.sln)
- **Vorgreif-Sperre (Technologie-Stand T07):** `MathNet.Numerics`, Steifigkeitsmatrix $\mathbf{K}$, Cholesky ($\mathbf{L}\mathbf{L}^\top$), Newton-Raphson ($\mathbf{J}$). *Strikte Tabus:* Noch keine dynamischen ODE-Solver höherer Ordnung (RK4 erst T08).
- **Kapitel-Brücken & Quiz-Zuordnung:**
  - **Rückwärts ($\leftarrow$):** [`T03`](../03_Vektorgrafik_und_Canvas/Konzept.md) (Das in T03 rein geometrisch gezeichnete 2D-Fachwerk samt JSON-Format erhält nun seine FEM-Physik $\mathbf{K}\mathbf{u}=\mathbf{f}$); [`T05`](../05_3D_OpenGL_Szenengraph/Konzept.md) (Die SCARA-Vorwärtskinematik $L_1, L_2, \theta_1, \theta_2$ wird via Jacobi-Matrix $\mathbf{J}$ und Newton-Raphson invertiert).
  - **Vorwärts ($\to$):** [`T08`](../08_DGL_und_SFunctions/Konzept.md) (Übergang vom statischen Kräftegleichgewicht $\sum \vec{F} = \mathbf{0}$ zur dynamischen Bewegungsgleichung $m\ddot{\mathbf{x}} + d\dot{\mathbf{x}} + k\mathbf{x} = \mathbf{f}(t)$).
  - **Geprüft in:** **Quiz 03** (zu Beginn von [`T08`](../08_DGL_und_SFunctions/Konzept.md), prüft Kap. 05–07).

## 2. Lernziele der Vorlesung (Bloom-Kaskade)
1. **Verstehen:** Herleitung der $4\times 4$-Elementsteifigkeitsmatrix $\mathbf{K}_e = \frac{EA}{L}[\dots]$, Assemblierung im globalen System, Blockpartitionierung ($\mathbf{K}_{ff}\mathbf{u}_f = \mathbf{f}_f$) und Bedingung für Symmetrie/positive Definitheit (statische Bestimmtheit vs. kinematischer Mechanismus).
2. **Anwenden:** Lösung des reduzierten LGS via Cholesky-Zerlegung, Berechnung von Auflagerreaktionen $\mathbf{f}_p = \mathbf{K}_{pf}\mathbf{u}_f - \mathbf{f}_{p,\text{ext}}$, Stab-Normalkräften $N_e$ und Euler-Knicklasten implementieren.
3. **Erschaffen:** Das geometrische Tragwerk aus T03 unter Wanderlast mit überhöhter elastischer Verformung bzw. Stabbruch-Kaskade zum Leben erwecken.

## 3. Zweistufige Hausübung (`Einheit 07`) & Showcase-Fokus
- **Stufe 1 – Basisaufgabe (`1.1`–`1.4` auf `TrussFemSolver.sln`):**
  - `1.1`: FEM-Stabnormalkraft `TrussElement.ComputeNormalForce()` ($\Delta L = \vec{n}^\top(\mathbf{u}_2-\mathbf{u}_1), N = EA\frac{\Delta L}{L}$; 3-Knoten-Referenz $N_1 = N_2 = -7{,}071\,\text{kN}, N_3 = +5{,}000\,\text{kN}$) sowie Auflager-Symbole und resultierende Last-/Reaktionskraftpfeile in `MainWindow.RenderCanvas()`.
  - `1.2`: 5-Knoten-Auslegerkran (`CholeskySolver.CreateCantileverStage1Model`, 7 Stäbe, fallende Zugdiagonalen `K2->K3` und `K4->K5`; Knoten `K1 (Id=0)` bis `K5 (Id=4)`) mit Golden Reference Numbers ($u_{y5} = -13{,}007\,\text{mm}, F_{x1} = +20{,}00\,\text{kN}, F_{y1} = +10{,}00\,\text{kN}, F_{x2} = -20{,}00\,\text{kN}$).
  - `1.3`: Singularitäts-Test durch Auskommentieren von `FixDof(n1.DofX)` ($\mathbf{K}_{ff}$ wird positiv semidefinit, `Cholesky()` wirft `ArgumentException` / `InvalidOperationException`).
  - `1.4`: Aktivierung des vorbereiteten `TODO`-Testblocks in `TrussFemSolver.Tests/FemTests.cs` (`TestStage1NormalForcesCantileverAndSingularity`) und Prüfung aller 5 Unit-Tests inkl. Gleichgewicht ($\|\sum \vec{F}\| < 10^{-8}\,\text{N}$) via `dotnet test`.
- **Stufe 2 – Wahlmodell (10 Pkt.):**
  - **Track A (`A.1`–`A.4` – Portalkran-Verformung unter Wanderlast):** T03-JSON-Import via `T03TrussImporter`, verfahrbare Laufkatze ($50\,\text{kN}$ Nennlast, $\ge 100\,\text{kN}$ Überlast-Test), überhöhte Verformungsdarstellung, Zug-/Druck-Farbcodierung und Euler-Knicknachweis ($N_{\text{knick}} = \frac{\pi^2 E I}{L^2} = 191{,}6\,\text{kN}$ für Rohr $80\times 5\,\text{mm}, L=3\,\text{m}$).
  - **Track B (`B.1`–`B.4` – Bridge Constructor Physics Engine):** T03-JSON-Import via `T03TrussImporter`, kontinuierliche Cholesky-Lösung bei LKW-Überfahrt ($15 + 25\,\text{kN}$), Stabbruch bei $|N_e| > N_{\text{zul}} = 30\,\text{kN}$, Re-Assemblierung und Einsturz-Detektion bei singulärer Matrix $\mathbf{K}_{ff}$.
- **Showcase- & Code-Defense-Fokus (zu Beginn von T08):** Live-Entfernen eines Stabs $\implies$ entsteht ein kinematischer Mechanismus ($\det \mathbf{K}_{ff} = 0$) und wird die Cholesky-Exception sauber abgefangen? Stimmt $\sum \vec{F}_{\text{ext}} + \sum \vec{F}_{\text{Lager}} = \vec{0}$ (`< 10^{-8}\,\text{N}`)? Löst Track A bei Überlast $\ge 100\,\text{kN}$ Euler-Knicken ($N_{\text{knick}} = 191{,}6\,\text{kN}$) aus?
