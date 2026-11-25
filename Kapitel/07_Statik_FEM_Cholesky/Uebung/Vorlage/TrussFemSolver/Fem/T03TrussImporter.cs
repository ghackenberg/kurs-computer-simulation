using System;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;

namespace TrussFemSolver.Fem
{
    public sealed class T03NodeDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public double X { get; set; }
        public double Y { get; set; }
        public bool IsFixedSupport { get; set; }
        public bool IsRollerSupport { get; set; }
    }

    public sealed class T03BarDto
    {
        public int Id { get; set; }
        public int NodeAId { get; set; }
        public int NodeBId { get; set; }
        public double? YoungsModulus { get; set; }
        public double? Area { get; set; }
    }

    public sealed class T03LoadDto
    {
        public int NodeId { get; set; }
        public double Fx { get; set; }
        public double Fy { get; set; }
    }

    public sealed class T03TrussDto
    {
        public List<T03NodeDto> Nodes { get; set; } = new();
        public List<T03BarDto> Bars { get; set; } = new();
        public List<T03LoadDto> Loads { get; set; } = new();
    }

    /// <summary>
    /// Import-Brücke von Termin 03 (VectorTrussCanvas JSON) in das 0-basierte FEM-Modell von Termin 07.
    /// Konvertiert 1-basierte/lückenhafte T03-Knoten-IDs auf 0..N-1, überträgt Lagerflags in FixedDofs,
    /// skaliert Lasten von [kN] auf [N] und ergänzt Standard-Material-/Querschnittswerte (E, A).
    /// </summary>
    public static class T03TrussImporter
    {
        private static readonly JsonSerializerOptions JsonOptions = new()
        {
            PropertyNameCaseInsensitive = true
        };

        public static GlobalStiffnessMatrix LoadFromFile(
            string filePath,
            double defaultYoungsModulus = 210e9,
            double defaultArea = 1e-4)
        {
            string json = File.ReadAllText(filePath);
            return FromJson(json, defaultYoungsModulus, defaultArea);
        }

        public static GlobalStiffnessMatrix FromJson(
            string json,
            double defaultYoungsModulus = 210e9,
            double defaultArea = 1e-4)
        {
            var dto = JsonSerializer.Deserialize<T03TrussDto>(json, JsonOptions)
                ?? throw new InvalidOperationException("T03-JSON konnte nicht deserialisiert werden.");

            if (dto.Nodes.Count == 0)
            {
                throw new InvalidOperationException("T03-JSON enthält keine Knoten.");
            }

            var model = new GlobalStiffnessMatrix();
            var nodeMap = new Dictionary<int, Node>(dto.Nodes.Count);

            // 1-basierte oder nach Löschvorgängen lückenhafte T03-IDs sauber auf 0..N-1 abbilden
            int nextFemId = 0;
            foreach (var nDto in dto.Nodes)
            {
                if (nodeMap.ContainsKey(nDto.Id))
                {
                    throw new InvalidOperationException($"Doppelte T03-Knoten-ID {nDto.Id} im JSON.");
                }

                var femNode = new Node(nextFemId++, nDto.X, nDto.Y);
                model.AddNode(femNode);
                nodeMap[nDto.Id] = femNode;

                if (nDto.IsFixedSupport)
                {
                    model.FixDof(femNode.DofX);
                    model.FixDof(femNode.DofY);
                }
                else if (nDto.IsRollerSupport)
                {
                    model.FixDof(femNode.DofY);
                }
            }

            int nextElemId = 1;
            foreach (var bDto in dto.Bars)
            {
                if (!nodeMap.TryGetValue(bDto.NodeAId, out var nodeA) ||
                    !nodeMap.TryGetValue(bDto.NodeBId, out var nodeB))
                {
                    throw new InvalidOperationException(
                        $"Stab {bDto.Id} referenziert unbekannte T03-Knoten ({bDto.NodeAId} -> {bDto.NodeBId}).");
                }

                int elemId = bDto.Id > 0 ? bDto.Id : nextElemId;
                nextElemId = Math.Max(nextElemId + 1, elemId + 1);

                double eModulus = bDto.YoungsModulus ?? defaultYoungsModulus;
                double area = bDto.Area ?? defaultArea;
                model.AddElement(new TrussElement(elemId, nodeA, nodeB, eModulus, area));
            }

            foreach (var lDto in dto.Loads)
            {
                if (!nodeMap.TryGetValue(lDto.NodeId, out var node))
                {
                    throw new InvalidOperationException($"Last referenziert unbekannten T03-Knoten {lDto.NodeId}.");
                }

                // T03 speichert Lasten in [kN], das FEM-Modell rechnet in SI-Einheit [N]
                model.SetExternalForce(node.DofX, model.ExternalForces[node.DofX] + lDto.Fx * 1000.0);
                model.SetExternalForce(node.DofY, model.ExternalForces[node.DofY] + lDto.Fy * 1000.0);
            }

            return model;
        }
    }
}
