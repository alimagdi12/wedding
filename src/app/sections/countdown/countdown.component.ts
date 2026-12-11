import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { WEDDING, weddingDateTime } from '../../config/wedding.config';
import { MotionService } from '../../core/motion.service';
import { GoldParticlesComponent } from '../../shared/gold-particles.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { SectionHeadingComponent } from '../../shared/section-heading.component';

/** A single digit that rolls up when its value changes. */
@Component({
  selector: 'app-roll-digit',
  template: `<span class="digit" #el>{{ shown() }}</span>`,
  styles: [
    `
      :host {
        display: inline-block;
        overflow: hidden;
        line-height: 1;
      }
      .digit {
        display: inline-block;
        will-change: transform;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RollDigitComponent {
  readonly value = input.required<string>();
  readonly shown = signal('');
  private readonly el = viewChild.required<ElementRef<HTMLElement>>('el');
  private readonly motion = inject(MotionService);
  private first = true;

  constructor() {
    effect(() => {
      const next = this.value();
      untracked(() => {
        if (this.first || this.motion.reduced()) {
          this.first = false;
          this.shown.set(next);
          return;
        }
        if (next === this.shown()) return;
        const node = this.el().nativeElement;
        const gsap = this.motion.gsap;
        gsap.killTweensOf(node);
        gsap
          .timeline()
          .to(node, {
            yPercent: -70,
            autoAlpha: 0,
            duration: 0.22,
            ease: 'power2.in',
            onComplete: () => this.shown.set(next),
          })
          .fromTo(node, { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.38, ease: 'power3.out' });
      });
    });
  }
}

interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
}

/** Live countdown to the wedding, with bilingual labels and rolling digits. */
@Component({
  selector: 'app-countdown',
  imports: [SectionHeadingComponent, RevealDirective, GoldParticlesComponent, RollDigitComponent],
  templateUrl: './countdown.component.html',
  styleUrl: './countdown.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CountdownComponent {
  readonly w = WEDDING;
  private readonly target = weddingDateTime().getTime();
  private readonly destroyRef = inject(DestroyRef);

  readonly remaining = signal<Remaining>(this.compute());
  readonly done = computed(() => this.remaining().done);

  readonly units = computed(() => {
    const r = this.remaining();
    return [
      { key: 'days', value: r.days, label: this.w.copy.labels.days, digits: 3 },
      { key: 'hours', value: r.hours, label: this.w.copy.labels.hours, digits: 2 },
      { key: 'minutes', value: r.minutes, label: this.w.copy.labels.minutes, digits: 2 },
      { key: 'seconds', value: r.seconds, label: this.w.copy.labels.seconds, digits: 2 },
    ].map((u) => ({ ...u, chars: String(u.value).padStart(u.digits, '0').split('') }));
  });

  constructor() {
    const id = setInterval(() => this.remaining.set(this.compute()), 1000);
    this.destroyRef.onDestroy(() => clearInterval(id));
  }

  private compute(): Remaining {
    const diff = this.target - Date.now();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
    const s = Math.floor(diff / 1000);
    return {
      days: Math.floor(s / 86400),
      hours: Math.floor((s % 86400) / 3600),
      minutes: Math.floor((s % 3600) / 60),
      seconds: s % 60,
      done: false,
    };
  }
}
