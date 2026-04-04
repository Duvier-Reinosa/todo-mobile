import { Category } from './category.model';
import { Task } from './task.model';

export interface AppState {
  tasks: Task[];
  categories: Category[];
}
