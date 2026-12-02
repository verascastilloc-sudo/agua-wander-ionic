
import { Injectable, effect, signal } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { StorageService } from './storage.service';
import { NetworkService } from './network.service';

export interface ClientRecord {
  id?: string;
  full_name: string;
  phone?: string;
  address?: string;
  customer_type?: string;
  notes?: string;
}

export interface ProductRecord {
  id?: string;
  name: string;
  category: string;
  stock: number;
  min_stock: number;
  unit_price: number;
}

@Injectable({ providedIn: 'root' })
export class DataService {

  readonly pendingIds = signal<string[]>([]);
  readonly syncVersion = signal(0);
  readonly syncError = signal('');

  private syncing = false;

  constructor(
    private supabase: SupabaseService,
    private storage: StorageService,
    private network: NetworkService
  ) {

    effect(() => {
      if (this.network.connected() === true) {
        void this.syncPending();
      }
    });

    this.supabase.client.auth.onAuthStateChange(() => {

      this.pendingIds.set([]);

      setTimeout(() => {
        if (this.network.connected() === true) {
          void this.syncPending();
        }
      }, 0);

    });
  }

  get configured() {
    return this.supabase.configured;
  }

  // IDENTIFICAR AL USUARIO

  private async getUserKey(key: string): Promise<string> {

    const { data, error } = await this.supabase.getSession();

    if (error || !data.session?.user.id) {
      throw new Error(
        'No hay una sesión de usuario disponible.'
      );
    }

    return `agua_wander_${data.session.user.id}_${key}`;
  }

  // RECUPERAR REGISTROS PENDIENTES

  private async pending(
    prefix: string
  ): Promise<ClientRecord[]> {

    const keys = (await this.storage.keys())
      .filter(k => k.startsWith(prefix));

    const rows = await Promise.all(
      keys.map(k => this.storage.get<ClientRecord>(k))
    );

    return rows.filter(
      (r): r is ClientRecord => r !== null
    );
  }

  // CONSULTAR CLIENTES

  async listClients(): Promise<ClientRecord[]> {

    if (!this.configured) return [];

    const key = await this.getUserKey('clients');
    const prefix = key + '_pending_';

    let rows = await this.storage.get<ClientRecord[]>(key);

    if (this.network.connected() !== false) {

      const { data, error } = await this.supabase.client
        .from('clients')
        .select('*')
        .order('full_name');

      if (error) throw error;

      rows = data as ClientRecord[];

      await this.storage.set(key, rows);
    }

    const queued = await this.pending(prefix);

    this.pendingIds.set(
      queued.map(r => r.id!)
    );

    if (!rows && !queued.length) {
      throw new Error(
        'No hay una copia local de clientes.'
      );
    }

    const merged = new Map(
      (rows ?? []).map(r => [r.id, r])
    );

    queued.forEach(r => merged.set(r.id, r));

    return [...merged.values()].sort(
      (a, b) => a.full_name.localeCompare(b.full_name)
    );
  }

  // REGISTRAR CLIENTES ONLINE Y OFFLINE

  async saveClient(
    client: ClientRecord
  ): Promise<ClientRecord> {

    if (!this.configured) {
      throw new Error('Supabase no está configurado.');
    }

    const key = await this.getUserKey('clients');

    const row = {
      ...client,
      id: crypto.randomUUID()
    };

    await this.storage.set(
      key + '_pending_' + row.id,
      row
    );

    this.pendingIds.update(
      ids => [...new Set([...ids, row.id])]
    );

    if (this.network.connected() === true) {
      await this.syncPending();
    }

    return row;
  }

  // SINCRONIZACIÓN AUTOMÁTICA

