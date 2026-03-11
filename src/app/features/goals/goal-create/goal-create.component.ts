/**
 * PASO 4: GoalCreateComponent
 *
 * Este componente permite al usuario crear una nueva meta.
 *
 * ¿Qué hace?
 * 1. Muestra un formulario con los campos necesarios
 * 2. Valida los campos antes de enviar
 * 3. Envía los datos al backend (POST /api/metas)
 * 4. Redirige al listado tras crear exitosamente
 *
 * Conceptos Angular importantes usados aquí:
 * - Reactive Forms (FormBuilder, FormGroup, Validators)
 * - Validación de formularios
 * - Comunicación con el backend
 * - Navegación programática
 */
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { GoalResponse, GoalPriority } from '../../../core/models/goal.models';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-goal-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="create-container">
      <div class="page-header">
        <button (click)="goBack()" class="btn-back">← Volver al listado</button>
        <h2>Crear Nueva Meta</h2>
      </div>

      <div class="card form-card">
        <form [formGroup]="goalForm" (ngSubmit)="onSubmit()">
          <!-- Campo: Título (Obligatorio) -->
          <div class="form-group">
            <label for="title">Título de la Meta *</label>
            <input
              type="text"
              id="title"
              formControlName="title"
              placeholder="Ej: Aprender Angular Avanzado"
              [class.input-error]="isFieldInvalid('title')"
            />
            <span *ngIf="isFieldInvalid('title')" class="error-text"> El título es requerido </span>
          </div>

          <!-- Campo: Fecha de Cumplimiento (Obligatorio) -->
          <div class="form-group">
            <label for="dueDate">Fecha de Cumplimiento *</label>
            <input
              type="date"
              id="dueDate"
              formControlName="dueDate"
              [min]="minDate"
              [class.input-error]="isFieldInvalid('dueDate')"
            />
            <span *ngIf="isFieldInvalid('dueDate')" class="error-text">
              La fecha es requerida
            </span>
          </div>

          <!-- Campo: Descripción (Opcional) -->
          <div class="form-group">
            <label for="description">Descripción (Opcional)</label>
            <textarea
              id="description"
              formControlName="description"
              placeholder="Describe tu meta con más detalle..."
              rows="3"
            >
            </textarea>
          </div>

          <!-- Campo: Prioridad (Opcional) -->
          <div class="form-group">
            <label for="priority">Prioridad</label>
            <select id="priority" formControlName="priority">
              <option *ngFor="let p of priorities" [value]="p.value">
                {{ p.label }}
              </option>
            </select>
          </div>

          <!-- Mensaje de error general -->
          <div *ngIf="errorMessage" class="error-banner">
            {{ errorMessage }}
          </div>

          <!-- Botones de acción -->
          <div class="form-actions">
            <button type="button" class="btn-cancel" (click)="goBack()">Cancelar</button>
            <button type="submit" class="btn-primary" [disabled]="isSubmitting || goalForm.invalid">
              {{ isSubmitting ? 'Guardando...' : 'Guardar Meta' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [
    `
      .create-container {
        max-width: 600px;
        margin: 0 auto;
      }

      .page-header {
        margin-bottom: 24px;
      }

      .page-header h2 {
        margin: 16px 0 0 0;
        font-size: 1.5rem;
      }

      .btn-back {
        background: none;
        border: none;
        color: var(--primary-color);
        cursor: pointer;
        font-size: 0.95rem;
        padding: 0;
      }

      .btn-back:hover {
        text-decoration: underline;
      }

      .form-card {
        padding: 24px;
      }

      .form-group {
        margin-bottom: 20px;
      }

      .form-group label {
        display: block;
        margin-bottom: 8px;
        font-weight: 500;
        color: var(--text-main);
      }

      .form-group input,
      .form-group textarea,
      .form-group select {
        width: 100%;
        padding: 12px;
        border: 1px solid var(--border-color);
        border-radius: 4px;
        font-size: 1rem;
        transition: border-color 0.2s, background-color 0.3s;
        background-color: var(--card-bg);
        color: var(--text-main);
      }

      .form-group input:focus,
      .form-group textarea:focus,
      .form-group select:focus {
        outline: none;
        border-color: var(--primary-color);
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      }

      .input-error {
        border-color: var(--error-color) !important;
      }

      .error-text {
        color: var(--error-color);
        font-size: 0.8rem;
        margin-top: 4px;
        display: block;
      }

      .error-banner {
        background: rgba(239, 68, 68, 0.1);
        color: var(--error-color);
        padding: 12px;
        border-radius: 4px;
        margin-bottom: 20px;
        text-align: center;
        border: 1px solid var(--error-color);
      }

      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        margin-top: 24px;
      }

      .btn-primary {
        width: auto;
        padding: 12px 24px;
      }

      .btn-primary:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      .btn-cancel {
        background: var(--card-bg);
        border: 1px solid var(--border-color);
        padding: 12px 24px;
        border-radius: 4px;
        cursor: pointer;
        font-weight: 600;
        color: var(--text-secondary);
        transition: all 0.2s;
      }

      .btn-cancel:hover {
        background: var(--border-color);
      }
    `,
  ],
})
export class GoalCreateComponent implements OnInit {
  // =========================================
  // PROPIEDADES DEL COMPONENTE
  // =========================================

