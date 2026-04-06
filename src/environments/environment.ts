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

// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment: Environment = {
  production: false,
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
    minimumFetchIntervalMillis: 0,
  },
  featureFlags: {
    showTaskStatsDefault: false,
  },
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
