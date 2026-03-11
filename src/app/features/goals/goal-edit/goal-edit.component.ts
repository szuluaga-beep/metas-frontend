/**
 * Componente para editar una meta existente.
 * Reutiliza lógica similar a la creación pero carga datos previos.
 */
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { Goal, GoalPriority, GoalStatus } from '../../../core/models/goal.models';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-goal-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="edit-container fade-in">
      <div class="header">
        <h2>Editar Meta</h2>
        <p class="subtitle">Actualiza los detalles de tu objetivo</p>
      </div>

      <div *ngIf="loading" class="loading-state">
        <p>Cargando información de la meta...</p>
      </div>

      <div *ngIf="error" class="error-message">
        {{ error }}
        <button (click)="loadGoal()" class="btn-retry">Reintentar</button>
      </div>

      <form
        *ngIf="!loading && !error"
        [formGroup]="goalForm"
        (ngSubmit)="onSubmit()"
        class="goal-form card"
      >
        <!-- Título -->
        <div class="form-group">
          <label for="title">Título <span class="required">*</span></label>
          <input
            type="text"
            id="title"
            formControlName="title"
            placeholder="Ej: Aprender Angular Avanzado"
            [class.invalid]="isFieldInvalid('title')"
          />
          <div class="error-text" *ngIf="isFieldInvalid('title')">
            El título es requerido (mínimo 3 caracteres)
          </div>
        </div>

        <!-- Descripción -->
        <div class="form-group">
          <label for="description">Descripción</label>
          <textarea
            id="description"
            formControlName="description"
            rows="3"
            placeholder="Detalles sobre tu meta..."
          ></textarea>
        </div>

        <div class="form-row">
          <!-- Fecha Límite -->
          <div class="form-group half">
            <label for="dueDate">Fecha Límite <span class="required">*</span></label>
            <input
              type="date"
              id="dueDate"
              formControlName="dueDate"
              [class.invalid]="isFieldInvalid('dueDate')"
            />
            <div class="error-text" *ngIf="isFieldInvalid('dueDate')">La fecha es requerida</div>
          </div>

          <!-- Prioridad -->
          <div class="form-group half">
            <label for="priority">Prioridad</label>
            <select id="priority" formControlName="priority">
              <option value="low">Baja</option>
              <option value="medium">Media</option>
              <option value="high">Alta</option>
            </select>
          </div>
        </div>

        <!-- Estado -->
        <div class="form-group">
          <label for="status">Estado</label>
          <select id="status" formControlName="status">
            <option *ngFor="let status of availableStatuses" [value]="status.value">
              {{ status.label }}
            </option>
          </select>
        </div>

        <!-- Botones -->
        <div class="form-actions">
          <a routerLink="/metas" class="btn-secondary">Cancelar</a>
          <button type="submit" class="btn-primary" [disabled]="goalForm.invalid || isSubmitting">
            {{ isSubmitting ? 'Guardando...' : 'Guardar Cambios' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [
    `
      .edit-container {
        max-width: 600px;
        margin: 0 auto;
      }

      .header {
        margin-bottom: 24px;
        text-align: center;
      }

      h2 {
        font-size: 1.8rem;
        color: var(--text-main);
        margin-bottom: 8px;
      }

      .subtitle {
        color: var(--text-secondary);
      }

      .card {
        background: var(--card-bg);
        padding: 30px;
        border-radius: 12px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
        border: 1px solid var(--border-color);
        transition: background-color 0.3s ease;
      }

      .form-group {
        margin-bottom: 20px;
      }

      .form-row {
        display: flex;
        gap: 30px;
        flex-wrap: wrap;
      }

      .half {
        flex: 1;
        min-width: 250px;
      }

      label {
        display: block;
        margin-bottom: 8px;
        font-weight: 500;
        color: var(--text-main);
      }

      .required {
        color: var(--error-color);
      }

      input,
      textarea,
      select {
        width: 100%;
        padding: 10px 12px;
        border: 1px solid var(--border-color);
        border-radius: 6px;
        font-size: 0.95rem;
        transition: all 0.2s;
        background-color: var(--card-bg);
        color: var(--text-main);
      }

      input:focus,
      textarea:focus,
      select:focus {
        outline: none;
        border-color: var(--primary-color);
        box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
      }

      input.invalid,
      select.invalid {
        border-color: var(--error-color);
      }

      .error-text {
        color: var(--error-color);
        font-size: 0.85rem;
        margin-top: 6px;
      }

      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        margin-top: 30px;
        padding-top: 20px;
        border-top: 1px solid var(--border-color);
      }

      .btn-primary {
        background: var(--primary-color);
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 6px;
        font-weight: 500;
        cursor: pointer;
        transition: background 0.2s;
      }

      .btn-primary:hover:not(:disabled) {
        background: #4338ca;
      }

      .btn-primary:disabled {
        opacity: 0.7;
        cursor: not-allowed;
      }

      .btn-secondary {
        background: var(--card-bg);
        color: var(--text-main);
        border: 1px solid var(--border-color);
        padding: 10px 20px;
        border-radius: 6px;
        font-weight: 500;
        cursor: pointer;
        text-decoration: none;
        display: inline-block;
        transition: all 0.2s;
      }

      .btn-secondary:hover {
        background: var(--border-color);
      }

      .error-message {
        background: rgba(239, 68, 68, 0.1);
        color: var(--error-color);
        padding: 12px;
        border-radius: 6px;
        margin-bottom: 20px;
        text-align: center;
        border: 1px solid var(--error-color);
      }

      .loading-state {
        text-align: center;
        padding: 40px;
        color: var(--text-secondary);
      }

      .btn-retry {
        margin-left: 10px;
        padding: 4px 8px;
        cursor: pointer;
      }

      .fade-in {
        animation: fadeIn 0.3s ease-out;
      }

      @keyframes fadeIn {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `,
  ],
})
export class GoalEditComponent implements OnInit {
  goalForm: FormGroup;
  isSubmitting = false;
  loading = true;
  error = '';
  goalId: string = '';

