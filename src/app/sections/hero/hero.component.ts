import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  inject,
  viewChild,
  viewChildren,
} from '@angular/core';
import { WEDDING } from '../../config/wedding.config';
import { AppStateService } from '../../core/app-state.service';
import { MotionService } from '../../core/motion.service';
import { SmoothScrollService } from '../../core/smooth-scroll.service';
import { BotanicalComponent } from '../../shared/botanical.component';
import { GoldParticlesComponent } from '../../shared/gold-particles.component';
import { splitForAnimation } from '../../shared/split-text';

/**
 * Full-screen cinematic hero: the couple's photo with a slow Ken Burns drift,
 * parallax on scroll, floating gold dust and a staged typographic entrance
 * that begins the moment the envelope iris opens.
 */
@Component({
  selector: 'app-hero',
  imports: [GoldParticlesComponent, BotanicalComponent],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent implements AfterViewInit, OnDestroy {
  readonly w = WEDDING;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly state = inject(AppStateService);
  private readonly scroll = inject(SmoothScrollService);

  private readonly media = viewChild.required<ElementRef<HTMLElement>>('media');
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');
  private readonly botanicals = viewChildren(BotanicalComponent);

  private kenBurns?: gsap.core.Tween;
  private parallax?: ScrollTrigger;
  private entrance?: gsap.core.Timeline;
  private primed = false;
  private played = false;

  constructor() {
    effect(() => {
      if (this.state.siteRevealed() && this.primed) this.play();
    });
  }

  ngAfterViewInit(): void {
    const gsap = this.motion.gsap;
    const media = this.media().nativeElement;
    const content = this.content().nativeElement;

    if (!this.motion.reduced()) {
      // Slow cinematic push-in, forever.
      this.kenBurns = gsap.fromTo(
        media,
        { scale: 1.04 },
        { scale: 1.16, duration: 26, ease: 'sine.inOut', repeat: -1, yoyo: true },
      );

      // Parallax: the photo lags behind, the text drifts up and fades.
      this.parallax = this.motion.ScrollTrigger.create({
        trigger: this.host,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        animation: gsap
          .timeline()
          .to(media, { yPercent: 18, ease: 'none' }, 0)
          .to(content, { yPercent: -22, autoAlpha: 0, ease: 'none' }, 0),
      });

      // Prepare the text pieces so they can be revealed in order.
      const kicker = content.querySelectorAll<HTMLElement>('.hero__kicker');
      const names = content.querySelectorAll<HTMLElement>('.hero__name-en');
      const namesAr = content.querySelector<HTMLElement>('.hero__names-ar');
      const chars = Array.from(names).flatMap((n) => splitForAnimation(n, 'chars'));
      const arWords = namesAr ? splitForAnimation(namesAr, 'words') : [];
      const rest = content.querySelectorAll<HTMLElement>('.hero__reveal');
      const scrollHint = this.host.querySelector<HTMLElement>('.hero__scroll')!;
      const amp = content.querySelector<HTMLElement>('.hero__amp')!;

      gsap.set([kicker, rest, scrollHint], { autoAlpha: 0, y: 26 });
      gsap.set([chars, arWords, amp], { autoAlpha: 0, y: 30, rotateX: -40, transformOrigin: '50% 100%' });
      gsap.set(content.querySelectorAll('.hero__line'), { scaleX: 0 });
    }

    this.primed = true;
    if (this.state.siteRevealed()) this.play();
  }

  private play(): void {
    if (this.played) return;
    this.played = true;
    this.botanicals().forEach((b, i) => setTimeout(() => b.play(), 400 + i * 300));
    if (this.motion.reduced()) return;

    const gsap = this.motion.gsap;
    const content = this.content().nativeElement;
    const kicker = content.querySelectorAll('.hero__kicker');
    const chars = content.querySelectorAll('.hero__name-en .split-char');
    const amp = content.querySelector('.hero__amp');
    const arWords = content.querySelectorAll('.hero__names-ar .split-word');
    const rest = content.querySelectorAll('.hero__reveal');
    const lines = content.querySelectorAll('.hero__line');
    const scrollHint = this.host.querySelector('.hero__scroll');

    this.entrance = gsap
      .timeline({ defaults: { ease: 'power3.out' } })
      .to(kicker, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.15 }, 0.5)
      .to(chars, { autoAlpha: 1, y: 0, rotateX: 0, duration: 0.9, stagger: 0.035 }, 0.8)
      .to(amp, { autoAlpha: 1, y: 0, rotateX: 0, duration: 0.7 }, 1.5)
      .to(arWords, { autoAlpha: 1, y: 0, rotateX: 0, duration: 0.9, stagger: 0.12 }, 1.7)
      .to(lines, { scaleX: 1, duration: 1.2, ease: 'power4.inOut' }, 2.2)
      .to(rest, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.14 }, 2.4)
      .to(scrollHint, { autoAlpha: 1, y: 0, duration: 1 }, 3.4);
  }

  scrollDown(): void {
    const next = this.host.nextElementSibling as HTMLElement | null;
    if (next) this.scroll.scrollTo(next);
  }

  ngOnDestroy(): void {
    this.kenBurns?.kill();
    this.parallax?.kill();
    this.entrance?.kill();
  }
}
