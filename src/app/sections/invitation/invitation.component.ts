import { ChangeDetectionStrategy, Component } from '@angular/core';
import { WEDDING, formattedTime } from '../../config/wedding.config';
import { BotanicalComponent } from '../../shared/botanical.component';
import { OrnamentDividerComponent } from '../../shared/ornament-divider.component';
import { RevealDirective } from '../../shared/reveal.directive';

/** The digital invitation card — a luxury printed invitation, brought to life. */
@Component({
  selector: 'app-invitation',
  imports: [RevealDirective, OrnamentDividerComponent, BotanicalComponent],
  templateUrl: './invitation.component.html',
  styleUrl: './invitation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvitationComponent {
  readonly w = WEDDING;
  readonly time = formattedTime();
}
