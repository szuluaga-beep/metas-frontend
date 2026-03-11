import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start with empty toasts', () => {
    expect(service.toasts$()).toEqual([]);
  });

  it('should add a toast with show()', () => {
    service.show('Test message', 'info', 0);
    const toasts = service.toasts$();
    expect(toasts.length).toBe(1);
    expect(toasts[0].message).toBe('Test message');
    expect(toasts[0].type).toBe('info');
  });

  it('should default type to info', () => {
    service.show('Default type', undefined, 0);
    expect(service.toasts$()[0].type).toBe('info');
  });

  it('should add success toast with showSuccess()', () => {
    service.showSuccess('Success!', 0);
    const toasts = service.toasts$();
    expect(toasts.length).toBe(1);
    expect(toasts[0].type).toBe('success');
    expect(toasts[0].message).toBe('Success!');
  });

  it('should add error toast with showError()', () => {
    service.showError('Error!', 0);
    const toasts = service.toasts$();
    expect(toasts.length).toBe(1);
    expect(toasts[0].type).toBe('error');
  });

  it('should add info toast with showInfo()', () => {
    service.showInfo('Info!', 0);
    expect(service.toasts$()[0].type).toBe('info');
  });

  it('should add warning toast with showWarning()', () => {
    service.showWarning('Warning!', 0);
    expect(service.toasts$()[0].type).toBe('warning');
  });

  it('should assign incremental ids', () => {
    service.show('First', 'info', 0);
    service.show('Second', 'info', 0);
    const toasts = service.toasts$();
    expect(toasts[1].id).toBeGreaterThan(toasts[0].id);
  });

  it('should remove a toast by id', () => {
    service.show('To remove', 'info', 0);
    const id = service.toasts$()[0].id;
    service.remove(id);
    expect(service.toasts$().length).toBe(0);
  });

  it('should only remove the specified toast', () => {
    service.show('First', 'info', 0);
    service.show('Second', 'info', 0);
    const firstId = service.toasts$()[0].id;
    service.remove(firstId);
    expect(service.toasts$().length).toBe(1);
    expect(service.toasts$()[0].message).toBe('Second');
  });

  it('should auto-remove toast after duration', () => {
    vi.useFakeTimers();
    service.show('Auto remove', 'info', 3000);
    expect(service.toasts$().length).toBe(1);
    vi.advanceTimersByTime(3000);
    expect(service.toasts$().length).toBe(0);
    vi.useRealTimers();
  });

  it('should not auto-remove when duration is 0', () => {
    vi.useFakeTimers();
    service.show('Persistent', 'info', 0);
    vi.advanceTimersByTime(10000);
    expect(service.toasts$().length).toBe(1);
    vi.useRealTimers();
  });

  it('should handle multiple toasts simultaneously', () => {
    service.showSuccess('S', 0);
    service.showError('E', 0);
    service.showWarning('W', 0);
    service.showInfo('I', 0);
    expect(service.toasts$().length).toBe(4);
  });
});
