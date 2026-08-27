"use client";

import { useEffect, useRef } from "react";

interface Microbe {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  color: string;
  nucleus: string;
  phase: number;
}

const MICROBE_COLORS = ["#06b6d4", "#8b5cf6", "#14b8a6", "#22c55e", "#f97316"];

export function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let microbes: Microbe[] = [];
    let width = 0;
    let height = 0;

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      createMicrobes();
    };

    const createMicrobes = () => {
      const area = Math.max(1, width * height);
      const count = Math.max(6, Math.min(36, Math.floor(area / 20000)));
      microbes = [];
      for (let i = 0; i < count; i++) {
        const size = Math.random() * 80 + 28; // heavy, large microbes
        microbes.push({
          id: i,
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.8,
          vy: (Math.random() - 0.5) * 0.8,
          size,
          rotation: Math.random() * Math.PI * 2,
          color: MICROBE_COLORS[i % MICROBE_COLORS.length],
          nucleus: "#ffffff",
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const drawMicrobe = (m: Microbe, t: number) => {
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(Math.sin(t * 0.001 + m.phase) * 0.6 + m.rotation * 0.001);

      ctx.globalCompositeOperation = "lighter";

      // outer soft glow
      const glow = ctx.createRadialGradient(0, 0, m.size * 0.2, 0, 0, m.size * 1.3);
      glow.addColorStop(0, `${m.color}`);
      glow.addColorStop(0.5, `${m.color}33`);
      glow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(0, 0, m.size * 1.15, m.size * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();

      // body gradient and wobble
      const body = ctx.createRadialGradient(-m.size * 0.12, -m.size * 0.06, m.size * 0.08, 0, 0, m.size);
      body.addColorStop(0, "rgba(255,255,255,0.95)");
      body.addColorStop(0.25, m.color);
      body.addColorStop(1, `${m.color}aa`);
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.ellipse(0, 0, m.size * 0.95, m.size * 0.75 + Math.sin(t * 0.002 + m.phase) * m.size * 0.05, Math.sin(t * 0.002 + m.phase) * 0.2, 0, Math.PI * 2);
      ctx.fill();

      // nucleus
      ctx.fillStyle = m.nucleus;
      ctx.beginPath();
      ctx.arc(-m.size * 0.12, -m.size * 0.04, Math.max(4, m.size * 0.18), 0, Math.PI * 2);
      ctx.fill();

      // tentacles / flagella
      ctx.strokeStyle = `${m.color}88`;
      ctx.lineWidth = Math.max(1, m.size * 0.01);
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        const angle = (k / 3) * Math.PI * 2 + Math.sin(t * 0.003 + k) * 0.4;
        const len = m.size * (1.0 + Math.sin(t * 0.002 + k) * 0.12);
        ctx.moveTo(Math.cos(angle) * m.size * 0.55, Math.sin(angle) * m.size * 0.55);
        ctx.quadraticCurveTo(Math.cos(angle) * len * 0.45, Math.sin(angle) * len * 0.45, Math.cos(angle) * len, Math.sin(angle) * len);
        ctx.stroke();
      }

      ctx.restore();
      ctx.globalCompositeOperation = "source-over";
    };

    const animate = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      // subtle vignette background to give heavy feeling
      ctx.fillStyle = "rgba(6,8,10,0.18)";
      ctx.fillRect(0, 0, width, height);

      for (let i = 0; i < microbes.length; i++) {
        const m = microbes[i];

        // organic flow
        m.vx += Math.cos((now + i * 100) * 0.0008) * 0.06;
        m.vy += Math.sin((now + i * 200) * 0.0009) * 0.06;

        // mouse interaction: gentle repulsion
        if (mouse.current.active) {
          const dx = m.x - mouse.current.x;
          const dy = m.y - mouse.current.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const minDist = Math.max(80, m.size * 0.8);
          if (dist < minDist) {
            const force = (minDist - dist) / minDist * 0.6;
            m.vx += (dx / dist) * force;
            m.vy += (dy / dist) * force;
          }
        }

        // damping and move
        m.vx *= 0.96;
        m.vy *= 0.96;
        m.x += m.vx;
        m.y += m.vy;
        m.rotation += 0.002;

        // wrap edges
        if (m.x < -m.size) m.x = width + m.size;
        if (m.x > width + m.size) m.x = -m.size;
        if (m.y < -m.size) m.y = height + m.size;
        if (m.y > height + m.size) m.y = -m.size;

        drawMicrobe(m, now);
      }

      raf = requestAnimationFrame(animate);
    };

    resize();
    animate(0);

    const handleResize = () => resize();
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current.x = e.clientX - rect.left;
      mouse.current.y = e.clientY - rect.top;
      mouse.current.active = true;
    };
    const handleMouseLeave = () => {
      mouse.current.active = false;
    };

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="absolute inset-0 z-0" aria-hidden="true" />
    </>
  );
}
