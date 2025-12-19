"use client";

import { useState } from "react";
import Spring3D from "./components/Spring3D";
import ExtensionSpring from "./components/ExtensionSpring";
import ForceTester from "./components/ForceTester";
import SpringConfig from "./components/SpringConfig";
import CADExport from "./components/CADExport";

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

export default function Home() {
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

  return (
    <main style={{ padding: "2rem" }}>
     
      
      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "2rem", minHeight: "100vh" }}>
        {/* Left side - 1/3 */}
         <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
           {config.springType === "extension" ? (
             <ExtensionSpring config={config} />
           ) : (
             <Spring3D config={config} />
           )}
           <ForceTester config={config} />
           <CADExport config={config} />
         </div>
        
        {/* Right side - 2/3 */}
        <div>
          <SpringConfig onChange={setConfig} />
        </div>
      </div>
       <h1 style={{ textAlign: "center", marginBottom: "2rem", color: "white" }}>created by : InfoTechBrains Cloudtech Private Limited <br />
        <a href="https://infotechbrains.com/" target="_blank" rel="noopener noreferrer" style={{ color: "#0070f3", textDecoration: "none" }}>www.infotechbrains.com</a>
      </h1>
    </main>
  );
}

