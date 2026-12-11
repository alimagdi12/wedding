import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideAngularModule, Music } from 'lucide-angular';
import { WEDDING } from '../../config/wedding.config';
import { AppStateService } from '../../core/app-state.service';
import { MusicService } from '../../core/music.service';

/** Floating play/pause control for the background music. */
@Component({
  selector: 'app-music-control',
  imports: [LucideAngularModule],
  template: `
    @if (music.available() && state.siteRevealed()) {
      <button
        type="button"
        class="music"
        [class.is-playing]="music.playing()"
        (click)="music.toggle()"
        [attr.aria-label]="music.playing() ? label.on.en + ' · ' + label.on.ar : label.off.en + ' · ' + label.off.ar"
        [attr.aria-pressed]="music.playing()"
      >
        <span class="music__ring" aria-hidden="true"></span>
        @if (music.playing()) {
          <span class="music__bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        } @else {
          <lucide-icon [img]="icon" [size]="20" [strokeWidth]="1.5" />
        }
      </button>
    }
  `,
  styles: [
    `
      .music {
        position: fixed;
        z-index: 80;
        right: calc(1rem + env(safe-area-inset-right));
        bottom: calc(1rem + env(safe-area-inset-bottom));
        display: grid;
        place-items: center;
        width: 54px;
        height: 54px;
        border-radius: 50%;
        color: var(--champagne);
        background: rgba(59, 15, 26, 0.82);
        border: 1px solid rgba(217, 190, 140, 0.55);
        backdrop-filter: blur(8px);
        box-shadow: 0 14px 30px -12px rgba(0, 0, 0, 0.7), 0 0 0 0 rgba(217, 190, 140, 0.3);
        transition: transform 0.4s var(--ease-out), box-shadow 0.4s, background 0.4s;
        animation: music-in 0.8s var(--ease-out) both;
      }
      .music:hover {
        transform: translateY(-2px);
        background: rgba(94, 27, 42, 0.92);
      }
      .music__ring {
        position: absolute;
        inset: -1px;
        border-radius: 50%;
        border: 1px solid rgba(217, 190, 140, 0.6);
        opacity: 0;
      }
      .is-playing .music__ring {
        animation: music-ring 2.6s ease-out infinite;
      }
      .music__bars {
        display: flex;
        align-items: flex-end;
        gap: 3px;
        height: 18px;
      }
      .music__bars i {
        display: block;
        width: 3px;
        height: 100%;
        border-radius: 2px;
        background: var(--champagne);
        transform-origin: bottom;
        animation: eq 1.1s ease-in-out infinite;
      }
      .music__bars i:nth-child(2) { animation-delay: -0.3s; }
      .music__bars i:nth-child(3) { animation-delay: -0.6s; }
      .music__bars i:nth-child(4) { animation-delay: -0.15s; }
      @keyframes eq {
        0%, 100% { transform: scaleY(0.3); }
        50% { transform: scaleY(1); }
      }
      @keyframes music-ring {
        0% { transform: scale(1); opacity: 0.8; }
        100% { transform: scale(1.8); opacity: 0; }
      }
      @keyframes music-in {
        from { opacity: 0; transform: translateY(12px); }
        to { opacity: 1; transform: none; }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MusicControlComponent {
  readonly music = inject(MusicService);
  readonly state = inject(AppStateService);
  readonly icon = Music;
  readonly label = { on: WEDDING.copy.musicOn, off: WEDDING.copy.musicOff };
}
