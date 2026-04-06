/// <reference types="jasmine" />

import { fakeAsync, tick } from '@angular/core/testing';

import { TodoService } from './todo.service';

describe('TodoService', () => {
  const storageKey = 'todo-mobile-state-v1';

  beforeEach(() => {
    localStorage.clear();
  });

  it('should add a task using a trimmed title', () => {
    const service = new TodoService();

    service.addTask('  Revisar PR  ', null);

    expect(service.tasks().length).toBe(1);
    expect(service.tasks()[0].title).toBe('Revisar PR');
    expect(service.tasks()[0].completed).toBeFalse();
  });

  it('should not add a task when title is empty after trim', () => {
    const service = new TodoService();

    service.addTask('   ', null);

    expect(service.tasks().length).toBe(0);
  });

  it('should prevent duplicated categories regardless of case', () => {
    const service = new TodoService();

    service.addCategory('Trabajo');
    service.addCategory('trabajo');

    expect(service.categories().length).toBe(1);
  });

  it('should update category name and keep categories sorted', () => {
    const service = new TodoService();
    service.addCategory('Zeta');
    service.addCategory('Alpha');
    const zetaId = service.categories().find((category) => category.name === 'Zeta')?.id;

    service.updateCategory(zetaId ?? '', 'Beta');

    const names = service.categories().map((category) => category.name);
    expect(names).toEqual(['Alpha', 'Beta']);
  });

  it('should unassign tasks when deleting a category', () => {
    const service = new TodoService();
    service.addCategory('Casa');
    const categoryId = service.categories()[0].id;
    service.addTask('Lavar platos', categoryId);

    service.deleteCategory(categoryId);

    expect(service.categories().length).toBe(0);
    expect(service.tasks()[0].categoryId).toBeNull();
  });

  it('should persist state after debounce window', fakeAsync(() => {
    const setItemSpy = spyOn(localStorage, 'setItem').and.callThrough();
    const service = new TodoService();

    service.addTask('Tarea 1', null);

    expect(setItemSpy).not.toHaveBeenCalled();
    tick(200);
    expect(setItemSpy).toHaveBeenCalledTimes(1);
  }));

  it('should restore stored state on creation', () => {
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        tasks: [
          {
            id: 'task-1',
            title: 'Persistida',
            completed: false,
            categoryId: null,
            createdAt: Date.now(),
          },
        ],
        categories: [
          {
            id: 'cat-1',
            name: 'General',
            createdAt: Date.now(),
          },
        ],
      }),
    );

    const service = new TodoService();

    expect(service.tasks().length).toBe(1);
    expect(service.categories().length).toBe(1);
  });

  it('should clean invalid serialized state', () => {
    localStorage.setItem(storageKey, '{invalid-json}');
    const removeItemSpy = spyOn(localStorage, 'removeItem').and.callThrough();

    const service = new TodoService();

    expect(service.tasks().length).toBe(0);
    expect(service.categories().length).toBe(0);
    expect(removeItemSpy).toHaveBeenCalledWith(storageKey);
  });
});
