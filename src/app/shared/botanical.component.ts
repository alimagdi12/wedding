import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  inject,
  input,
} from '@angular/core';
import { AppStateService } from '../core/app-state.service';
import { MotionService } from '../core/motion.service';

/**
 * Hand-drawn line-art branch (stem, leaves, berries) that draws itself in
 * when scrolled into view (or on demand with `trigger="manual"` + play()).
 * Flip it with the `mirror` input for the opposite corner.
 */
@Component({
  selector: 'app-botanical',
  template: `
    <svg viewBox="0 0 220 260" fill="none" aria-hidden="true" [class.mirror]="mirror()">
      <g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
        <path class="stem" d="M18 250C28 190 44 150 80 112c34-36 70-58 118-76" stroke-width="1.6" />
        <path class="stem" d="M80 112c-6 20 4 40 16 52" stroke-width="1.1" />
        <path class="stem" d="M140 78c18 4 30 16 34 34" stroke-width="1.1" />
        <path class="leaf" d="M44 160c-24-10-30-34-14-54 20 8 26 34 14 54Z" stroke-width="1.3" />
        <path class="leaf" d="M60 134c-4-26 10-44 32-46-2 24-14 40-32 46Z" stroke-width="1.3" />
        <path class="leaf" d="M100 94c-22-14-24-38-6-54 18 12 20 36 6 54Z" stroke-width="1.3" />
        <path class="leaf" d="M118 80c0-26 16-42 38-42-2 24-18 40-38 42Z" stroke-width="1.3" />
        <path class="leaf" d="M96 164c-20-6-26-26-16-44 16 8 22 28 16 44Z" stroke-width="1.2" />
        <path class="leaf" d="M174 112c-16-4-22-22-14-38 14 6 20 24 14 38Z" stroke-width="1.2" />
        <path class="vein" d="M44 160c-6-16-10-30-14-54M60 134c8-18 18-32 32-46M100 94c-8-16-10-34-6-54M118 80c10-14 22-26 38-42" stroke-width=".6" opacity=".6" />
      </g>
      <g class="berries" fill="currentColor">
        <circle cx="150" cy="60" r="3" /><circle cx="160" cy="52" r="2.2" /><circle cx="156" cy="68" r="2" />
        <circle cx="30" cy="206" r="2.6" /><circle cx="24" cy="218" r="1.8" />
        <circle cx="190" cy="100" r="2.2" /><circle cx="200" cy="40" r="1.8" />
        <circle cx="112" cy="166" r="2" />
      </g>
    </svg>
  `,
  styles: [
    `
      :host {
        display: block;
        color: var(--gold);
        width: clamp(120px, 24vw, 230px);
        pointer-events: none;
      }
      svg {
        width: 100%;
        height: auto;
        display: block;
        overflow: visible;
      }
      svg.mirror {
        transform: scaleX(-1);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BotanicalComponent implements AfterViewInit, OnDestroy {
  readonly mirror = input(false);
  readonly delay = input(0);
  readonly trigger = input<'scroll' | 'manual'>('scroll');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly state = inject(AppStateService);
  private scrollTrigger?: ScrollTrigger;
  private tl?: gsap.core.Timeline;
  private primed = false;
  private played = false;

  constructor() {
    effect(() => {
      if (this.state.siteRevealed() && this.primed && this.trigger() === 'scroll' && !this.scrollTrigger) {
        this.arm();
      }
    });
  }

  ngAfterViewInit(): void {
    if (this.motion.reduced()) return;
    const gsap = this.motion.gsap;
    const prime = (paths: NodeListOf<SVGPathElement>) =>
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });
    prime(this.host.querySelectorAll<SVGPathElement>('.stem'));
    prime(this.host.querySelectorAll<SVGPathElement>('.leaf'));
    gsap.set(this.host.querySelectorAll('.vein'), { autoAlpha: 0 });
    gsap.set(this.host.querySelectorAll('.berries circle'), { scale: 0, transformOrigin: 'center' });
    this.primed = true;

    if (this.trigger() === 'scroll' && this.state.siteRevealed()) this.arm();
  }

  private arm(): void {
    this.scrollTrigger = this.motion.ScrollTrigger.create({
      trigger: this.host,
      start: 'top 90%',
      once: true,
      onEnter: () => this.play(),
    });
  }

  /** Draw the branch now. */
  play(): void {
    if (this.played) return;
    this.played = true;
    if (this.motion.reduced()) return;

    const gsap = this.motion.gsap;
    const stems = this.host.querySelectorAll('.stem');
    const leaves = this.host.querySelectorAll('.leaf');
    const veins = this.host.querySelectorAll('.vein');
    const berries = this.host.querySelectorAll('.berries circle');

    this.tl = gsap
      .timeline({ delay: this.delay() })
      .to(stems, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', stagger: 0.2 })
      .to(leaves, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.out', stagger: 0.12 }, '-=1.2')
      .to(veins, { autoAlpha: 1, duration: 0.8 }, '-=0.4')
      .to(berries, { scale: 1, duration: 0.6, ease: 'back.out(2)', stagger: 0.06 }, '-=0.6');
  }

  ngOnDestroy(): void {
    this.scrollTrigger?.kill();
    this.tl?.kill();
  }
}
