
import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  private readonly storage: Promise<Storage>;

  constructor() {
    const database = new Storage({
      name: 'agua_wander_offline'
    });

    this.storage = database.create();
  }

  // Guardar información localmente
  async set<T>(key: string, value: T): Promise<void> {
    const db = await this.storage;
    await db.set(key, value);
  }

  // Recuperar información almacenada
  async get<T>(key: string): Promise<T | null> {
    const db = await this.storage;
    const value = await db.get(key);

    return value ?? null;
  }

  // Eliminar un registro local
  async remove(key: string): Promise<void> {
    const db = await this.storage;
    await db.remove(key);
  }

  // Consultar las claves almacenadas
  async keys(): Promise<string[]> {
    const db = await this.storage;
    return db.keys();
  }
}
