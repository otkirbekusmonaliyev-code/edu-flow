// edu-flow-web/components/layout/topbar.tsx
'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuthStore } from '@/store/auth.store';

export default function Topbar() {
  const { user } = useAuthStore();
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, [user]);

  // Clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('uz-UZ', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }));
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Canvas animation - optimized
  useEffect(() => {
    if (!mounted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Canvas o'lchamlarini sozlash
    const resizeCanvas = () => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Yulduzlar
    const stars: Array<{ x: number; y: number; size: number; opacity: number; speed: number }> = [];
    for (let i = 0; i < 80; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.5 + 0.2,
        speed: Math.random() * 2.5 + 1.5,
      });
    }

    // Meteorlar (optimallashtirilgan - kamroq)
    const meteors: Array<{
      x: number;
      y: number;
      size: number;
      speed: number;
      opacity: number;
      trail: Array<{ x: number; y: number; opacity: number }>;
    }> = [];

    let frameCount = 0;

    const animate = () => {
      const width = canvas.width;
      const height = canvas.height;
      
      // Tozalash (shaffof qilib, iz qoldirish effekti)
      ctx.clearRect(0, 0, width, height);
      
      // 1. Gradient fon - yulduzli osmon
      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, 'rgba(6, 11, 20, 0.95)');
      gradient.addColorStop(0.3, 'rgba(8, 15, 30, 0.95)');
      gradient.addColorStop(0.7, 'rgba(10, 20, 40, 0.95)');
      gradient.addColorStop(1, 'rgba(6, 11, 20, 0.95)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // 2. Nebula effekti (engil)
      const nebula = ctx.createRadialGradient(width * 0.2, height * 0.5, 0, width * 0.2, height * 0.5, width * 0.5);
      nebula.addColorStop(0, 'rgba(0, 212, 255, 0.02)');
      nebula.addColorStop(1, 'transparent');
      ctx.fillStyle = nebula;
      ctx.fillRect(0, 0, width, height);

      const nebula2 = ctx.createRadialGradient(width * 0.8, height * 0.5, 0, width * 0.8, height * 0.5, width * 0.5);
      nebula2.addColorStop(0, 'rgba(167, 139, 250, 0.02)');
      nebula2.addColorStop(1, 'transparent');
      ctx.fillStyle = nebula2;
      ctx.fillRect(0, 0, width, height);

      // 3. Yulduzlar (miltillovchi)
      stars.forEach(star => {
        star.opacity += (Math.random() - 0.5) * 0.02;
        star.opacity = Math.max(0.1, Math.min(0.8, star.opacity));
        
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
        ctx.fill();
        
        // Yulduz porlashi
        if (star.size > 1) {
          ctx.shadowColor = `rgba(255, 255, 255, ${star.opacity * 0.3})`;
          ctx.shadowBlur = 4;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      // 4. Yangi meteor qo'shish (har 4 kadrda)
      frameCount++;
      if (frameCount % 4 === 0 && meteors.length < 12) {
        meteors.push({
          x: -10,
          y: Math.random() * height * 0.7 + height * 0.1,
          size: Math.random() * 3 + 1.5,
          speed: Math.random() * 1.5 + 1.0,
          opacity: Math.random() * 0.5 + 0.3,
          trail: [],
        });
      }

      // 5. Meteorni harakatlantirish va chizish
      for (let i = meteors.length - 1; i >= 0; i--) {
        const meteor = meteors[i];
        
        // Harakat
        meteor.x += meteor.speed * 1.2;
        meteor.y += meteor.speed * 0.4;
        
        // Trail yangilash
        meteor.trail.unshift({ x: meteor.x, y: meteor.y, opacity: 0.6 });
        if (meteor.trail.length > 15) {
          meteor.trail.pop();
        }
        
        // Trail opacity ni kamaytirish
        meteor.trail.forEach((t, idx) => {
          t.opacity = 0.6 * (1 - idx / meteor.trail.length);
        });

        // Yo'qolish
        const progress = meteor.x / width;
        let opacity = meteor.opacity;
        if (progress > 0.5) {
          opacity = meteor.opacity * (1 - (progress - 0.5) * 1.5);
        }
        if (progress > 0.9 || meteor.x > width + 20) {
          opacity = 0;
        }

        // Meteor chizish
        if (opacity > 0.01) {
          // Trail
          meteor.trail.forEach((t, idx) => {
            if (t.opacity > 0.01) {
              const size = meteor.size * (1 - idx / meteor.trail.length) * 0.6;
              ctx.beginPath();
              ctx.arc(t.x, t.y, size, 0, Math.PI * 2);
              const trailOpacity = t.opacity * opacity * 0.3;
              ctx.fillStyle = `rgba(255, 215, 0, ${trailOpacity})`;
              ctx.fill();
            }
          });

          // Meteor tanasi
          const gradient = ctx.createRadialGradient(
            meteor.x - meteor.size * 0.3, meteor.y - meteor.size * 0.3, 0,
            meteor.x, meteor.y, meteor.size
          );
          gradient.addColorStop(0, `rgba(255, 255, 200, ${opacity})`);
          gradient.addColorStop(0.4, `rgba(255, 200, 100, ${opacity * 0.9})`);
          gradient.addColorStop(0.8, `rgba(255, 100, 50, ${opacity * 0.7})`);
          gradient.addColorStop(1, `rgba(200, 50, 0, ${opacity * 0.3})`);
          
          ctx.beginPath();
          ctx.arc(meteor.x, meteor.y, meteor.size, 0, Math.PI * 2);
          ctx.fillStyle = gradient;
          ctx.fill();
          
          // Glow
          ctx.shadowColor = `rgba(255, 150, 50, ${opacity * 0.3})`;
          ctx.shadowBlur = 15;
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        // O'chirish
        if (opacity < 0.01 || meteor.x > width + 30) {
          meteors.splice(i, 1);
        }
      }

      // 6. Scan line (engil)
      const scanProgress = (Date.now() % 6000) / 6000;
      ctx.beginPath();
      ctx.moveTo(0, scanProgress * height);
      const scanGrad = ctx.createLinearGradient(0, scanProgress * height, width, scanProgress * height);
      scanGrad.addColorStop(0, 'transparent');
      scanGrad.addColorStop(0.5, 'rgba(0, 212, 255, 0.03)');
      scanGrad.addColorStop(1, 'transparent');
      ctx.strokeStyle = scanGrad;
      ctx.lineWidth = 1;
      ctx.stroke();

      requestAnimationFrame(animate);
    };

    const animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [mounted]);

  if (!mounted || !user) {
    return (
      <div className="h-16 bg-[#060b14]/80 backdrop-blur-xl border-b border-cyan-500/5 flex items-center px-6">
        <div className="text-gray-500 text-sm font-mono animate-pulse">● Yuklanmoqda...</div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="h-16 relative overflow-hidden border-b border-cyan-500/5 flex items-center justify-between px-6"
    >
      {/* Canvas - yulduzli osmon */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ pointerEvents: 'none' }}
      />

      {/* Gradient overlay - silliq o'tish uchun */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-transparent via-cyan-500/5 to-transparent opacity-30" />

      {/* User info - z-index bilan tepada */}
      <div className="relative z-10 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-cyan-500/20">
          {user.firstName?.[0]}{user.lastName?.[0]}
        </div>
        <div className="hidden sm:block">
          <div className="text-sm font-medium text-white/90">
            {user.firstName} {user.lastName}
          </div>
          <div className="text-[10px] text-gray-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.3)]" />
            {user.role}
          </div>
        </div>
      </div>

      {/* Time - z-index bilan tepada */}
      <div className="relative z-10 font-mono text-xs text-gray-400/70 bg-gray-800/20 px-3 py-1 rounded-full border border-gray-700/30 backdrop-blur-sm">
        {time}
      </div>
    </div>
  );
}