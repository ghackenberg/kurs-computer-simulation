### Termin 08: Kontinuierliche Dynamik, S-Functions & RK4
*(Vorlesungskapitel: 08 Dynamische Modelle Kontinuierlich)*

![Termin 08: Kontinuierliche Regelungsdynamik](./Banner.jpg)

Wir betrachten die kontinuierliche Dynamik im Zeitbereich. Wir adaptieren das industrielle MATLAB Simulink S-Function-Paradigma in C# (saubere Entkopplung von Ableitungsberechnung ComputeDerivatives und Ausgabe ComputeOutputs) und vergleichen das explizite Euler-Verfahren mit dem 4-stufigen Runge-Kutta-Integrator (RK4). Am elektromechanischen Ersatzschaltbild eines DC-Servomotors koppeln wir Differentialgleichungen für Ankerstrom und Drehbewegung, kapseln den PID-Lageregler mit Anti-Windup Clamping gegen Aktorsättigung und verifizieren das Systemverhalten über automatisierte Unit-Tests.

**Ablauf & Übungsaufgaben:**
* 🎤 **Showcase T07:** Zwei ausgewählte Teams präsentieren ihre FEM-Fachwerklöser und Cholesky-Berechnungen am Beamer.
* 📝 **Moodle-Quiz 3 (15 min):** Drittes summatives Quiz zu 3D-Computergrafik und Szenengraphen, Multithreading mit TPL/Amdahl sowie statischen FEM-Fachwerken und Cholesky-Zerlegung (Kapitel 05 bis 07).
* **Stufe 1 (Basisaufgabe):** Implementierung des expliziten Euler-Solvers mit Stabilitätsgrenztest gegenüber RK4, Kapselung der Klasse PidController mit Anti-Windup Clamping, Direktvergleich Mit vs. Ohne Anti-Windup im ScottPlot-Diagramm sowie automatisierte Verifikation über Unit-Tests (dotnet test).
* 🏭 **Stufe 2 – Track A (Industrie):** *DC-Servomotor mit Thermomodell* – Verfahrensvergleich (Euler, Heun, RK4 mit Konvergenzanalyse), elektro-thermisches 5-Zustands-Modell der Wicklungstemperatur, thermisches Derating unter Lastsprung sowie Anti-Windup Clamping mit Unit-Tests.
* 🎮 **Stufe 2 – Track B (Game):** *„SpaceX Falcon Hop / Booster Landing“* – Raketen-Vertikallandung mit Schubvektorregelung, variabler Treibstoffmasse und RK4.
