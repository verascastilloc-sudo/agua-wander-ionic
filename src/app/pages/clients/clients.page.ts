
import { Component, OnInit, OnDestroy, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonMenuButton,
  IonSearchbar,
  IonList,
  IonItem,
  IonLabel,
  IonButton,
  IonIcon,
  IonModal,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonNote,
  IonSpinner,
  IonCard,
  IonCardContent,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonRefresher,
  IonRefresherContent,
  IonFab,
  IonFabButton,
  AlertController,
  ActionSheetController,
  ToastController
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';

import {
  personAdd,
  people,
  save,
  close,
  trash,
  create,
  add,
  informationCircle
} from 'ionicons/icons';

import {
  DataService,
  ClientRecord
} from '../../core/data.service';

@Component({
  selector: 'app-clients',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonMenuButton,
    IonSearchbar,
    IonList,
    IonItem,
    IonLabel,
    IonButton,
    IonIcon,
    IonModal,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonNote,
    IonSpinner,
    IonCard,
    IonCardContent,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonRefresher,
    IonRefresherContent,
    IonFab,
    IonFabButton
  ],

  template: `

    <ion-header>
      <ion-toolbar>

        <ion-buttons slot="start">
          <ion-back-button defaultHref="/home">
          </ion-back-button>
        </ion-buttons>

        <ion-title>Clientes</ion-title>

        <ion-buttons slot="end">
          <ion-menu-button menu="main-menu">
          </ion-menu-button>
        </ion-buttons>

      </ion-toolbar>
    </ion-header>

    <ion-content>

      <!-- GESTO PULL TO REFRESH -->

      <ion-refresher
        slot="fixed"
        (ionRefresh)="refresh($event)">

        <ion-refresher-content
          pullingText="Desliza para actualizar"
          refreshingText="Actualizando clientes...">
        </ion-refresher-content>

      </ion-refresher>

      <div class="page-wrap">

        <ion-card class="summary">

          <ion-card-content>

            <ion-icon name="people"></ion-icon>

            <h1>{{ clients.length }}</h1>

            <p>Clientes registrados</p>
            <p>Pendientes de sincronizar: {{ data.pendingIds().length }}</p>

          </ion-card-content>

        </ion-card>

        <ion-note color="warning" *ngIf="data.syncError()">Sincronización pendiente. {{ data.syncError() }}</ion-note>
        <ion-button *ngIf="data.pendingIds().length" expand="block" fill="outline" (click)="retrySync()">Reintentar sincronización</ion-button>
        <ion-searchbar
          [(ngModel)]="query"
          placeholder="Buscar cliente">
        </ion-searchbar>

        <ion-note color="danger" *ngIf="error">
          {{ error }}
        </ion-note>

        <div class="center" *ngIf="loading">
          <ion-spinner></ion-spinner>
        </div>

        <ion-list [inset]="true">

          <!-- GESTO SWIPE -->

          <ion-item-sliding *ngFor="let c of filtered">

            <!-- GESTO LONG PRESS -->

            <ion-item
              (pointerdown)="startPress($event, c)"
              (pointermove)="movePress($event)"
              (pointerup)="cancelPress()"
              (pointercancel)="cancelPress()"
              (pointerleave)="cancelPress()"
              (contextmenu)="$event.preventDefault()">

              <ion-icon
                name="people"
                slot="start"
                color="primary">
              </ion-icon>

              <ion-label>

                <h2>{{ c.full_name }}</h2>
                <ion-note color="warning" *ngIf="c.id && data.pendingIds().includes(c.id)">Pendiente de sincronización</ion-note>

                <p>{{ c.phone || 'Sin teléfono' }}</p>

                <p>{{ c.address || 'Sin dirección' }}</p>

                <p>{{ c.customer_type || 'Hogar' }}</p>

              </ion-label>

            </ion-item>

            <ion-item-options side="end">

              <ion-item-option
                color="primary"
                (click)="editClient(c)">

                <ion-icon
                  slot="top"
                  name="create">
                </ion-icon>

                Editar

              </ion-item-option>

              <ion-item-option
                color="danger"
                (click)="confirmDelete(c)">

                <ion-icon
                  slot="top"
                  name="trash">
                </ion-icon>

                Eliminar

              </ion-item-option>

            </ion-item-options>

          </ion-item-sliding>

        </ion-list>

        <div
          class="empty"
          *ngIf="!loading && filtered.length === 0">

          No hay clientes para mostrar.

        </div>

        <div class="instructions">

          Desliza un cliente hacia la izquierda
          para editarlo o eliminarlo.

          <br><br>

          Mantén presionado un cliente
          para abrir su menú de opciones.

        </div>

      </div>

      <!-- BOTÓN FLOTANTE -->

      <ion-fab
        slot="fixed"
        vertical="bottom"
        horizontal="end">

        <ion-fab-button
          (click)="openForm()"
          aria-label="Nuevo cliente">

          <ion-icon name="add"></ion-icon>

        </ion-fab-button>

      </ion-fab>

      <!-- FORMULARIO -->

      <ion-modal
        [isOpen]="showForm"
        (didDismiss)="showForm = false">

        <ng-template>

          <ion-header>
            <ion-toolbar>

              <ion-title>
                {{ form.id ? 'Editar cliente' : 'Nuevo cliente' }}
              </ion-title>

              <ion-buttons slot="end">

                <ion-button (click)="showForm = false">
                  <ion-icon name="close"></ion-icon>
                </ion-button>

              </ion-buttons>

            </ion-toolbar>
          </ion-header>

          <ion-content class="ion-padding">

            <label>Nombre completo *</label>

            <ion-input
              fill="outline"
              [(ngModel)]="form.full_name"
              placeholder="Nombre del cliente">
            </ion-input>

            <label>Teléfono</label>

            <ion-input
              type="tel"
              fill="outline"
              [(ngModel)]="form.phone"
              placeholder="809-000-0000">
            </ion-input>

            <label>Dirección</label>

            <ion-input
              fill="outline"
              [(ngModel)]="form.address"
              placeholder="Sector, calle y número">
            </ion-input>

            <label>Tipo de cliente</label>

            <ion-select
              fill="outline"
              [(ngModel)]="form.customer_type">

              <ion-select-option value="Hogar">
                Hogar
              </ion-select-option>

              <ion-select-option value="Comercial">
                Comercial
              </ion-select-option>

              <ion-select-option value="Distribuidor">
                Distribuidor
              </ion-select-option>

            </ion-select>

            <ion-button
              expand="block"
              class="ion-margin-top"
              (click)="saveClient()"
              [disabled]="saving || !form.full_name.trim()">

              <ion-icon slot="start" name="save">
              </ion-icon>

              {{ saving ? 'Guardando...' : 'Guardar cliente' }}

            </ion-button>

            <ion-note color="danger">
              {{ error }}
            </ion-note>

          </ion-content>

        </ng-template>

      </ion-modal>

    </ion-content>

  `,

  styles: [`

    .summary {
      background: linear-gradient(135deg,#0759b5,#0c9eea);
      color: white;
      text-align: center;
      margin-bottom: 16px;
      border-radius: 20px;
    }

    .summary ion-icon {
      font-size: 38px;
    }

    .summary h1 {
      font-size: 36px;
      font-weight: 800;
      margin: 8px 0;
    }

    .summary p {
      color: white;
    }

    .center, .empty {
      text-align: center;
      padding: 28px;
      color: #8094aa;
    }

    label {
      display: block;
      font-weight: 700;
      font-size: 13px;
      margin: 17px 0 7px;
      color: #25466d;
    }

    ion-list {
      margin-top: 12px;
      border-radius: 15px;
    }

    ion-item {
      --padding-start: 16px;
      --min-height: 85px;
      user-select: none;
      -webkit-user-select: none;
    }

    .instructions {
      background: #e5f2ff;
      color: #25466d;
      padding: 16px;
      border-radius: 14px;
      font-size: 12px;
      margin-top: 18px;
      margin-bottom: 80px;
    }

    ion-fab-button {
      --background: #0878e8;
    }

  `]

})

