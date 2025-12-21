/**
 * Compression Spring Calculations
 * Formulas based on standard spring design principles
 */

export interface CompressionSpringParams {
  wireDiameter: number; // d (in inches or mm)
  outerDiameter: number; // OD (in inches or mm)
  freeLength: number; // L (in inches or mm)
  totalCoils: number; // n
  materialType: string;
  endType: "C" | "CG" | "DC" | "O"; // Closed / Closed Grounded / Double Closed / Open
  windDirection: "RH" | "LH";
  unit: "english" | "metric";
}

export interface CompressionSpringResults {
  meanDiameter: number;
  innerDiameter: number;
  coilPitch: number;
  solidLength: number;
  springRate: number; // k (lb/in or N/mm)
  maxDeflection: number;
  maxLoad: number; // at solid length
  maxStress: number; // torsional stress
  resonantFrequency: number;
  safetyFactor: number;
  activeCoils: number;
  slendernessRatio: number;
  buckling: "Safe" | "Warning" | "Critical";
}

// Material properties (shear modulus G)
const MATERIAL_PROPERTIES: Record<string, number> = {
  "Music Wire ASTM A228": 79300, // MPa or similar
  "Stainless 302 ASTM A313": 81700,
  "Stainless 17-7 ASTM A313": 82700,
  "Stainless 316 ASTM A316": 82700,
  "Chrome Silicon ASTM A401": 80000,
  "Oil Tempered MB ASTM A229": 81700,
  "Hard Drawn ASTM A227": 81700,
  "Phos-Brnz Grd A ASTM B159": 51700,
  "Beryllium copper ASTM B197": 61000,
  "Carbon Valve ASTM A230": 81700,
};

// Material tensile strengths (for stress calculation)
const MATERIAL_TENSILE: Record<string, number> = {
  "Music Wire ASTM A228": 1960, // MPa
  "Stainless 302 ASTM A313": 1310,
  "Stainless 17-7 ASTM A313": 1450,
  "Stainless 316 ASTM A316": 1310,
  "Chrome Silicon ASTM A401": 1570,
  "Oil Tempered MB ASTM A229": 1370,
  "Hard Drawn ASTM A227": 1080,
  "Phos-Brnz Grd A ASTM B159": 515,
  "Beryllium copper ASTM B197": 1310,
  "Carbon Valve ASTM A230": 1000,
};

export function calculateCompressionSpring(
  params: CompressionSpringParams
): CompressionSpringResults {
  const {
    wireDiameter: d,
    outerDiameter: OD,
    freeLength: L,
    totalCoils: n,
    materialType,
    unit,
  } = params;

  // Get material properties
  const G = MATERIAL_PROPERTIES[materialType] || 79300;
  const tensileStrength = MATERIAL_TENSILE[materialType] || 1960;

  // Calculate derived dimensions
  const meanDiameter = OD - d;
  const ID = meanDiameter - d;
  const springIndex = meanDiameter / d; // C factor

  // Active coils (depends on end type)
  let activeCoils = n;
  let solidLengthFactor = 1;

  if (params.endType === "C" || params.endType === "O") {
    // Closed or Open ends
    activeCoils = n - 1;
    solidLengthFactor = n;
  } else if (params.endType === "CG" || params.endType === "DC") {
    // Closed grounded or Double closed
    activeCoils = n - 2;
    solidLengthFactor = n - 1;
  }

  // Pitch calculation
  const coilPitch = L / (n - 1);

  // Solid length (when fully compressed)
  const solidLength = d * solidLengthFactor;

  // Spring rate k = G * d^4 / (8 * D^3 * n_active)
  // where D is mean diameter
  const springRate =
    (G * Math.pow(d, 4)) / (8 * Math.pow(meanDiameter, 3) * activeCoils);

  // Maximum deflection = Free length - Solid length
  const maxDeflection = L - solidLength;

  // Maximum load at solid compression
  const maxLoad = springRate * maxDeflection;

  // Wahl stress correction factor
  const wahlFactor = (4 * springIndex - 1) / (4 * springIndex - 4) + 0.615 / springIndex;

  // Torsional stress at max deflection
  // τ = (8 * F * D) / (π * d^3) * Wahl
  const maxStress =
    (8 * maxLoad * meanDiameter) / (Math.PI * Math.pow(d, 3)) * wahlFactor;

  // Safety factor
  const allowableStress = tensileStrength * 0.5; // 50% of tensile strength is typical
  const safetyFactor = allowableStress / (maxStress > 0 ? maxStress : 1);

  // Resonant frequency (Hz)
  // f = (1 / 2π) * √(k / m) - simplified
  const mass = 1; // normalized
  const resonantFrequency = (1 / (2 * Math.PI)) * Math.sqrt(springRate / mass);

  // Slenderness ratio (buckling check)
  // L / D ratio
  const slendernessRatio = L / meanDiameter;

  // Buckling check (typically if L/D > 4, buckling is a concern)
  let buckling: "Safe" | "Warning" | "Critical" = "Safe";
  if (slendernessRatio > 6) {
    buckling = "Critical";
  } else if (slendernessRatio > 4) {
    buckling = "Warning";
  }

  return {
    meanDiameter,
    innerDiameter: ID,
    coilPitch,
    solidLength,
    springRate,
    maxDeflection,
    maxLoad,
    maxStress,
    resonantFrequency,
    safetyFactor,
    activeCoils,
    slendernessRatio,
    buckling,
  };
}

/**
 * Calculate spring properties at a specific load
 */
export function calculateAtLoad(
  params: CompressionSpringParams,
  appliedLoad: number
): {
  deflection: number;
  stress: number;
  safetyFactor: number;
} {
  const results = calculateCompressionSpring(params);

  const deflection = appliedLoad / results.springRate;
  const compressedLength = params.freeLength - deflection;

  // Ensure we don't exceed solid length
  if (compressedLength < results.solidLength) {
    return {
      deflection: results.maxDeflection,
      stress: results.maxStress,
      safetyFactor: results.safetyFactor,
    };
  }

  // Calculate stress at this load
  const { meanDiameter: D, activeCoils: n } = results;
  const wahlFactor =
    (4 * (D / params.wireDiameter) - 1) /
      (4 * (D / params.wireDiameter) - 4) +
    0.615 / (D / params.wireDiameter);
  const stress =
    (8 * appliedLoad * D) / (Math.PI * Math.pow(params.wireDiameter, 3)) *
    wahlFactor;

  const tensileStrength = MATERIAL_TENSILE[params.materialType] || 1960;
  const allowableStress = tensileStrength * 0.5;
  const safetyFactor = allowableStress / (stress > 0 ? stress : 1);

  return {
    deflection,
    stress,
    safetyFactor,
  };
}
