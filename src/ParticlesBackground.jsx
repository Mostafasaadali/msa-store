import React, { useEffect, useRef, useCallback } from 'react';
import Particles from "react-tsparticles";
import { loadSlim } from "tsparticles-slim";

export default function ParticlesBackground({ theme = 'classic' }) {
  const canvasRef = useRef(null);

  const particlesInit = useCallback(async (engine) => {
    await loadSlim(engine);
  }, []);

  useEffect(() => {
    if (theme === 'classic' || theme === 'aurora' || theme === 'none') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const mouse = { x: width / 2, y: height / 2 };
    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    if (theme === 'grid') {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
    }

    // ==========================================
    // 1. PCB Circuit Pulses ('circuit') - Glowing Neon Data Traces
    // ==========================================
    if (theme === 'circuit') {
      const gridSize = 44;

      // نقاط لحام (PCB Vias) خافتة ثابتة لإعطاء طابع لوحة إلكترونية حقيقية
      const vias = [];
      for (let x = gridSize; x < width; x += gridSize * 2) {
        for (let y = gridSize; y < height; y += gridSize * 2) {
          if (Math.random() < 0.35) {
            vias.push({ x, y });
          }
        }
      }

      // دوائر وميض خفيفة تظهر عند زوايا الانعطاف
      let turnSparks = [];

      const createPulse = () => {
        const dirs = [
          { x: 1, y: 0 },
          { x: -1, y: 0 },
          { x: 0, y: 1 },
          { x: 0, y: -1 },
        ];
        const dir = dirs[Math.floor(Math.random() * dirs.length)];
        const palette = [
          { rgb: '20, 184, 166', core: '204, 251, 241' }, // تيل متوهج
          { rgb: '56, 189, 248', core: '224, 242, 254' }, // أزرق سماوي كهربائي
          { rgb: '16, 185, 129', core: '209, 250, 229' }, // زمردي
        ];
        const pick = palette[Math.floor(Math.random() * palette.length)];

        return {
          x: Math.floor(Math.random() * (width / gridSize)) * gridSize,
          y: Math.floor(Math.random() * (height / gridSize)) * gridSize,
          dx: dir.x,
          dy: dir.y,
          speed: 1.8 + Math.random() * 1.4,
          life: 0,
          maxLife: 160 + Math.random() * 160,
          maxTrail: 45 + Math.floor(Math.random() * 25),
          trail: [],
          color: pick.rgb,
          coreColor: pick.core,
        };
      };

      const pulses = Array.from({ length: 22 }, createPulse);

      const drawCircuit = () => {
        ctx.fillStyle = '#070b14';
        ctx.fillRect(0, 0, width, height);

        // شبكة مسارات PCB خافتة جداً
        ctx.strokeStyle = 'rgba(20, 184, 166, 0.04)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x < width; x += gridSize) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
        }
        for (let y = 0; y < height; y += gridSize) {
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
        }
        ctx.stroke();

        // نقاط اللحام (Vias)
        ctx.strokeStyle = 'rgba(20, 184, 166, 0.12)';
        ctx.lineWidth = 1;
        vias.forEach((v) => {
          ctx.beginPath();
          ctx.arc(v.x, v.y, 2.6, 0, Math.PI * 2);
          ctx.stroke();
        });

        // وميض نقاط الانعطاف
        turnSparks = turnSparks.filter((s) => s.alpha > 0.02);
        turnSparks.forEach((s) => {
          s.radius += 0.35;
          s.alpha *= 0.92;
          ctx.strokeStyle = `rgba(${s.color}, ${s.alpha})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.stroke();
        });

        // رسم النبضات الضوئية (ذيل تدريجي متوهج + رأس مضيء)
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        pulses.forEach((p, idx) => {
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > p.maxTrail) p.trail.shift();

          p.x += p.dx * p.speed;
          p.y += p.dy * p.speed;
          p.life++;

          // انعطاف بزاوية 90 درجة عند تقاطعات الشبكة
          if (
            Math.abs(p.x % gridSize) < p.speed &&
            Math.abs(p.y % gridSize) < p.speed &&
            Math.random() < 0.15
          ) {
            p.x = Math.round(p.x / gridSize) * gridSize;
            p.y = Math.round(p.y / gridSize) * gridSize;
            if (p.dx !== 0) {
              p.dx = 0;
              p.dy = Math.random() > 0.5 ? 1 : -1;
            } else {
              p.dy = 0;
              p.dx = Math.random() > 0.5 ? 1 : -1;
            }
            turnSparks.push({ x: p.x, y: p.y, radius: 2.5, alpha: 0.65, color: p.color });
          }

          // تلاشي ناعم عند بداية ونهاية عمر النبضة
          const fadeIn = Math.min(1, p.life / 20);
          const fadeOut = Math.min(1, (p.maxLife - p.life) / 30);
          const lifeAlpha = Math.max(0, Math.min(fadeIn, fadeOut));

          // 1. الذيل المضيء التدريجي (توهج خارجي ناعم + قلب متدرج السماكة والشفافية)
          if (p.trail.length > 1) {
            const len = p.trail.length;
            for (let i = 1; i < len; i++) {
              const t = i / len; // 0 عند طرف الذيل -> 1 عند الرأس
              const easeT = t * t; // تدرج ناعم جداً

              // طبقة التوهج الخارجي العريضة للذيل
              ctx.strokeStyle = `rgba(${p.color}, ${easeT * 0.25 * lifeAlpha})`;
              ctx.lineWidth = 2 + t * 5.5;
              ctx.beginPath();
              ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
              ctx.lineTo(p.trail[i].x, p.trail[i].y);
              ctx.stroke();

              // الطبقة الأساسية المضيئة للذيل
              ctx.strokeStyle = `rgba(${p.color}, ${easeT * 0.85 * lifeAlpha})`;
              ctx.lineWidth = 0.6 + t * 2.2;
              ctx.beginPath();
              ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
              ctx.lineTo(p.trail[i].x, p.trail[i].y);
              ctx.stroke();
            }
          }

          // 2. الرأس المضيء المتوهج (هالة ضوئية + قلب أبيض ساطع)
          const headGlow = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, 16);
          headGlow.addColorStop(0, `rgba(${p.coreColor}, ${0.95 * lifeAlpha})`);
          headGlow.addColorStop(0.28, `rgba(${p.color}, ${0.7 * lifeAlpha})`);
          headGlow.addColorStop(0.6, `rgba(${p.color}, ${0.2 * lifeAlpha})`);
          headGlow.addColorStop(1, `rgba(${p.color}, 0)`);

          ctx.fillStyle = headGlow;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 16, 0, Math.PI * 2);
          ctx.fill();

          // نواة الرأس البيضاء الساطعة
          ctx.fillStyle = `rgba(255, 255, 255, ${0.95 * lifeAlpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
          ctx.fill();

          if (p.life > p.maxLife || p.x < -60 || p.x > width + 60 || p.y < -60 || p.y > height + 60) {
            pulses[idx] = createPulse();
          }
        });

        animId = requestAnimationFrame(drawCircuit);
      };
      drawCircuit();
    }

    // ==========================================
    // 2. Subtle Cyber Grid + Mouse Glow ('grid')
    // ==========================================
    if (theme === 'grid') {
      const cell = 52;
      let tick = 0;
      const drawGrid = () => {
        tick += 0.015;
        ctx.fillStyle = '#080d16';
        ctx.fillRect(0, 0, width, height);

        const grad = ctx.createRadialGradient(mouse.x, mouse.y, 10, mouse.x, mouse.y, 280);
        grad.addColorStop(0, 'rgba(20, 184, 166, 0.16)');
        grad.addColorStop(0.5, 'rgba(14, 165, 233, 0.05)');
        grad.addColorStop(1, 'rgba(8, 13, 22, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        const pulseAlpha = 0.05 + Math.sin(tick) * 0.02;
        ctx.strokeStyle = `rgba(20, 184, 166, ${pulseAlpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x < width; x += cell) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
        }
        for (let y = 0; y < height; y += cell) {
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
        }
        ctx.stroke();

        const startX = Math.max(0, Math.floor((mouse.x - 240) / cell) * cell);
        const endX = Math.min(width, mouse.x + 240);
        const startY = Math.max(0, Math.floor((mouse.y - 240) / cell) * cell);
        const endY = Math.min(height, mouse.y + 240);

        for (let x = startX; x <= endX; x += cell) {
          for (let y = startY; y <= endY; y += cell) {
            const dist = Math.hypot(x - mouse.x, y - mouse.y);
            if (dist < 220) {
              const a = (1 - dist / 220) * 0.65;
              ctx.fillStyle = `rgba(45, 212, 191, ${a})`;
              ctx.beginPath();
              ctx.arc(x, y, 2, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        animId = requestAnimationFrame(drawGrid);
      };
      drawGrid();
    }

    // ==========================================
    // 3. Crystalline Snowflakes ('snow')
    // ==========================================
    if (theme === 'snow') {
      const drawSnowflakeCrystal = (x, y, radius, rotation, opacity) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        ctx.strokeStyle = `rgba(224, 244, 255, ${opacity})`;
        ctx.lineWidth = Math.max(0.8, radius * 0.11);
        ctx.lineCap = 'round';

        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          // الذراع الرئيسي لنجمة الثلج
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -radius);
          ctx.stroke();

          // التفرعات الجانبية (شكل بلورة الثلج السداسية)
          const b1 = radius * 0.45;
          const b2 = radius * 0.72;
          const len1 = radius * 0.3;
          const len2 = radius * 0.22;

          ctx.beginPath();
          ctx.moveTo(0, -b1);
          ctx.lineTo(-len1 * 0.7, -b1 - len1 * 0.7);
          ctx.moveTo(0, -b1);
          ctx.lineTo(len1 * 0.7, -b1 - len1 * 0.7);

          ctx.moveTo(0, -b2);
          ctx.lineTo(-len2 * 0.7, -b2 - len2 * 0.7);
          ctx.moveTo(0, -b2);
          ctx.lineTo(len2 * 0.7, -b2 - len2 * 0.7);
          ctx.stroke();
        }
        ctx.restore();
      };

      const flakes = Array.from({ length: 55 }, () => {
        const isStar = Math.random() > 0.28; // 72% نجمات ثلج سداسية + 28% نقاط ناعمة للعمق
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: isStar ? 5 + Math.random() * 9 : 1.2 + Math.random() * 2,
          isStar,
          speedY: isStar ? 0.35 + Math.random() * 0.85 : 0.5 + Math.random() * 1.1,
          drift: Math.random() * Math.PI * 2,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.015,
          opacity: isStar ? 0.35 + Math.random() * 0.5 : 0.2 + Math.random() * 0.4,
        };
      });

      // رسم الخلفية الشتوية الضبابية مرة واحدة فقط في ذاكرة مؤقتة (Offscreen Canvas) لسرعة فائقة بدون أي ثقل
      const bgCanvas = document.createElement('canvas');
      const bgCtx = bgCanvas.getContext('2d');
      let cachedW = 0;
      let cachedH = 0;

      const drawSnowyPineTree = (targetCtx, baseX, baseY, treeHeight, treeWidth, bodyColor, snowColor) => {
        targetCtx.fillStyle = 'rgba(30, 41, 59, 0.45)';
        targetCtx.fillRect(baseX - treeWidth * 0.08, baseY - treeHeight * 0.14, treeWidth * 0.16, treeHeight * 0.14);

        const layers = 4;
        for (let i = 0; i < layers; i++) {
          const progress = i / layers;
          const layerBottom = baseY - treeHeight * (0.1 + progress * 0.62);
          const layerTop = layerBottom - treeHeight * (0.36 - progress * 0.04);
          const halfW = (treeWidth * 0.5) * (1 - progress * 0.62);

          targetCtx.fillStyle = bodyColor;
          targetCtx.beginPath();
          targetCtx.moveTo(baseX, layerTop);
          targetCtx.lineTo(baseX - halfW, layerBottom);
          targetCtx.lineTo(baseX + halfW, layerBottom);
          targetCtx.closePath();
          targetCtx.fill();

          targetCtx.fillStyle = snowColor;
          targetCtx.beginPath();
          targetCtx.moveTo(baseX, layerTop);
          targetCtx.lineTo(baseX - halfW * 0.72, layerTop + (layerBottom - layerTop) * 0.52);
          targetCtx.quadraticCurveTo(baseX - halfW * 0.35, layerTop + (layerBottom - layerTop) * 0.68, baseX, layerTop + (layerBottom - layerTop) * 0.48);
          targetCtx.quadraticCurveTo(baseX + halfW * 0.35, layerTop + (layerBottom - layerTop) * 0.68, baseX + halfW * 0.72, layerTop + (layerBottom - layerTop) * 0.52);
          targetCtx.closePath();
          targetCtx.fill();
        }
      };

      const renderBlurredWinterBg = () => {
        bgCanvas.width = width;
        bgCanvas.height = height;
        cachedW = width;
        cachedH = height;

        // 1. تدرج السماء الشتوية (أزرق رمادي -> رمادي -> أبيض ثلجي خفيف)
        const bgGrad = bgCtx.createLinearGradient(0, 0, 0, height);
        bgGrad.addColorStop(0, '#182334');
        bgGrad.addColorStop(0.42, '#33485f');
        bgGrad.addColorStop(0.76, '#6e859e');
        bgGrad.addColorStop(1, '#cbd8e6');
        bgCtx.fillStyle = bgGrad;
        bgCtx.fillRect(0, 0, width, height);

        // 2. طبقة التلال والأشجار مع ضبابية ناعمة (تُحسب مرة واحدة فقط!)
        bgCtx.save();
        bgCtx.filter = 'blur(9px)';

        bgCtx.fillStyle = 'rgba(148, 163, 184, 0.35)';
        bgCtx.beginPath();
        bgCtx.moveTo(0, height);
        bgCtx.lineTo(0, height - 110);
        bgCtx.quadraticCurveTo(width * 0.25, height - 175, width * 0.52, height - 115);
        bgCtx.quadraticCurveTo(width * 0.78, height - 60, width, height - 135);
        bgCtx.lineTo(width, height);
        bgCtx.closePath();
        bgCtx.fill();

        const backTreeCount = Math.max(6, Math.floor(width / 170));
        for (let i = 0; i <= backTreeCount; i++) {
          const tx = (i / backTreeCount) * width + (i % 2 === 0 ? 18 : -15);
          const th = 75 + (i % 3) * 22;
          drawSnowyPineTree(bgCtx, tx, height - 35, th, th * 0.58, 'rgba(51, 65, 85, 0.42)', 'rgba(226, 238, 248, 0.5)');
        }

        const hillGrad = bgCtx.createLinearGradient(0, height - 95, 0, height);
        hillGrad.addColorStop(0, 'rgba(226, 236, 245, 0.75)');
        hillGrad.addColorStop(1, 'rgba(190, 204, 219, 0.85)');
        bgCtx.fillStyle = hillGrad;
        bgCtx.beginPath();
        bgCtx.moveTo(0, height);
        bgCtx.lineTo(0, height - 50);
        bgCtx.quadraticCurveTo(width * 0.3, height - 85, width * 0.62, height - 45);
        bgCtx.quadraticCurveTo(width * 0.85, height - 20, width, height - 60);
        bgCtx.lineTo(width, height);
        bgCtx.closePath();
        bgCtx.fill();

        const frontTrees = [
          { x: width * 0.06, h: 140 },
          { x: width * 0.14, h: 105 },
          { x: width * 0.24, h: 85 },
          { x: width * 0.76, h: 90 },
          { x: width * 0.86, h: 115 },
          { x: width * 0.94, h: 145 },
        ];
        frontTrees.forEach((t) => {
          drawSnowyPineTree(bgCtx, t.x, height - 10, t.h, t.h * 0.62, 'rgba(30, 58, 82, 0.52)', 'rgba(255, 255, 255, 0.65)');
        });
        bgCtx.restore();

        // 3. غطاء ضباب شتوي خفيف فوق الأشجار لتكون بالكاد واضحة وناعمة جداً
        const mistGrad = bgCtx.createLinearGradient(0, height * 0.55, 0, height);
        mistGrad.addColorStop(0, 'rgba(148, 175, 200, 0)');
        mistGrad.addColorStop(0.55, 'rgba(186, 206, 224, 0.32)');
        mistGrad.addColorStop(1, 'rgba(226, 236, 245, 0.55)');
        bgCtx.fillStyle = mistGrad;
        bgCtx.fillRect(0, height * 0.55, width, height * 0.45);
      };

      renderBlurredWinterBg();

      const drawSnow = () => {
        if (cachedW !== width || cachedH !== height) {
          renderBlurredWinterBg();
        }
        ctx.drawImage(bgCanvas, 0, 0);

        flakes.forEach((f) => {
          f.y += f.speedY;
          f.drift += 0.012;
          f.x += Math.sin(f.drift) * 0.5;
          f.rotation += f.rotSpeed;

          if (f.y > height + 20) {
            f.y = -20;
            f.x = Math.random() * width;
          }
          if (f.x > width + 20) f.x = -20;
          if (f.x < -20) f.x = width + 20;

          if (f.isStar) {
            drawSnowflakeCrystal(f.x, f.y, f.r, f.rotation, f.opacity);
          } else {
            ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        animId = requestAnimationFrame(drawSnow);
      };
      drawSnow();
    }

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      if (theme === 'grid') {
        window.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [theme]);

  // الخلفية الذهبية الأصلية (react-tsparticles)
  if (theme === 'classic') {
    return (
      <Particles
        id="tsparticles"
        init={particlesInit}
        options={{
          fullScreen: { enable: true, zIndex: -1 },
          background: { color: { value: "#000000" } },
          fpsLimit: 60,
          interactivity: {
            events: { onHover: { enable: true, mode: "grab" } },
            modes: {
              grab: { distance: 180, links: { opacity: 0.8, color: "#eab308" } },
            },
          },
          particles: {
            color: { value: "#eab308" },
            links: { color: "#eab308", distance: 160, enable: true, opacity: 0.4, width: 1 },
            move: { enable: true, speed: 0.7, direction: "none", random: false, straight: false, outModes: { default: "bounce" } },
            number: { density: { enable: true, area: 800 }, value: 180 },
            opacity: { value: 0.5 },
            shape: { type: "circle" },
            size: { value: { min: 1, max: 2 } },
          },
          responsive: [
            {
              maxWidth: 768,
              options: {
                fpsLimit: 30,
                particles: { number: { value: 50 }, links: { enable: false } },
              },
            },
          ],
          detectRetina: true,
        }}
      />
    );
  }

  // خلفية داكنة ثابتة
  if (theme === 'none') {
    return (
      <div className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-br from-[#0f172a] via-[#0b1221] to-[#080d16]" />
    );
  }

  // شفق قطبي تقني ناعم (CSS فقط)
  if (theme === 'aurora') {
    return (
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#080d16]">
        <style>{`
          @keyframes aurora-float-1 {
            0%, 100% { transform: translate(0px, 0px) scale(1); }
            50% { transform: translate(60px, 40px) scale(1.12); }
          }
          @keyframes aurora-float-2 {
            0%, 100% { transform: translate(0px, 0px) scale(1); }
            50% { transform: translate(-70px, -50px) scale(1.15); }
          }
          @keyframes aurora-float-3 {
            0%, 100% { transform: translate(0px, 0px) scale(1); }
            50% { transform: translate(40px, -60px) scale(1.08); }
          }
        `}</style>
        <div
          className="absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full opacity-25 blur-[130px]"
          style={{
            background: 'radial-gradient(circle, #14b8a6 0%, transparent 70%)',
            animation: 'aurora-float-1 16s ease-in-out infinite',
          }}
        />
        <div
          className="absolute top-1/3 -right-32 w-[480px] h-[480px] rounded-full opacity-20 blur-[140px]"
          style={{
            background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)',
            animation: 'aurora-float-2 20s ease-in-out infinite',
          }}
        />
        <div
          className="absolute -bottom-32 left-1/3 w-[500px] h-[500px] rounded-full opacity-20 blur-[140px]"
          style={{
            background: 'radial-gradient(circle, #10b981 0%, transparent 70%)',
            animation: 'aurora-float-3 18s ease-in-out infinite',
          }}
        />
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none w-full h-full"
    />
  );
}
