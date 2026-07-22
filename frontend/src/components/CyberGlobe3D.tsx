"use client";

import { useEffect, useRef } from "react";

interface Node3D {
  x: number; y: number; z: number;
  ox: number; oy: number; oz: number;
  pulse: number; pulseSpeed: number;
  type: "normal" | "hot";
}

interface Packet {
  fromIdx: number; toIdx: number;
  t: number; speed: number;
}

export default function CyberGlobe3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf: number;
    let angleY = 0;
    let angleX = 0.3;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Build sphere nodes using fibonacci lattice
    const NODE_COUNT = 180;
    const nodes: Node3D[] = [];

    for (let i = 0; i < NODE_COUNT; i++) {
      const phi = Math.acos(1 - (2 * i) / NODE_COUNT);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const x = Math.sin(phi) * Math.cos(theta);
      const y = Math.cos(phi);
      const z = Math.sin(phi) * Math.sin(theta);
      nodes.push({
        x, y, z, ox: x, oy: y, oz: z,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.02 + Math.random() * 0.03,
        type: Math.random() < 0.12 ? "hot" : "normal",
      });
    }

    // Build edges — connect nearby nodes
    const MAX_DIST = 0.38;
    const edges: [number, number][] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].ox - nodes[j].ox;
        const dy = nodes[i].oy - nodes[j].oy;
        const dz = nodes[i].oz - nodes[j].oz;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < MAX_DIST) edges.push([i, j]);
      }
    }

    // Travelling packets
    const packets: Packet[] = [];
    for (let i = 0; i < 18; i++) {
      const fromIdx = Math.floor(Math.random() * edges.length);
      packets.push({
        fromIdx: edges[fromIdx][0],
        toIdx: edges[fromIdx][1],
        t: Math.random(),
        speed: 0.004 + Math.random() * 0.006,
      });
    }

    // 3D rotation helpers
    const rotateY = (x: number, z: number, a: number) => ({
      x: x * Math.cos(a) + z * Math.sin(a),
      z: -x * Math.sin(a) + z * Math.cos(a),
    });
    const rotateX = (y: number, z: number, a: number) => ({
      y: y * Math.cos(a) - z * Math.sin(a),
      z: y * Math.sin(a) + z * Math.cos(a),
    });

    const project = (x: number, y: number, z: number, W: number, H: number, radius: number) => {
      const fov = Math.max(W, H) * 1.1;
      const scale = fov / (fov + z + radius * 1.35);
      return {
        sx: x * scale + W / 2,
        sy: y * scale + H / 2,
        scale,
        depth: z,
      };
    };

    const draw = () => {
      const W = canvas.offsetWidth;
      const H = canvas.offsetHeight;
      const radius = Math.min(W * 0.42, H * 0.49);
      ctx.clearRect(0, 0, W, H);

      angleY += 0.004;

      // Rotate & project nodes
      const projected = nodes.map((n) => {
        n.pulse += n.pulseSpeed;
        let x = n.x * radius, y = n.y * radius, z = n.z * radius;
        const ry = rotateY(x, z, angleY);
        x = ry.x; z = ry.z;
        const rx = rotateX(y, z, angleX);
        y = rx.y; z = rx.z;
        return { ...project(x, y, z, W, H, radius), z };
      });

      // Sort depth back-to-front
      const order = projected
        .map((_, i) => i)
        .sort((a, b) => projected[a].depth - projected[b].depth);

      // Draw latitude rings (static decoration)
      const rings = [0.4, 0, -0.4];
      rings.forEach((latAngle) => {
        ctx.beginPath();
        let first = true;
        for (let a = 0; a <= Math.PI * 2; a += 0.06) {
          const rx = Math.cos(a) * radius;
          const ry = Math.sin(latAngle) * radius;
          const rz = Math.sin(a) * radius;
          const rY = rotateY(rx, rz, angleY);
          const rX = rotateX(ry, rY.z, angleX);
          const p = project(rY.x, rX.y, rX.z, W, H, radius);
          if (p.depth < -50) { first = true; continue; }
          first ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy);
          first = false;
        }
        ctx.strokeStyle = "rgba(88,166,255,0.07)";
        ctx.lineWidth = 0.6;
        ctx.stroke();
      });

      // Draw longitude lines (2)
      [0, Math.PI / 2].forEach((offset) => {
        ctx.beginPath();
        let first = true;
        for (let a = 0; a <= Math.PI * 2; a += 0.06) {
          const rx = Math.cos(a + offset) * radius;
          const ry = Math.sin(a) * radius;
          const rz = Math.sin(a + offset) * radius;
          const rY = rotateY(rx, rz, angleY);
          const rX = rotateX(ry, rY.z, angleX);
          const p = project(rY.x, rX.y, rX.z, W, H, radius);
          if (p.depth < -50) { first = true; continue; }
          first ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy);
          first = false;
        }
        ctx.strokeStyle = "rgba(88,166,255,0.07)";
        ctx.lineWidth = 0.6;
        ctx.stroke();
      });

      // Satellite-style orbital paths make the globe feel like a live world map.
      [
        { rotation: -0.42, color: "rgba(63, 185, 80, 0.30)", width: 2.1 },
        { rotation: 0.74, color: "rgba(210, 153, 34, 0.30)", width: 1.1 },
        { rotation: 1.94, color: "rgba(88, 166, 255, 0.22)", width: 1.2 },
      ].forEach((orbit, index) => {
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.rotate(orbit.rotation + Math.sin(angleY + index) * 0.08);
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * (1.13 + index * 0.08), radius * (0.43 + index * 0.04), 0, 0, Math.PI * 2);
        ctx.strokeStyle = orbit.color;
        ctx.lineWidth = orbit.width;
        ctx.stroke();
        ctx.restore();
      });

      // Draw edges
      edges.forEach(([i, j]) => {
        const a = projected[i];
        const b = projected[j];
        // Only draw front-facing edges
        if (a.depth < -80 && b.depth < -80) return;
        const alpha = Math.min(
          0.32,
          0.08 + (Math.max(a.depth, b.depth) + radius) / (radius * 5)
        );
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.strokeStyle = `rgba(88,166,255,${alpha})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      });

      // Draw packets travelling along edges
      packets.forEach((pkt) => {
        pkt.t += pkt.speed;
        if (pkt.t >= 1) {
          // Pick a new random edge
          const eIdx = Math.floor(Math.random() * edges.length);
          pkt.fromIdx = edges[eIdx][0];
          pkt.toIdx = edges[eIdx][1];
          pkt.t = 0;
        }
        const a = projected[pkt.fromIdx];
        const b = projected[pkt.toIdx];
        const px = a.sx + (b.sx - a.sx) * pkt.t;
        const py = a.sy + (b.sy - a.sy) * pkt.t;
        const grd = ctx.createRadialGradient(px, py, 0, px, py, 5);
        grd.addColorStop(0, "rgba(63,185,80,0.9)");
        grd.addColorStop(1, "rgba(63,185,80,0)");
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fillStyle = grd;
        ctx.fill();
      });

      // Draw nodes
      order.forEach((i) => {
        const p = projected[i];
        const n = nodes[i];
        const pulse = 0.7 + 0.3 * Math.sin(n.pulse);
        const isHot = n.type === "hot";
        const size = (isHot ? 4.5 : 2.2) * p.scale * pulse;
        const alpha = Math.max(0.16, (p.depth + radius) / (radius * 2));

        if (isHot) {
          // Glow ring
          const grd = ctx.createRadialGradient(p.sx, p.sy, 0, p.sx, p.sy, size * 3);
          grd.addColorStop(0, `rgba(63,185,80,${alpha * 0.5})`);
          grd.addColorStop(1, "rgba(63,185,80,0)");
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, size * 3, 0, Math.PI * 2);
          ctx.fillStyle = grd;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(0.5, size), 0, Math.PI * 2);
        ctx.fillStyle = isHot
          ? `rgba(63,185,80,${alpha})`
          : `rgba(88,166,255,${alpha * 0.85})`;
        ctx.fill();
      });

      raf = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="relative w-full h-full flex items-center justify-center select-none" aria-hidden="true">
      {/* Outer glow ring */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: "78%", height: "78%",
          background: "radial-gradient(circle, rgba(63,185,80,0.13) 0%, rgba(88,166,255,0.035) 42%, transparent 70%)",
          boxShadow: "0 0 130px 45px rgba(63,185,80,0.08)",
        }}
      />

      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ display: "block" }}
      />

      {/* Floating HUD labels */}
      <div className="absolute top-6 left-6 flex flex-col gap-2 pointer-events-none">
        {["ORBITAL MESH", "THREAT INTEL", "LIVE SCAN", "SIGNAL LOCK"].map((label, i) => (
          <div
            key={label}
            className="flex items-center gap-2 text-[10px] font-mono text-cyber-muted/60"
            style={{ animationDelay: `${i * 0.3}s` }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: "#3fb950", opacity: 0.7 }}
            />
            {label}
          </div>
        ))}
      </div>

    </div>
  );
}
