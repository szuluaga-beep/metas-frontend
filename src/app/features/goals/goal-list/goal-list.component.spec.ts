import { TestBed } from '@angular/core/testing';
import { GoalListComponent } from './goal-list.component';
import { Router } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { of, throwError } from 'rxjs';
import { Goal, GoalsResponse } from '../../../core/models/goal.models';
import { provideRouter } from '@angular/router';

describe('GoalListComponent', () => {
  let apiMock: {
    get: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let authServiceMock: { getUser: ReturnType<typeof vi.fn> };
  let toastMock: {
    showSuccess: ReturnType<typeof vi.fn>;
    showError: ReturnType<typeof vi.fn>;
  };

  const mockGoals: Goal[] = [
    {
      _id: 'g1',
      title: 'Goal 1',
      description: 'Desc 1',
      dueDate: '2026-06-15T00:00:00.000Z',
      status: 'pending',
      priority: 'high',
      createdBy: { _id: 'u1', name: 'User', email: 'u@t.com' },
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
    },
    {
      _id: 'g2',
      title: 'Goal 2',
      description: '',
      dueDate: '2026-12-31T00:00:00.000Z',
      status: 'completed',
      priority: 'low',
      createdBy: { _id: 'u1', name: 'User', email: 'u@t.com' },
      createdAt: '2026-01-01',
      updatedAt: '2026-01-01',
    },
  ];

  const mockResponse: GoalsResponse = {
    success: true,
    count: 2,
    data: mockGoals,
  };

  beforeEach(async () => {
    apiMock = {
      get: vi.fn().mockReturnValue(of(mockResponse)),
      delete: vi.fn(),
    };
    authServiceMock = {
      getUser: vi.fn().mockReturnValue({ _id: '1', name: 'User', role: 'user' }),
    };
    toastMock = { showSuccess: vi.fn(), showError: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [GoalListComponent],
      providers: [
        { provide: ApiService, useValue: apiMock },
        { provide: AuthService, useValue: authServiceMock },
        { provide: ToastService, useValue: toastMock },
        provideRouter([]),
      ],
    }).compileComponents();
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(GoalListComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should load goals on init', () => {
    const fixture = TestBed.createComponent(GoalListComponent);
    fixture.detectChanges();

    expect(apiMock.get).toHaveBeenCalledWith('metas');
    expect(fixture.componentInstance.goals.length).toBe(2);
    expect(fixture.componentInstance.loading).toBe(false);
  });

  it('should set error on load failure', () => {
    apiMock.get.mockReturnValue(throwError(() => new Error('Network error')));

    const fixture = TestBed.createComponent(GoalListComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.error).toContain('No se pudieron cargar las metas');
    expect(fixture.componentInstance.loading).toBe(false);
  });

  // ========== Filtering ==========
  describe('filterByStatus()', () => {
    it('should filter by status and reload', () => {
      const fixture = TestBed.createComponent(GoalListComponent);
      fixture.detectChanges();
      apiMock.get.mockClear();

      fixture.componentInstance.filterByStatus('pending');

      expect(fixture.componentInstance.selectedStatus).toBe('pending');
      expect(apiMock.get).toHaveBeenCalledWith('metas?estado=pending');
    });

    it('should load all when status is null', () => {
      const fixture = TestBed.createComponent(GoalListComponent);
      fixture.detectChanges();
      apiMock.get.mockClear();

      fixture.componentInstance.filterByStatus(null);

      expect(apiMock.get).toHaveBeenCalledWith('metas');
    });
  });

  // ========== Navigation ==========
  describe('createGoal()', () => {
    it('should navigate to /metas/nueva', () => {
      const fixture = TestBed.createComponent(GoalListComponent);
      const router = TestBed.inject(Router);
      const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
      fixture.detectChanges();

      fixture.componentInstance.createGoal();

      expect(navigateSpy).toHaveBeenCalledWith(['/metas/nueva']);
    });
  });

  // ========== Delete Flow ==========
  describe('delete flow', () => {
    it('should set confirmingDeleteId on requestDelete', () => {
      const fixture = TestBed.createComponent(GoalListComponent);
      fixture.detectChanges();

      fixture.componentInstance.requestDelete('g1');

      expect(fixture.componentInstance.confirmingDeleteId).toBe('g1');
    });

    it('should clear confirmingDeleteId on cancelDelete', () => {
      const fixture = TestBed.createComponent(GoalListComponent);
      fixture.detectChanges();
      fixture.componentInstance.confirmingDeleteId = 'g1';

      fixture.componentInstance.cancelDelete();

      expect(fixture.componentInstance.confirmingDeleteId).toBeNull();
    });

    it('should call API delete and reload goals on executeDelete', () => {
      apiMock.delete.mockReturnValue(of({}));
      const fixture = TestBed.createComponent(GoalListComponent);
      fixture.detectChanges();

      fixture.componentInstance.executeDelete('g1');

      expect(apiMock.delete).toHaveBeenCalledWith('metas/g1');
      expect(toastMock.showSuccess).toHaveBeenCalledWith('¡Meta eliminada correctamente!');
      expect(fixture.componentInstance.confirmingDeleteId).toBeNull();
    });

    it('should show error toast on delete failure', () => {
      apiMock.delete.mockReturnValue(throwError(() => new Error('fail')));
      const fixture = TestBed.createComponent(GoalListComponent);
      fixture.detectChanges();

      fixture.componentInstance.executeDelete('g1');

      expect(toastMock.showError).toHaveBeenCalledWith('No se pudo eliminar la meta.');
    });
  });

  // ========== Admin Check ==========
  describe('isAdmin()', () => {
    it('should return false for regular user', () => {
      const fixture = TestBed.createComponent(GoalListComponent);
      fixture.detectChanges();
      expect(fixture.componentInstance.isAdmin()).toBe(false);
    });

    it('should return true for admin user', () => {
      authServiceMock.getUser.mockReturnValue({ _id: '1', name: 'Admin', role: 'admin' });
      const fixture = TestBed.createComponent(GoalListComponent);
      fixture.detectChanges();
      expect(fixture.componentInstance.isAdmin()).toBe(true);
    });
  });

  // ========== Helper Methods ==========
  describe('getStatusLabel()', () => {
    it('should return Spanish labels for statuses', () => {
      const fixture = TestBed.createComponent(GoalListComponent);
      expect(fixture.componentInstance.getStatusLabel('pending')).toBe('Pendiente');
      expect(fixture.componentInstance.getStatusLabel('in_progress')).toBe('En Progreso');
      expect(fixture.componentInstance.getStatusLabel('completed')).toBe('Completada');
      expect(fixture.componentInstance.getStatusLabel('cancelled')).toBe('Cancelada');
    });
  });

  describe('getPriorityLabel()', () => {
    it('should return Spanish labels for priorities', () => {
      const fixture = TestBed.createComponent(GoalListComponent);
      expect(fixture.componentInstance.getPriorityLabel('low')).toBe('Baja');
      expect(fixture.componentInstance.getPriorityLabel('medium')).toBe('Media');
      expect(fixture.componentInstance.getPriorityLabel('high')).toBe('Alta');
    });

    it('should return raw value for unknown priority', () => {
      const fixture = TestBed.createComponent(GoalListComponent);
      expect(fixture.componentInstance.getPriorityLabel('unknown')).toBe('unknown');
    });
  });

  describe('formatDate()', () => {
    it('should format date to Spanish locale', () => {
      const fixture = TestBed.createComponent(GoalListComponent);
      const formatted = fixture.componentInstance.formatDate('2026-06-15T00:00:00.000Z');
      // Should contain "15" and some month text
      expect(formatted).toContain('15');
      expect(formatted).toContain('2026');
    });
  });

  // ========== Status Filters ==========
  it('should have 5 status filter options', () => {
    const fixture = TestBed.createComponent(GoalListComponent);
    expect(fixture.componentInstance.statusFilters.length).toBe(5);
  });

  it('should start with no status filter selected', () => {
    const fixture = TestBed.createComponent(GoalListComponent);
    expect(fixture.componentInstance.selectedStatus).toBeNull();
  });
});
