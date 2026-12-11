import { Injectable, inject, signal } from '@angular/core';
import { WEDDING } from '../config/wedding.config';
import { MotionService } from './motion.service';

/**
 * Optional romantic background music. Never autoplays: playback starts only
 * from a user gesture (the intro button or the floating control).
 */
@Injectable({ providedIn: 'root' })
export class MusicService {
  private readonly motion = inject(MotionService);
  private audio: HTMLAudioElement | null = null;
  private readonly targetVolume = WEDDING.music.volume;

  readonly playing = signal(false);
  readonly available = signal(!!WEDDING.music.src);
  readonly ducked = signal(false);

  private ensure(): HTMLAudioElement {
    if (!this.audio) {
      const audio = new Audio(WEDDING.music.src);
      audio.loop = true;
      audio.preload = 'none';
      audio.volume = 0;
      audio.addEventListener('error', () => {
        this.available.set(false);
        this.playing.set(false);
      });
      audio.addEventListener('pause', () => this.playing.set(false));
      audio.addEventListener('play', () => this.playing.set(true));
      this.audio = audio;
    }
    return this.audio;
  }

  async play(): Promise<void> {
    if (!this.available()) return;
    const audio = this.ensure();
    try {
      await audio.play();
      this.fadeTo(this.ducked() ? this.targetVolume * 0.25 : this.targetVolume, 2.4);
    } catch {
      // Autoplay policies may reject playback without a gesture — stay silent.
      this.playing.set(false);
    }
  }

  pause(): void {
    const audio = this.audio;
    if (!audio) return;
    this.fadeTo(0, 0.8, () => audio.pause());
  }

  toggle(): void {
    this.playing() ? this.pause() : void this.play();
  }

  /** Lower the music while the film plays, then bring it back. */
  duck(on: boolean): void {
    this.ducked.set(on);
    if (!this.audio || !this.playing()) return;
    this.fadeTo(on ? this.targetVolume * 0.25 : this.targetVolume, 1);
  }

  private fadeTo(volume: number, duration: number, onComplete?: () => void): void {
    const audio = this.audio;
    if (!audio) return;
    this.motion.gsap.killTweensOf(audio);
    this.motion.gsap.to(audio, { volume, duration, ease: 'sine.inOut', onComplete });
  }
}
