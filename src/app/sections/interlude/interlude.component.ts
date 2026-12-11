import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, inject, viewChild } from '@angular/core';
import { WEDDING } from '../../config/wedding.config';
import { MotionService } from '../../core/motion.service';
import { RevealDirective } from '../../shared/reveal.directive';

/** Full-bleed parallax photo band with a single line of script between gallery and details. */
@Component({
  selector: 'app-interlude',
  imports: [RevealDirective],
  template: `
    <section class="interlude" aria-label="{{ w.copy.interlude.en }}">
      <div class="interlude__media" #media>
        <picture>
          <source type="image/webp" [srcset]="w.media.hero.landscape + '.webp'" />
          <img [src]="w.media.hero.landscape + '.jpg'" alt="" loading="lazy" decoding="async" />
        </picture>
      </div>
      <div class="interlude__overlay"></div>
      <div class="interlude__content">
        <p class="interlude__en en-script" appReveal="blur">{{ w.copy.interlude.en }}</p>
        <p class="interlude__ar ar-script" dir="rtl" lang="ar" appReveal="blur" [revealDelay]="0.25">{{ w.copy.interlude.ar }}</p>
      </div>
    </section>
  `,
  styles: [
    `
      :host { display: block; }
      .interlude {
        position: relative;
        height: clamp(380px, 62vh, 640px);
        display: grid;
        place-items: center;
        overflow: hidden;
        background: var(--noir);
        color: var(--ivory);
        isolation: isolate;
      }
      .interlude__media {
        position: absolute;
        inset: -18% 0;
        will-change: transform;
        picture, img { width: 100%; height: 100%; }
        img { object-fit: cover; object-position: 50% 35%; }
      }
      .interlude__overlay {
        position: absolute;
        inset: 0;
        background:
          linear-gradient(180deg, rgba(17, 10, 13, 0.7), rgba(59, 15, 26, 0.35) 50%, rgba(17, 10, 13, 0.75)),
          radial-gradient(60% 60% at 50% 50%, rgba(0, 0, 0, 0.1), transparent);
      }
      .interlude__content {
        position: relative;
        z-index: 1;
        text-align: center;
        padding: 0 1.5rem;
        text-shadow: 0 8px 30px rgba(0, 0, 0, 0.6);
      }
      .interlude__en {
        margin: 0;
        font-size: clamp(2.4rem, 7vw, 4.6rem);
        color: var(--ivory);
      }
      .interlude__ar {
        margin: 0.4rem 0 0;
        font-size: clamp(1.8rem, 5vw, 3.2rem);
        color: var(--champagne);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InterludeComponent implements AfterViewInit, OnDestroy {
  readonly w = WEDDING;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly media = viewChild.required<ElementRef<HTMLElement>>('media');
  private trigger?: ScrollTrigger;

  ngAfterViewInit(): void {
    if (this.motion.reduced()) return;
    this.trigger = this.motion.ScrollTrigger.create({
      trigger: this.host,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
      animation: this.motion.gsap.fromTo(this.media().nativeElement, { yPercent: -12 }, { yPercent: 12, ease: 'none' }),
    });
  }

  ngOnDestroy(): void {
    this.trigger?.kill();
  }
}
