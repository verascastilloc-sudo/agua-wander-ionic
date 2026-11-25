
import { Component, OnDestroy, NgZone } from '@angular/core';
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
  IonCard,
  IonCardContent,
  IonRefresher,
  IonRefresherContent,
  IonFab,
  IonFabButton,
  IonSearchbar,
  IonSpinner,
  ActionSheetController,
  AlertController
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';

import {
  cube,
  add,
  save,
  close,
  water,
  warning,
  refresh,
  expand,
  search,
  eye,
  informationCircle,
  ellipsisVertical
} from 'ionicons/icons';

import {
  DataService,
  ProductRecord
} from '../../core/data.service';

@Component({
  selector: 'app-inventory',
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
    IonCard,
    IonCardContent,
    IonRefresher,
    IonRefresherContent,
    IonFab,
    IonFabButton,
    IonSearchbar,
    IonSpinner
  ],

  template: `

    <ion-header>
      <ion-toolbar>

        <ion-buttons slot="start">
          <ion-back-button defaultHref="/home">
          </ion-back-button>
        </ion-buttons>

        <ion-title>Inventario</ion-title>

        <ion-buttons slot="end">
          <ion-menu-button menu="main-menu">
          </ion-menu-button>
        </ion-buttons>

      </ion-toolbar>
    </ion-header>

    <ion-content>

      <!-- PULL TO REFRESH -->

      <ion-refresher
        slot="fixed"
        (ionRefresh)="refreshData($event)">

        <ion-refresher-content
          pullingText="Desliza para actualizar"
          refreshingSpinner="crescent"
          refreshingText="Actualizando inventario...">
        </ion-refresher-content>

      </ion-refresher>

      <div class="page-wrap">

        <div class="banner">

          <ion-icon name="cube"></ion-icon>

          <div>
            <h1>Control de inventario</h1>
            <p>Agua Wander</p>
          </div>

        </div>

        <!-- TARJETAS DE RESUMEN -->

        <div class="summary-grid">

          <ion-card>
            <ion-card-content>

              <ion-icon
                class="summary-icon blue"
                name="cube">
              </ion-icon>

              <h2>{{ products.length }}</h2>

              <p>Productos registrados</p>

            </ion-card-content>
          </ion-card>

          <ion-card>
            <ion-card-content>

              <ion-icon
                class="summary-icon orange"
                name="warning">
              </ion-icon>

              <h2>{{ lowStock }}</h2>

              <p>Productos con stock bajo</p>

            </ion-card-content>
          </ion-card>

        </div>

        <!-- IMAGEN DEL PRODUCTO -->

        <div class="section-title">
          Producto principal
        </div>

        <ion-card class="product-card">

          <ion-card-content>

            <div
              class="image-container"
              (touchstart)="startPinch($event)"
              (touchmove)="movePinch($event)"
              (touchend)="endPinch()"
              (touchcancel)="endPinch()">

              <img
                src="assets/botellon.svg"
                alt="Botellón Agua Wander de cinco galones"
                draggable="false"
                [style.transform]="'scale(' + zoom + ')'">

            </div>

            <h2 class="product-title">
              Botellón de 5 galones
            </h2>

            <p class="instructions">

              <ion-icon name="expand"></ion-icon>

              Utiliza dos dedos para ampliar la imagen.

            </p>

            <p class="zoom-text">

              Zoom: {{ zoom * 100 | number:'1.0-0' }}%

            </p>

            <ion-button
              fill="outline"
              size="small"
              (click)="resetZoom()">

              <ion-icon
                slot="start"
                name="refresh">
              </ion-icon>

              Restablecer imagen

            </ion-button>

          </ion-card-content>

        </ion-card>

        <!-- BUSCADOR -->

        <div class="section-title">
          Productos disponibles
        </div>

        <div class="gesture-help">

          <ion-icon name="information-circle">
          </ion-icon>

          Mantén presionado un producto para
          abrir su menú de opciones.

        </div>

        <ion-searchbar
          [(ngModel)]="query"
          placeholder="Buscar producto"
          animated="true">
        </ion-searchbar>

        <ion-note
          *ngIf="!data.configured"
          color="warning">

          Conecta Supabase para sincronizar el inventario.

        </ion-note>

        <ion-note
          color="danger"
          *ngIf="error">

          {{ error }}

        </ion-note>

        <div
          class="center"
          *ngIf="loading">

          <ion-spinner></ion-spinner>

        </div>

        <!-- LISTA CON LONG PRESS -->

        <ion-list [inset]="true">

          <ion-item
            class="product-item"
            *ngFor="let p of filtered"
            (pointerdown)="startLongPress($event, p)"
            (pointermove)="moveLongPress($event)"
            (pointerup)="cancelLongPress()"
            (pointerleave)="cancelLongPress()"
            (pointercancel)="cancelLongPress()"
            (contextmenu)="$event.preventDefault()">

            <ion-icon
              name="cube"
              slot="start"
              color="primary">
            </ion-icon>

            <ion-label>

              <h2>{{ p.name }}</h2>

              <p>{{ p.category }}</p>

              <p>
                Existencia: {{ p.stock }}
                · Mínimo: {{ p.min_stock }}
              </p>

              <ion-note
                color="danger"
                *ngIf="p.stock <= p.min_stock">

                Stock bajo

              </ion-note>

            </ion-label>

            <ion-note slot="end">

              RD$ {{ p.unit_price | number:'1.2-2' }}

            </ion-note>

            <ion-button
              slot="end"
              fill="clear"
              aria-label="Opciones del producto"
              (pointerdown)="$event.stopPropagation()"
              (click)="openContextMenu(p)">

              <ion-icon
                slot="icon-only"
                name="ellipsis-vertical">
              </ion-icon>

            </ion-button>

          </ion-item>

        </ion-list>

        <div
          class="empty"
          *ngIf="!loading && filtered.length === 0">

          No hay productos disponibles.

        </div>

        <ion-button
          expand="block"
          (click)="openForm()">

          <ion-icon
            slot="start"
            name="add">
          </ion-icon>

          Agregar producto

        </ion-button>

      </div>

      <!-- BOTÓN FLOTANTE -->

      <ion-fab
        slot="fixed"
        vertical="bottom"
        horizontal="end">

        <ion-fab-button
          (click)="openForm()">

          <ion-icon name="add"></ion-icon>

        </ion-fab-button>

      </ion-fab>

      <!-- FORMULARIO -->

      <ion-modal
        [isOpen]="showForm"
        (didDismiss)="showForm=false">

        <ng-template>

          <ion-header>
            <ion-toolbar>

              <ion-title>
                Nuevo producto
              </ion-title>

              <ion-buttons slot="end">

                <ion-button
                  (click)="showForm=false">

                  <ion-icon name="close"></ion-icon>

                </ion-button>

              </ion-buttons>

            </ion-toolbar>
          </ion-header>

          <ion-content class="ion-padding">

            <label>Nombre del producto *</label>

            <ion-input
              fill="outline"
              [(ngModel)]="form.name"
              placeholder="Botellón 5 galones">
            </ion-input>

            <label>Categoría</label>

            <ion-select
              fill="outline"
              [(ngModel)]="form.category">

              <ion-select-option value="Botellones">
                Botellones
              </ion-select-option>

              <ion-select-option value="Tapas">
                Tapas
              </ion-select-option>

              <ion-select-option value="Insumos">
                Insumos
              </ion-select-option>

              <ion-select-option value="Empaques">
                Empaques
              </ion-select-option>

            </ion-select>

            <label>Existencia</label>

            <ion-input
              type="number"
              min="0"
              fill="outline"
              [(ngModel)]="form.stock">
            </ion-input>

            <label>Stock mínimo</label>

            <ion-input
              type="number"
              min="0"
              fill="outline"
              [(ngModel)]="form.min_stock">
            </ion-input>

            <label>Precio unitario (RD$)</label>

            <ion-input
              type="number"
              min="0"
              fill="outline"
              [(ngModel)]="form.unit_price">
            </ion-input>

            <ion-button
              expand="block"
              class="ion-margin-top"
              (click)="save()"
              [disabled]="saving || !form.name.trim()">

              <ion-icon
                slot="start"
                name="save">
              </ion-icon>

              {{ saving ? 'Guardando...' : 'Guardar producto' }}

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

    .page-wrap {
      padding-bottom: 100px;
    }

    .banner {
      background: linear-gradient(
        125deg,
        #0759b5,
        #0c9eea
      );
      color: white;
      border-radius: 20px;
      padding: 22px;
      display: flex;
      align-items: center;
      gap: 18px;
      margin-bottom: 20px;
    }

    .banner ion-icon {
      font-size: 45px;
    }

    .banner h1 {
      margin: 0;
      font-size: 23px;
      font-weight: 800;
    }

    .banner p {
      margin: 5px 0 0;
      opacity: .85;
    }

    .summary-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .summary-grid ion-card {
      background: white;
    }

    .summary-grid h2 {
      font-size: 25px;
      font-weight: 800;
      color: #12345c;
      margin: 8px 0;
    }

    .summary-grid p {
      font-size: 12px;
      color: #7186a4;
    }

    .summary-icon {
      font-size: 28px;
    }

    .blue {
      color: #0878e8;
    }

    .orange {
      color: #f59b27;
    }

    .product-card {
      background: white;
      text-align: center;
    }

    .image-container {
      width: 100%;
      height: 250px;
      overflow: hidden;
      border-radius: 16px;
      background: #eaf5fc;
      display: flex;
      justify-content: center;
      align-items: center;
      touch-action: none;
      user-select: none;
    }

    .image-container img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      transform-origin: center;
      pointer-events: none;
      user-select: none;
      -webkit-user-drag: none;
    }

    .product-title {
      font-size: 18px;
      font-weight: 800;
      color: #12345c;
      margin-top: 15px;
    }

    .instructions {
      font-size: 12px;
      color: #7186a4;
      margin-top: 10px;
    }

    .zoom-text {
      font-size: 14px;
      font-weight: 700;
      color: #0878e8;
      margin: 15px 0;
    }

    .center,
    .empty {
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

    ion-fab-button {
      --background: #0878e8;
    }

    .product-item {
      cursor: pointer;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      touch-action: pan-y;
    }

    .gesture-help {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #e3f1ff;
      color: #0759b5;
      border-radius: 12px;
      padding: 12px;
      margin-bottom: 12px;
      font-size: 12px;
    }

    .gesture-help ion-icon {
      font-size: 22px;
      flex-shrink: 0;
    }

  `]

})

