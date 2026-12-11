import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { ArrowUp, LucideAngularModule } from 'lucide-angular';
import { WEDDING } from '../../config/wedding.config';
import { AppStateService } from '../../core/app-state.service';
import { SmoothScrollService } from '../../core/smooth-scroll.service';

/** Appears after the first screen; glides back to the top. */
@Component({
  selector: 'app-back-to-top',
  imports: [LucideAngularModule],
  template: `
    @if (visible() && state.siteRevealed()) {
      <button type="button" class="top" (click)="scroll.scrollTo(0)" [attr.aria-label]="label.en + ' · ' + label.ar">
        <lucide-icon [img]="icon" [size]="20" [strokeWidth]="1.5" />
      </button>
    }
  `,
  styles: [
    `
      .top {
        position: fixed;
        z-index: 80;
        left: calc(1rem + env(safe-area-inset-left));
        bottom: calc(1rem + env(safe-area-inset-bottom));
        display: grid;
        place-items: center;
        width: 48px;
        height: 48px;
        border-radius: 50%;
        color: var(--champagne);
        background: rgba(59, 15, 26, 0.72);
        border: 1px solid rgba(217, 190, 140, 0.45);
        backdrop-filter: blur(8px);
        box-shadow: 0 14px 30px -12px rgba(0, 0, 0, 0.7);
        transition: transform 0.4s var(--ease-out), background 0.4s;
        animation: top-in 0.6s var(--ease-out) both;
      }
      .top:hover {
        transform: translateY(-3px);
        background: rgba(94, 27, 42, 0.9);
      }
      @keyframes top-in {
        from { opacity: 0; transform: translateY(12px); }
        to { opacity: 1; transform: none; }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackToTopComponent {
  readonly scroll = inject(SmoothScrollService);
  readonly state = inject(AppStateService);
  readonly icon = ArrowUp;
  readonly label = WEDDING.copy.backToTop;
  readonly visible = signal(false);

  constructor() {
    const onScroll = () => this.visible.set(window.scrollY > window.innerHeight * 1.2);
    window.addEventListener('scroll', onScroll, { passive: true });
    inject(DestroyRef).onDestroy(() => window.removeEventListener('scroll', onScroll));
  }
}
