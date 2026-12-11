import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Bilingual } from '../config/wedding.config';
import { OrnamentDividerComponent } from './ornament-divider.component';
import { RevealDirective } from './reveal.directive';

/** Bilingual section title: English serif above, Arabic calligraphy below. */
@Component({
  selector: 'app-section-heading',
  imports: [OrnamentDividerComponent, RevealDirective],
  template: `
    <header class="heading" [class.heading--light]="tone() === 'light'" appReveal="stagger" [revealStagger]="0.14">
      @if (eyebrow()) {
        <p class="eyebrow heading__eyebrow">{{ eyebrow() }}</p>
      }
      <h2 class="heading__en en">{{ title().en }}</h2>
      <p class="heading__ar ar-display" dir="rtl" lang="ar">{{ title().ar }}</p>
      <app-ornament-divider class="heading__divider" />
      @if (subtitle(); as sub) {
        <p class="heading__sub en">{{ sub.en }}</p>
        <p class="heading__sub ar" dir="rtl" lang="ar">{{ sub.ar }}</p>
      }
    </header>
  `,
  styles: [
    `
      .heading {
        text-align: center;
        margin-bottom: clamp(2.5rem, 6vw, 4.5rem);
      }
      .heading__eyebrow {
        color: var(--gold-deep);
        margin: 0 0 1rem;
      }
      .heading__en {
        font-weight: 400;
        font-size: clamp(2.3rem, 6vw, 3.9rem);
        line-height: 1.05;
        letter-spacing: 0.01em;
        margin: 0;
        color: var(--burgundy-deep);
      }
      .heading__ar {
        font-size: clamp(1.9rem, 5vw, 3rem);
        margin: 0.35rem 0 0;
        color: var(--burgundy);
      }
      .heading__divider {
        margin-top: 1.4rem;
      }
      .heading__sub {
        max-width: 42rem;
        margin: 1.25rem auto 0;
        color: var(--ink-soft);
        font-size: 1.1rem;
      }
      .heading__sub.ar {
        margin-top: 0.4rem;
        font-size: 1.05rem;
      }

      .heading--light .heading__eyebrow { color: var(--champagne); }
      .heading--light .heading__en,
      .heading--light .heading__ar { color: var(--ivory); }
      .heading--light .heading__sub { color: rgba(247, 241, 230, 0.72); }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectionHeadingComponent {
  readonly title = input.required<Bilingual>();
  readonly subtitle = input<Bilingual | null>(null);
  readonly eyebrow = input('');
  readonly tone = input<'dark' | 'light'>('dark');
}