export class ClientsPage implements OnInit, OnDestroy {

  clients: ClientRecord[] = [];

  query = '';
  loading = false;
  saving = false;
  showForm = false;
  error = '';

  private pressTimer: ReturnType<typeof setTimeout> | null = null;

  private startX = 0;
  private startY = 0;

  form: ClientRecord = {
    full_name: '',
    phone: '',
    address: '',
    customer_type: 'Hogar'
  };

  constructor(
    public data: DataService,
    private alertController: AlertController,
    private actionSheetController: ActionSheetController,
    private toastController: ToastController
  ) {

    effect(() => {
      if (this.data.syncVersion() > 0) void this.load();
    });
    addIcons({
      personAdd,
      people,
      save,
      close,
      trash,
      create,
      add,
      informationCircle
    });

  }

  get filtered() {

    return this.clients.filter(c =>
      c.full_name.toLowerCase()
        .includes(this.query.toLowerCase()) ||
      (c.phone || '').includes(this.query)
    );

  }

  async ngOnInit() {
    await this.load();
  }

  ngOnDestroy() {
    this.cancelPress();
  }

  ionViewWillLeave() {
    this.cancelPress();
  }

  private errorMessage(e: any): string {
    return e?.message || 'Ocurrió un error.';
  }

  async load() {

    this.loading = true;
    this.error = '';

    try {

      this.clients = await this.data.listClients();

    } catch (e) {

      this.error = this.errorMessage(e);

    } finally {

      this.loading = false;

    }

  }

