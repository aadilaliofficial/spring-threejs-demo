"use client";

import { useState } from "react";
import jsPDF from "jspdf";

interface SpringConfiguration {
  springType: "compression" | "extension" | "torsion";
  unit: "english" | "metric";
  wireDiameter: { value: number; min: number; max: number };
  outerDiameter: { value: number; min: number; max: number };
  freeLength: { value: number; min: number; max: number };
  totalCoils: { value: number; min: number; max: number };
  materialType: string;
  endType: "C" | "CG" | "DC" | "O";
  windDirection: "RH" | "LH";
}

interface CADExportProps {
  config: SpringConfiguration;
  format?: "step" | "stl" | "pdf";
}

export default function CADExport({ config, format = "step" }: CADExportProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exportCAD = async (exportFormat: string) => {
    setIsLoading(true);
    setError(null);

    try {
      if (exportFormat === "pdf") {
        generatePDF();
      } else {
        const response = await fetch(`/api/cad/${exportFormat}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(config),
        });

        if (!response.ok) {
          throw new Error(`Export failed: ${response.statusText}`);
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `spring.${exportFormat}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
      console.error("Export error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const generatePDF = () => {
    try {
      const pdf = new jsPDF();
      
      pdf.setFontSize(16);
      pdf.text("Spring Specification Report", 20, 20);
      
      pdf.setFontSize(10);
      let yPosition = 35;
      const lineHeight = 7;

      const specs = [
        [`Spring Type:`, config.springType.toUpperCase()],
        [`Unit System:`, config.unit === "english" ? "English (inches)" : "Metric (mm)"],
        [`Wire Diameter:`, `${config.wireDiameter.value} ${config.unit === "english" ? "in" : "mm"}`],
        [`Outer Diameter:`, `${config.outerDiameter.value} ${config.unit === "english" ? "in" : "mm"}`],
        [`Free Length:`, `${config.freeLength.value} ${config.unit === "english" ? "in" : "mm"}`],
        [`Total Coils:`, `${config.totalCoils.value}`],
        [`Material Type:`, config.materialType],
        [`End Type:`, config.endType],
        [`Wind Direction:`, config.windDirection === "RH" ? "Right Hand" : "Left Hand"],
      ];

      specs.forEach(([label, value]) => {
        pdf.text(`${label}`, 20, yPosition);
        pdf.text(`${value}`, 100, yPosition);
        yPosition += lineHeight;
      });

      pdf.save("spring-specification.pdf");
    } catch (err) {
      setError(err instanceof Error ? err.message : "PDF generation failed");
      console.error("PDF generation error:", err);
    }
  };

  const buttonStyle = {
    padding: "0.5rem 1rem",
    backgroundColor: "#0070f3",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer" as const,
    fontSize: "0.875rem",
    fontWeight: 500 as const,
    minWidth: "120px",
  };

  const disabledStyle = {
    ...buttonStyle,
    opacity: 0.6,
    cursor: "not-allowed" as const,
  };

  return (
    <div style={{ 
      display: "flex", 
      gap: "0.75rem", 
      flexWrap: "wrap",
      marginTop: "-1rem",
      padding: "1rem",
      backgroundColor: "#f5f5f5",
      borderRadius: "6px",
    }}>
      <div style={{ width: "100%", marginBottom: "0.5rem" }}>
        <p style={{ margin: "0 0 0.75rem 0", fontSize: "0.875rem", fontWeight: 600, color: "#555" }}>
          Export Options
        </p>
      </div>

      <button
        onClick={() => exportCAD("step")}
        disabled={isLoading}
        style={isLoading ? disabledStyle : buttonStyle}
      >
        {isLoading ? "Exporting..." : "📥 STEP"}
      </button>
      
      <button
        onClick={() => exportCAD("stl")}
        disabled={isLoading}
        style={isLoading ? disabledStyle : buttonStyle}
      >
        {isLoading ? "Exporting..." : "📥 STL"}
      </button>

      <button
        onClick={() => exportCAD("pdf")}
        disabled={isLoading}
        style={isLoading ? disabledStyle : buttonStyle}
      >
        {isLoading ? "Exporting..." : "📥 PDF"}
      </button>

      {error && (
        <div style={{
          width: "100%",
          padding: "0.75rem",
          backgroundColor: "#ffebee",
          color: "#c62828",
          borderRadius: "4px",
          fontSize: "0.875rem",
          marginTop: "0.5rem",
        }}>
          ⚠️ {error}
        </div>
      )}
    </div>
  );
}
