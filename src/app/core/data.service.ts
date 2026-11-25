
import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';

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

  constructor(private supabase: SupabaseService) {}

  get configured() {
    return this.supabase.configured;
  }

  // CONSULTAR CLIENTES

  async listClients() {
    if (!this.configured) return [];

    const { data, error } = await this.supabase.client
      .from('clients')
      .select('*')
      .order('full_name');

    if (error) throw error;

    return data as ClientRecord[];
  }

  // REGISTRAR CLIENTES

  async saveClient(client: ClientRecord) {
    if (!this.configured) {
      throw new Error('Supabase no está configurado.');
    }

    const { data, error } = await this.supabase.client
      .from('clients')
      .insert(client)
      .select()
      .single();

    if (error) throw error;

    return data as ClientRecord;
  }

  // EDITAR CLIENTES

  async updateClient(client: ClientRecord) {
    if (!this.configured || !client.id) {
      throw new Error('No se puede actualizar el cliente.');
    }

    const { id, ...changes } = client;

    const { data, error } = await this.supabase.client
      .from('clients')
      .update(changes)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return data as ClientRecord;
  }

  // ELIMINAR CLIENTES

  async deleteClient(id: string) {
    if (!this.configured || !id) {
      throw new Error('No se puede eliminar el cliente.');
    }

    const { error } = await this.supabase.client
      .from('clients')
      .delete()
      .eq('id', id)
      .select('id')
      .single();

    if (error) throw error;
  }

  // CONSULTAR PRODUCTOS

  async listProducts() {
    if (!this.configured) return [];

    const { data, error } = await this.supabase.client
      .from('products')
      .select('*')
      .order('name');

    if (error) throw error;

    return data as ProductRecord[];
  }

  // REGISTRAR PRODUCTOS

  async saveProduct(product: ProductRecord) {
    if (!this.configured) {
      throw new Error('Supabase no está configurado.');
    }

    const { data, error } = await this.supabase.client
      .from('products')
      .insert(product)
      .select()
      .single();

    if (error) throw error;

    return data as ProductRecord;
  }

  // EDITAR PRODUCTOS

  async updateProduct(product: ProductRecord) {
    if (!this.configured || !product.id) {
      throw new Error('No se puede actualizar el producto.');
    }

    const { id, ...changes } = product;

    const { data, error } = await this.supabase.client
      .from('products')
      .update(changes)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return data as ProductRecord;
  }

}
