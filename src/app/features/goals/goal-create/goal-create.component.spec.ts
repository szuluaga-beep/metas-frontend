import { TestBed } from '@angular/core/testing';
import { GoalCreateComponent } from './goal-create.component';
import { Router } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { ToastService } from '../../../core/services/toast.service';
import { of, throwError } from 'rxjs';

describe('GoalCreateComponent', () => {
  let apiMock: { post: ReturnType<typeof vi.fn> };
  let routerMock: { navigate: ReturnType<typeof vi.fn> };
  let toastMock: {
    showSuccess: ReturnType<typeof vi.fn>;
    showError: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    apiMock = { post: vi.fn() };
    routerMock = { navigate: vi.fn() };
    toastMock = { showSuccess: vi.fn(), showError: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [GoalCreateComponent],
      providers: [
        { provide: ApiService, useValue: apiMock },
        { provide: Router, useValue: routerMock },
        { provide: ToastService, useValue: toastMock },
      ],
    }).compileComponents();
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(GoalCreateComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should initialize the form on ngOnInit', () => {
    const fixture = TestBed.createComponent(GoalCreateComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.goalForm).toBeTruthy();
    expect(fixture.componentInstance.goalForm.get('title')).toBeTruthy();
    expect(fixture.componentInstance.goalForm.get('dueDate')).toBeTruthy();
    expect(fixture.componentInstance.goalForm.get('description')).toBeTruthy();
    expect(fixture.componentInstance.goalForm.get('priority')).toBeTruthy();
  });

  it('should set default priority to medium', () => {
    const fixture = TestBed.createComponent(GoalCreateComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.goalForm.get('priority')?.value).toBe('medium');
  });

  it('should have required validator on title', () => {
    const fixture = TestBed.createComponent(GoalCreateComponent);
    fixture.detectChanges();
    const title = fixture.componentInstance.goalForm.get('title');
    title?.setValue('');
    expect(title?.valid).toBe(false);
    expect(title?.errors?.['required']).toBeTruthy();
  });

  it('should have minLength(3) validator on title', () => {
    const fixture = TestBed.createComponent(GoalCreateComponent);
    fixture.detectChanges();
    const title = fixture.componentInstance.goalForm.get('title');
    title?.setValue('ab');
    expect(title?.valid).toBe(false);
    expect(title?.errors?.['minlength']).toBeTruthy();
  });

  it('should accept valid title', () => {
    const fixture = TestBed.createComponent(GoalCreateComponent);
    fixture.detectChanges();
    const title = fixture.componentInstance.goalForm.get('title');
    title?.setValue('Learn Angular');
    expect(title?.valid).toBe(true);
  });

  it('should have required validator on dueDate', () => {
    const fixture = TestBed.createComponent(GoalCreateComponent);
    fixture.detectChanges();
    const dueDate = fixture.componentInstance.goalForm.get('dueDate');
    dueDate?.setValue('');
    expect(dueDate?.valid).toBe(false);
  });

  it('should mark field as invalid only when touched', () => {
    const fixture = TestBed.createComponent(GoalCreateComponent);
    fixture.detectChanges();
    // Not touched yet
    expect(fixture.componentInstance.isFieldInvalid('title')).toBe(false);

    // Mark as touched
    fixture.componentInstance.goalForm.get('title')?.markAsTouched();
    expect(fixture.componentInstance.isFieldInvalid('title')).toBe(true);
  });

  it('should not submit when form is invalid', () => {
    const fixture = TestBed.createComponent(GoalCreateComponent);
    fixture.detectChanges();

    fixture.componentInstance.onSubmit();

    expect(apiMock.post).not.toHaveBeenCalled();
  });

  it('should submit valid form and navigate to /metas', () => {
    apiMock.post.mockReturnValue(of({ success: true, data: {} }));
    const fixture = TestBed.createComponent(GoalCreateComponent);
    fixture.detectChanges();

    fixture.componentInstance.goalForm.patchValue({
      title: 'New Goal',
      dueDate: '2026-12-31',
      description: 'A test goal',
      priority: 'high',
    });

    fixture.componentInstance.onSubmit();

    expect(apiMock.post).toHaveBeenCalledWith('metas', {
      title: 'New Goal',
      dueDate: '2026-12-31',
      description: 'A test goal',
      priority: 'high',
    });
    expect(routerMock.navigate).toHaveBeenCalledWith(['/metas']);
    expect(toastMock.showSuccess).toHaveBeenCalledWith('¡Meta creada con éxito!');
  });

  it('should set errorMessage on API failure', () => {
    apiMock.post.mockReturnValue(throwError(() => ({ error: { message: 'Server Error' } })));
    const fixture = TestBed.createComponent(GoalCreateComponent);
    fixture.detectChanges();

    fixture.componentInstance.goalForm.patchValue({
      title: 'New Goal',
      dueDate: '2026-12-31',
    });

    fixture.componentInstance.onSubmit();

    expect(fixture.componentInstance.errorMessage).toBe('Server Error');
    expect(fixture.componentInstance.isSubmitting).toBe(false);
    expect(toastMock.showError).toHaveBeenCalled();
  });

  it('should navigate back on goBack()', () => {
    const fixture = TestBed.createComponent(GoalCreateComponent);
    fixture.detectChanges();

    fixture.componentInstance.goBack();

    expect(routerMock.navigate).toHaveBeenCalledWith(['/metas']);
  });

  it('should set minDate to today', () => {
    const fixture = TestBed.createComponent(GoalCreateComponent);
    fixture.detectChanges();
    const today = new Date().toISOString().split('T')[0];
    expect(fixture.componentInstance.minDate).toBe(today);
  });

  it('should have 3 priority options', () => {
    const fixture = TestBed.createComponent(GoalCreateComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.priorities.length).toBe(3);
  });
});
