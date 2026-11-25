
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  IonCard,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonTabBar,
  IonTabButton,
  IonLabel,
  IonMenuButton,
  IonRefresher,
  IonRefresherContent
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';

import {
  water,
  people,
  cube,
  cart,
  barChart,
  personAdd,
  arrowForward,
  statsChart,
  logOut
} from 'ionicons/icons';

import { SupabaseService } from '../../core/supabase.service';

@Component({
  selector: 'app-home',
  standalone: true,

  imports: [
    CommonModule,
    RouterLink,
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonCard,
    IonCardContent,
    IonGrid,
    IonRow,
    IonCol,
    IonTabBar,
    IonTabButton,
    IonLabel,
    IonMenuButton,
    IonRefresher,
    IonRefresherContent
  ],

  template: `

    <ion-header>
      <ion-toolbar>

        <ion-buttons slot="start">
          <ion-menu-button
            menu="main-menu"
            [autoHide]="false">
          </ion-menu-button>
        </ion-buttons>

        <ion-title>
          <span class="aw-brand">
            <span class="aw-drop">
              <ion-icon name="water"></ion-icon>
            </span>
            Agua Wander
          </span>
        </ion-title>

        <ion-buttons slot="end">
          <ion-button
            (click)="logout()"
            aria-label="Cerrar sesión">

            <ion-icon name="log-out"></ion-icon>

          </ion-button>
        </ion-buttons>

      </ion-toolbar>
    </ion-header>

    <ion-content>

      <!-- GESTO PULL-TO-REFRESH -->

      <ion-refresher
        slot="fixed"
        (ionRefresh)="actualizarPantalla($event)">

        <ion-refresher-content
          pullingText="Desliza para actualizar"
          refreshingSpinner="crescent"
          refreshingText="Actualizando datos...">

        </ion-refresher-content>

      </ion-refresher>

      <div class="page-wrap">

        <!-- BIENVENIDA -->

        <div class="welcome">

          <div>

            <div class="eyebrow">
              PANEL DE CONTROL
            </div>

            <h1>¡Bienvenido!</h1>

            <p>
              Resumen de las operaciones de Agua Wander
            </p>

          </div>

          <div class="water-mark">
            <ion-icon name="water"></ion-icon>
          </div>

        </div>

        <!-- INDICADORES DEL NEGOCIO -->

        <div class="section-title">
          Resumen del negocio
        </div>

        <ion-grid class="stats">

          <ion-row>

            <!-- VENTAS -->

            <ion-col size="6">

              <ion-card>

                <ion-card-content>

                  <div class="stat-icon blue">
                    <ion-icon name="cart"></ion-icon>
                  </div>

                  <div class="stat-label">
                    Ventas del mes
                  </div>

                  <div class="stat-value">

                    {{ conectado
                      ? ('RD$ ' + (totalVentas | number:'1.2-2'))
                      : '—' }}

                  </div>

                  <small>Pedidos entregados</small>

                </ion-card-content>

              </ion-card>

            </ion-col>

            <!-- PRODUCTOS -->

            <ion-col size="6">

              <ion-card>

                <ion-card-content>

                  <div class="stat-icon cyan">
                    <ion-icon name="cube"></ion-icon>
                  </div>

                  <div class="stat-label">
                    Productos
                  </div>

                  <div class="stat-value">
                    {{ conectado ? totalProductos : '—' }}
                  </div>

                  <small>En inventario</small>

                </ion-card-content>

              </ion-card>

            </ion-col>

            <!-- CLIENTES -->

            <ion-col size="6">

              <ion-card>

                <ion-card-content>

                  <div class="stat-icon teal">
                    <ion-icon name="people"></ion-icon>
                  </div>

                  <div class="stat-label">
                    Clientes
                  </div>

                  <div class="stat-value">
                    {{ conectado ? totalClientes : '—' }}
                  </div>

                  <small>Registrados</small>

                </ion-card-content>

              </ion-card>

            </ion-col>

            <!-- PEDIDOS -->

            <ion-col size="6">

              <ion-card>

                <ion-card-content>

                  <div class="stat-icon orange">
                    <ion-icon name="bar-chart"></ion-icon>
                  </div>

                  <div class="stat-label">
                    Pedidos
                  </div>

                  <div class="stat-value">
                    {{ conectado ? totalPedidos : '—' }}
                  </div>

                  <small>Este mes</small>

                </ion-card-content>

              </ion-card>

            </ion-col>

          </ion-row>

        </ion-grid>

        <!-- ACCESOS RAPIDOS -->

        <div class="section-title">
          Accesos rápidos
        </div>

        <div class="quick-grid">

          <a routerLink="/clients" class="quick">

            <span class="quick-icon">
              <ion-icon name="person-add"></ion-icon>
            </span>

            <b>Registrar cliente</b>

            <ion-icon
              class="go"
              name="arrow-forward">
            </ion-icon>

          </a>

          <a routerLink="/inventory" class="quick">

            <span class="quick-icon green">
              <ion-icon name="cube"></ion-icon>
            </span>

            <b>Ver inventario</b>

            <ion-icon
              class="go"
              name="arrow-forward">
            </ion-icon>

          </a>

        </div>

        <!-- ESTADO DEL SISTEMA -->

        <div class="section-title">
          Estado del sistema
        </div>

        <ion-card>

          <ion-card-content class="status">

            <span
              class="dot"
              [class.offline]="!conectado">
            </span>

            <div>

              <b>

                {{
                  conectado
                    ? 'Conectado a Supabase'
                    : 'Sin conexión confirmada'
                }}

              </b>

              <p>

                {{
                  conectado
                    ? 'Datos actualizados desde la nube.'
                    : error || 'Verificando conexión...'
                }}

              </p>

            </div>

          </ion-card-content>

        </ion-card>

        <!-- BOTON ACTUALIZAR -->

        <ion-button
          expand="block"
          fill="outline"
          class="refresh-button"
          [disabled]="cargando"
          (click)="cargarDatos()">

          {{ cargando
            ? 'Actualizando...'
            : 'Actualizar datos' }}

        </ion-button>

      </div>

    </ion-content>

    <!-- MENU INFERIOR -->

    <ion-tab-bar slot="bottom">

      <ion-tab-button
        tab="home"
        [selected]="true">

        <ion-icon name="water"></ion-icon>

        <ion-label>Inicio</ion-label>

      </ion-tab-button>

      <ion-tab-button routerLink="/clients">

        <ion-icon name="people"></ion-icon>

        <ion-label>Clientes</ion-label>

      </ion-tab-button>

      <ion-tab-button routerLink="/inventory">

        <ion-icon name="cube"></ion-icon>

        <ion-label>Inventario</ion-label>

      </ion-tab-button>

      <ion-tab-button [disabled]="true">

        <ion-icon name="cart"></ion-icon>

        <ion-label>Ventas</ion-label>

      </ion-tab-button>

      <ion-tab-button [disabled]="true">

        <ion-icon name="bar-chart"></ion-icon>

        <ion-label>Reportes</ion-label>

      </ion-tab-button>

    </ion-tab-bar>

  `,

  styles: [`

    .welcome {
      background: linear-gradient(125deg, #0759b5, #0c9eea);
      color: white;
      border-radius: 20px;
      padding: 22px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 9px 22px #0878e833;
    }

    .eyebrow {
      font-size: 10px;
      letter-spacing: 1.5px;
      opacity: .8;
      font-weight: 800;
    }

    h1 {
      font-size: 26px;
      margin: 7px 0;
      font-weight: 800;
    }

    p {
      margin: 0;
      opacity: .85;
      font-size: 12px;
    }

    .water-mark {
      font-size: 56px;
      opacity: .25;
    }

    .stats ion-card {
      height: 100%;
      border: 1px solid #e6eef7;
    }

    .stat-icon {
      width: 38px;
      height: 38px;
      border-radius: 12px;
      display: grid;
      place-items: center;
      color: white;
      font-size: 20px;
      margin-bottom: 10px;
    }

    .blue {
      background: #0878e8;
    }

    .cyan {
      background: #13a9dc;
    }

    .teal {
      background: #0ba58d;
    }

    .orange {
      background: #f59b27;
    }

    .stat-label {
      font-size: 11px;
      color: #7186a4;
    }

    .stat-value {
      font-size: 20px;
      font-weight: 800;
      color: #12345c;
      margin: 3px 0;
    }

    .stats small {
      font-size: 10px;
      color: #8496ad;
    }

    .quick-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .quick {
      display: flex;
      align-items: center;
      gap: 9px;
      background: #fff;
      padding: 13px;
      border-radius: 15px;
      text-decoration: none;
      color: #12345c;
      box-shadow: 0 4px 16px #1244770c;
      font-size: 11px;
    }

    .quick-icon {
      background: #e5f2ff;
      color: #0878e8;
      width: 34px;
      height: 34px;
      display: grid;
      place-items: center;
      border-radius: 11px;
      font-size: 18px;
      flex-shrink: 0;
    }

    .quick-icon.green {
      background: #e2f8ef;
      color: #0ba777;
    }

    .go {
      margin-left: auto;
      color: #8aa0ba;
    }

    .status {
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }

    .status p {
      color: #7186a4;
      margin-top: 4px;
      line-height: 1.4;
    }

    .dot {
      width: 9px;
      height: 9px;
      background: #16b981;
      border-radius: 50%;
      margin-top: 4px;
      flex-shrink: 0;
    }

    .dot.offline {
      background: #f59b27;
    }

    .refresh-button {
      margin-top: 15px;
      margin-bottom: 15px;
    }

    ion-menu-button {
      --color: white;
    }

  `]
})

