import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { PRIVACY_POLICY_INTRO, PRIVACY_POLICY_SECTIONS } from '../../data/privacy-policy.data';

@Component({
  selector: 'app-privacy-policy',
  imports: [TranslatePipe, RouterLink],
  templateUrl: './privacy-policy.component.html',
  styleUrl: './privacy-policy.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrivacyPolicyComponent {
  protected readonly introduction = PRIVACY_POLICY_INTRO;
  protected readonly sections = PRIVACY_POLICY_SECTIONS;
}
