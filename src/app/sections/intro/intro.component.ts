import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { WEDDING } from '../../config/wedding.config';
import { AppStateService } from '../../core/app-state.service';
import { MotionService } from '../../core/motion.service';
import { MusicService } from '../../core/music.service';
import { GoldParticlesComponent } from '../../shared/gold-particles.component';
import { splitForAnimation } from '../../shared/split-text';

/**
 * Cinematic opening: dark stage → golden dust → frame draws itself →
 * envelope arrives → wax seal breaks → flap opens → card rises and grows →
 * names appear → "Open the Invitation". Skippable at any moment.
 */
@Component({
  selector: 'app-intro',
  imports: [GoldParticlesComponent],
  templateUrl: './intro.component.html',
  styleUrl: './intro.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-exiting]': 'exiting()' },
})
export class IntroComponent implements AfterViewInit, OnDestroy {
  readonly w = WEDDING;
  readonly exiting = signal(false);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly music = inject(MusicService);
  private readonly state = inject(AppStateService);

  private readonly vignette = viewChild.required<ElementRef<HTMLElement>>('vignette');
  private readonly particles = viewChild.required<ElementRef<HTMLElement>>('particles');
  private readonly frame = viewChild.required<ElementRef<SVGSVGElement>>('frame');
  private readonly env = viewChild.required<ElementRef<HTMLElement>>('env');
  private readonly flap = viewChild.required<ElementRef<HTMLElement>>('flap');
  private readonly seal = viewChild.required<ElementRef<HTMLElement>>('seal');
  private readonly card = viewChild.required<ElementRef<HTMLElement>>('card');
  private readonly actions = viewChild.required<ElementRef<HTMLElement>>('actions');

  private tl?: gsap.core.Timeline;
  private exitTl?: gsap.core.Timeline;

  ngAfterViewInit(): void {
    // Give web fonts a brief moment so the card text is measured correctly.
    const start = () => this.build();
    if ('fonts' in document) {
      Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]).then(start);
    } else {
      start();
    }
  }

  private build(): void {
    const gsap = this.motion.gsap;
    const vignette = this.vignette().nativeElement;
    const particles = this.particles().nativeElement;
    const frameLines = this.frame().nativeElement.querySelectorAll('path');
    const corners = this.host.querySelectorAll<HTMLElement>('.intro__corner');
    const env = this.env().nativeElement;
    const paper = env.querySelectorAll<HTMLElement>('.env__paper');
    const flap = this.flap().nativeElement;
    const seal = this.seal().nativeElement;
    const card = this.card().nativeElement;
    const actions = this.actions().nativeElement;

    const cardTexts = card.querySelectorAll<HTMLElement>('.card__t');
    const enChars = Array.from(card.querySelectorAll<HTMLElement>('.card__name-en')).flatMap((n) =>
      splitForAnimation(n, 'chars'),
    );
    const arWords = Array.from(card.querySelectorAll<HTMLElement>('.card__name-ar')).flatMap((n) =>
      splitForAnimation(n, 'words'),
    );
    const amp = card.querySelector<HTMLElement>('.card__amp')!;

    // Where the card should end up once it has left the envelope.
    const rect = card.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.min(1.7, (vw * 0.88) / rect.width, (vh * 0.5) / rect.height);
    const restCenter = rect.top + rect.height / 2;
    const risenCenter = restCenter - rect.height * 0.98;
    const finalY = vh * 0.4 - risenCenter;

    gsap.set(vignette, { autoAlpha: 0 });
    gsap.set(particles, { autoAlpha: 0 });
    gsap.set(frameLines, { strokeDashoffset: 1 });
    gsap.set(corners, { autoAlpha: 0, scale: 0.6 });
    gsap.set(env, { autoAlpha: 0, y: 48, scale: 0.9 });
    gsap.set(flap, { rotateX: 0 });
    gsap.set(card, { yPercent: 0, y: 0, scale: 1 });
    gsap.set([cardTexts, enChars, arWords, amp], { autoAlpha: 0, y: 14 });
    gsap.set(actions, { autoAlpha: 0, y: 18 });

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.to(vignette, { autoAlpha: 1, duration: 1.1 }, 0)
      .to(particles, { autoAlpha: 1, duration: 1.6 }, 0.25)
      .to(frameLines, { strokeDashoffset: 0, duration: 1.9, ease: 'power2.inOut', stagger: 0.12 }, 0.3)
      .to(corners, { autoAlpha: 1, scale: 1, duration: 0.9, stagger: 0.08 }, 1.2)
      .to(env, { autoAlpha: 1, y: 0, scale: 1, duration: 1.3 }, 0.8)
      .to(seal, { scale: 0.35, autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, 2.1)
      .to(flap, { rotateX: -180, duration: 1.15, ease: 'power2.inOut' }, 2.3)
      .call(() => flap.classList.add('is-open'), [], 2.86)
      .to(card, { yPercent: -98, duration: 1.25, ease: 'power3.inOut' }, 3.15)
      .to(paper, { autoAlpha: 0, y: 90, duration: 0.85, ease: 'power2.in' }, 3.95)
      .to(card, { y: finalY, scale, duration: 1.35, ease: 'power3.inOut' }, 4.0)
      .to(cardTexts, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12 }, 4.95)
      .to(enChars, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.03 }, 5.15)
      .to(amp, { autoAlpha: 1, y: 0, duration: 0.6 }, 5.6)
      .to(arWords, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.14 }, 5.75)
      .to(actions, { autoAlpha: 1, y: 0, duration: 0.9 }, 6.2);

    this.tl = tl;
    if (this.motion.reduced()) tl.progress(1);
  }

  skip(): void {
    this.tl?.progress(1);
  }

  /** Leave the intro; optionally start the music (this click is a user gesture). */
  open(withMusic: boolean): void {
    if (this.exiting()) return;
    this.tl?.progress(1);
    if (withMusic && this.w.music.startOnOpen) void this.music.play();

    this.exiting.set(true);
    this.state.intro.set('opening');

    const gsap = this.motion.gsap;
    const card = this.card().nativeElement;
    const actions = this.actions().nativeElement;
    const done = () => this.state.intro.set('done');

    if (this.motion.reduced()) {
      done();
      return;
    }

    this.exitTl = gsap
      .timeline({ onComplete: done })
      .to(actions, { autoAlpha: 0, y: 10, duration: 0.4, ease: 'power2.in' }, 0)
      .to(card, { autoAlpha: 0, scale: '+=0.08', y: '-=24', duration: 0.7, ease: 'power2.in' }, 0)
      .to(this.host, { '--iris': 160, duration: 1.5, ease: 'power3.inOut' }, 0.35);
  }

  ngOnDestroy(): void {
    this.tl?.kill();
    this.exitTl?.kill();
  }
}
