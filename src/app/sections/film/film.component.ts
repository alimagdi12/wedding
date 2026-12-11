import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { LucideAngularModule, Maximize2, Play } from 'lucide-angular';
import { WEDDING } from '../../config/wedding.config';
import { MusicService } from '../../core/music.service';
import { RevealDirective } from '../../shared/reveal.directive';
import { SectionHeadingComponent } from '../../shared/section-heading.component';

/** "Our Film": the couple's video in a cinematic frame. Never autoplays audio. */
@Component({
  selector: 'app-film',
  imports: [SectionHeadingComponent, RevealDirective, LucideAngularModule],
  templateUrl: './film.component.html',
  styleUrl: './film.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilmComponent {
  readonly w = WEDDING;
  readonly film = WEDDING.media.film;
  readonly icons = { play: Play, fullscreen: Maximize2 };
  readonly started = signal(false);
  readonly playing = signal(false);

  private readonly music = inject(MusicService);
  private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>('video');

  play(): void {
    const v = this.video().nativeElement;
    this.started.set(true);
    void v.play();
  }

  onPlay(): void {
    this.playing.set(true);
    this.music.duck(true);
  }

  onPause(): void {
    this.playing.set(false);
    this.music.duck(false);
  }

  onEnded(): void {
    this.playing.set(false);
    this.started.set(false);
    this.music.duck(false);
  }

  fullscreen(): void {
    const v = this.video().nativeElement as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
    if (v.requestFullscreen) {
      void v.requestFullscreen();
    } else if (v.webkitEnterFullscreen) {
      v.webkitEnterFullscreen();
    }
    if (!this.started()) this.play();
  }
}