  async syncPending(): Promise<void> {

    if (
      this.syncing ||
      !this.configured ||
      this.network.connected() !== true
    ) {
      return;
    }

    this.syncing = true;
    this.syncError.set('');

    try {

      const key = await this.getUserKey('clients');
      const prefix = key + '_pending_';

      for (const row of await this.pending(prefix)) {

        if (
          this.network.connected() !== true ||
          await this.getUserKey('clients') !== key
        ) {
          break;
        }

        // Evitar duplicados mediante el UUID

        const { error } = await this.supabase.client
          .from('clients')
          .upsert(row, {
            onConflict: 'id',
            ignoreDuplicates: true
          });

        if (error) throw error;

        const cached =
          await this.storage.get<ClientRecord[]>(key) ?? [];

        await this.storage.set(key, [
          ...cached.filter(c => c.id !== row.id),
          row
        ]);

        await this.storage.remove(prefix + row.id);

        this.syncVersion.update(v => v + 1);
      }

      if (await this.getUserKey('clients') === key) {

        this.pendingIds.set(
          (await this.pending(prefix)).map(r => r.id!)
        );
      }

    } catch (e: any) {

      this.syncError.set(
        e?.message || 'Sincronización pendiente.'
      );

    } finally {

      this.syncing = false;

    }
  }

  // VALIDAR CONEXIÓN PARA MODIFICACIONES

  private requireOnline(id?: string) {

    if (
      !this.configured ||
      !id ||
      this.network.connected() !== true ||
      this.pendingIds().includes(id)
    ) {

      throw new Error(
        'Esta operación requiere conexión y un registro sincronizado.'
      );

    }
  }

  // ACTUALIZAR CLIENTES

  async updateClient(client: ClientRecord) {

    this.requireOnline(client.id);

    const { id, ...changes } = client;

    const { data, error } = await this.supabase.client
      .from('clients')
      .update(changes)
      .eq('id', id!)
      .select()
      .single();

    if (error) throw error;

    return data as ClientRecord;
  }

  // ELIMINAR CLIENTES

  async deleteClient(id: string) {

    this.requireOnline(id);

    const { error } = await this.supabase.client
      .from('clients')
      .delete()
      .eq('id', id)
      .select('id')
      .single();

    if (error) throw error;
  }

  // CONSULTAR INVENTARIO ONLINE Y OFFLINE

  async listProducts(): Promise<ProductRecord[]> {

    if (!this.configured) return [];

    const key = await this.getUserKey('products');

    // Recuperar productos almacenados localmente

    const cached =
      await this.storage.get<ProductRecord[]>(key);

    // Si no hay conexión, utilizar la copia local

    if (this.network.connected() === false) {

      console.log(
        'Inventario: utilizando datos locales.'
      );

      if (cached === null) {

        throw new Error(
          'No hay una copia local del inventario.'
        );

      }

      return cached;
    }

    try {

      // Consultar productos en Supabase

      const { data, error } = await this.supabase.client
        .from('products')
        .select('*')
        .order('name');

      if (error) throw error;

      const products = data as ProductRecord[];

      // Guardar una copia para trabajar sin Internet

      await this.storage.set(key, products);

      console.log(
        'Inventario guardado localmente:',
        products.length
      );

      return products;

    } catch (error) {

      console.warn(
        'No se pudo consultar Supabase:',
        error
      );

      // Recuperar inventario si falla la conexión

      if (cached !== null) {

        console.log(
          'Inventario recuperado:',
          cached.length
        );

        return cached;

      }

      throw error;
    }
  }

  // REGISTRAR PRODUCTOS

  async saveProduct(product: ProductRecord) {

    if (
      !this.configured ||
      this.network.connected() !== true
    ) {

      throw new Error('Se requiere conexión.');

    }

    const { data, error } = await this.supabase.client
      .from('products')
      .insert(product)
      .select()
      .single();

    if (error) throw error;

    return data as ProductRecord;
  }

  // ACTUALIZAR PRODUCTOS

  async updateProduct(product: ProductRecord) {

    this.requireOnline(product.id);

    const { id, ...changes } = product;

    const { data, error } = await this.supabase.client
      .from('products')
      .update(changes)
      .eq('id', id!)
      .select()
      .single();

    if (error) throw error;

    return data as ProductRecord;
  }
}
