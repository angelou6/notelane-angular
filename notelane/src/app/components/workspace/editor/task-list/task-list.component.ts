import { CommonModule } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Tab, TaskItem } from '../../../../models/notelane.models';
import { AppStateService } from '../../../../services/app-state.service';
import { TaskService } from '../../../../services/task.service';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.scss',
})
export class TaskListComponent {
  @Input() tab!: Tab;

  private readonly state = inject(AppStateService);
  private readonly tasks = inject(TaskService);

  taskDescription = '';

  get mode() {
    return this.state.mode;
  }

  get editingTaskId() {
    return this.state.editingTaskId;
  }

  pendingTasks(): TaskItem[] {
    return this.state.pendingTasks(this.tab);
  }

  completedTasks(): TaskItem[] {
    return this.state.completedTasks(this.tab);
  }

  addTaskItem(): void {
    if (!this.taskDescription.trim() || this.tab.shared || this.mode() === 'trash') return;
    this.tasks.addTaskItem(this.tab, this.taskDescription.trim()).subscribe({
      next: (updated) => {
        this.taskDescription = '';
        this.state.replaceSelected(updated);
      },
      error: () => this.state.setError('No se pudo agregar la tarea'),
    });
  }

  toggleTask(item: TaskItem): void {
    if (this.tab.shared || this.mode() === 'trash') return;
    this.tasks.toggleTaskItem(this.tab, item.id).subscribe((updated) => this.state.replaceSelected(updated));
  }

  toggleEditTask(item: TaskItem, input: HTMLInputElement): void {
    if (this.editingTaskId() !== item.id) {
      this.state.editingTaskId.set(item.id);
    } else {
      this.renameTask(item, input.value);
      this.state.editingTaskId.set(null);
    }
  }

  renameTask(item: TaskItem, description: string): void {
    if (!description.trim() || description === item.description || this.tab.shared || this.mode() === 'trash') return;
    this.tasks.updateTaskItem(this.tab, item.id, description.trim()).subscribe((updated) => this.state.replaceSelected(updated));
  }

  deleteTaskItem(item: TaskItem): void {
    if (this.tab.shared || this.mode() === 'trash') return;
    this.tasks.deleteTaskItem(this.tab, item.id).subscribe((updated) => this.state.replaceSelected(updated));
  }
}
