"use client";

import { useEffect, useState } from "react";
import { calculateCompressionSpring } from "@/lib/compressionSpringCalc";
import type {
  CompressionSpringParams,
  CompressionSpringResults,
} from "@/lib/compressionSpringCalc";
import styles from "./Results.module.css";

interface CompressionSpringResultsProps {
  config: {
    springType: string;
    unit: "english" | "metric";
    wireDiameter: { value: number };
    outerDiameter: { value: number };
    freeLength: { value: number };
    totalCoils: { value: number };
    materialType: string;
    endType: "C" | "CG" | "DC" | "O";
    windDirection: "RH" | "LH";
  };
}

export default function CompressionSpringResults({
  config,
}: CompressionSpringResultsProps) {
  const [results, setResults] = useState<CompressionSpringResults | null>(null);

  useEffect(() => {
    if (config.springType !== "compression") return;

    const params: CompressionSpringParams = {
      wireDiameter: config.wireDiameter.value,
      outerDiameter: config.outerDiameter.value,
      freeLength: config.freeLength.value,
      totalCoils: config.totalCoils.value,
      materialType: config.materialType,
      endType: config.endType,
      windDirection: config.windDirection,
      unit: config.unit,
    };

    const calculated = calculateCompressionSpring(params);
    setResults(calculated);
  }, [config]);

  if (!results) return null;

  const unit = config.unit === "english" ? "in" : "mm";
  const forceUnit = config.unit === "english" ? "lbf" : "N";
  const stressUnit = config.unit === "english" ? "psi" : "MPa";

  return (
    <div className={styles.resultsContainer}>
      <h3 className={styles.title}>COMPRESSION SPRING CALCULATIONS</h3>

      <div className={styles.grid}>
        {/* Dimensions Section */}
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Dimensions</h4>
          <div className={styles.resultItem}>
            <span>Mean Diameter</span>
            <span className={styles.value}>
              {results.meanDiameter.toFixed(4)} {unit}
            </span>
          </div>
          <div className={styles.resultItem}>
            <span>Inner Diameter</span>
            <span className={styles.value}>
              {results.innerDiameter.toFixed(4)} {unit}
            </span>
          </div>
          <div className={styles.resultItem}>
            <span>Coil Pitch</span>
            <span className={styles.value}>
              {results.coilPitch.toFixed(4)} {unit}
            </span>
          </div>
          <div className={styles.resultItem}>
            <span>Solid Length</span>
            <span className={styles.value}>
              {results.solidLength.toFixed(4)} {unit}
            </span>
          </div>
        </div>

        {/* Spring Rate & Deflection Section */}
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Performance</h4>
          <div className={styles.resultItem}>
            <span>Spring Rate (k)</span>
            <span className={styles.value}>
              {results.springRate.toFixed(4)} {forceUnit}/{unit}
            </span>
          </div>
          <div className={styles.resultItem}>
            <span>Max Deflection</span>
            <span className={styles.value}>
              {results.maxDeflection.toFixed(4)} {unit}
            </span>
          </div>
          <div className={styles.resultItem}>
            <span>Max Load (at solid)</span>
            <span className={styles.value}>
              {results.maxLoad.toFixed(2)} {forceUnit}
            </span>
          </div>
          <div className={styles.resultItem}>
            <span>Active Coils</span>
            <span className={styles.value}>{results.activeCoils.toFixed(1)}</span>
          </div>
        </div>

        {/* Stress & Safety Section */}
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Safety</h4>
          <div className={styles.resultItem}>
            <span>Max Stress (Wahl)</span>
            <span className={styles.value}>
              {results.maxStress.toFixed(2)} {stressUnit}
            </span>
          </div>
          <div
            className={`${styles.resultItem} ${
              results.safetyFactor < 1
                ? styles.critical
                : results.safetyFactor < 1.5
                  ? styles.warning
                  : styles.safe
            }`}
          >
            <span>Safety Factor</span>
            <span className={styles.value}>{results.safetyFactor.toFixed(2)}</span>
          </div>
          <div className={styles.resultItem}>
            <span>Slenderness Ratio (L/D)</span>
            <span className={styles.value}>
              {results.slendernessRatio.toFixed(2)}
            </span>
          </div>
          <div
            className={`${styles.resultItem} ${
              results.buckling === "Critical"
                ? styles.critical
                : results.buckling === "Warning"
                  ? styles.warning
                  : styles.safe
            }`}
          >
            <span>Buckling Risk</span>
            <span className={styles.value}>{results.buckling}</span>
          </div>
        </div>

        {/* Frequency Section */}
        <div className={styles.section}>
          <h4 className={styles.sectionTitle}>Dynamics</h4>
          <div className={styles.resultItem}>
            <span>Resonant Frequency</span>
            <span className={styles.value}>
              {results.resonantFrequency.toFixed(2)} Hz
            </span>
          </div>
        </div>
      </div>

      {/* Warnings */}
      {results.safetyFactor < 1.5 && (
        <div className={styles.alert}>
          <p>
            <strong>Warning:</strong> Safety factor is low. Consider increasing
            wire diameter or reducing maximum load.
          </p>
        </div>
      )}

      {results.buckling !== "Safe" && (
        <div className={styles.alert}>
          <p>
            <strong>Buckling Risk:</strong> Slenderness ratio is high. Add a
            guide rod or reduce free length.
          </p>
        </div>
      )}
    </div>
  );
}
