import { FirebaseOptions } from 'firebase/app';

interface Environment {
  production: boolean;
  firebase: FirebaseOptions;
  remoteConfig: {
    fetchTimeoutMillis: number;
    minimumFetchIntervalMillis: number;
  };
  featureFlags: {
    showTaskStatsDefault: boolean;
  };
}

export const environment: Environment = {
  production: true,
  firebase: {
    apiKey: '',
    authDomain: '',
    projectId: '',
    appId: '',
    storageBucket: '',
    messagingSenderId: '',
  },
  remoteConfig: {
    fetchTimeoutMillis: 10_000,
    minimumFetchIntervalMillis: 3_600_000,
  },
  featureFlags: {
    showTaskStatsDefault: false,
  },
};
