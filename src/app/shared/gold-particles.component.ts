import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { MotionService } from '../core/motion.service';

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  speed: number;
  alpha: number;
}

/**
 * Soft floating golden dust. Pauses automatically while off-screen
 * and renders a single static frame for reduced-motion guests.
 */
@Component({
  selector: 'app-gold-particles',
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  styles: [
    `
      :host {
        position: absolute;
        inset: 0;
        display: block;
        pointer-events: none;
        overflow: hidden;
      }
      canvas {
        width: 100%;
        height: 100%;
        display: block;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoldParticlesComponent implements AfterViewInit, OnDestroy {
  readonly count = input(60);
  readonly color = input('217, 190, 140');
  readonly maxRadius = input(2.2);
  readonly drift = input(0.18);

  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);

  private ctx!: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private raf = 0;
  private width = 0;
  private height = 0;
  private visible = true;
  private observer?: IntersectionObserver;
  private resizeObserver?: ResizeObserver;

  ngAfterViewInit(): void {
    const canvas = this.canvasRef().nativeElement;
    this.ctx = canvas.getContext('2d')!;
    this.resize();
    this.seed();

    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
      this.seed();
      if (this.motion.reduced()) this.draw(0);
    });
    this.resizeObserver.observe(this.host);

    this.observer = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      if (this.visible && !this.motion.reduced()) this.loop();
    });
    this.observer.observe(this.host);

    if (this.motion.reduced()) {
      this.draw(0);
    } else {
      this.loop();
    }
  }

  private resize(): void {
    const canvas = this.canvasRef().nativeElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.host.getBoundingClientRect();
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);
    canvas.width = Math.round(this.width * dpr);
    canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private seed(): void {
    const n = this.count();
    this.particles = Array.from({ length: n }, () => this.spawn(true));
  }

  private spawn(anywhere: boolean): Particle {
    const drift = this.drift();
    return {
      x: Math.random() * this.width,
      y: anywhere ? Math.random() * this.height : this.height + 10,
      r: 0.5 + Math.random() * this.maxRadius(),
      vx: (Math.random() - 0.5) * drift,
      vy: -(0.05 + Math.random() * drift),
      phase: Math.random() * Math.PI * 2,
      speed: 0.004 + Math.random() * 0.01,
      alpha: 0.25 + Math.random() * 0.6,
    };
  }

  private loop = (): void => {
    cancelAnimationFrame(this.raf);
    if (!this.visible) return;
    this.draw(performance.now());
    this.raf = requestAnimationFrame(this.loop);
  };

  private draw(now: number): void {
    const ctx = this.ctx;
    const color = this.color();
    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (now) {
        p.x += p.vx + Math.sin(now * p.speed * 0.2 + p.phase) * 0.08;
        p.y += p.vy;
        if (p.y < -10 || p.x < -10 || p.x > this.width + 10) {
          this.particles[i] = this.spawn(false);
          continue;
        }
      }
      const twinkle = 0.55 + 0.45 * Math.sin(now * p.speed + p.phase);
      const a = p.alpha * twinkle;

      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, `rgba(${color}, ${a})`);
      g.addColorStop(0.4, `rgba(${color}, ${a * 0.35})`);
      g.addColorStop(1, `rgba(${color}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 246, 225, ${a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
    this.observer?.disconnect();
    this.resizeObserver?.disconnect();
  }
}
