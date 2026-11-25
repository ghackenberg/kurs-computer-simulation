### Termin 07: Statische Systeme, FEM-Fachwerke & Cholesky-Löser
*(Vorlesungskapitel: 07 Statische Modelle)*

![Termin 07: Statische FEM-Fachwerke](./Banner.jpg)

Heute erwecken wir die Vektor-Fachwerke aus Termin 03 statisch zum Leben! Wir leiten die finite Elementformulierung für elastische 2D-Fachwerkstäbe her: Aufstellen der Elementsteifigkeitsmatrix, Assemblierung der Gesamtsteifigkeitsmatrix und Blockpartitionierung nach freien und gelagerten Freiheitsgraden. Zur hocheffizienten Lösung des symmetrisch positiv definiten Gleichungssystems binden wir die Cholesky-Zerlegung via Math.NET Numerics ein und visualisieren Verformungen und Stabkräfte mit Farbcodes im Canvas.

**Ablauf & Übungsaufgaben:**
* 🎤 **Showcase T06:** Zwei ausgewählte Teams präsentieren ihre Multithreading-Benchmarks und Speedup-Messungen am Beamer.
* **Stufe 1 (Basisaufgabe):** Berechnung der Stabnormalkräfte und Visualisierung von Auflager- und Kraftpfeilen am 3-Knoten-Dreiecksträger, Modellierung eines 5-Knoten-Auslegerkrans mit analytischen Referenzwerten sowie Singularitäts-Test und Verifikation über automatisierte Unit-Tests.
* 🏭 **Stufe 2 – Track A (Industrie):** *Portalkran-Verformung unter Wanderlast* – Verschiebung mit Überhöhung, Spannungs-Farbcodierung, rechnerischer Euler-Knicknachweis und Nachweis des globalen Kräftegleichgewichts.
* 🎮 **Stufe 2 – Track B (Game):** *„Bridge Constructor Physics Engine“* – Kontinuierliche Cholesky-Berechnung bei LKW-Überfahrt mit Stabbruch bei Grenzlast und animiertem Einsturz.