  // PULL TO REFRESH

  async refresh(event: any) {

    try {

      await this.load();

      if (!this.error) {
        await this.notify('Clientes actualizados');
      }

    } finally {

      await event.target.complete();

    }

  }

  // NUEVO CLIENTE

  openForm() {

    this.form = {
      full_name: '',
      phone: '',
      address: '',
      customer_type: 'Hogar'
    };

    this.error = '';
    this.showForm = true;

  }

  // EDITAR CLIENTE

  editClient(client: ClientRecord) {

    this.form = { ...client };
    this.error = '';
    this.showForm = true;

  }

  async retrySync() {
    await this.data.syncPending();
    await this.load();
  }

  // GUARDAR CLIENTE

  async saveClient() {

    if (this.saving || !this.form.full_name.trim()) return;

    this.saving = true;
    this.error = '';

    try {

      let pending = false;
      if (this.form.id) {
        await this.data.updateClient(this.form);
      } else {
        const saved = await this.data.saveClient(this.form);
        pending = !!saved.id && this.data.pendingIds().includes(saved.id);
      }

      this.showForm = false;

      await this.load();

      await this.notify(pending ? 'Cliente guardado localmente. Pendiente de sincronización.' : 'Cliente guardado correctamente', pending ? 'warning' : 'success');

    } catch (e) {

      this.error = this.errorMessage(e);

    } finally {

      this.saving = false;

    }

  }

  // CONFIRMAR ELIMINACIÓN

  async confirmDelete(client: ClientRecord) {

    const alert = await this.alertController.create({

      header: 'Eliminar cliente',

      message:
        '¿Deseas eliminar permanentemente a ' +
        client.full_name + '?',

      buttons: [

        {
          text: 'Cancelar',
          role: 'cancel'
        },

        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            void this.removeClient(client);
          }
        }

      ]

    });

    await alert.present();

  }

  async removeClient(client: ClientRecord) {

    try {

      if (!client.id) return;

      await this.data.deleteClient(client.id);

      await this.load();

      await this.notify('Cliente eliminado');

    } catch (e) {

      await this.notify(
        this.errorMessage(e),
        'danger'
      );

    }

  }

  // GESTO LONG PRESS

  startPress(event: PointerEvent, client: ClientRecord) {

    this.cancelPress();

    if (!event.isPrimary || event.button !== 0) return;

    this.startX = event.clientX;
    this.startY = event.clientY;

    this.pressTimer = setTimeout(() => {

      this.pressTimer = null;

      void this.openContextMenu(client);

    }, 650);

  }

  movePress(event: PointerEvent) {

    const distance = Math.hypot(
      event.clientX - this.startX,
      event.clientY - this.startY
    );

    if (distance > 10) {

      this.cancelPress();

    }

  }

  cancelPress() {

    if (this.pressTimer !== null) {

      clearTimeout(this.pressTimer);

      this.pressTimer = null;

    }

  }

  // MENÚ CONTEXTUAL

  async openContextMenu(client: ClientRecord) {

    const sheet = await this.actionSheetController.create({

      header: client.full_name,

      buttons: [

        {
          text: 'Ver detalles',
          icon: 'information-circle',
          handler: () => {
            void this.showDetails(client);
          }
        },

        {
          text: 'Editar cliente',
          icon: 'create',
          handler: () => {
            this.editClient(client);
          }
        },

        {
          text: 'Eliminar cliente',
          icon: 'trash',
          role: 'destructive',
          handler: () => {
            void this.confirmDelete(client);
          }
        },

        {
          text: 'Cancelar',
          icon: 'close',
          role: 'cancel'
        }

      ]

    });

    await sheet.present();

  }

  async showDetails(client: ClientRecord) {

    const alert = await this.alertController.create({

      header: client.full_name,

      message:
        'Teléfono: ' + (client.phone || 'No registrado') +
        ' | Dirección: ' + (client.address || 'No registrada') +
        ' | Tipo: ' + (client.customer_type || 'Hogar'),

      buttons: ['Cerrar']

    });

    await alert.present();

  }

  async notify(message: string, color = 'success') {

    const toast = await this.toastController.create({

      message,
      duration: 2200,
      color,
      position: 'bottom'

    });

    await toast.present();

  }

}
