/// <reference types="jasmine" />

import { FeatureFlagService } from './feature-flag.service';

describe('FeatureFlagService', () => {
  const overrideKey = 'todo-mobile-show-task-stats-override';

  beforeEach(() => {
    localStorage.clear();
  });

  it('should use remote value when there is no local override', () => {
    const service = new FeatureFlagService();
    service.remoteShowTaskStats.set(true);

    const result = service.showTaskStats();

    expect(result).toBeTrue();
  });

  it('should apply local override and persist it', () => {
    const service = new FeatureFlagService();

    service.setLocalFlagOverride(true);

    expect(service.showTaskStats()).toBeTrue();
    expect(localStorage.getItem(overrideKey)).toBe('true');
  });

  it('should clear local override and fallback to remote value', () => {
    const service = new FeatureFlagService();
    service.remoteShowTaskStats.set(false);
    service.setLocalFlagOverride(true);

    service.setLocalFlagOverride(null);

    expect(service.showTaskStats()).toBeFalse();
    expect(localStorage.getItem(overrideKey)).toBeNull();
  });

  it('should restore persisted local override from storage', () => {
    localStorage.setItem(overrideKey, 'false');

    const service = new FeatureFlagService();

    expect(service.localFlagOverride()).toBeFalse();
    expect(service.showTaskStats()).toBeFalse();
  });

  it('should remove invalid persisted override value', () => {
    localStorage.setItem(overrideKey, 'invalid-value');

    const service = new FeatureFlagService();

    expect(service.localFlagOverride()).toBeNull();
    expect(localStorage.getItem(overrideKey)).toBeNull();
  });
});
