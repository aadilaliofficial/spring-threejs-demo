export function calculateSpringRate(
  wireDiameter: number,
  meanDiameter: number,
  coils: number
) {
  const G = 79300; // steel modulus N/mm²
  return (
    (G * Math.pow(wireDiameter, 4)) /
    (8 * Math.pow(meanDiameter, 3) * coils)
  );
}