  /**
   * FormGroup - Agrupa todos los controles del formulario
   * Es la forma "reactiva" de manejar formularios en Angular
   */
  goalForm!: FormGroup;

  /** Indica si estamos enviando el formulario */
  isSubmitting = false;

  /** Mensaje de error del servidor */
  errorMessage = '';

  /** Fecha mínima para el input date (hoy) */
  minDate = new Date().toISOString().split('T')[0];

  /** Opciones de prioridad para el select */
  priorities: { label: string; value: GoalPriority }[] = [
    { label: 'Baja', value: 'low' },
    { label: 'Media', value: 'medium' },
    { label: 'Alta', value: 'high' },
  ];

  // =========================================
  // INYECCIÓN DE DEPENDENCIAS
  // =========================================

  constructor(
    private fb: FormBuilder, // Para crear formularios reactivos
    private api: ApiService, // Para llamadas HTTP
    private router: Router, // Para navegación
    private toastService: ToastService
  ) {}

  // =========================================
  // LIFECYCLE HOOKS
  // =========================================

  ngOnInit(): void {
    this.initForm();
  }

  // =========================================
  // INICIALIZACIÓN DEL FORMULARIO
  // =========================================

  /**
   * Crea el FormGroup con todos los campos y validaciones
   *
   * FormBuilder.group() crea un FormGroup donde:
   * - Cada key es el nombre del campo
   * - El valor es un array [valorInicial, validadores]
   */
  private initForm(): void {
    this.goalForm = this.fb.group({
      // Campo requerido: mínimo 3 caracteres
      title: ['', [Validators.required, Validators.minLength(3)]],

      // Campo requerido
      dueDate: ['', Validators.required],

      // Campo opcional
      description: [''],

      // Campo con valor por defecto
      priority: ['medium'],
    });
  }

  // =========================================
  // MÉTODOS DEL FORMULARIO
  // =========================================

  /**
   * Verifica si un campo es inválido Y ha sido tocado
   * Esto evita mostrar errores antes de que el usuario interactúe
   */
  isFieldInvalid(fieldName: string): boolean {
    const field = this.goalForm.get(fieldName);
    return field ? field.invalid && field.touched : false;
  }

  /**
   * Maneja el envío del formulario
   */
  onSubmit(): void {
    // Marcar todos los campos como "touched" para mostrar errores
    this.goalForm.markAllAsTouched();

    // Si el formulario es inválido, no continuar
    if (this.goalForm.invalid) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    // Obtener los valores del formulario
    const formData = this.goalForm.value;

    // Enviar al backend
    this.api.post<GoalResponse>('metas', formData).subscribe({
      next: (response) => {
        console.log('Meta creada:', response);
        this.toastService.showSuccess('¡Meta creada con éxito!');
        // Navegar al listado tras crear exitosamente
        this.router.navigate(['/metas']);
      },
      error: (err) => {
        console.error('Error al crear meta:', err);
        this.errorMessage = err.error?.message || 'Error al crear la meta. Intente nuevamente.';
        this.toastService.showError(this.errorMessage);
        this.isSubmitting = false;
      },
    });
  }

  /**
   * Volver al listado de metas
   */
  goBack(): void {
    this.router.navigate(['/metas']);
  }
}
