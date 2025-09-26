import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { GoogleCalendarService } from '../../services/google-calendar-final.service';

@Component({
  selector: 'app-quick-calendar-sync',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (hasIntegration()) {
      <div class="quick-sync-button" (click)="quickSync()" [class.loading]="isLoading()">
        @if (isLoading()) {
          <div class="loading-spinner"></div>
          <span>Sincronizando...</span>
        } @else {
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.89-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.11-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"
              fill="currentColor"
            />
          </svg>
          <span>Sincronizar</span>
        }
      </div>
    }
  `,
  styles: [
    `
      .quick-sync-button {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        background: rgba(66, 133, 244, 0.1);
        border: 1px solid rgba(66, 133, 244, 0.3);
        border-radius: 6px;
        color: #4285f4;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .quick-sync-button:hover:not(.loading) {
        background: rgba(66, 133, 244, 0.2);
        border-color: rgba(66, 133, 244, 0.5);
      }

      .quick-sync-button.loading {
        opacity: 0.7;
        cursor: not-allowed;
      }

      .loading-spinner {
        width: 12px;
        height: 12px;
        border: 2px solid transparent;
        border-top: 2px solid currentColor;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }

      @keyframes spin {
        0% {
          transform: rotate(0deg);
        }
        100% {
          transform: rotate(360deg);
        }
      }
    `,
  ],
})
export class QuickCalendarSyncComponent implements OnInit, OnDestroy {
  private readonly googleCalendarService = inject(GoogleCalendarService);
  private readonly destroy$ = new Subject<void>();

  public hasIntegration = signal<boolean>(false);
  public isLoading = signal<boolean>(false);

  ngOnInit(): void {
    this.checkIntegration();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private checkIntegration(): void {
    this.googleCalendarService
      .hasActiveIntegration()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (hasIntegration) => {
          this.hasIntegration.set(hasIntegration);
        },
        error: () => {
          this.hasIntegration.set(false);
        },
      });
  }

  public quickSync(): void {
    if (this.isLoading()) return;

    this.isLoading.set(true);

    // Simular sincronización rápida
    setTimeout(() => {
      this.isLoading.set(false);
      // Aquí podrías mostrar una notificación de éxito
    }, 2000);
  }
}
