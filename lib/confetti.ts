export interface ConfettiOptions {
    colors?: string[];
    particleCount?: number;
    durationMs?: number;
}

const DEFAULT_COLORS = ["#FF69B4", "#3385FF", "#FAD02C", "#247A42", "#8A2BE2", "#FF8C00"];

export function runConfetti(
    canvas: HTMLCanvasElement | null,
    options: ConfettiOptions = {}
): () => void {
    if (!canvas || typeof window === "undefined") {
        return () => {};
    }

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        return () => {};
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return () => {};

    const colors = options.colors ?? DEFAULT_COLORS;
    const count = options.particleCount ?? 75;
    const durationMs = options.durationMs ?? 2800;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: -20 - Math.random() * height * 0.4,
        w: 5 + Math.random() * 6,
        h: 4 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 4.5,
        vy: 2.5 + Math.random() * 3.8,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.16,
    }));

    const startTime = performance.now();
    let rafId = 0;
    let stopped = false;

    const frame = (now: number) => {
        if (stopped) return;
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);

        ctx.clearRect(0, 0, width, height);
        const alpha = progress > 0.7 ? 1 - (progress - 0.7) / 0.3 : 1;

        ctx.globalAlpha = Math.max(0, alpha);
        for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.045;
            p.rot += p.vRot;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
            ctx.restore();
        }
        ctx.globalAlpha = 1;

        if (elapsed < durationMs) {
            rafId = requestAnimationFrame(frame);
        } else {
            ctx.clearRect(0, 0, width, height);
        }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
        stopped = true;
        cancelAnimationFrame(rafId);
        ctx.clearRect(0, 0, width, height);
    };
}
