import { computed, Injectable, signal } from '@angular/core';
import { FirebaseApp, FirebaseOptions, initializeApp } from 'firebase/app';
import {
  RemoteConfig,
  fetchAndActivate,
  getBoolean,
  getRemoteConfig,
  isSupported,
} from 'firebase/remote-config';

import { environment } from '../../../environments/environment';

const LOCAL_OVERRIDE_KEY = 'todo-mobile-show-task-stats-override';

@Injectable({ providedIn: 'root' })
export class FeatureFlagService {
  private app?: FirebaseApp;
  private remoteConfig?: RemoteConfig;
  private initialized = false;

  readonly remoteShowTaskStats = signal<boolean>(
    environment.featureFlags.showTaskStatsDefault,
  );
  readonly localFlagOverride = signal<boolean | null>(null);
  readonly showTaskStats = computed(() =>
    this.localFlagOverride() ?? this.remoteShowTaskStats(),
  );
  readonly isFirebaseEnabled = signal<boolean>(false);

  constructor() {
    this.restoreLocalOverride();
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    if (!this.isFirebaseConfigured(environment.firebase)) {
      this.isFirebaseEnabled.set(false);
      return;
    }

    try {
      const supported = await isSupported();
      if (!supported) {
        this.isFirebaseEnabled.set(false);
        return;
      }

      this.app = initializeApp(environment.firebase);
      this.remoteConfig = getRemoteConfig(this.app);
      this.initialized = true;
      this.isFirebaseEnabled.set(true);
      this.remoteConfig.settings = {
        minimumFetchIntervalMillis:
          environment.remoteConfig.minimumFetchIntervalMillis,
        fetchTimeoutMillis: environment.remoteConfig.fetchTimeoutMillis,
      };

      this.remoteConfig.defaultConfig = {
        show_task_stats: environment.featureFlags.showTaskStatsDefault,
      };

      await this.fetchFlags();
    } catch (error) {
      console.error('[FeatureFlagService] Firebase Remote Config initialization failed.', error);
      this.isFirebaseEnabled.set(false);
      this.remoteShowTaskStats.set(environment.featureFlags.showTaskStatsDefault);
    }
  }

  refreshFlags(): Promise<void> {
    return this.fetchFlags();
  }

  setLocalFlagOverride(value: boolean | null): void {
    this.localFlagOverride.set(value);

    if (value === null) {
      localStorage.removeItem(LOCAL_OVERRIDE_KEY);
      return;
    }

    localStorage.setItem(LOCAL_OVERRIDE_KEY, String(value));
  }

  private async fetchFlags(): Promise<void> {
    if (!this.remoteConfig) {
      return;
    }

    try {
      await fetchAndActivate(this.remoteConfig);
      this.remoteShowTaskStats.set(getBoolean(this.remoteConfig, 'show_task_stats'));
    } catch (error) {
      console.warn('[FeatureFlagService] Remote Config fetch failed. Falling back to defaults.', error);
      this.remoteShowTaskStats.set(environment.featureFlags.showTaskStatsDefault);
    }
  }

  private restoreLocalOverride(): void {
    let rawValue: string | null = null;
    try {
      rawValue = localStorage.getItem(LOCAL_OVERRIDE_KEY);
    } catch (error) {
      console.warn('[FeatureFlagService] Failed to read local feature flag override.', error);
      return;
    }

    if (rawValue === null) {
      return;
    }

    if (rawValue === 'true') {
      this.localFlagOverride.set(true);
      return;
    }

    if (rawValue === 'false') {
      this.localFlagOverride.set(false);
      return;
    }

    try {
      localStorage.removeItem(LOCAL_OVERRIDE_KEY);
    } catch (error) {
      console.warn('[FeatureFlagService] Failed to cleanup invalid local feature flag override.', error);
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
