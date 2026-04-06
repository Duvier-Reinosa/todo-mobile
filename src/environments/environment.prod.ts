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
    apiKey: 'AIzaSyBVjKhKJ8PzaQxig4nqy7UMI2UAnO7xf6E',
    authDomain: 'todo-mobile-31a2e.firebaseapp.com',
    projectId: 'todo-mobile-31a2e',
    appId: '1:690899618057:web:968e2977cec4e48813abd8',
    storageBucket: 'todo-mobile-31a2e.firebasestorage.app',
    messagingSenderId: '690899618057',
    measurementId: 'G-D1QVXRZ3KF',
  },
  remoteConfig: {
    fetchTimeoutMillis: 10_000,
    minimumFetchIntervalMillis: 3_600_000,
  },
  featureFlags: {
    showTaskStatsDefault: false,
  },
};
