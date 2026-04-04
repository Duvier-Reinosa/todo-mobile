import { Injectable, signal } from '@angular/core';
import { FirebaseApp, FirebaseOptions, initializeApp } from 'firebase/app';
import {
  RemoteConfig,
  fetchAndActivate,
  getBoolean,
  getRemoteConfig,
} from 'firebase/remote-config';

import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class FeatureFlagService {
  private app?: FirebaseApp;
  private remoteConfig?: RemoteConfig;

  readonly showTaskStats = signal<boolean>(
    environment.featureFlags.showTaskStatsDefault,
  );

  initialize(): void {
    if (!this.isFirebaseConfigured(environment.firebase)) {
      return;
    }

    this.app = initializeApp(environment.firebase);
    this.remoteConfig = getRemoteConfig(this.app);
    this.remoteConfig.settings = {
      minimumFetchIntervalMillis:
        environment.remoteConfig.minimumFetchIntervalMillis,
      fetchTimeoutMillis: environment.remoteConfig.fetchTimeoutMillis,
    };

    this.remoteConfig.defaultConfig = {
      show_task_stats: environment.featureFlags.showTaskStatsDefault,
    };

    void this.fetchFlags();
  }

  private async fetchFlags(): Promise<void> {
    if (!this.remoteConfig) {
      return;
    }

    try {
      await fetchAndActivate(this.remoteConfig);
      this.showTaskStats.set(getBoolean(this.remoteConfig, 'show_task_stats'));
    } catch {
      // Keep defaults when remote config is unavailable.
      this.showTaskStats.set(environment.featureFlags.showTaskStatsDefault);
    }
  }

  private isFirebaseConfigured(config: FirebaseOptions): boolean {
    return Boolean(
      config.apiKey &&
        config.authDomain &&
        config.projectId &&
        config.appId,
    );
  }
}
