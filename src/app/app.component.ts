import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonApp,
  IonRouterOutlet,
  IonMenu,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonIcon,
  IonLabel,
  IonMenuToggle,
  MenuController
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';

import {
  water,
  homeOutline,
  peopleOutline,
  cubeOutline,
  cartOutline,
  barChartOutline,
  logOutOutline
} from 'ionicons/icons';

import { SupabaseService } from './core/supabase.service';

@Component({
  selector: 'app-root',
  standalone: true,

  imports: [
    RouterLink,
    IonApp,
    IonRouterOutlet,
    IonMenu,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonIcon,
    IonLabel,
    IonMenuToggle
  ],

  template: `
    <ion-app>

      <ion-menu
        contentId="main-content"
        menuId="main-menu"
        type="overlay"
        [disabled]="router.url.startsWith('/login')">

        <ion-header>
          <ion-toolbar>
            <ion-title>Agua Wander</ion-title>
          </ion-toolbar>
        </ion-header>

        <ion-content>

          <div class="menu-header">

            <div class="menu-logo">
              <ion-icon name="water"></ion-icon>
            </div>

            <h2>Agua Wander</h2>

            <p>Pura, Saludable y de Confianza</p>

            <span>Gestión empresarial</span>

          </div>

          <ion-list>

            <ion-menu-toggle autoHide="false">

              <ion-item routerLink="/home" button>
                <ion-icon
                  name="home-outline"
                  slot="start">
                </ion-icon>
                <ion-label>Inicio</ion-label>
              </ion-item>

              <ion-item routerLink="/clients" button>
                <ion-icon
                  name="people-outline"
                  slot="start">
                </ion-icon>
                <ion-label>Clientes</ion-label>
              </ion-item>

              <ion-item routerLink="/inventory" button>
                <ion-icon
                  name="cube-outline"
                  slot="start">
                </ion-icon>
                <ion-label>Inventario</ion-label>
              </ion-item>

            </ion-menu-toggle>

            <div class="menu-section">
              PRÓXIMOS MÓDULOS
            </div>

            <ion-item [disabled]="true">
              <ion-icon
                name="cart-outline"
                slot="start">
              </ion-icon>
              <ion-label>Ventas</ion-label>
            </ion-item>

            <ion-item [disabled]="true">
              <ion-icon
                name="bar-chart-outline"
                slot="start">
              </ion-icon>
              <ion-label>Reportes</ion-label>
            </ion-item>

            <ion-item
              button
              lines="none"
              class="logout"
              (click)="logout()">

              <ion-icon
                name="log-out-outline"
                slot="start"
                color="danger">
              </ion-icon>

              <ion-label color="danger">
                Cerrar sesión
              </ion-label>

            </ion-item>

          </ion-list>

          <div class="menu-footer">
            Agua Wander ERP<br>
            Versión 1.0
          </div>

        </ion-content>

      </ion-menu>

      <ion-router-outlet
        id="main-content">
      </ion-router-outlet>

    </ion-app>
  `,

  styles: [`
    .menu-header {
      background: linear-gradient(
        135deg, #0759b5, #0c9eea
      );
      padding: 28px 15px;
      text-align: center;
      color: white;
    }

    .menu-logo {
      width: 75px;
      height: 75px;
      margin: auto;
      border-radius: 22px;
      background: rgba(255,255,255,.20);
      display: grid;
      place-items: center;
      font-size: 42px;
    }

    .menu-header h2 {
      font-size: 23px;
      font-weight: 800;
      margin: 15px 0 8px;
    }

    .menu-header p {
      font-size: 11px;
      margin-bottom: 12px;
    }

    .menu-header span {
      font-size: 12px;
      opacity: .8;
    }

    ion-list {
      padding: 12px;
      background: transparent;
    }

    ion-item {
      --border-radius: 10px;
      margin-bottom: 6px;
      --color: #12345c;
      --background: transparent;
    }

    ion-item ion-icon {
      color: #0878e8;
    }

    .menu-section {
      font-size: 11px;
      font-weight: 700;
      color: #8094aa;
      padding: 22px 15px 10px;
    }

    .logout {
      margin-top: 20px;
    }

    .menu-footer {
      text-align: center;
      color: #8094aa;
      font-size: 11px;
      padding: 20px;
      line-height: 1.8;
    }
  `]
})

export class AppComponent {

  constructor(
    public router: Router,
    private auth: SupabaseService,
    private menu: MenuController
  ) {

    addIcons({
      water,
      homeOutline,
      peopleOutline,
      cubeOutline,
      cartOutline,
      barChartOutline,
      logOutOutline
    });

  }

  async logout() {

    const { error } = await this.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    await this.menu.close('main-menu');

    await this.router.navigateByUrl('/login', {
      replaceUrl: true
    });

  }

}