  availableStatuses: { value: string; label: string }[] = [
    { value: 'pending', label: 'Pendiente' },
    { value: 'in_progress', label: 'En Progreso' },
    { value: 'completed', label: 'Completada' },
  ];

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) {
    this.goalForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      dueDate: ['', Validators.required],
      priority: ['medium', Validators.required],
      status: ['pending', Validators.required],
    });

    // Agregar opción de cancelada solo si es admin
    if (this.authService.getUser()?.role === 'admin') {
      this.availableStatuses.push({ value: 'cancelled', label: 'Cancelada' });
    }
  }

  ngOnInit(): void {
    // Obtener ID de la URL
    this.goalId = this.route.snapshot.paramMap.get('id') || '';

    if (!this.goalId) {
      this.router.navigate(['/metas']);
      return;
    }

    this.loadGoal();
  }

  loadGoal(): void {
    this.loading = true;
    this.error = '';

    this.api.get<{ success: boolean; data: Goal }>(`metas/${this.goalId}`).subscribe({
      next: (response) => {
        const goal = response.data;

        // Formatear fecha para el input type="date"
        const date = new Date(goal.dueDate);
        const formattedDate = date.toISOString().split('T')[0];

        this.goalForm.patchValue({
          title: goal.title,
          description: goal.description,
          dueDate: formattedDate,
          priority: goal.priority,
          status: goal.status,
        });

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar meta:', err);
        this.error = 'No se pudo cargar la información de la meta.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.goalForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  onSubmit(): void {
    if (this.goalForm.invalid) {
      this.goalForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const goalData = this.goalForm.value;

    this.api.put(`metas/${this.goalId}`, goalData).subscribe({
      next: () => {
        const message =
          goalData.status === 'cancelled'
            ? '¡Meta cancelada correctamente!'
            : '¡Meta actualizada con éxito!';
        this.toastService.showSuccess(message);
        this.router.navigate(['/metas']);
      },
      error: (err) => {
        console.error('Error actualizando meta:', err);
        this.isSubmitting = false;
        this.toastService.showError('Error al actualizar la meta. Intente nuevamente.');
      },
    });
  }
}
