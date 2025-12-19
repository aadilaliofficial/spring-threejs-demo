export function calculatePrice(wireDiameter: number, coils: number) {
  const materialCost = wireDiameter * coils * 0.05;
  return Number((materialCost * 1.4).toFixed(2));
}
