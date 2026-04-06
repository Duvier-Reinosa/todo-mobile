import { Injectable, computed, signal } from '@angular/core';

import { AppState } from '../models/app-state.model';
import { Category } from '../models/category.model';
import { Task } from '../models/task.model';

const STORAGE_KEY = 'todo-mobile-state-v1';

@Injectable({ providedIn: 'root' })
export class TodoService {
  private readonly tasksSignal = signal<Task[]>([]);
  private readonly categoriesSignal = signal<Category[]>([]);
  private persistTimer?: ReturnType<typeof setTimeout>;

  readonly tasks = this.tasksSignal.asReadonly();
  readonly categories = this.categoriesSignal.asReadonly();

  readonly hasTasks = computed(() => this.tasksSignal().length > 0);

  constructor() {
    this.restoreFromStorage();
  }

  addTask(title: string, categoryId: string | null): void {
    const sanitizedTitle = title.trim();
    if (!sanitizedTitle) {
      return;
    }

    const categoryExists = categoryId
      ? this.categoriesSignal().some((category) => category.id === categoryId)
      : true;

    const nextTask: Task = {
      id: this.createId(),
      title: sanitizedTitle,
      completed: false,
      categoryId: categoryExists ? categoryId : null,
      createdAt: Date.now(),
    };

    this.tasksSignal.update((tasks) => [nextTask, ...tasks]);
    this.schedulePersist();
  }

  toggleTask(taskId: string): void {
    this.tasksSignal.update((tasks) =>
      tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              completed: !task.completed,
            }
          : task,
      ),
    );
    this.schedulePersist();
  }

  deleteTask(taskId: string): void {
    this.tasksSignal.update((tasks) => tasks.filter((task) => task.id !== taskId));
    this.schedulePersist();
  }

  addCategory(name: string): void {
    const sanitizedName = name.trim();
    if (!sanitizedName) {
      return;
    }

    const alreadyExists = this.categoriesSignal().some(
      (category) => category.name.toLowerCase() === sanitizedName.toLowerCase(),
    );

    if (alreadyExists) {
      return;
    }

    const nextCategory: Category = {
      id: this.createId(),
      name: sanitizedName,
      createdAt: Date.now(),
    };

    this.categoriesSignal.update((categories) =>
      [...categories, nextCategory].sort((a, b) => a.name.localeCompare(b.name)),
    );
    this.schedulePersist();
  }

  updateCategory(categoryId: string, nextName: string): void {
    const sanitizedName = nextName.trim();
    if (!sanitizedName) {
      return;
    }

    const existsInAnother = this.categoriesSignal().some(
      (category) =>
        category.id !== categoryId &&
        category.name.toLowerCase() === sanitizedName.toLowerCase(),
    );

    if (existsInAnother) {
      return;
    }

    this.categoriesSignal.update((categories) =>
      categories
        .map((category) =>
          category.id === categoryId
            ? {
                ...category,
                name: sanitizedName,
              }
            : category,
        )
        .sort((a, b) => a.name.localeCompare(b.name)),
    );
    this.schedulePersist();
  }

  deleteCategory(categoryId: string): void {
    this.categoriesSignal.update((categories) =>
      categories.filter((category) => category.id !== categoryId),
    );

    this.tasksSignal.update((tasks) =>
      tasks.map((task) =>
        task.categoryId === categoryId
          ? {
              ...task,
              categoryId: null,
            }
          : task,
      ),
    );

    this.schedulePersist();
  }

  private schedulePersist(): void {
    if (this.persistTimer) {
      clearTimeout(this.persistTimer);
    }

    // Batch localStorage writes to reduce UI-thread pressure on rapid updates.
    this.persistTimer = setTimeout(() => {
      const state: AppState = {
        tasks: this.tasksSignal(),
        categories: this.categoriesSignal(),
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (error) {
        console.warn('[TodoService] Failed to persist state to localStorage.', error);
      }
    }, 200);
  }

  private restoreFromStorage(): void {
    let rawState: string | null = null;
    try {
      rawState = localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      console.warn('[TodoService] Failed to read persisted state from localStorage.', error);
      return;
    }
    if (!rawState) {
      return;
    }

    try {
      const parsedState = JSON.parse(rawState) as Partial<AppState>;
      this.tasksSignal.set(
        Array.isArray(parsedState.tasks)
          ? parsedState.tasks.filter(this.isTask)
          : [],
      );
      this.categoriesSignal.set(
        Array.isArray(parsedState.categories)
          ? parsedState.categories.filter(this.isCategory)
          : [],
      );
    } catch {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (error) {
        console.warn('[TodoService] Failed to cleanup invalid persisted state.', error);
      }
    }
  }

  private isTask(value: unknown): value is Task {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const item = value as Partial<Task>;
    return (
      typeof item.id === 'string' &&
      typeof item.title === 'string' &&
      typeof item.completed === 'boolean' &&
      (typeof item.categoryId === 'string' || item.categoryId === null) &&
      typeof item.createdAt === 'number'
    );
  }

  private isCategory(value: unknown): value is Category {
    if (!value || typeof value !== 'object') {
      return false;
    }

    const item = value as Partial<Category>;
    return (
      typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      typeof item.createdAt === 'number'
    );
  }

  private createId(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
  }
}
