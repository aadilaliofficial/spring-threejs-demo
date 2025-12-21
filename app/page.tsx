"use client";

import { useState } from "react";
import Spring3D from "./components/Spring3D";
import ExtensionSpring from "./components/ExtensionSpring";
import ForceTester from "./components/ForceTester";
import SpringConfig from "./components/SpringConfig";
import CADExport from "./components/CADExport";
import CompressionSpringResults from "./components/CompressionSpringResults";
import ParticleBackground from "./components/ParticleBackground";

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
    <main style={{ minHeight: "100vh", background: "#0a0e27" }}>
      {/* Hero Section */}
      <section style={{
        position: "relative",
        width: "100%",
        minHeight: "550px",
        padding: "clamp(2rem, 8vw, 5rem) clamp(1rem, 4vw, 2rem)",
        background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)",
        borderBottom: "2px solid #00d4ff",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }} className="mobile-hero">
        <ParticleBackground />

        {/* Content Wrapper */}
        <div style={{ position: "relative", zIndex: 10, textAlign: "center" }}>
          <div style={{
            marginBottom: "1.5rem",
            fontSize: "clamp(2rem, 6vw, 3.5rem)",
            fontWeight: 700,
            background: "linear-gradient(135deg, #00d4ff 0%, #00f0ff 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            letterSpacing: "2px",
            textTransform: "uppercase",
          }}>
            ⚙️ Spring Calculator Pro
          </div>

          <h1 style={{
            marginBottom: "1.5rem",
            color: "#e0e0e0",
            fontSize: "clamp(1.1rem, 4vw, 1.5rem)",
            fontWeight: 300,
            letterSpacing: "0.5px",
            maxWidth: "800px",
            margin: "0 auto 1.5rem",
          }}>
            Precision Engineering for Compression Springs
          </h1>

          <p style={{
            maxWidth: "700px",
            margin: "0 auto 2rem",
            color: "#b0b0b0",
            fontSize: "clamp(0.9rem, 3vw, 1.05rem)",
            lineHeight: "1.8",
            letterSpacing: "0.3px",
          }}>
            Design, calculate, and visualize compression springs with advanced physics-based calculations. Get accurate stress analysis, deflection curves, and export-ready 3D models.
          </p>

          {/* Features Grid */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(clamp(150px, 80vw, 200px), 1fr))",
            gap: "clamp(1rem, 3vw, 2rem)",
            maxWidth: "900px",
            margin: "2rem auto 0",
          }}>
            <div style={{
              padding: "1.5rem",
              background: "rgba(0, 212, 255, 0.05)",
              border: "1px solid rgba(0, 212, 255, 0.2)",
              borderRadius: "8px",
              backdropFilter: "blur(10px)",
            }}>
              <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📐</div>
              <div style={{ color: "#00d4ff", fontWeight: 600, marginBottom: "0.5rem" }}>
                Precision Calculations
              </div>
              <div style={{ color: "#888", fontSize: "0.9rem" }}>
                Real-time spring rate & stress analysis
              </div>
            </div>

            <div style={{
              padding: "1.5rem",
              background: "rgba(0, 212, 255, 0.05)",
              border: "1px solid rgba(0, 212, 255, 0.2)",
              borderRadius: "8px",
              backdropFilter: "blur(10px)",
            }}>
              <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🎨</div>
              <div style={{ color: "#00d4ff", fontWeight: 600, marginBottom: "0.5rem" }}>
                3D Visualization
              </div>
              <div style={{ color: "#888", fontSize: "0.9rem" }}>
                Interactive spring preview in real-time
              </div>
            </div>

            <div style={{
              padding: "1.5rem",
              background: "rgba(0, 212, 255, 0.05)",
              border: "1px solid rgba(0, 212, 255, 0.2)",
              borderRadius: "8px",
              backdropFilter: "blur(10px)",
            }}>
              <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📥</div>
              <div style={{ color: "#00d4ff", fontWeight: 600, marginBottom: "0.5rem" }}>
                Multi-Format Export
              </div>
              <div style={{ color: "#888", fontSize: "0.9rem" }}>
                STEP, STL, PDF files for production
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section style={{ padding: "clamp(1rem, 4vw, 2rem)" }}>
        {/* Configuration Section - Full Width */}
        <div style={{ marginBottom: "clamp(2rem, 5vw, 3rem)" }}>
          <SpringConfig onChange={setConfig} />
        </div>

        {/* 3D Viewer & Results - 2 Column / Mobile: Single */}
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "clamp(1rem, 3vw, 2rem)",
          marginBottom: "clamp(2rem, 5vw, 3rem)"
        }}>
          {/* Left - 3D Viewer */}
          <div>
            {config.springType === "extension" ? (
              <ExtensionSpring config={config} />
            ) : (
              <Spring3D config={config} />
            )}
          </div>

          {/* Right - Results */}
          <div>
            {config.springType === "compression" && (
              <CompressionSpringResults config={config} />
            )}
          </div>
        </div>

        {/* Force Tester & Export - 2 Column / Mobile: Single */}
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "clamp(1rem, 3vw, 2rem)"
        }}>
          {/* Left - Force Tester */}
          <div>
            <ForceTester config={config} />
          </div>

          {/* Right - Export Options */}
          <div>
            <CADExport config={config} />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        borderTop: "1px solid #0f3460",
        background: "linear-gradient(180deg, rgba(10, 14, 39, 0.5) 0%, #0a0e27 100%)",
        padding: "clamp(2rem, 5vw, 3rem) clamp(1rem, 4vw, 2rem)",
        marginTop: "clamp(2rem, 5vw, 4rem)",
      }}>
        <div style={{
          maxWidth: "1200px",
          margin: "0 auto",
          textAlign: "center",
        }}>
          <div style={{
            marginBottom: "2rem",
            paddingBottom: "2rem",
            borderBottom: "1px solid rgba(0, 212, 255, 0.2)",
          }}>
            <h3 style={{
              color: "#00d4ff",
              fontSize: "clamp(1rem, 4vw, 1.3rem)",
              fontWeight: 700,
              marginBottom: "0.5rem",
              letterSpacing: "1px",
              textTransform: "uppercase",
            }}>
              Created by
            </h3>
            <p style={{
              color: "#e0e0e0",
              fontSize: "clamp(0.95rem, 3vw, 1.1rem)",
              fontWeight: 600,
              marginBottom: "1rem",
            }}>
              InfoTechBrains Cloudtech Private Limited
            </p>
            <a
              href="https://infotechbrains.com/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: "#00d4ff",
                textDecoration: "none",
                fontSize: "1rem",
                fontWeight: 500,
                transition: "all 0.3s",
                display: "inline-block",
                padding: "0.5rem 1rem",
                border: "1px solid #00d4ff",
                borderRadius: "4px",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = "rgba(0, 212, 255, 0.1)";
                e.currentTarget.style.boxShadow = "0 0 15px rgba(0, 212, 255, 0.3)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              www.infotechbrains.com
            </a>
          </div>

          {/* Footer Info */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(clamp(200px, 80vw, 250px), 1fr))",
            gap: "clamp(1rem, 3vw, 2rem)",
            marginBottom: "2rem",
          }}>
            <div>
              <h4 style={{
                color: "#00d4ff",
                fontSize: "clamp(0.8rem, 2.5vw, 0.9rem)",
                fontWeight: 700,
                marginBottom: "1rem",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}>
                About
              </h4>
              <p style={{
                color: "#b0b0b0",
                fontSize: "clamp(0.8rem, 2vw, 0.9rem)",
                lineHeight: "1.6",
                margin: 0,
              }}>
                Advanced spring design and calculation tool for engineers and manufacturers. Fast, accurate, and production-ready.
              </p>
            </div>

            <div>
              <h4 style={{
                color: "#00d4ff",
                fontSize: "clamp(0.8rem, 2.5vw, 0.9rem)",
                fontWeight: 700,
                marginBottom: "1rem",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}>
                Features
              </h4>
              <ul style={{
                color: "#b0b0b0",
                fontSize: "clamp(0.8rem, 2vw, 0.9rem)",
                lineHeight: "1.8",
                listStyle: "none",
                padding: 0,
                margin: 0,
              }}>
                <li>Real-time Calculations</li>
                <li>3D Visualization</li>
                <li>Multi-format Export</li>
              </ul>
            </div>

            <div>
              <h4 style={{
                color: "#00d4ff",
                fontSize: "clamp(0.8rem, 2.5vw, 0.9rem)",
                fontWeight: 700,
                marginBottom: "1rem",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}>
                Support
              </h4>
              <ul style={{
                color: "#b0b0b0",
                fontSize: "0.9rem",
                lineHeight: "1.8",
                listStyle: "none",
                padding: 0,
                margin: 0,
              }}>
                <li>
                  <a
                    href="https://infotechbrains.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "#00d4ff", textDecoration: "none" }}
                    onMouseOver={(e) => (e.currentTarget.style.textDecoration = "underline")}
                    onMouseOut={(e) => (e.currentTarget.style.textDecoration = "none")}
                  >
                    Contact Us
                  </a>
                </li>
                <li>
                  <a
                    href="https://infotechbrains.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "#00d4ff", textDecoration: "none" }}
                    onMouseOver={(e) => (e.currentTarget.style.textDecoration = "underline")}
                    onMouseOut={(e) => (e.currentTarget.style.textDecoration = "none")}
                  >
                    Website
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Copyright */}
          <div style={{
            paddingTop: "2rem",
            borderTop: "1px solid rgba(0, 212, 255, 0.2)",
            color: "#888",
            fontSize: "0.85rem",
          }}>
            <p style={{ margin: 0, marginBottom: "0.5rem" }}>
              © {new Date().getFullYear()} InfoTechBrains Cloudtech Private Limited. All rights reserved.
            </p>
            <p style={{ margin: 0 }}>
              Designed with precision for engineering excellence.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
