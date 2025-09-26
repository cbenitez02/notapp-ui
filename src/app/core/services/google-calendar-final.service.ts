import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BaseRequestService } from './base-request.service';

export interface GoogleCalendarIntegration {
  id: string;
  userId: string;
  googleAccountId: string;
  googleEmail: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface GoogleCalendarAuthResponse {
  success: boolean;
  message: string;
  data: {
    authUrl: string;
  };
}

export interface GoogleCalendarIntegrationResponse {
  success: boolean;
  data: {
    integration: GoogleCalendarIntegration | null;
  };
}

export interface CalendarEvent {
  summary: string;
  description?: string;
  start: {
    dateTime: string;
    timeZone: string;
  };
  end: {
    dateTime: string;
    timeZone: string;
  };
  location?: string;
  attendees?: {
    email: string;
    displayName?: string;
  }[];
}

@Injectable({
  providedIn: 'root',
})
export class GoogleCalendarService extends BaseRequestService {
  private readonly baseUrl = environment.googleCalendarApiUrl;

  constructor() {
    super();
  }

  /**
   * Iniciar el proceso de autorización con Google Calendar
   */
  public getAuthorizationUrl(): Observable<GoogleCalendarAuthResponse> {
    return this.get<GoogleCalendarAuthResponse>(`${this.baseUrl}/authorize`);
  }

  /**
   * Obtener la integración actual del usuario con Google Calendar
   */
  public getIntegration(): Observable<GoogleCalendarIntegrationResponse> {
    return this.get<GoogleCalendarIntegrationResponse>(`${this.baseUrl}/integration`);
  }

  /**
   * Desconectar la integración con Google Calendar
   */
  public disconnectIntegration(): Observable<{ success: boolean; message: string }> {
    return this.delete<{ success: boolean; message: string }>(`${this.baseUrl}/integration`);
  }

  /**
   * Obtener los calendarios del usuario
   */
  public getCalendars(): Observable<unknown> {
    return this.get<unknown>(`${this.baseUrl}/calendars`);
  }

  /**
   * Obtener eventos de un calendario específico
   */
  public getEvents(calendarId?: string, timeMin?: string, timeMax?: string, maxResults?: number): Observable<unknown> {
    const params = new URLSearchParams();
    if (timeMin) params.append('timeMin', timeMin);
    if (timeMax) params.append('timeMax', timeMax);
    if (maxResults) params.append('maxResults', maxResults.toString());

    const url = calendarId ? `${this.baseUrl}/events/${calendarId}` : `${this.baseUrl}/events`;

    const queryString = params.toString();
    return this.get<unknown>(queryString ? `${url}?${queryString}` : url);
  }

  /**
   * Crear un evento en Google Calendar
   */
  public createEvent(event: CalendarEvent, calendarId?: string): Observable<unknown> {
    const url = calendarId ? `${this.baseUrl}/events/${calendarId}` : `${this.baseUrl}/events`;

    return this.post<unknown>(url, event);
  }

  /**
   * Sincronizar una rutina con Google Calendar
   */
  public syncRoutineToCalendar(routine: unknown): Observable<unknown> {
    return this.post<unknown>(`${this.baseUrl}/sync-routine`, { routine });
  }

  /**
   * Verificar si el usuario tiene una integración activa
   */
  public hasActiveIntegration(): Observable<boolean> {
    return new Observable((observer) => {
      this.getIntegration().subscribe({
        next: (response) => {
          observer.next(response.success && response.data?.integration?.isActive === true);
          observer.complete();
        },
        error: () => {
          observer.next(false);
          observer.complete();
        },
      });
    });
  }

  /**
   * Abrir la URL de autorización en una nueva ventana
   */
  public openAuthorizationWindow(): void {
    this.getAuthorizationUrl().subscribe({
      next: (response) => {
        if (response.success && response.data.authUrl) {
          // Abrir en una nueva ventana
          const authWindow = window.open(
            response.data.authUrl,
            'google-calendar-auth',
            'width=500,height=600,scrollbars=yes,resizable=yes',
          );

          // Opcional: Escuchar cuando la ventana se cierre
          const checkClosed = setInterval(() => {
            if (authWindow?.closed) {
              clearInterval(checkClosed);
              // Recargar la página o actualizar el estado
              window.location.reload();
            }
          }, 1000);
        }
      },
      error: (error) => {
        console.error('Error al obtener URL de autorización:', error);
      },
    });
  }

  /**
   * Método de debug para verificar que el token se está enviando correctamente
   */
  public testConnection(): Observable<GoogleCalendarIntegrationResponse> {
    return this.getIntegration();
  }
}