export class InventoryPage implements OnDestroy {

  products: ProductRecord[] = [];

  query = '';
  loading = false;
  saving = false;
  showForm = false;
  error = '';

  zoom = 1;

  private initialDistance = 0;
  private initialZoom = 1;

  // VARIABLES LONG PRESS

  private pressTimer:
    ReturnType<typeof setTimeout> | null = null;

  private startX = 0;
  private startY = 0;
  private menuOpen = false;

  form: ProductRecord = {
    name: '',
    category: 'Botellones',
    stock: 0,
    min_stock: 0,
    unit_price: 0
  };

  constructor(
    public data: DataService,
    private actionSheetCtrl: ActionSheetController,
    private alertCtrl: AlertController,
    private zone: NgZone
  ) {

    addIcons({
      cube,
      add,
      save,
      close,
      water,
      warning,
      refresh,
      expand,
      search,
      eye,
      informationCircle,
      ellipsisVertical
    });

  }

  async ionViewWillEnter() {
    await this.load();
  }

  ionViewWillLeave() {
    this.cancelLongPress();
  }

  ngOnDestroy() {
    this.cancelLongPress();
  }

  // CARGAR INVENTARIO

  async load() {

    if (!this.data.configured) return;

    this.loading = true;
    this.error = '';

    try {

      this.products =
        await this.data.listProducts();

    } catch (e: any) {

      this.error =
        e?.message || 'Error cargando inventario';

    } finally {

      this.loading = false;

    }

  }

