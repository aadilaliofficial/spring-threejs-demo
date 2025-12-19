"use client";
import { useState } from "react";
import SpringViewer3D from "@/components/SpringViewer3D";
import ForceTester from "@/components/ForceTester";

export default function Page() {
  const [compression, setCompression] = useState(0);
  const springRate = 25;

  return (
    <div className="grid grid-cols-2 gap-6 p-8">
      <div>
        <ForceTester k={springRate} onChange={setCompression} />
        <a href="/api/cad/step" className="block mt-4 underline">
          Download STEP
        </a>
      </div>

      <div className="h-[500px]">
        <SpringViewer3D compression={compression} />
      </div>
    </div>
  );
}
