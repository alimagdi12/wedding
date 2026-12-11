import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CalendarDays, CalendarHeart, Clock, LucideAngularModule, MapPin, Navigation } from 'lucide-angular';
import { WEDDING, formattedTime } from '../../config/wedding.config';
import { BotanicalComponent } from '../../shared/botanical.component';
import { RevealDirective } from '../../shared/reveal.directive';
import { SectionHeadingComponent } from '../../shared/section-heading.component';

/** Day, date, venue — plus a location card with directions and an embedded map. */
@Component({
  selector: 'app-details',
  imports: [SectionHeadingComponent, RevealDirective, LucideAngularModule, BotanicalComponent],
  templateUrl: './details.component.html',
  styleUrl: './details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailsComponent {
  readonly w = WEDDING;
  readonly time = formattedTime();
  readonly icons = { day: CalendarDays, date: CalendarHeart, time: Clock, venue: MapPin, directions: Navigation };

  /** The embed URL comes from our own config file, so it is safe to trust. */
  readonly mapUrl: SafeResourceUrl = inject(DomSanitizer).bypassSecurityTrustResourceUrl(WEDDING.venue.mapEmbedUrl);

  readonly facts = [
    { icon: this.icons.day, label: WEDDING.copy.dayLabel, value: WEDDING.event.dayName },
    { icon: this.icons.date, label: WEDDING.copy.dateLabel, value: WEDDING.event.dateLong },
    ...(this.time ? [{ icon: this.icons.time, label: WEDDING.copy.timeLabel, value: this.time }] : []),
    { icon: this.icons.venue, label: WEDDING.copy.venueLabel, value: WEDDING.venue.name },
  ];
}