  // BUSCAR PRODUCTOS

  get filtered() {

    const text = this.query.toLowerCase();

    return this.products.filter(p =>

      p.name.toLowerCase().includes(text) ||

      p.category.toLowerCase().includes(text)

    );

  }

  // STOCK BAJO

  get lowStock() {

    return this.products.filter(
      p => p.stock <= p.min_stock
    ).length;

  }

  // PULL TO REFRESH

  async refreshData(event: any) {

    try {

      await this.load();

    } finally {

      event.target.complete();

    }

  }

  // ABRIR FORMULARIO

  openForm() {

    this.form = {
      name: '',
      category: 'Botellones',
      stock: 0,
      min_stock: 0,
      unit_price: 0
    };

    this.error = '';
    this.showForm = true;

  }

  // GUARDAR PRODUCTO

  async save() {

    if (this.saving) return;

    this.error = '';

    if (!this.form.name.trim()) {

      this.error = 'Introduce el nombre del producto.';
      return;

    }

    const values = [
      this.form.stock,
      this.form.min_stock,
      this.form.unit_price
    ];

    if (values.some(v =>
      v === null ||
      v === undefined ||
      !Number.isFinite(Number(v)) ||
      Number(v) < 0
    )) {

      this.error = 'Introduce valores numéricos válidos.';
      return;

    }

    this.saving = true;

    try {

      await this.data.saveProduct({

        ...this.form,

        name: this.form.name.trim(),

        stock: Number(this.form.stock),

        min_stock: Number(this.form.min_stock),

        unit_price: Number(this.form.unit_price)

      });

      this.showForm = false;

      await this.load();

    } catch (e: any) {

      this.error =
        e?.message || 'No se pudo guardar el producto';

    } finally {

      this.saving = false;

    }

  }

