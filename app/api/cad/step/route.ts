import { serialize } from "@jscad/io";
import { primitives, transforms } from "@jscad/modeling";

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
  const wireRadius = config.wireDiameter.value / 2;
  const height = config.freeLength.value;
  const turns = config.totalCoils.value;
  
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
    const stpData = serialize({ format: "step" }, springGeometry);

    return new Response(stpData, {
      headers: {
        "Content-Type": "application/step",
        "Content-Disposition": "attachment; filename=spring.stp",
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Failed to generate STEP file" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

export async function GET() {
  const cube = primitives.cuboid({ size: [10, 10, 10] });
  const stpData = serialize({ format: "step" }, cube);

  return new Response(stpData, {
    headers: {
      "Content-Type": "application/step",
      "Content-Disposition": "attachment; filename=spring.stp",
    },
  });
}
