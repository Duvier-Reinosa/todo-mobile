import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AlertController } from '@ionic/angular';

import { Category } from '../core/models/category.model';
import { Task } from '../core/models/task.model';
import { FeatureFlagService } from '../core/services/feature-flag.service';
import { TodoService } from '../core/services/todo.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  newTaskTitle = '';
  selectedCategoryForNewTask = 'none';

  readonly visibleCount = signal<number>(50);
  readonly selectedCategoryFilter = signal<string>('all');
  readonly searchTerm = signal<string>('');

  readonly categories = this.todoService.categories;
  readonly tasks = this.todoService.tasks;
  readonly showTaskStats = this.featureFlagService.showTaskStats;
  readonly isFirebaseEnabled = this.featureFlagService.isFirebaseEnabled;
  readonly localFlagOverride = this.featureFlagService.localFlagOverride;

  readonly categoryMap = computed(
    () =>
      new Map<string, string>(
        this.categories().map((category) => [category.id, category.name]),
      ),
  );

  readonly filteredTasks = computed(() => {
    const categoryFilter = this.selectedCategoryFilter();
    const searchTerm = this.searchTerm().trim().toLowerCase();

    return this.tasks().filter((task) => {
      const matchesCategory =
        categoryFilter === 'all'
          ? true
          : categoryFilter === 'none'
            ? task.categoryId === null
            : task.categoryId === categoryFilter;

      if (!matchesCategory) {
        return false;
      }

      if (!searchTerm) {
        return true;
      }

      return task.title.toLowerCase().includes(searchTerm);
    });
  });

  readonly visibleTasks = computed(() =>
    this.filteredTasks().slice(0, this.visibleCount()),
  );

  readonly hasMoreTasks = computed(
    () => this.filteredTasks().length > this.visibleCount(),
  );

  readonly completedTasks = computed(
    () => this.tasks().filter((task) => task.completed).length,
  );

  readonly pendingTasks = computed(
    () => this.tasks().filter((task) => !task.completed).length,
  );

  constructor(
    private readonly todoService: TodoService,
    private readonly featureFlagService: FeatureFlagService,
    private readonly alertController: AlertController,
  ) {}

  private blurActiveEditableElement(): void {
    const active = document.activeElement as HTMLElement | null;
    if (!active) {
      return;
    }

    const tagName = active.tagName.toLowerCase();
    const isEditable =
      tagName === 'input' ||
      tagName === 'textarea' ||
      active.isContentEditable ||
      tagName === 'ion-input' ||
      tagName === 'ion-textarea';

    if (isEditable && typeof active.blur === 'function') {
      active.blur();
    }
  }

  addTask(): void {
    const categoryId =
      this.selectedCategoryForNewTask === 'none'
        ? null
        : this.selectedCategoryForNewTask;

    this.todoService.addTask(this.newTaskTitle, categoryId);
    this.newTaskTitle = '';
    this.blurActiveEditableElement();
  }

  toggleTask(taskId: string): void {
    this.todoService.toggleTask(taskId);
  }

  deleteTask(taskId: string): void {
    this.todoService.deleteTask(taskId);
  }

  updateFilter(categoryId: string | null | undefined): void {
    this.selectedCategoryFilter.set(categoryId ?? 'all');
    this.visibleCount.set(50);
  }

  updateSearch(query: string | null | undefined): void {
    this.searchTerm.set(query ?? '');
    this.visibleCount.set(50);
  }

  loadMoreTasks(): void {
    this.visibleCount.update((current) => current + 50);
  }

  trackTask(index: number, task: Task): string {
    return task.id;
  }

  trackCategory(index: number, category: Category): string {
    return category.id;
  }

  getCategoryName(categoryId: string | null): string {
    if (!categoryId) {
      return 'Sin categoria';
    }

    return this.categoryMap().get(categoryId) ?? 'Sin categoria';
  }

  async createCategoryPrompt(): Promise<void> {
    this.blurActiveEditableElement();

    const alert = await this.alertController.create({
      header: 'Nueva categoria',
      inputs: [
        {
          name: 'name',
          type: 'text',
          placeholder: 'Ej: Trabajo',
          attributes: {
            autocapitalize: 'sentences',
            autocorrect: 'off',
            spellcheck: 'false',
          },
        },
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
        },
        {
          text: 'Guardar',
          role: 'confirm',
          handler: (data: { name?: string }) => {
            this.todoService.addCategory(data.name ?? '');
          },
        },
      ],
    });

    await alert.present();
  }

  async editCategoryPrompt(category: Category): Promise<void> {
    this.blurActiveEditableElement();

    const alert = await this.alertController.create({
      header: 'Editar categoria',
      inputs: [
        {
          name: 'name',
          type: 'text',
          value: category.name,
          attributes: {
            autocapitalize: 'sentences',
            autocorrect: 'off',
            spellcheck: 'false',
          },
        },
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
        },
        {
          text: 'Guardar',
          role: 'confirm',
          handler: (data: { name?: string }) => {
            this.todoService.updateCategory(category.id, data.name ?? '');
          },
        },
      ],
    });

    await alert.present();
  }

  async deleteCategoryPrompt(category: Category): Promise<void> {
    this.blurActiveEditableElement();

    const alert = await this.alertController.create({
      header: 'Eliminar categoria',
      message:
        'Las tareas asociadas quedaran sin categoria. Esta accion no se puede deshacer.',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
        },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            this.todoService.deleteCategory(category.id);
          },
        },
      ],
    });

    await alert.present();
  }

  refreshFeatureFlags(): void {
    void this.featureFlagService.refreshFlags();
  }

  toggleFeatureFlag(): void {
    this.featureFlagService.setLocalFlagOverride(!this.showTaskStats());
  }

}