  // INICIAR LONG PRESS

  startLongPress(
    event: PointerEvent,
    product: ProductRecord
  ) {

    if (!event.isPrimary || event.button !== 0) return;

    this.cancelLongPress();

    this.startX = event.clientX;
    this.startY = event.clientY;

    this.pressTimer = setTimeout(() => {

      this.pressTimer = null;

      this.zone.run(() => {
        void this.openContextMenu(product);
      });

    }, 650);

  }

  // CANCELAR SI EL USUARIO DESLIZA

  moveLongPress(event: PointerEvent) {

    const distance = Math.hypot(
      event.clientX - this.startX,
      event.clientY - this.startY
    );

    if (distance > 10) {

      this.cancelLongPress();

    }

  }

  // CANCELAR PULSACIÓN

  cancelLongPress() {

    if (this.pressTimer !== null) {

      clearTimeout(this.pressTimer);

      this.pressTimer = null;

    }

  }

  // MENÚ CONTEXTUAL

  async openContextMenu(product: ProductRecord) {

    this.cancelLongPress();

    if (this.menuOpen) return;

    this.menuOpen = true;

    try {

      const menu = await this.actionSheetCtrl.create({

        header: product.name,

        subHeader: 'Opciones del producto',

        buttons: [

          {
            text: 'Ver detalles',
            icon: 'eye',
            data: {
              action: 'details'
            }
          },

          {
            text: 'Consultar existencias',
            icon: 'cube',
            data: {
              action: 'stock'
            }
          },

          {
            text: 'Actualizar inventario',
            icon: 'refresh',
            data: {
              action: 'refresh'
            }
          },

          {
            text: 'Cancelar',
            icon: 'close',
            role: 'cancel'
          }

        ]

      });

      await menu.present();

      const result = await menu.onDidDismiss();

      const action = result.data?.action;

      if (action === 'details') {

        await this.showDetails(product);

      } else if (action === 'stock') {

        await this.showStock(product);

      } else if (action === 'refresh') {

        await this.load();

      }

    } catch (e: any) {

      this.error =
        e?.message || 'No se pudo abrir el menú';

    } finally {

      this.menuOpen = false;

    }

  }

  // VER DETALLES DEL PRODUCTO

  async showDetails(product: ProductRecord) {

    const alert = await this.alertCtrl.create({

      header: 'Detalles del producto',

      subHeader: product.name,

      message:
        'Categoría: ' + product.category +
        ' | Existencia: ' + product.stock +
        ' | Stock mínimo: ' + product.min_stock +
        ' | Precio: RD$ ' +
        Number(product.unit_price).toFixed(2),

      buttons: ['Aceptar']

    });

    await alert.present();

    await alert.onDidDismiss();

  }

  // CONSULTAR EXISTENCIAS

  async showStock(product: ProductRecord) {

    const status =
      product.stock <= product.min_stock
        ? 'Stock bajo. Se recomienda reabastecer.'
        : 'Existencias suficientes.';

    const alert = await this.alertCtrl.create({

      header: 'Control de existencias',

      subHeader: product.name,

      message:
        'Disponibles: ' + product.stock +
        ' | Mínimo: ' + product.min_stock +
        ' | ' + status,

      buttons: ['Aceptar']

    });

    await alert.present();

    await alert.onDidDismiss();

  }

  // CALCULAR DISTANCIA ENTRE DOS DEDOS

  private getDistance(touches: TouchList) {

    const x =
      touches[0].clientX -
      touches[1].clientX;

    const y =
      touches[0].clientY -
      touches[1].clientY;

    return Math.hypot(x, y);

  }

  // INICIAR PINCH ZOOM

  startPinch(event: TouchEvent) {

    if (event.touches.length === 2) {

      this.initialDistance =
        this.getDistance(event.touches);

      this.initialZoom = this.zoom;

    }

  }

  // AMPLIAR O REDUCIR IMAGEN

  movePinch(event: TouchEvent) {

    if (
      event.touches.length === 2 &&
      this.initialDistance > 0
    ) {

      const distance =
        this.getDistance(event.touches);

      const scale =
        distance / this.initialDistance;

      this.zoom = Math.min(
        4,
        Math.max(
          1,
          this.initialZoom * scale
        )
      );

    }

  }

  // FINALIZAR PINCH

  endPinch() {

    this.initialDistance = 0;
    this.initialZoom = this.zoom;

  }

  // RESTABLECER IMAGEN

  resetZoom() {

    this.zoom = 1;
    this.initialZoom = 1;
    this.initialDistance = 0;

  }

}
