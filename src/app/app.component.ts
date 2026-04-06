import { Component } from '@angular/core';
import { Platform } from '@ionic/angular';
import { FeatureFlagService } from './core/services/feature-flag.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  private splashHidden = false;

  constructor(
    private readonly platform: Platform,
    private readonly featureFlagService: FeatureFlagService,
  ) {
    this.initializeApp();
  }

  private initializeApp(): void {
    void this.featureFlagService.initialize();

    document.addEventListener(
      'deviceready',
      () => {
        this.hideSplashSafely();
      },
      { once: true },
    );

    void this.platform.ready().then(() => {
      this.hideSplashSafely();
    });

    window.addEventListener(
      'load',
      () => {
        setTimeout(() => this.hideSplashSafely(), 150);
      },
      { once: true },
    );

    setTimeout(() => this.hideSplashSafely(), 1200);
  }

  private hideSplashSafely(): void {
    if (this.splashHidden) {
      return;
    }

    const splashscreen = (navigator as Navigator & {
      splashscreen?: { hide: () => void };
    }).splashscreen;

    if (!splashscreen) {
      this.splashHidden = true;
      return;
    }

    try {
      splashscreen.hide();
      this.splashHidden = true;
    } catch (error) {
      console.error('[AppComponent] Failed to hide splashscreen during bootstrap.', error);
    }
  }
}
