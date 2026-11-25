using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using TrussFemSolver.Fem;

namespace TrussFemSolver.Tests
{
    [TestClass]
    public class FemTests
    {
        [TestMethod]
        public void TestElementMatrixSymmetry()
        {
            var n1 = new Node(0, 0, 0);
            var n2 = new Node(1, 3, 4);
            var elem = new TrussElement(1, n1, n2, youngsModulus: 210e9, area: 1e-4);

            var ke = elem.ComputeElementStiffnessMatrix();

            Assert.AreEqual(4, ke.RowCount);
            Assert.AreEqual(4, ke.ColumnCount);

            for (int r = 0; r < 4; r++)
            {
                for (int c = 0; c < 4; c++)
                {
                    Assert.AreEqual(ke[r, c], ke[c, r], 1e-6, $"Ke is not symmetric at [{r},{c}]");
                }
            }
        }

        [TestMethod]
        public void TestStage1ModelCholeskySolutionAndEquilibrium()
        {
            // Erstellt das 3-Knoten-Dreieckstragwerk mit Fy = -10 kN am Spitzenknoten
            var model = CholeskySolver.CreateStage1Model(loadFy: -10_000.0);
            var solution = CholeskySolver.Solve(model);

            // 1. Vektorgleichgewicht als Invariante prüfen
            Assert.IsTrue(solution.IsEquilibriumSatisfied,
                $"Gleichgewicht verletzt: sumFx={solution.SumFx}, sumFy={solution.SumFy}");
            Assert.AreEqual(0.0, solution.SumFx, 1e-8, "Summe Fx != 0");
            Assert.AreEqual(0.0, solution.SumFy, 1e-8, "Summe Fy != 0");

            // 2. Auflagerkräfte prüfen:
            // Festlager N1 (DofX=0, DofY=1), Loselager N2 (DofY=3)
            // Symmetrischer Träger => Fy1 = +5000 N, Fy2 = +5000 N
            double fy1 = solution.ReactionForces[1];
            double fy2 = solution.ReactionForces[3];

            Assert.AreEqual(5000.0, fy1, 1e-4, "Auflagerkraft Fy1 stimmt nicht mit analytischem Wert 5000 N überein!");
            Assert.AreEqual(5000.0, fy2, 1e-4, "Auflagerkraft Fy2 stimmt nicht mit analytischem Wert 5000 N überein!");

            // 3. Spitzenverschiebung prüfen:
            // N3 DofY = 5: u_y3 analytisch (Arbeitssatz mit Loselager) = -1.823 mm
            double uy3 = solution.Displacements[5];
            Assert.IsTrue(uy3 < 0.0, "Spitzenknoten muss sich unter Last nach unten verschieben!");
            Assert.AreEqual(-0.001823, uy3, 0.00001, "Verschiebung u_y3 weicht vom exakten analytischen Wert ab!");
        }

        [TestMethod]
        public void TestSingleBarTension()
        {
            // Reiner 1D-Zugversuch: Stab der Länge 2 m, E=200 GPa, A=1e-4 m^2
            // F = 20 kN => Delta L = F * L / (E * A) = 20000 * 2 / (200e9 * 1e-4) = 0.002 m = 2 mm
            var model = new GlobalStiffnessMatrix();
            var n1 = new Node(0, 0, 0);
            var n2 = new Node(1, 2, 0);
            model.AddNode(n1);
            model.AddNode(n2);

            model.AddElement(new TrussElement(1, n1, n2, youngsModulus: 200e9, area: 1e-4));
            model.FixDof(n1.DofX);
            model.FixDof(n1.DofY);
            model.FixDof(n2.DofY);

            model.SetExternalForce(n2.DofX, 20_000.0);

            var sol = CholeskySolver.Solve(model);
            double ux2 = sol.Displacements[n2.DofX];

            Assert.AreEqual(0.002, ux2, 1e-9, "Stabdehnung weicht von analytischer Formel Delta L = F*L/(EA) ab!");
        }

        [TestMethod]
        public void TestT03JsonImportRoundTrip()
        {
            // T03-Export nutzt 1-basierte (ggf. lückenhafte) IDs, IsFixedSupport/IsRollerSupport und Lasten in [kN]
            const string t03Json = """
            {
              "Nodes": [
                { "Id": 1, "Name": "K1", "X": 0.0, "Y": 0.0, "IsFixedSupport": true,  "IsRollerSupport": false },
                { "Id": 2, "Name": "K2", "X": 4.0, "Y": 0.0, "IsFixedSupport": false, "IsRollerSupport": true  },
                { "Id": 4, "Name": "K4", "X": 2.0, "Y": 2.0, "IsFixedSupport": false, "IsRollerSupport": false }
              ],
              "Bars": [
                { "Id": 10, "NodeAId": 1, "NodeBId": 4 },
                { "Id": 11, "NodeAId": 2, "NodeBId": 4 },
                { "Id": 12, "NodeAId": 1, "NodeBId": 2 }
              ],
              "Loads": [
                { "NodeId": 4, "Fx": 0.0, "Fy": -10.0 }
              ]
            }
            """;

            var model = T03TrussImporter.FromJson(t03Json);
            var sol = CholeskySolver.Solve(model);

            Assert.AreEqual(3, model.Nodes.Count);
            Assert.AreEqual(3, model.Elements.Count);
            Assert.IsTrue(sol.IsEquilibriumSatisfied);
            Assert.AreEqual(5000.0, sol.ReactionForces[1], 1e-4);
            Assert.AreEqual(5000.0, sol.ReactionForces[3], 1e-4);
            Assert.AreEqual(-0.001823, sol.Displacements[5], 0.00001);
        }

