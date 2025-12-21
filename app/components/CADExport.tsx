"use client";

import { useState } from "react";
import jsPDF from "jspdf";
import styles from "./CADExport.module.css";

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
  const [success, setSuccess] = useState<string | null>(null);

  const exportCAD = async (exportFormat: string) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (exportFormat === "pdf") {
        generatePDF();
        setSuccess(`PDF exported successfully!`);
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
        setSuccess(`${exportFormat.toUpperCase()} exported successfully!`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
      console.error("Export error:", err);
    } finally {
      setIsLoading(false);
      setTimeout(() => setSuccess(null), 3000);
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

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Export Options</h3>
      <p className={styles.description}>
        Download your spring design in multiple formats for 3D modeling or documentation.
      </p>

      {/* Export Buttons */}
      <div className={styles.buttonGrid}>
        <button
          onClick={() => exportCAD("step")}
          disabled={isLoading}
          className={styles.exportBtn}
          title="Export as STEP file"
        >
          <span className={styles.exportIcon}>📥</span>
          <span>{isLoading ? "Exporting..." : "STEP"}</span>
        </button>

        <button
          onClick={() => exportCAD("stl")}
          disabled={isLoading}
          className={styles.exportBtn}
          title="Export as STL file"
        >
          <span className={styles.exportIcon}>📥</span>
          <span>{isLoading ? "Exporting..." : "STL"}</span>
        </button>

        <button
          onClick={() => exportCAD("pdf")}
          disabled={isLoading}
          className={styles.exportBtn}
          title="Export as PDF specification"
        >
          <span className={styles.exportIcon}>📄</span>
          <span>{isLoading ? "Exporting..." : "PDF"}</span>
        </button>
      </div>

      {/* Status Messages */}
      {error && (
        <div className={styles.errorBox}>
          <span className={styles.errorIcon}>⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className={styles.successBox}>
          <span className={styles.successIcon}>✓</span>
          <span>{success}</span>
        </div>
      )}

      {/* Specification Preview */}
      <div className={styles.previewSection}>
        <h4 className={styles.previewTitle}>Spring Specification</h4>
        <table className={styles.previewTable}>
          <tbody>
            <tr>
              <td>Spring Type</td>
              <td>{config.springType.toUpperCase()}</td>
            </tr>
            <tr>
              <td>Wire Diameter</td>
              <td>
                {config.wireDiameter.value} {config.unit === "english" ? "in" : "mm"}
              </td>
            </tr>
            <tr>
              <td>Outer Diameter</td>
              <td>
                {config.outerDiameter.value} {config.unit === "english" ? "in" : "mm"}
              </td>
            </tr>
            <tr>
              <td>Free Length</td>
              <td>
                {config.freeLength.value} {config.unit === "english" ? "in" : "mm"}
              </td>
            </tr>
            <tr>
              <td>Total Coils</td>
              <td>{config.totalCoils.value}</td>
            </tr>
            <tr>
              <td>Material</td>
              <td>{config.materialType.split(" - ")[0]}</td>
            </tr>
            <tr>
              <td>End Type</td>
              <td>{config.endType}</td>
            </tr>
            <tr>
              <td>Wind Direction</td>
              <td>{config.windDirection === "RH" ? "Right Hand" : "Left Hand"}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
