"use client";

import { useEffect, useRef } from "react";

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();

    // Generate floating springs
    const floatingSprings: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      rotation: number;
      rotationSpeed: number;
      size: number;
      opacity: number;
      coils: number;
    }> = [];

    for (let i = 0; i < 8; i++) {
      floatingSprings.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.005,
        size: Math.random() * 40 + 30,
        opacity: Math.random() * 0.3 + 0.1,
        coils: Math.floor(Math.random() * 3 + 4),
      });
    }

    // Generate particle nodes
    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
    }> = [];

    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.2,
        radius: Math.random() * 1.5 + 0.5,
      });
    }

    // Draw 3D spring helix with realistic shading
    const drawSpringHelix = (
      x: number,
      y: number,
      size: number,
      rotation: number,
      coils: number,
      opacity: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);

      const totalSegments = coils * 20;
      const points: Array<{
        x: number;
        y: number;
        z: number;
        angle: number;
      }> = [];

      // Generate 3D helix points
      for (let i = 0; i < totalSegments; i++) {
        const progress = i / totalSegments;
        const angle = progress * Math.PI * 2 * coils;
        const centerY = (progress - 0.5) * size * 1.8;
        
        // Tapered radius for more realistic spring
        const tapering = Math.cos(progress * Math.PI);
        const radius = Math.max(0.1, tapering * (size * 0.4));
        
        const px = Math.cos(angle) * radius;
        const pz = Math.sin(angle) * radius * 0.5; // Depth
        
        points.push({
          x: px,
          y: centerY,
          z: pz,
          angle: angle,
        });
      }

      // Draw shadow
      ctx.strokeStyle = `rgba(0, 0, 0, ${opacity * 0.2})`;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(points[0].x + 2, points[0].y + 2);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x + 2, points[i].y + 2);
      }
      ctx.stroke();

      // Draw spring coils with gradient lighting
      for (let i = 0; i < points.length - 1; i++) {
        const p1 = points[i];
        const p2 = points[i + 1];
        
        // Calculate depth-based brightness
        const depthFactor = (p1.z + 1) / 2; // -0.5 to 0.5 -> 0.25 to 0.75
        const brightness = 0.4 + depthFactor * 0.6;
        
        ctx.strokeStyle = `rgba(0, 212, 255, ${opacity * brightness})`;
        ctx.lineWidth = 4 + depthFactor * 1.5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }

      // Draw outer glow
      ctx.strokeStyle = `rgba(0, 212, 255, ${opacity * 0.15})`;
      ctx.lineWidth = 12;
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Draw specular highlights on top coils
      for (let i = 0; i < points.length; i += 3) {
        const p = points[i];
        if (p.z > 0.2) { // Only on front-facing coils
          ctx.fillStyle = `rgba(255, 255, 255, ${opacity * 0.3 * (1 - Math.abs(p.z / 0.5))})`;
          ctx.beginPath();
          ctx.arc(p.x - 1, p.y - 2, 1.5 + p.z * 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    // Animation loop
    const animate = () => {
      // Clear with gradient
      const bgGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      bgGradient.addColorStop(0, "rgba(10, 14, 39, 0.3)");
      bgGradient.addColorStop(1, "rgba(10, 14, 39, 0.5)");
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Update and draw floating springs
      floatingSprings.forEach((spring) => {
        spring.x += spring.vx;
        spring.y += spring.vy;
        spring.rotation += spring.rotationSpeed;

        // Wrap around
        if (spring.x < -100) spring.x = canvas.width + 100;
        if (spring.x > canvas.width + 100) spring.x = -100;
        if (spring.y < -100) spring.y = canvas.height + 100;
        if (spring.y > canvas.height + 100) spring.y = -100;

        // Draw spring
        drawSpringHelix(
          spring.x,
          spring.y,
          spring.size,
          spring.rotation,
          spring.coils,
          spring.opacity
        );
      });

      // Update and draw particles
      particles.forEach((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        // Wrap around
        if (particle.x < -20) particle.x = canvas.width + 20;
        if (particle.x > canvas.width + 20) particle.x = -20;
        if (particle.y < -20) particle.y = canvas.height + 20;
        if (particle.y > canvas.height + 20) particle.y = -20;

        // Draw particle with pulsing effect
        const pulse = Math.sin(Date.now() * 0.003) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(0, 212, 255, ${0.4 + pulse * 0.3})`;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius * (1 + pulse * 0.3), 0, Math.PI * 2);
        ctx.fill();

        // Draw glow
        ctx.fillStyle = `rgba(0, 212, 255, ${0.1 + pulse * 0.1})`;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius * (2 + pulse * 0.5), 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw connecting lines between nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 200) {
            ctx.strokeStyle = `rgba(0, 212, 255, ${0.05 * (1 - distance / 200)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(animate);
    };

    animate();

    // Handle window resize
    const handleResize = () => {
      resizeCanvas();
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    />
  );
}
