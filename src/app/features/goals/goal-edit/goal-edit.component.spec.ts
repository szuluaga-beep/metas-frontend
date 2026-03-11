import { TestBed } from '@angular/core/testing';
import { GoalEditComponent } from './goal-edit.component';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { of, throwError } from 'rxjs';
import { Goal } from '../../../core/models/goal.models';
import { provideRouter } from '@angular/router';

describe('GoalEditComponent', () => {
  let apiMock: {
    get: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
  };
  let authServiceMock: { getUser: ReturnType<typeof vi.fn> };
  let toastMock: {
    showSuccess: ReturnType<typeof vi.fn>;
    showError: ReturnType<typeof vi.fn>;
  };

  const mockGoal: Goal = {
    _id: 'goal-1',
    title: 'Learn Testing',
    description: 'Master unit testing',
    dueDate: '2026-06-15T00:00:00.000Z',
    status: 'pending',
    priority: 'high',
    createdBy: { _id: 'u1', name: 'Juan', email: 'juan@test.com' },
    createdAt: '2026-01-01',
    updatedAt: '2026-01-01',
  };

  const createRouteSnapshot = (id: string | null) => ({
    snapshot: {
      paramMap: {
        get: (key: string) => (key === 'id' ? id : null),
      },
    },
  });

  beforeEach(async () => {
    apiMock = {
      get: vi.fn().mockReturnValue(of({ success: true, data: mockGoal })),
      put: vi.fn(),
    };
    authServiceMock = {
      getUser: vi.fn().mockReturnValue({ _id: '1', name: 'User', role: 'user' }),
    };
    toastMock = { showSuccess: vi.fn(), showError: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [GoalEditComponent],
      providers: [
        provideRouter([]),
        { provide: ApiService, useValue: apiMock },
        { provide: AuthService, useValue: authServiceMock },
        { provide: ActivatedRoute, useValue: createRouteSnapshot('goal-1') },
        { provide: ToastService, useValue: toastMock },
      ],
    }).compileComponents();
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(GoalEditComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should initialize form with validators', () => {
    const fixture = TestBed.createComponent(GoalEditComponent);
    fixture.detectChanges();
    const form = fixture.componentInstance.goalForm;
    expect(form).toBeTruthy();
    expect(form.get('title')).toBeTruthy();
    expect(form.get('dueDate')).toBeTruthy();
    expect(form.get('status')).toBeTruthy();
    expect(form.get('priority')).toBeTruthy();
  });

  it('should load goal on init and populate form', () => {
    const fixture = TestBed.createComponent(GoalEditComponent);
    fixture.detectChanges();

    expect(apiMock.get).toHaveBeenCalledWith('metas/goal-1');
    expect(fixture.componentInstance.goalForm.get('title')?.value).toBe('Learn Testing');
    expect(fixture.componentInstance.goalForm.get('priority')?.value).toBe('high');
    expect(fixture.componentInstance.loading).toBe(false);
  });

  it('should redirect if no goal id', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [GoalEditComponent],
      providers: [
        provideRouter([]),
        { provide: ApiService, useValue: apiMock },
        { provide: AuthService, useValue: authServiceMock },
        { provide: ActivatedRoute, useValue: createRouteSnapshot(null) },
        { provide: ToastService, useValue: toastMock },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(GoalEditComponent);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    expect(navigateSpy).toHaveBeenCalledWith(['/metas']);
  });

  it('should set error on load failure', async () => {
    apiMock.get.mockReturnValue(throwError(() => new Error('Not found')));

    const fixture = TestBed.createComponent(GoalEditComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.error).toBe(
      'No se pudo cargar la información de la meta.'
    );
    expect(fixture.componentInstance.loading).toBe(false);
  });

  it('should have 3 statuses for regular users', () => {
    const fixture = TestBed.createComponent(GoalEditComponent);
    // Regular user should have 3 statuses (without cancelled)
    expect(fixture.componentInstance.availableStatuses.length).toBe(3);
  });

  it('should have 4 statuses for admin users', async () => {
    authServiceMock.getUser.mockReturnValue({ _id: '1', name: 'Admin', role: 'admin' });

    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [GoalEditComponent],
      providers: [
        provideRouter([]),
        { provide: ApiService, useValue: apiMock },
        { provide: AuthService, useValue: authServiceMock },
        { provide: ActivatedRoute, useValue: createRouteSnapshot('goal-1') },
        { provide: ToastService, useValue: toastMock },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(GoalEditComponent);
    expect(fixture.componentInstance.availableStatuses.length).toBe(4);
  });

  it('should detect invalid touched fields', () => {
    const fixture = TestBed.createComponent(GoalEditComponent);
    fixture.detectChanges();

    fixture.componentInstance.goalForm.get('title')?.setValue('');
    fixture.componentInstance.goalForm.get('title')?.markAsTouched();

    expect(fixture.componentInstance.isFieldInvalid('title')).toBe(true);
  });

  it('should not submit invalid form', () => {
    const fixture = TestBed.createComponent(GoalEditComponent);
    fixture.detectChanges();

    fixture.componentInstance.goalForm.get('title')?.setValue('');
    fixture.componentInstance.onSubmit();

    expect(apiMock.put).not.toHaveBeenCalled();
  });

  it('should submit valid form and navigate to /metas', () => {
    apiMock.put.mockReturnValue(of({ success: true }));
    const fixture = TestBed.createComponent(GoalEditComponent);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    fixture.componentInstance.onSubmit();

    expect(apiMock.put).toHaveBeenCalledWith('metas/goal-1', expect.any(Object));
    expect(navigateSpy).toHaveBeenCalledWith(['/metas']);
    expect(toastMock.showSuccess).toHaveBeenCalled();
  });

  it('should show specific message when cancelling a goal', () => {
    apiMock.put.mockReturnValue(of({ success: true }));
    const fixture = TestBed.createComponent(GoalEditComponent);
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    fixture.componentInstance.goalForm.get('status')?.setValue('cancelled');
    fixture.componentInstance.onSubmit();

    expect(toastMock.showSuccess).toHaveBeenCalledWith('¡Meta cancelada correctamente!');
  });

  it('should handle submit error', () => {
    apiMock.put.mockReturnValue(throwError(() => new Error('fail')));
    const fixture = TestBed.createComponent(GoalEditComponent);
    fixture.detectChanges();

    fixture.componentInstance.onSubmit();

    expect(fixture.componentInstance.isSubmitting).toBe(false);
    expect(toastMock.showError).toHaveBeenCalled();
  });
});
