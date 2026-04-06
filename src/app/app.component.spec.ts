import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AppComponent } from './app.component';
import { FeatureFlagService } from './core/services/feature-flag.service';

describe('AppComponent', () => {
  const featureFlagServiceMock = {
    initialize: jasmine.createSpy('initialize'),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AppComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: FeatureFlagService, useValue: featureFlagServiceMock },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    featureFlagServiceMock.initialize.calls.reset();

    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    expect(app).toBeTruthy();
    expect(featureFlagServiceMock.initialize).toHaveBeenCalled();
  });

});
