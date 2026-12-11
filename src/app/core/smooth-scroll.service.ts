import { Injectable, inject } from '@angular/core';
import Lenis from 'lenis';
import { MotionService } from './motion.service';

/**
 * Lenis smooth scrolling wired into the GSAP ticker so ScrollTrigger
 * stays perfectly in sync. Disabled when the guest prefers reduced motion.
 */
@Injectable({ providedIn: 'root' })
export class SmoothScrollService {
  private readonly motion = inject(MotionService);
  private lenis: Lenis | null = null;

  init(): void {
    if (this.lenis || this.motion.reduced()) return;

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      syncTouch: false,
    });
    this.lenis = lenis;

    lenis.on('scroll', this.motion.ScrollTrigger.update);
    this.motion.gsap.ticker.add((time) => lenis.raf(time * 1000));
    this.motion.gsap.ticker.lagSmoothing(0);
  }

  stop(): void {
    this.lenis?.stop();
  }

  start(): void {
    this.lenis?.start();
  }

  scrollTo(target: string | number | HTMLElement, offset = 0): void {
    if (this.lenis) {
      this.lenis.scrollTo(target, { offset, duration: 1.6 });
      return;
    }
    const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
    if (typeof el === 'number') {
      window.scrollTo({ top: el, behavior: this.motion.reduced() ? 'auto' : 'smooth' });
    } else if (el) {
      el.scrollIntoView({ behavior: this.motion.reduced() ? 'auto' : 'smooth', block: 'start' });
    }
  }
}
