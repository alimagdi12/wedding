import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy, inject } from '@angular/core';
import { WEDDING } from '../../config/wedding.config';
import { AppStateService } from '../../core/app-state.service';
import { MotionService } from '../../core/motion.service';
import { GoldParticlesComponent } from '../../shared/gold-particles.component';
import { OrnamentDividerComponent } from '../../shared/ornament-divider.component';
import { RevealDirective } from '../../shared/reveal.directive';

/** Final emotional message, a golden heart that draws itself, and credits. */
@Component({
  selector: 'app-closing',
  imports: [GoldParticlesComponent, RevealDirective, OrnamentDividerComponent],
  templateUrl: './closing.component.html',
  styleUrl: './closing.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClosingComponent implements AfterViewInit, OnDestroy {
  readonly w = WEDDING;
  readonly year = new Date().getFullYear();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(MotionService);
  private readonly state = inject(AppStateService);
  private trigger?: ScrollTrigger;

  ngAfterViewInit(): void {
    if (this.motion.reduced()) return;
    const gsap = this.motion.gsap;
    const heart = this.host.querySelector<SVGPathElement>('.heart__path');
    const glow = this.host.querySelector<HTMLElement>('.heart__glow');
    if (!heart || !glow) return;

    const len = heart.getTotalLength();
    gsap.set(heart, { strokeDasharray: len, strokeDashoffset: len });
    gsap.set(glow, { autoAlpha: 0, scale: 0.6 });

    const arm = () => {
      this.trigger = this.motion.ScrollTrigger.create({
        trigger: heart,
        start: 'top 85%',
        once: true,
        onEnter: () =>
          gsap
            .timeline()
            .to(heart, { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut' })
            .to(glow, { autoAlpha: 1, scale: 1, duration: 1.4, ease: 'power2.out' }, '-=0.8')
            .to(heart, { fill: 'rgba(201, 169, 106, 0.18)', duration: 1.2 }, '-=1'),
      });
    };

    // Wait until the site is visible so the draw-in is never wasted behind the intro.
    if (this.state.siteRevealed()) {
      arm();
    } else {
      const stop = setInterval(() => {
        if (this.state.siteRevealed()) {
          clearInterval(stop);
          arm();
        }
      }, 200);
    }
  }

  ngOnDestroy(): void {
    this.trigger?.kill();
  }
}