        [TestMethod]
        public void TestStage1NormalForcesCantileverAndSingularity()
        {
            // TODO [Stufe 1 - Aufgabe 1.4]:
            // Kommentieren Sie nach Implementierung von TrussElement.ComputeNormalForce() (Aufgabe 1.1)
            // und CholeskySolver.CreateCantileverStage1Model() (Aufgabe 1.2) den folgenden Testblock ein
            // und verifizieren Sie alle Ergebnisse mit 'dotnet test':
            /*
            // 1. Stabnormalkräfte am 3-Knoten-Dreieck & 1D-Zugstab prüfen
            var triModel = CholeskySolver.CreateStage1Model(loadFy: -10_000.0);
            var triSol = CholeskySolver.Solve(triModel);
            Assert.AreEqual(-7071.0678, triSol.ElementForces[1], 1e-2, "Dachstab 1 muss Druckkraft -7.071 kN haben!");
            Assert.AreEqual(-7071.0678, triSol.ElementForces[2], 1e-2, "Dachstab 2 muss Druckkraft -7.071 kN haben!");
            Assert.AreEqual( 5000.0,    triSol.ElementForces[3], 1e-2, "Untergurt 3 muss Zugkraft +5.000 kN haben!");

            var barModel = new GlobalStiffnessMatrix();
            var b1 = new Node(0, 0, 0);
            var b2 = new Node(1, 2, 0);
            barModel.AddNode(b1);
            barModel.AddNode(b2);
            barModel.AddElement(new TrussElement(1, b1, b2, youngsModulus: 200e9, area: 1e-4));
            barModel.FixDof(b1.DofX);
            barModel.FixDof(b1.DofY);
            barModel.FixDof(b2.DofY);
            barModel.SetExternalForce(b2.DofX, 20_000.0);
            var barSol = CholeskySolver.Solve(barModel);
            Assert.AreEqual(20_000.0, barSol.ElementForces[1], 1e-6);

            // 2. 5-Knoten-Auslegerkran (Aufgabe 1.2) prüfen:
            // Anzeige-Knoten K1(Id=0, 0,0) FixX+Y, K2(Id=1, 0,2) FixX, K3(Id=2, 2,0), K4(Id=3, 2,2), K5(Id=4, 4,0) mit Fy = -10 kN
            var cantModel = CholeskySolver.CreateCantileverStage1Model(loadFy: -10_000.0);
            var cantSol = CholeskySolver.Solve(cantModel);
            Assert.AreEqual(5, cantModel.Nodes.Count);
            Assert.AreEqual(7, cantModel.Elements.Count);
            Assert.IsTrue(cantSol.IsEquilibriumSatisfied, $"Gleichgewicht verletzt: sumFx={cantSol.SumFx}, sumFy={cantSol.SumFy}");
            Assert.AreEqual( 20_000.0, cantSol.ReactionForces[0], 1e-3, "Wandlager K1 (DofX=0): Fx1 = +20.00 kN erwartet!");
            Assert.AreEqual( 10_000.0, cantSol.ReactionForces[1], 1e-3, "Wandlager K1 (DofY=1): Fy1 = +10.00 kN erwartet!");
            Assert.AreEqual(-20_000.0, cantSol.ReactionForces[2], 1e-3, "Wandlager K2 (DofX=2): Fx2 = -20.00 kN erwartet!");
            Assert.AreEqual(-0.013007, cantSol.Displacements[9], 0.00001, "Kragspitze K5 (DofY=9): u_y5 = -13.007 mm erwartet!");

            // 3. Singularitäts-Check: Ohne X-Lagerung ist K_ff nicht positiv definit
            var unstable = new GlobalStiffnessMatrix();
            var u0 = new Node(0, 0, 0);
            var u1 = new Node(1, 4, 0);
            var u2 = new Node(2, 2, 2);
            unstable.AddNode(u0); unstable.AddNode(u1); unstable.AddNode(u2);
            unstable.AddElement(new TrussElement(1, u0, u2, 210e9, 1e-4));
            unstable.AddElement(new TrussElement(2, u1, u2, 210e9, 1e-4));
            unstable.AddElement(new TrussElement(3, u0, u1, 210e9, 1e-4));
            unstable.FixDof(u0.DofY);
            unstable.FixDof(u1.DofY);
            unstable.SetExternalForce(u2.DofY, -10_000.0);
            Assert.ThrowsException<InvalidOperationException>(() => CholeskySolver.Solve(unstable));
            */
        }
    }
}
