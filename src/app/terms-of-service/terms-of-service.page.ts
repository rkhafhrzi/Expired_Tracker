import { Component } from '@angular/core';
import { Location } from '@angular/common';

@Component({
  selector: 'app-terms-of-service',
  templateUrl: 'terms-of-service.page.html',
  styleUrls: ['terms-of-service.page.scss'],
  standalone: false,
})
export class TermsOfServicePage {
  lastUpdated = '23 Juni 2026';

  constructor(private location: Location) {}

  goBack(): void {
    this.location.back();
  }
}
