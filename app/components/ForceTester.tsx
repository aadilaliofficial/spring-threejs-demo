"use client";

import { useState } from "react";
import styles from "./ForceTester.module.css";
import type { CompressionSpringResults } from "@/lib/compressionSpringCalc";
import { calculateCompressionSpring } from "@/lib/compressionSpringCalc";

interface ForceTesterProps {
  config?: {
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

export default function ForceTester({ config }: ForceTesterProps) {
  const [testLoad, setTestLoad] = useState(0);

  // Calculate spring properties
  const springResults = config && config.springType === "compression" 
    ? calculateCompressionSpring({
        wireDiameter: config.wireDiameter.value,
        outerDiameter: config.outerDiameter.value,
        freeLength: config.freeLength.value,
        totalCoils: config.totalCoils.value,
        materialType: config.materialType,
        endType: config.endType,
        windDirection: config.windDirection,
        unit: config.unit,
      })
    : null;

  const maxLoad = springResults?.maxLoad || 100;
  const springRate = springResults?.springRate || 50;
  const meanDiameter = springResults?.meanDiameter || 1;
  const solidLength = springResults?.solidLength || 0;
  const freeLength = config?.freeLength.value || 0;

  // Clamp test load to max
  const clampedLoad = Math.min(testLoad, maxLoad);

  // Calculate at current load
  const deflection = clampedLoad > 0 ? clampedLoad / springRate : 0;
  const compressedLength = freeLength - deflection;
  const isOverCompressed = compressedLength < solidLength;

  // Stress calculation: τ = (8 * F * D) / (π * d^3) * Wahl factor
  const wireDiameter = config?.wireDiameter.value || 0.038;
  const springIndex = meanDiameter / wireDiameter;
  const wahlFactor = (4 * springIndex - 1) / (4 * springIndex - 4) + 0.615 / springIndex;
  const stress = (8 * clampedLoad * meanDiameter) / (Math.PI * Math.pow(wireDiameter, 3)) * wahlFactor;

  const forceUnit = config?.unit === "english" ? "lbf" : "N";
  const lengthUnit = config?.unit === "english" ? "in" : "mm";

  const handleLoadChange = (load: number) => {
    setTestLoad(load);
  };

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Force Tester</h3>

      {/* Load Input */}
      <div className={styles.sliderContainer}>
        <label className={styles.sectionLabel}>
          Applied Load ({forceUnit})
        </label>
        <input
          type="range"
          min={0}
          max={maxLoad}
          step={maxLoad / 100}
          value={testLoad}
          onChange={(e) => handleLoadChange(parseFloat(e.target.value))}
          className={styles.slider}
        />
        <div className={styles.inputGroup}>
          <div className={styles.inputField}>
            <label>Load Value</label>
            <input
              type="number"
              value={testLoad.toFixed(2)}
              onChange={(e) => handleLoadChange(parseFloat(e.target.value))}
              max={maxLoad}
            />
          </div>
          <div className={styles.inputField}>
            <label>Max Load</label>
            <input type="number" value={maxLoad.toFixed(2)} disabled />
          </div>
        </div>
      </div>

      {/* Results */}
      <div className={styles.resultGrid}>
        <div className={`${styles.resultItem} ${isOverCompressed ? styles.warning : ""}`}>
          <span className={styles.resultLabel}>Deflection</span>
          <span className={styles.resultValue}>
            {deflection.toFixed(4)}
            <span className={styles.resultUnit}>{lengthUnit}</span>
          </span>
        </div>

        <div className={styles.resultItem}>
          <span className={styles.resultLabel}>Spring Rate</span>
          <span className={styles.resultValue}>
            {springRate.toFixed(2)}
            <span className={styles.resultUnit}>
              {forceUnit}/{lengthUnit}
            </span>
          </span>
        </div>

        <div className={`${styles.resultItem} ${stress > 1000 ? styles.critical : stress > 500 ? styles.warning : ""}`}>
          <span className={styles.resultLabel}>Stress</span>
          <span className={styles.resultValue}>
            {stress.toFixed(0)}
            <span className={styles.resultUnit}>
              {config?.unit === "english" ? "psi" : "MPa"}
            </span>
          </span>
        </div>

        <div className={`${styles.resultItem} ${isOverCompressed ? styles.critical : ""}`}>
          <span className={styles.resultLabel}>Compressed Length</span>
          <span className={styles.resultValue}>
            {compressedLength.toFixed(3)}
            <span className={styles.resultUnit}>{lengthUnit}</span>
          </span>
          {isOverCompressed && (
            <div style={{ fontSize: "0.75rem", color: "#ff6b6b", marginTop: "0.5rem" }}>
              ⚠ Over-compressed (solid: {solidLength.toFixed(3)})
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
