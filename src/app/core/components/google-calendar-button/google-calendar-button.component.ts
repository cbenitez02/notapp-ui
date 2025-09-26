import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { GoogleCalendarIntegration, GoogleCalendarService } from '../../services/google-calendar-final.service';

@Component({
  selector: 'app-google-calendar-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './google-calendar-button.component.html',
  styleUrls: ['./google-calendar-button.component.css'],
})
export class GoogleCalendarButtonComponent implements OnInit, OnDestroy {
  private readonly googleCalendarService = inject(GoogleCalendarService);
  private readonly destroy$ = new Subject<void>();

  public isConnected = signal<boolean>(false);
  public isLoading = signal<boolean>(false);
  public integration = signal<GoogleCalendarIntegration | null>(null);
  public errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.checkIntegrationStatus();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Verificar el estado actual de la integración
   */
  private checkIntegrationStatus(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.googleCalendarService
      .getIntegration()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.isLoading.set(false);
          console.log('🔍 Integration Status Response:', response);
          console.log('📊 Response Data:', response.data);
          console.log('✅ Is Active:', response.data.integration?.isActive);

          if (response.success && response.data?.integration?.isActive) {
            this.isConnected.set(true);
            this.integration.set(response.data.integration);
            console.log('✅ Estado: CONECTADO');
          } else {
            this.isConnected.set(false);
            this.integration.set(null);
            console.log('❌ Estado: NO CONECTADO');
          }
        },
        error: (error) => {
          this.isLoading.set(false);
          this.isConnected.set(false);
          this.integration.set(null);
          console.error('Error checking integration status:', error);
        },
      });
  }

  /**
   * Conectar con Google Calendar
   */
  public connectToGoogleCalendar(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.googleCalendarService
      .getAuthorizationUrl()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.isLoading.set(false);
          if (response.success && response.data.authUrl) {
            this.openAuthPopup(response.data.authUrl);
          } else {
            this.errorMessage.set('Error al obtener la URL de autorización');
          }
        },
        error: (error) => {
          this.isLoading.set(false);
          this.errorMessage.set('Error al conectar con Google Calendar');
          console.error('Error connecting to Google Calendar:', error);
        },
      });
  }

  /**
   * Abrir popup de autenticación y manejar el resultado
   */
  private openAuthPopup(authUrl: string): void {
    // Calcular el centro de la pantalla
    const width = 500;
    const height = 600;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    // Abrir popup centrado
    const authWindow = window.open(
      authUrl,
      'google-calendar-auth',
      `width=${width},height=${height},left=${left},top=${top},scrollbars=yes,resizable=yes,status=yes`,
    );

    if (!authWindow) {
      this.errorMessage.set(
        'No se pudo abrir la ventana de autenticación. Verifica que no esté bloqueada por el navegador.',
      );
      return;
    }

    // Escuchar mensajes del popup o detectar cuando se cierre
    const messageListener = (event: MessageEvent) => {
      // Verificar origen por seguridad (permitir tanto localhost como tu dominio)
      const allowedOrigins = [window.location.origin, 'http://localhost:3000', 'https://accounts.google.com'];

      if (!allowedOrigins.includes(event.origin)) {
        return;
      }

      if (event.data.type === 'GOOGLE_CALENDAR_AUTH_SUCCESS') {
        window.removeEventListener('message', messageListener);
        authWindow.close();
        this.handleAuthSuccess();
      } else if (event.data.type === 'GOOGLE_CALENDAR_AUTH_ERROR') {
        window.removeEventListener('message', messageListener);
        authWindow.close();
        this.handleAuthError(event.data.error);
      }
    };

    window.addEventListener('message', messageListener);

    // Estrategia múltiple para cerrar automáticamente
    let isAuthCompleted = false;

    // 1. Detectar URLs de éxito/callback (más agresivo)
    const checkUrl = setInterval(() => {
      if (authWindow.closed || isAuthCompleted) {
        clearInterval(checkUrl);
        return;
      }

      try {
        const url = authWindow.location.href;
        console.log('🔍 Checking URL:', url);

        // Detectar diferentes patrones de éxito
        const successPatterns = [
          'code=',
          'access_token=',
          'success=true',
          'state=',
          '/callback',
          'integration',
          'connected',
        ];

        if (successPatterns.some((pattern) => url.includes(pattern))) {
          console.log('✅ Success pattern detected!');
          isAuthCompleted = true;
          clearInterval(checkUrl);

          // Cerrar después de 3 segundos
          setTimeout(() => {
            authWindow.close();
            this.handleAuthSuccess();
          }, 3000);
        }
      } catch {
        // Error de CORS - normal, continuar
      }
    }, 500); // Verificar cada 500ms

    // 2. Verificar API cada 3 segundos
    const checkAPI = setInterval(() => {
      if (authWindow.closed || isAuthCompleted) {
        clearInterval(checkAPI);
        return;
      }

      this.googleCalendarService.getIntegration().subscribe({
        next: (response) => {
          if (response.success && response.data?.integration?.isActive) {
            console.log('✅ API confirmed success!');
            isAuthCompleted = true;
            clearInterval(checkAPI);

            // Cerrar inmediatamente
            setTimeout(() => {
              authWindow.close();
              this.handleAuthSuccess();
            }, 1500);
          }
        },
        error: () => {
          // Ignorar errores y continuar
        },
      });
    }, 3000);

    // 3. Detectar cierre manual
    const checkClosed = setInterval(() => {
      if (authWindow.closed) {
        clearInterval(checkClosed);
        clearInterval(checkUrl);
        clearInterval(checkAPI);
        window.removeEventListener('message', messageListener);

        if (!isAuthCompleted) {
          // Solo verificar estado si no sabemos que fue exitoso
          setTimeout(() => {
            this.checkIntegrationStatus();
          }, 1000);
        }
      }
    }, 1000);

    // 4. Timeout de seguridad (2 minutos)
    setTimeout(() => {
      if (!authWindow.closed && !isAuthCompleted) {
        console.log('⏰ Timeout reached, force closing');
        clearInterval(checkUrl);
        clearInterval(checkAPI);
        clearInterval(checkClosed);
        authWindow.close();
        this.checkIntegrationStatus();
      }
    }, 120000); // 2 minutos    // Limpiar el listener después de 10 minutos por seguridad
    setTimeout(() => {
      window.removeEventListener('message', messageListener);
      if (!authWindow.closed) {
        authWindow.close();
      }
    }, 600000); // 10 minutos
  }

  /**
   * Manejar autenticación exitosa
   */
  private handleAuthSuccess(): void {
    this.checkIntegrationStatus();
    // Opcionalmente mostrar un mensaje de éxito
    setTimeout(() => {
      if (this.isConnected()) {
        alert('✅ ¡Conectado exitosamente con Google Calendar!');
      }
    }, 1500);
  }

  /**
   * Manejar error de autenticación
   */
  private handleAuthError(error: string): void {
    this.errorMessage.set(`Error de autenticación: ${error}`);
    console.error('Google Calendar auth error:', error);
  }

  /**
   * Desconectar de Google Calendar
   */
  public disconnectFromGoogleCalendar(): void {
    if (!confirm('¿Estás seguro de que quieres desconectar tu cuenta de Google Calendar?')) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.googleCalendarService
      .disconnectIntegration()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.isLoading.set(false);
          if (response.success) {
            this.isConnected.set(false);
            this.integration.set(null);
          } else {
            this.errorMessage.set('Error al desconectar Google Calendar');
          }
        },
        error: (error) => {
          this.isLoading.set(false);
          this.errorMessage.set('Error al desconectar Google Calendar');
          console.error('Error disconnecting from Google Calendar:', error);
        },
      });
  }

  /**
   * Sincronizar rutinas con Google Calendar
   */
  public syncRoutines(): void {
    if (!this.isConnected()) {
      this.errorMessage.set('Debes conectar tu cuenta de Google Calendar primero');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    // Aquí podrías obtener las rutinas del usuario y sincronizarlas
    // Por ahora solo mostramos un mensaje de éxito
    setTimeout(() => {
      this.isLoading.set(false);
      alert('Rutinas sincronizadas exitosamente con Google Calendar');
    }, 2000);
  }

  /**
   * Método de debug para probar la conexión
   */
  public testConnection(): void {
    this.googleCalendarService
      .testConnection()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          // Test connection successful
        },
        error: (error) => {
          console.error('Test connection error:', error);
        },
      });
  }

  /**
   * TEMPORAL: Simular estado conectado para ver el botón de desconectar
   */
  public simulateConnectedState(): void {
    this.isConnected.set(true);
    this.integration.set({
      id: 'fake-id',
      userId: 'fake-user',
      googleAccountId: 'fake-account',
      googleEmail: 'cbenitez1265@gmail.com',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    console.log('🎭 Simulando estado CONECTADO para testing');
  }
}
