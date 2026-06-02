import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Tab } from '../../../../models/notelane.models';

@Component({
  selector: 'app-text-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `<textarea id="note" [(ngModel)]="tab.content" placeholder="Escribe tu nota"></textarea>`,
  styleUrl: './text-editor.component.scss',
})
export class TextEditorComponent {
  @Input() tab!: Tab;
}
