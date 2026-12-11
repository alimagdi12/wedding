import { Injectable, computed, signal } from '@angular/core';

export type IntroState = 'playing' | 'opening' | 'done';

/** Tiny shared state: where the guest is in the opening experience. */
@Injectable({ providedIn: 'root' })
export class AppStateService {
  readonly intro = signal<IntroState>('playing');
  readonly siteRevealed = computed(() => this.intro() !== 'playing');
  readonly introDone = computed(() => this.intro() === 'done');
}
