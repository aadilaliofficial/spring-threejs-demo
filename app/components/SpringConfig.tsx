"use client";

import { useState } from "react";
import styles from "./SpringConfig.module.css";

interface SpringConfigProps {
  onChange?: (config: SpringConfiguration) => void;
}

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

export default function SpringConfig({ onChange }: SpringConfigProps) {
  const [config, setConfig] = useState<SpringConfiguration>({
    springType: "compression",
    unit: "english",
    wireDiameter: { value: 0.038, min: 0.01, max: 0.5 },
    outerDiameter: { value: 0.5, min: 0.1, max: 5 },
    freeLength: { value: 1, min: 0.5, max: 10 },
    totalCoils: { value: 6, min: 2, max: 100 },
    materialType: "Music Wire ASTM A228 - Design w/Quote",
    endType: "C",
    windDirection: "RH",
  });

  const handleChange = (updates: Partial<SpringConfiguration>) => {
    const newConfig = { ...config, ...updates };
    setConfig(newConfig);
    onChange?.(newConfig);
  };

  const handleDimensionChange = (
    field: "wireDiameter" | "outerDiameter" | "freeLength" | "totalCoils",
    subfield: "value" | "min" | "max",
    value: number
  ) => {
    const newConfig = {
      ...config,
      [field]: {
        ...config[field],
        [subfield]: value,
      },
    };
    setConfig(newConfig);
    onChange?.(newConfig);
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>ENTER YOUR DIMENSIONS</h2>

      {/* Spring Type Selection */}
      <div className={styles.section}>
        <p className={styles.sectionTitle}>Select Your Spring Type</p>
        <div className={styles.buttonGroup}>
          {["compression", "extension", "torsion"].map((type) => (
            <button
              key={type}
              className={`${styles.btn} ${
                config.springType === type ? styles.active : ""
              }`}
              onClick={() => handleChange({ springType: type as any })}
            >
              {type.charAt(0).toUpperCase() + type.slice(1).toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Unit Selection */}
      <div className={styles.section}>
        <p className={styles.sectionTitle}>Select Your Unit of Measurement</p>
        <div className={styles.buttonGroup}>
          {["english", "metric"].map((unit) => (
            <button
              key={unit}
              className={`${styles.btn} ${
                config.unit === unit ? styles.active : ""
              }`}
              onClick={() => handleChange({ unit: unit as any })}
            >
              {unit.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Warning Box */}
      <div className={styles.warningBox}>
        <p className={styles.warningTitle}>Attention:</p>
        <p>
          Input results shown will be +/- 10% from middle value.
        </p>
        <p>
          Hint: The closer your min and max inputs are, the more accurate your
          results will be!
        </p>
      </div>

      {/* Dimensions Grid */}
      <div className={styles.dimensionsGrid}>
        {/* Wire Diameter */}
        <div className={styles.dimension}>
          <div className={styles.icon}>⊕</div>
          <label>Wire Diameter</label>
          <div className={styles.inputs}>
            <input
              type="number"
              step="0.001"
              value={config.wireDiameter.value}
              onChange={(e) =>
                handleDimensionChange("wireDiameter", "value", parseFloat(e.target.value))
              }
              placeholder="Value"
            />
            <span>-</span>
            <input
              type="number"
              step="0.001"
              value={config.wireDiameter.min}
              onChange={(e) =>
                handleDimensionChange("wireDiameter", "min", parseFloat(e.target.value))
              }
              placeholder="Min"
            />
            <span>-</span>
            <input
              type="number"
              step="0.001"
              value={config.wireDiameter.max}
              onChange={(e) =>
                handleDimensionChange("wireDiameter", "max", parseFloat(e.target.value))
              }
              placeholder="Max"
            />
            <span className={styles.unit}>IN</span>
          </div>
          <div className={styles.label}>Design type</div>
          <div className={styles.minmax}>
            <span>Min</span>
            <span>Max</span>
          </div>
        </div>

        {/* Outer Diameter */}
        <div className={styles.dimension}>
          <div className={styles.icon}>◯</div>
          <label>Outer Diameter</label>
          <div className={styles.inputs}>
            <input
              type="number"
              step="0.01"
              value={config.outerDiameter.value}
              onChange={(e) =>
                handleDimensionChange("outerDiameter", "value", parseFloat(e.target.value))
              }
              placeholder="Value"
            />
            <span>-</span>
            <input
              type="number"
              step="0.01"
              value={config.outerDiameter.min}
              onChange={(e) =>
                handleDimensionChange("outerDiameter", "min", parseFloat(e.target.value))
              }
              placeholder="Min"
            />
            <span>-</span>
            <input
              type="number"
              step="0.01"
              value={config.outerDiameter.max}
              onChange={(e) =>
                handleDimensionChange("outerDiameter", "max", parseFloat(e.target.value))
              }
              placeholder="Max"
            />
            <span className={styles.unit}>IN</span>
          </div>
          <div className={styles.label}>Design type</div>
        </div>

        {/* Free Length */}
        <div className={styles.dimension}>
          <div className={styles.icon}>┇</div>
          <label>Free Length</label>
          <div className={styles.inputs}>
            <input
              type="number"
              step="0.1"
              value={config.freeLength.value}
              onChange={(e) =>
                handleDimensionChange("freeLength", "value", parseFloat(e.target.value))
              }
              placeholder="Value"
            />
            <span>-</span>
            <input
              type="number"
              step="0.1"
              value={config.freeLength.min}
              onChange={(e) =>
                handleDimensionChange("freeLength", "min", parseFloat(e.target.value))
              }
              placeholder="Min"
            />
            <span>-</span>
            <input
              type="number"
              step="0.1"
              value={config.freeLength.max}
              onChange={(e) =>
                handleDimensionChange("freeLength", "max", parseFloat(e.target.value))
              }
              placeholder="Max"
            />
            <span className={styles.unit}>IN</span>
          </div>
          <div className={styles.label}>Design type</div>
        </div>

        {/* Total Coils */}
        <div className={styles.dimension}>
          <div className={styles.icon}>◆</div>
          <label>Total Coils</label>
          <div className={styles.inputs}>
            <input
              type="number"
              step="1"
              value={config.totalCoils.value}
              onChange={(e) =>
                handleDimensionChange("totalCoils", "value", parseFloat(e.target.value))
              }
              placeholder="Value"
            />
            <span>-</span>
            <input
              type="number"
              step="1"
              value={config.totalCoils.min}
              onChange={(e) =>
                handleDimensionChange("totalCoils", "min", parseFloat(e.target.value))
              }
              placeholder="Min"
            />
            <span>-</span>
            <input
              type="number"
              step="1"
              value={config.totalCoils.max}
              onChange={(e) =>
                handleDimensionChange("totalCoils", "max", parseFloat(e.target.value))
              }
              placeholder="Max"
            />
          </div>
          <div className={styles.label}>Design type</div>
        </div>
      </div>

      {/* Material & Settings */}
      <div className={styles.settingsGrid}>
        {/* Material Type */}
        <div className={styles.setting}>
          <label>Material Type</label>
          <select
            value={config.materialType}
            onChange={(e) => handleChange({ materialType: e.target.value })}
          >
            <option>Music Wire ASTM A228 - Design w/Quote</option>
            <option>Stainless 302 ASTM A313 - Design w/Quote</option>
            <option>Stainless 17-7 ASTM A313 - Design w/Quote</option>
            <option>Stainless 316 ASTM A316 - Design w/Quote</option>
            <option>Chrome Silicon ASTM A401 - Design w/Quote</option>
            <option>Oil Tempered MB ASTM A229 - Design Only</option>
            <option>Hard Drawn ASTM A227 - Design Only</option>
            <option>Phos-Brnz Grd A ASTM B159 - Design Only</option>
            <option>Beryllium copper ASTM B197 - Design Only</option>
            <option>Carbon Valve ASTM A230 - Design Only</option>
          </select>
        </div>

        {/* End Types */}
        <div className={styles.setting}>
          <label>End Types</label>
          <div className={styles.endTypeButtons}>
            {["C", "CG", "DC", "O"].map((type) => (
              <button
                key={type}
                className={`${styles.endTypeBtn} ${
                  config.endType === type ? styles.active : ""
                }`}
                onClick={() => handleChange({ endType: type as any })}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Wind Direction */}
        <div className={styles.setting}>
          <label>Wind Direction</label>
          <div className={styles.windButtons}>
            {["RH", "LH"].map((dir) => (
              <button
                key={dir}
                className={`${styles.windBtn} ${
                  config.windDirection === dir ? styles.active : ""
                }`}
                onClick={() => handleChange({ windDirection: dir as any })}
              >
                {dir === "RH" ? "Right Hand (RH)" : "Left Hand (LH)"}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
