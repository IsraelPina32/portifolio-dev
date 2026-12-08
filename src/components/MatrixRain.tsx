import { useEffect, useRef } from "react";

const CHARS = "01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモ";
const FONT_SIZE = 16;
const FRAME_MS = 45;

/**
 * Chuva de caracteres estilo Matrix em cinza claro.
 * Ocupa o elemento pai inteiro, pausa fora da tela e respeita "reduzir movimento".
 */
export const MatrixRain = ({ className = "" }: { className?: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let drops: number[] = [];
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const columns = Math.ceil(width / FONT_SIZE);
      drops = Array.from({ length: columns }, (_, i) => drops[i] ?? Math.random() * -50);
    };

    const draw = () => {
      ctx.fillStyle = "rgba(10, 10, 10, 0.09)";
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${FONT_SIZE}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const char = CHARS[Math.floor(Math.random() * CHARS.length)];
        const x = i * FONT_SIZE;
        const y = drops[i] * FONT_SIZE;

        // Cabeça da gota mais clara, rastro em cinza claro
        ctx.fillStyle = Math.random() > 0.9 ? "hsl(0 0% 96%)" : "hsl(0 0% 72%)";
        ctx.fillText(char, x, y);

        if (y > height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    if (reduceMotion) {
      for (let i = 0; i < 60; i++) draw();
      return () => observer.disconnect();
    }

    let frame = 0;
    let last = 0;
    let visible = true;

    const loop = (time: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || time - last < FRAME_MS) return;
      last = time;
      draw();
    };
    frame = requestAnimationFrame(loop);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={`w-full h-full ${className}`} />;
};
