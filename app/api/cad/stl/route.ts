import { serialize } from "@jscad/io";
import { primitives } from "@jscad/modeling";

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

function generateSpringGeometry(config: SpringConfiguration) {
  const coilRadius = config.outerDiameter.value / 2 - config.wireDiameter.value / 2;
  const height = config.freeLength.value;
  
  // Create a simple cylinder as representation for now
  // In production, this would create the actual helical spring geometry
  const spring = primitives.cylinder({
    radius: coilRadius,
    height: height,
    segments: 32,
  });
  
  return spring;
}

export async function POST(request: Request) {
  try {
    const config: SpringConfiguration = await request.json();
    const springGeometry = generateSpringGeometry(config);
    const stlData = serialize({ format: "stl" }, springGeometry);

    return new Response(stlData, {
      headers: {
        "Content-Type": "application/vnd.ms-pki.stl",
        "Content-Disposition": "attachment; filename=spring.stl",
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Failed to generate STL file" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
