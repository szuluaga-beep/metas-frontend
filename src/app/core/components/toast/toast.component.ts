import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      @for (toast of toastService.toasts$(); track toast.id) {
      <div class="toast" [class]="toast.type" (click)="toastService.remove(toast.id)">
        <div class="toast-content">
          <span class="toast-icon">
            @if (toast.type === 'success') { ✓ } @else if (toast.type === 'error') { ✕ } @else if
            (toast.type === 'warning') { ⚠ } @else { ℹ }
          </span>
          <span class="toast-message">{{ toast.message }}</span>
        </div>
        <button class="toast-close">&times;</button>
      </div>
      }
    </div>
  `,
  styles: [
    `
      .toast-container {
        position: fixed;
        top: 24px;
        right: 24px;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 12px;
        pointer-events: none;
      }

      .toast {
        pointer-events: auto;
        min-width: 300px;
        padding: 16px;
        border-radius: 8px;
        background: white;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
        display: flex;
        align-items: center;
        justify-content: space-between;
        cursor: pointer;
        animation: toast-in 0.3s ease-out;
        transition: transform 0.2s, opacity 0.2s;
        border-left: 6px solid #ccc;
      }

      .toast:hover {
        transform: translateY(-2px);
      }

      .toast.success {
        border-left-color: #10b981;
        background-color: #f0fdf4;
        color: #065f46;
      }
      .toast.error {
        border-left-color: #ef4444;
        background-color: #fef2f2;
        color: #991b1b;
      }
      .toast.warning {
        border-left-color: #f59e0b;
        background-color: #fffbeb;
        color: #92400e;
      }
      .toast.info {
        border-left-color: #3b82f6;
        background-color: #eff6ff;
        color: #1e40af;
      }

      .toast-content {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .toast-icon {
        font-weight: bold;
        font-size: 1.2rem;
      }

      .toast-message {
        font-weight: 500;
        font-size: 0.95rem;
      }

      .toast-close {
        background: none;
        border: none;
        font-size: 1.5rem;
        color: currentColor;
        opacity: 0.5;
        cursor: pointer;
        line-height: 1;
      }

      .toast-close:hover {
        opacity: 1;
      }

      @keyframes toast-in {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
    `,
  ],
})
export class ToastComponent {
  toastService = inject(ToastService);
}
