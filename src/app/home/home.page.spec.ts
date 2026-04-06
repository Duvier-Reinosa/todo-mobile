/// <reference types="jasmine" />

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { AlertController, IonicModule } from '@ionic/angular';
import { signal } from '@angular/core';

import { HomePage } from './home.page';
import { FeatureFlagService } from '../core/services/feature-flag.service';
import { TodoService } from '../core/services/todo.service';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  const todoServiceMock = {
    tasks: signal([]).asReadonly(),
    categories: signal([]).asReadonly(),
    addTask: jasmine.createSpy('addTask'),
    toggleTask: jasmine.createSpy('toggleTask'),
    deleteTask: jasmine.createSpy('deleteTask'),
    addCategory: jasmine.createSpy('addCategory'),
    updateCategory: jasmine.createSpy('updateCategory'),
    deleteCategory: jasmine.createSpy('deleteCategory'),
  };

  const featureFlagServiceMock = {
    showTaskStats: signal(false),
    isFirebaseEnabled: signal(true),
    localFlagOverride: signal<boolean | null>(null),
    refreshFlags: jasmine.createSpy('refreshFlags').and.resolveTo(),
    setLocalFlagOverride: jasmine.createSpy('setLocalFlagOverride'),
  };

  const alertControllerMock = {
    create: jasmine.createSpy('create').and.resolveTo({
      present: jasmine.createSpy('present').and.resolveTo(),
    }),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomePage],
      imports: [IonicModule.forRoot(), FormsModule],
      providers: [
        { provide: TodoService, useValue: todoServiceMock },
        { provide: FeatureFlagService, useValue: featureFlagServiceMock },
        { provide: AlertController, useValue: alertControllerMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should send a new task to service with null category when none is selected', () => {
    component.newTaskTitle = 'Planificar sprint';
    component.selectedCategoryForNewTask = 'none';

    component.addTask();

    expect(todoServiceMock.addTask).toHaveBeenCalledWith('Planificar sprint', null);
    expect(component.newTaskTitle).toBe('');
  });

  it('should refresh feature flags', () => {
    featureFlagServiceMock.refreshFlags.calls.reset();

    component.refreshFeatureFlags();

    expect(featureFlagServiceMock.refreshFlags).toHaveBeenCalled();
  });

  it('should toggle local override to true when current flag is false', () => {
    featureFlagServiceMock.showTaskStats.set(false);
    featureFlagServiceMock.setLocalFlagOverride.calls.reset();

    component.toggleFeatureFlag();

    expect(featureFlagServiceMock.setLocalFlagOverride).toHaveBeenCalledWith(true);
  });

  it('should toggle local override to false when current flag is true', () => {
    featureFlagServiceMock.showTaskStats.set(true);
    featureFlagServiceMock.setLocalFlagOverride.calls.reset();

    component.toggleFeatureFlag();

    expect(featureFlagServiceMock.setLocalFlagOverride).toHaveBeenCalledWith(false);
  });
});
