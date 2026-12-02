
import { Injectable, signal, NgZone } from '@angular/core';
import { Network } from '@capacitor/network';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class NetworkService {

  readonly connected = signal<boolean | null>(null);
  readonly connectionType = signal<string>('unknown');

  private checking = false;
  private revision = 0;

  constructor(private zone: NgZone) {
    void this.initializeNetwork();
  }

  private async initializeNetwork(): Promise<void> {

    // Detectar cambios mediante Capacitor
    try {
      await Network.addListener(
        'networkStatusChange',
        (status) => {
          this.connectionType.set(status.connectionType);

          if (!status.connected) {
            this.markOffline();
          } else {
            void this.checkConnection();
          }
        }
      );
    } catch (error) {
      console.error('Error en Capacitor Network:', error);
    }

    // Detectar cambios mediante el navegador
    window.addEventListener('online', () => {
      void this.checkConnection();
    });

    window.addEventListener('offline', () => {
      this.markOffline();
    });

    // Comprobar la conexión cada 5 segundos
    setInterval(() => {
      void this.checkConnection();
    }, 5000);

    // Comprobación inicial
    await this.checkConnection();
  }

  private markOffline(): void {
    this.revision++;

    this.zone.run(() => {
      this.connected.set(false);
      this.connectionType.set('none');
    });
  }

  async checkConnection(): Promise<void> {

    if (this.checking) return;

    this.checking = true;

    const currentRevision = this.revision;
    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 4000);

    try {

      const status = await Network.getStatus();

      if (!status.connected || !navigator.onLine) {
        this.markOffline();
        return;
      }

      // Comprobar acceso real a Supabase
      const response = await fetch(
        `${environment.supabaseUrl}/auth/v1/health`,
        {
          method: 'GET',
          headers: {
            apikey: environment.supabaseAnonKey
          },
          cache: 'no-store',
          signal: controller.signal
        }
      );

      if (currentRevision !== this.revision) return;

      this.zone.run(() => {
        this.connected.set(response.ok);
        this.connectionType.set(status.connectionType);
      });

    } catch (error) {

      if (currentRevision === this.revision) {
        this.zone.run(() => {
          this.connected.set(false);
        });
      }

    } finally {

      clearTimeout(timeout);
      this.checking = false;

    }
  }
}
