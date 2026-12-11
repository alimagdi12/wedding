import { Injectable, signal } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power3.out', duration: 1 });

/**
 * Central place for animation concerns: GSAP registration and the
 * `prefers-reduced-motion` preference exposed as a signal.
 */
@Injectable({ providedIn: 'root' })
export class MotionService {
  readonly gsap = gsap;
  readonly ScrollTrigger = ScrollTrigger;

  private readonly query = window.matchMedia('(prefers-reduced-motion: reduce)');
  readonly reduced = signal(this.query.matches);

  constructor() {
    this.query.addEventListener('change', (e) => this.reduced.set(e.matches));
  }

  /** Refresh ScrollTrigger measurements (after layout changes). */
  refresh(): void {
    ScrollTrigger.refresh();
  }
}
