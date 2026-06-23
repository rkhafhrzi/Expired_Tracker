import { Component } from '@angular/core';
import { Location } from '@angular/common';

@Component({
  selector: 'app-privacy-policy',
  templateUrl: 'privacy-policy.page.html',
  styleUrls: ['privacy-policy.page.scss'],
  standalone: false,
})
export class PrivacyPolicyPage {
  lastUpdated = '23 Juni 2026';

  constructor(private location: Location) {}

  goBack(): void {
    this.location.back();
  }
}