export class HomePage {

  totalClientes = 0;
  totalProductos = 0;
  totalPedidos = 0;
  totalVentas = 0;

  conectado = false;
  cargando = false;
  error = '';

  constructor(
    private auth: SupabaseService,
    private router: Router
  ) {

    addIcons({
      water,
      people,
      cube,
      cart,
      barChart,
      personAdd,
      arrowForward,
      statsChart,
      logOut
    });

  }

  // CARGAR DATOS AL ENTRAR

  async ionViewWillEnter() {

    await this.cargarDatos();

  }

  // CONSULTAR BASE DE DATOS

  async cargarDatos() {

    if (this.cargando) return;

    this.cargando = true;
    this.error = '';

    try {

      if (!this.auth.configured) {

        throw new Error(
          'Supabase no está configurado.'
        );

      }

      const supabase = this.auth.client;

      const inicioMes = new Date();

      inicioMes.setDate(1);
      inicioMes.setHours(0, 0, 0, 0);

      const finMes = new Date(inicioMes);

      finMes.setMonth(finMes.getMonth() + 1);

      const [clientes, productos, pedidos] =
        await Promise.all([

          supabase
            .from('clients')
            .select('id', {
              count: 'exact',
              head: true
            }),

          supabase
            .from('products')
            .select('id', {
              count: 'exact',
              head: true
            }),

          supabase
            .from('orders')
            .select('id', {
              count: 'exact',
              head: true
            })
            .gte('order_date', inicioMes.toISOString())
            .lt('order_date', finMes.toISOString())

        ]);

      if (clientes.error) throw clientes.error;

      if (productos.error) throw productos.error;

      if (pedidos.error) throw pedidos.error;

      let ventas = 0;
      let desde = 0;

      const limite = 500;

      while (true) {

        const { data, error } = await supabase

          .from('orders')

          .select('id, total')

          .eq('status', 'entregado')

          .gte(
            'order_date',
            inicioMes.toISOString()
          )

          .lt(
            'order_date',
            finMes.toISOString()
          )

          .order('id')

          .range(
            desde,
            desde + limite - 1
          );

        if (error) throw error;

        const registros = data ?? [];

        ventas += registros.reduce(

          (suma, pedido) =>
            suma + Number(pedido.total),

          0

        );

        if (registros.length < limite) break;

        desde += limite;

      }

      this.totalClientes = clientes.count ?? 0;

      this.totalProductos = productos.count ?? 0;

      this.totalPedidos = pedidos.count ?? 0;

      this.totalVentas = ventas;

      this.conectado = true;

    } catch (e) {

      this.conectado = false;

      this.error =
        e instanceof Error
          ? e.message
          : 'Error al consultar la base de datos.';

      console.error(
        'Error en Agua Wander:',
        e
      );

    } finally {

      this.cargando = false;

    }

  }

  // GESTO PULL-TO-REFRESH

  async actualizarPantalla(event: CustomEvent) {

    try {

      await this.cargarDatos();

    } finally {

      await event.detail.complete();

    }

  }

  // CERRAR SESION

  async logout() {

    const { error } = await this.auth.signOut();

    if (error) {

      this.error = error.message;

      this.conectado = false;

      return;

    }

    await this.router.navigateByUrl('/login', {

      replaceUrl: true

    });

  }

}
