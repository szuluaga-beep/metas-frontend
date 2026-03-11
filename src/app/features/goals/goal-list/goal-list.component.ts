/**
 * PASO 3: GoalListComponent
 *
 * Este componente es la página principal donde el usuario ve sus metas.
 *
 * ¿Qué hace?
 * 1. Al cargar (ngOnInit), llama al backend para obtener las metas
 * 2. Muestra las metas en una lista/tabla con *ngFor
 * 3. Permite filtrar por estado (pending, in_progress, completed, cancelled)
 * 4. Tiene botón para crear nueva meta
 *
 * Conceptos Angular importantes usados aquí:
 * - Inyección de dependencias (constructor)
 * - Lifecycle hooks (OnInit)
 * - Observables y suscripciones (RxJS)
 * - Directivas estructurales (*ngFor, *ngIf)
 * - Property binding ([class.active])
 * - Event binding ((click))
 */
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { Goal, GoalsResponse, GoalStatus } from '../../../core/models/goal.models';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-goal-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page-header">
      <div class="header-title">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="header-icon"
        >
          <circle cx="12" cy="12" r="10"></circle>
          <circle cx="12" cy="12" r="6"></circle>
          <circle cx="12" cy="12" r="2"></circle>
        </svg>
        <h2>Mis Metas</h2>
      </div>
      <button (click)="createGoal()" class="btn-primary">+ Nueva Meta</button>
    </div>

    <!-- Filtros por estado -->
    <div class="filters-bar">
      <button
        *ngFor="let filter of statusFilters"
        (click)="filterByStatus(filter.value)"
        [class.active]="selectedStatus === filter.value"
        class="filter-btn"
      >
        {{ filter.label }}
      </button>
    </div>

    <!-- Estado de carga -->
    <div *ngIf="loading" class="loading-state">
      <p>Cargando metas...</p>
    </div>

    <!-- Mensaje de error -->
    <div *ngIf="error" class="error-state card">
      <p>{{ error }}</p>
      <button (click)="loadGoals()" class="btn-primary">Reintentar</button>
    </div>

    <!-- Lista vacía -->
    <div *ngIf="!loading && !error && goals.length === 0" class="card empty-state">
      <div class="empty-content">
        <h3>{{ selectedStatus ? 'No hay metas con este estado' : 'Aún no tienes metas' }}</h3>
        <p>Comienza creando tu primera meta para realizar un seguimiento.</p>
        <button (click)="createGoal()" class="btn-primary">Crear Mi Primera Meta</button>
      </div>
    </div>

    <!-- Lista de metas -->
    <div *ngIf="!loading && goals.length > 0" class="goals-list">
      <div *ngFor="let goal of goals" class="card goal-card">
        <div class="goal-header">
          <h3 class="goal-title">{{ goal.title }}</h3>
          <span class="goal-status" [ngClass]="'status-' + goal.status">
            {{ getStatusLabel(goal.status) }}
          </span>
        </div>

        <p *ngIf="goal.description" class="goal-description">{{ goal.description }}</p>

        <div class="goal-meta">
          <div class="meta-item">
            <span class="meta-label">Fecha límite:</span>
            <span class="meta-value">{{ formatDate(goal.dueDate) }}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Prioridad:</span>
            <span class="priority-badge" [ngClass]="'priority-' + goal.priority">
              {{ getPriorityLabel(goal.priority) }}
            </span>
          </div>
          <div class="meta-item" *ngIf="isAdmin()">
            <span class="meta-label">Creador:</span>
            <span class="meta-value">{{ goal.createdBy.name || 'Desconocido' }}</span>
          </div>
        </div>

        <div class="goal-actions">
          <ng-container *ngIf="confirmingDeleteId !== goal._id; else confirmActions">
            <a
              [routerLink]="['/metas', goal._id, 'editar']"
              class="btn-icon btn-edit"
              title="Editar"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </a>
            <button
              *ngIf="isAdmin()"
              (click)="requestDelete(goal._id)"
              class="btn-icon btn-delete"
              title="Eliminar"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="3 6 5 6 21 6"></polyline>
                <path
                  d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
                ></path>
                <line x1="10" y1="11" x2="10" y2="17"></line>
                <line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            </button>
          </ng-container>

          <ng-template #confirmActions>
            <span class="confirm-text">¿Borrar?</span>
            <button
              (click)="executeDelete(goal._id)"
              class="btn-icon btn-confirm"
              style="margin-right: 4px;"
              title="Confirmar"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </button>
            <button (click)="cancelDelete()" class="btn-icon btn-cancel" title="Cancelar">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </ng-template>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .page-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
      }

      .page-header h2 {
        font-size: 1.5rem;
        font-weight: 600;
        margin: 0;
      }

      .header-title {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .header-icon {
        color: var(--primary-color);
      }

      .page-header .btn-primary {
        width: auto;
      }

      /* Filtros */
      .filters-bar {
        display: flex;
        gap: 8px;
        margin-bottom: 24px;
        flex-wrap: wrap;
      }

      .filter-btn {
        padding: 8px 16px;
        border: 1px solid var(--border-color);
        background: var(--card-bg);
        color: var(--text-main);
        border-radius: 20px;
        cursor: pointer;
        font-size: 0.9rem;
        transition: all 0.2s;
      }

      .filter-btn:hover {
        border-color: var(--primary-color);
        color: var(--primary-color);
      }

      .filter-btn.active {
        background: var(--primary-color);
        color: white;
        border-color: var(--primary-color);
      }

      /* Estados */
      .loading-state,
      .error-state {
        text-align: center;
        padding: 40px;
      }

      .empty-state {
        text-align: center;
        padding: 48px;
      }

      .empty-content h3 {
        font-size: 1.2rem;
        margin-bottom: 8px;
      }

      .empty-content .btn-primary {
        margin-top: 16px;
        width: auto;
      }

      /* Lista de metas */
      .goals-list {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .goal-card {
        padding: 20px;
        transition: box-shadow 0.2s;
      }

      .goal-card:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }

      .goal-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 12px;
      }

      .goal-title {
        font-size: 1.1rem;
        font-weight: 600;
        margin: 0;
        flex: 1;
      }

      .goal-status {
        padding: 4px 12px;
        border-radius: 12px;
        font-size: 0.8rem;
        font-weight: 500;
      }

      .status-pending {
        background: #fef3c7;
        color: #92400e;
      }
      .status-in_progress {
        background: #dbeafe;
        color: #1e40af;
      }
      .status-completed {
        background: #d1fae5;
        color: #065f46;
      }
      .status-cancelled {
        background: #fee2e2;
        color: #991b1b;
      }

      .goal-description {
        color: var(--text-secondary);
        margin-bottom: 16px;
        line-height: 1.5;
      }

      .goal-meta {
        display: flex;
        gap: 24px;
        margin-bottom: 16px;
        flex-wrap: wrap;
      }

      .meta-item {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .meta-label {
        color: var(--text-secondary);
        font-size: 0.9rem;
      }

      .meta-value {
        font-weight: 500;
      }

      .priority-badge {
        padding: 2px 10px;
        border-radius: 10px;
        font-size: 0.8rem;
        font-weight: 500;
      }

      .priority-low {
        background: #e0e7ff;
        color: #3730a3;
      }
      .priority-medium {
        background: #fef3c7;
        color: #92400e;
      }
      .priority-high {
        background: #fee2e2;
        color: #991b1b;
      }

      .goal-actions {
        display: flex;
        gap: 8px;
        justify-content: flex-end;
        align-items: center;
      }

      .btn-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: 6px;
        border: 1px solid transparent;
        cursor: pointer;
        background: transparent;
        transition: all 0.2s;
        padding: 0;
      }

      .btn-edit {
        color: var(--text-secondary);
        border-color: var(--border-color);
      }

      .btn-edit:hover {
        background: var(--border-color);
        color: var(--primary-color);
        border-color: var(--border-color);
      }

      .btn-delete {
        color: #ef4444;
        background: #fff1f2;
        border-color: #fecaca;
      }

      .btn-delete:hover {
        background: #e11d48;
        color: white;
        border-color: #e11d48;
      }

      .btn-confirm {
        background: #dcfce7;
        color: #16a34a;
        border-color: #86efac;
      }

      .btn-confirm:hover {
        background: #16a34a;
        color: white;
      }

      .btn-cancel {
        background: #f3f4f6;
        color: #6b7280;
        border-color: #d1d5db;
      }

      .btn-cancel:hover {
        background: #9ca3af;
        color: white;
      }

      .confirm-text {
        font-size: 0.9rem;
        color: #ef4444;
        font-weight: 500;
        margin-right: 4px;
      }
    `,
  ],
})
export class GoalListComponent implements OnInit {
  // =========================================
  // PROPIEDADES DEL COMPONENTE
  // =========================================

  /** Lista de metas obtenidas del backend */
  goals: Goal[] = [];

  /** Indica si estamos cargando datos */
  loading = true;

  /** Mensaje de error si algo falla */
  error = '';

  /** Estado seleccionado para filtrar (null = todos) */
  selectedStatus: GoalStatus | null = null;

  /** ID de la meta que se está intentando eliminar (para confirmación) */
  confirmingDeleteId: string | null = null;

  /** Opciones de filtro para mostrar en la UI */
  statusFilters: { label: string; value: GoalStatus | null }[] = [
    { label: 'Todas', value: null },
    { label: 'Pendientes', value: 'pending' },
    { label: 'En Progreso', value: 'in_progress' },
    { label: 'Completadas', value: 'completed' },
    { label: 'Canceladas', value: 'cancelled' },
  ];

  // =========================================
  // INYECCIÓN DE DEPENDENCIAS
  // =========================================

  /**
   * Constructor con inyección de dependencias
   * Angular automáticamente provee estas instancias
   */
  constructor(
    private api: ApiService, // Para llamadas HTTP
    private authService: AuthService, // Para verificar roles
    private router: Router, // Para navegación
    private cdr: ChangeDetectorRef, // Para forzar detección de cambios
    private toastService: ToastService
  ) {}

  // =========================================
  // LIFECYCLE HOOKS
  // =========================================

  /**
   * ngOnInit - Se ejecuta cuando el componente se inicializa
   * Es el lugar ideal para cargar datos iniciales
   */
  ngOnInit(): void {
    this.loadGoals();
  }

  // =========================================
  // MÉTODOS PRINCIPALES
  // =========================================

  /**
   * Carga las metas desde el backend
   * El endpoint acepta un query param opcional para filtrar por estado
   */
  loadGoals(): void {
    this.loading = true;
    this.error = '';

    // Construir endpoint con filtro opcional
    let endpoint = 'metas';
    if (this.selectedStatus) {
      endpoint += `?estado=${this.selectedStatus}`;
    }

    // Llamada al backend usando el ApiService
    console.log('Iniciando carga de metas...');
    this.api.get<GoalsResponse>(endpoint).subscribe({
      // Éxito: guardar las metas
      next: (response) => {
        console.log('Respuesta del backend:', response);
        this.goals = response.data;
        this.loading = false;
        console.log('Metas cargadas:', this.goals.length);
        // Forzar detección de cambios para actualizar la UI
        this.cdr.detectChanges();
      },
      // Error: mostrar mensaje
      error: (err) => {
        console.error('Error al cargar metas:', err);
        this.error = 'No se pudieron cargar las metas. Verifica tu conexión.';
        this.loading = false;
      },
    });
  }

  /**
   * Filtrar metas por estado
   * Actualiza el filtro seleccionado y recarga las metas
   */
  filterByStatus(status: GoalStatus | null): void {
    this.selectedStatus = status;
    this.loadGoals();
  }

  /**
   * Navegar a la página de crear nueva meta
   */
  createGoal(): void {
    this.router.navigate(['/metas/nueva']);
  }

  /**
   * Solicitar eliminación (muestra opciones de confirmación)
   */
  requestDelete(id: string): void {
    this.confirmingDeleteId = id;
  }

  /**
   * Cancelar eliminación
   */
  cancelDelete(): void {
    this.confirmingDeleteId = null;
  }

  /**
   * Ejecutar eliminación real
   */
  executeDelete(id: string): void {
    console.log('Ejecutando eliminación para ID:', id);
    this.api.delete(`metas/${id}`).subscribe({
      next: () => {
        console.log('Eliminación exitosa en backend');
        this.toastService.showSuccess('¡Meta eliminada correctamente!');
        this.confirmingDeleteId = null; // Resetear estado
        this.loadGoals(); // Recargar lista
      },
      error: (err) => {
        console.error('Error al eliminar meta:', err);
        this.toastService.showError('No se pudo eliminar la meta.');
      },
    });
  }

  /**
   * Verificar si el usuario es administrador
   */
  isAdmin(): boolean {
    const user = this.authService.getUser();
    return user?.role === 'admin';
  }

  // =========================================
  // MÉTODOS AUXILIARES (HELPERS)
  // =========================================

  /**
   * Convierte el estado en inglés a etiqueta en español
   */
  getStatusLabel(status: GoalStatus): string {
    const labels: Record<GoalStatus, string> = {
      pending: 'Pendiente',
      in_progress: 'En Progreso',
      completed: 'Completada',
      cancelled: 'Cancelada',
    };
    return labels[status] || status;
  }

  /**
   * Convierte la prioridad en etiqueta legible
   */
  getPriorityLabel(priority: string): string {
    const labels: Record<string, string> = {
      low: 'Baja',
      medium: 'Media',
      high: 'Alta',
    };
    return labels[priority] || priority;
  }

  /**
   * Formatea la fecha para mostrarla al usuario
   * Convierte ISO string a formato legible
   */
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    });
  }
}
