import { AfterViewInit, Directive, ElementRef, OnDestroy, effect, inject, input } from '@angular/core';
import { AppStateService } from '../core/app-state.service';
import { MotionService } from '../core/motion.service';

export type RevealKind = 'up' | 'fade' | 'clip' | 'scale' | 'stagger' | 'line' | 'blur';

/**
 * Scroll-triggered entrance animation.
 *
 *   <div appReveal>                       fade + rise
 *   <div appReveal="clip">                image mask wipe
 *   <div appReveal="stagger">             children rise one after another
 *   <div appReveal="line">                decorative line grows
 *
 * Triggers are armed only once the intro has been opened, so nothing plays
 * unseen behind the overlay. Honors reduced-motion: elements simply appear.
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective implements AfterViewInit, OnDestroy {
  readonly appReveal = input<RevealKind | ''>('');
  readonly revealDelay = input(0);
  readonly revealStagger = input(0.1);
  readonly revealStart = input('top 86%');
  readonly revealDuration = input(1.2);

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly state = inject(AppStateService);
  private trigger?: ScrollTrigger;
  private tween?: gsap.core.Tween;
  private targets: HTMLElement[] = [];
  private to: gsap.TweenVars = {};
  private ready = false;

  constructor() {
    effect(() => {
      if (this.state.siteRevealed() && this.ready && !this.trigger) this.arm();
    });
  }

  ngAfterViewInit(): void {
    if (this.motion.reduced()) return;

    const kind: RevealKind = this.appReveal() || 'up';
    const host = this.el;
    this.targets = kind === 'stagger' ? (Array.from(host.children) as HTMLElement[]) : [host];
    if (!this.targets.length) return;

    const from: gsap.TweenVars = {};
    this.to = {
      duration: this.revealDuration(),
      delay: this.revealDelay(),
      ease: 'power3.out',
      overwrite: 'auto',
      stagger: kind === 'stagger' ? this.revealStagger() : 0,
    };

    switch (kind) {
      case 'fade':
        Object.assign(from, { autoAlpha: 0 });
        Object.assign(this.to, { autoAlpha: 1 });
        break;
      case 'clip':
        Object.assign(from, { clipPath: 'inset(0 0 100% 0)', autoAlpha: 1 });
        Object.assign(this.to, { clipPath: 'inset(0 0 0% 0)', ease: 'power4.inOut', duration: 1.4 });
        break;
      case 'scale':
        Object.assign(from, { autoAlpha: 0, scale: 0.94 });
        Object.assign(this.to, { autoAlpha: 1, scale: 1 });
        break;
      case 'line':
        Object.assign(from, { scaleX: 0, transformOrigin: 'center' });
        Object.assign(this.to, { scaleX: 1, ease: 'power4.inOut' });
        break;
      case 'blur':
        Object.assign(from, { autoAlpha: 0, y: 24, filter: 'blur(10px)' });
        Object.assign(this.to, { autoAlpha: 1, y: 0, filter: 'blur(0px)' });
        break;
      default:
        Object.assign(from, { autoAlpha: 0, y: 36 });
        Object.assign(this.to, { autoAlpha: 1, y: 0 });
    }

    this.motion.gsap.set(this.targets, from);
    this.ready = true;
    if (this.state.siteRevealed()) this.arm();
  }

  private arm(): void {
    this.trigger = this.motion.ScrollTrigger.create({
      trigger: this.el,
      start: this.revealStart(),
      once: true,
      onEnter: () => {
        this.tween = this.motion.gsap.to(this.targets, this.to);
      },
    });
  }

  ngOnDestroy(): void {
    this.trigger?.kill();
    this.tween?.kill();
  }
}
