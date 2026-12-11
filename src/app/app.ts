import { ChangeDetectionStrategy, Component, afterNextRender, effect, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { WEDDING } from './config/wedding.config';
import { AppStateService } from './core/app-state.service';
import { MotionService } from './core/motion.service';
import { SmoothScrollService } from './core/smooth-scroll.service';
import { ClosingComponent } from './sections/closing/closing.component';
import { CountdownComponent } from './sections/countdown/countdown.component';
import { DetailsComponent } from './sections/details/details.component';
import { FilmComponent } from './sections/film/film.component';
import { GalleryComponent } from './sections/gallery/gallery.component';
import { HeroComponent } from './sections/hero/hero.component';
import { InterludeComponent } from './sections/interlude/interlude.component';
import { IntroComponent } from './sections/intro/intro.component';
import { InvitationComponent } from './sections/invitation/invitation.component';
import { BackToTopComponent } from './ui/back-to-top/back-to-top.component';
import { MusicControlComponent } from './ui/music-control/music-control.component';

@Component({
  selector: 'app-root',
  imports: [
    IntroComponent,
    HeroComponent,
    InvitationComponent,
    CountdownComponent,
    GalleryComponent,
    FilmComponent,
    InterludeComponent,
    DetailsComponent,
    ClosingComponent,
    MusicControlComponent,
    BackToTopComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  readonly w = WEDDING;
  readonly state = inject(AppStateService);
  private readonly scroll = inject(SmoothScrollService);
  private readonly motion = inject(MotionService);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  constructor() {
    const names = `${WEDDING.couple.groom.en} & ${WEDDING.couple.bride.en}`;
    this.title.setTitle(`${names} · ${WEDDING.couple.groom.ar} و ${WEDDING.couple.bride.ar} — ${WEDDING.event.dateFull.en}`);
    this.meta.updateTag({ property: 'og:title', content: `${names} — Wedding Invitation · دعوة زفاف` });

    if (!WEDDING.intro.enabled) this.state.intro.set('done');

    afterNextRender(() => this.scroll.init());

    // Lock the page while the envelope plays; release and re-measure once it opens.
    effect(() => {
      const playing = this.state.intro() === 'playing';
      document.body.classList.toggle('is-locked', playing);
      playing ? this.scroll.stop() : this.scroll.start();
      if (!playing) requestAnimationFrame(() => this.motion.refresh());
    });
  }
}
