import { TestBed } from '@angular/core/testing';
import { ToastComponent } from './toast.component';
import { ToastService } from '../../services/toast.service';

describe('ToastComponent', () => {
  let toastService: ToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToastComponent],
    }).compileComponents();

    toastService = TestBed.inject(ToastService);
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(ToastComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should inject ToastService', () => {
    const fixture = TestBed.createComponent(ToastComponent);
    expect(fixture.componentInstance.toastService).toBeTruthy();
  });

  it('should display no toasts initially', () => {
    const fixture = TestBed.createComponent(ToastComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const toasts = compiled.querySelectorAll('.toast');
    expect(toasts.length).toBe(0);
  });

  it('should render a toast when added', () => {
    const fixture = TestBed.createComponent(ToastComponent);
    toastService.show('Hello World', 'success', 0);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const toasts = compiled.querySelectorAll('.toast');
    expect(toasts.length).toBe(1);
    expect(compiled.textContent).toContain('Hello World');
  });

  it('should apply the correct CSS class for success type', () => {
    const fixture = TestBed.createComponent(ToastComponent);
    toastService.show('Success', 'success', 0);
    fixture.detectChanges();

    const toast = fixture.nativeElement.querySelector('.toast');
    expect(toast.classList.contains('success')).toBe(true);
  });

  it('should apply the correct CSS class for error type', () => {
    const fixture = TestBed.createComponent(ToastComponent);
    toastService.show('Error', 'error', 0);
    fixture.detectChanges();

    const toast = fixture.nativeElement.querySelector('.toast');
    expect(toast.classList.contains('error')).toBe(true);
  });

  it('should apply the correct CSS class for warning type', () => {
    const fixture = TestBed.createComponent(ToastComponent);
    toastService.show('Warning', 'warning', 0);
    fixture.detectChanges();

    const toast = fixture.nativeElement.querySelector('.toast');
    expect(toast.classList.contains('warning')).toBe(true);
  });

  it('should apply the correct CSS class for info type', () => {
    const fixture = TestBed.createComponent(ToastComponent);
    toastService.show('Info', 'info', 0);
    fixture.detectChanges();

    const toast = fixture.nativeElement.querySelector('.toast');
    expect(toast.classList.contains('info')).toBe(true);
  });

  it('should render multiple toasts', () => {
    const fixture = TestBed.createComponent(ToastComponent);
    toastService.show('First', 'info', 0);
    toastService.show('Second', 'error', 0);
    toastService.show('Third', 'success', 0);
    fixture.detectChanges();

    const toasts = fixture.nativeElement.querySelectorAll('.toast');
    expect(toasts.length).toBe(3);
  });

  it('should remove toast when clicked', () => {
    const fixture = TestBed.createComponent(ToastComponent);
    toastService.show('Click me', 'info', 0);
    fixture.detectChanges();

    const toast = fixture.nativeElement.querySelector('.toast') as HTMLElement;
    toast.click();
    fixture.detectChanges();

    const remaining = fixture.nativeElement.querySelectorAll('.toast');
    expect(remaining.length).toBe(0);
  });
});
