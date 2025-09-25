import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-no-routines-message',
  templateUrl: './no-routines-message.component.html',
  styleUrls: ['./no-routines-message.component.css'],
})
export class NoRoutinesMessageComponent {
  @Input() title = 'No tienes rutinas creadas';
  @Input() description = 'Para ver el detalle de tus rutinas y tareas, primero necesitas crear tu primera rutina.';
  @Input() primaryButtonText = 'Crear mi primera rutina';
  @Input() secondaryButtonText = 'Volver al inicio';
  @Input() showSecondaryButton = true;

  @Output() primaryButtonClick = new EventEmitter<void>();
  @Output() secondaryButtonClick = new EventEmitter<void>();

  public onPrimaryButtonClick(): void {
    this.primaryButtonClick.emit();
  }

  public onSecondaryButtonClick(): void {
    this.secondaryButtonClick.emit();
  }
}
