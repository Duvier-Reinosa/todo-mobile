import { Component } from '@angular/core';

import { FeatureFlagService } from './core/services/feature-flag.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  constructor(private readonly featureFlagService: FeatureFlagService) {
    this.featureFlagService.initialize();
  }
}
