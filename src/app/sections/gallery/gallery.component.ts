import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ChevronLeft, ChevronRight, LucideAngularModule, X } from 'lucide-angular';
import { WEDDING } from '../../config/wedding.config';
import { MotionService } from '../../core/motion.service';
import { SmoothScrollService } from '../../core/smooth-scroll.service';
import { RevealDirective } from '../../shared/reveal.directive';
import { SectionHeadingComponent } from '../../shared/section-heading.component';

/** Editorial photo grid with a full-screen lightbox (keyboard + swipe). */
@Component({
  selector: 'app-gallery',
  imports: [SectionHeadingComponent, RevealDirective, LucideAngularModule],
  templateUrl: './gallery.component.html',
  styleUrl: './gallery.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GalleryComponent {
  readonly w = WEDDING;
  readonly photos = WEDDING.media.gallery;
  readonly icons = { close: X, prev: ChevronLeft, next: ChevronRight };

  readonly index = signal<number | null>(null);
  readonly current = computed(() => (this.index() === null ? null : this.photos[this.index()!]));
  readonly counter = computed(() => (this.index() === null ? '' : `${this.index()! + 1} / ${this.photos.length}`));

  private readonly motion = inject(MotionService);
  private readonly scroll = inject(SmoothScrollService);
  private readonly lightboxImg = viewChild<ElementRef<HTMLImageElement>>('lightboxImg');
  private touchStartX = 0;
  private lastFocused: HTMLElement | null = null;
  private wasOpen = false;

  constructor() {
    effect(() => {
      const open = this.index() !== null;
      if (open === this.wasOpen) return;
      this.wasOpen = open;
      document.body.classList.toggle('is-locked', open);
      open ? this.scroll.stop() : this.scroll.start();
    });
  }

  open(i: number, origin?: EventTarget | null): void {
    this.lastFocused = (origin as HTMLElement | null) ?? (document.activeElement as HTMLElement | null);
    this.index.set(i);
    this.animateIn();
  }

  close(): void {
    this.index.set(null);
    this.lastFocused?.focus();
  }

  step(delta: number): void {
    const i = this.index();
    if (i === null) return;
    const next = (i + delta + this.photos.length) % this.photos.length;
    this.index.set(next);
    this.animateIn(delta);
  }

  private animateIn(direction = 0): void {
    if (this.motion.reduced()) return;
    queueMicrotask(() => {
      const img = this.lightboxImg()?.nativeElement;
      if (!img) return;
      this.motion.gsap.fromTo(
        img,
        { autoAlpha: 0, x: direction * 40, scale: 0.98 },
        { autoAlpha: 1, x: 0, scale: 1, duration: 0.6, ease: 'power3.out', overwrite: true },
      );
    });
  }

  @HostListener('window:keydown', ['$event'])
  onKey(e: KeyboardEvent): void {
    if (this.index() === null) return;
    if (e.key === 'Escape') this.close();
    if (e.key === 'ArrowRight') this.step(1);
    if (e.key === 'ArrowLeft') this.step(-1);
  }

  onTouchStart(e: TouchEvent): void {
    this.touchStartX = e.touches[0].clientX;
  }

  onTouchEnd(e: TouchEvent): void {
    const dx = e.changedTouches[0].clientX - this.touchStartX;
    if (Math.abs(dx) > 50) this.step(dx < 0 ? 1 : -1);
  }
}
