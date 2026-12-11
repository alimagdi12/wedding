import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Delicate golden divider with a centred diamond and leaf curls. */
@Component({
  selector: 'app-ornament-divider',
  template: `
    <svg viewBox="0 0 320 28" fill="none" aria-hidden="true" [style.--c]="color()">
      <path class="draw" d="M8 14h104" stroke="currentColor" stroke-width="1" stroke-linecap="round" />
      <path class="draw" d="M208 14h104" stroke="currentColor" stroke-width="1" stroke-linecap="round" />
      <path d="M118 14c8-9 20-9 26 0-6 9-18 9-26 0Z" fill="currentColor" opacity=".8" />
      <path d="M176 14c8-9 20-9 26 0-6 9-18 9-26 0Z" fill="currentColor" opacity=".8" />
      <path d="M160 4l9 10-9 10-9-10z" fill="currentColor" />
      <circle cx="148" cy="14" r="1.6" fill="currentColor" />
      <circle cx="172" cy="14" r="1.6" fill="currentColor" />
      <circle cx="2.5" cy="14" r="1.6" fill="currentColor" />
      <circle cx="317.5" cy="14" r="1.6" fill="currentColor" />
    </svg>
  `,
  styles: [
    `
      :host {
        display: block;
        width: min(320px, 70vw);
        margin-inline: auto;
        color: var(--gold);
      }
      svg {
        display: block;
        width: 100%;
        height: auto;
        overflow: visible;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrnamentDividerComponent {
  readonly color = input('var(--gold)');
}
