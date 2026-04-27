import { Injectable } from '@angular/core';

export interface Product {
  id: number;
  name: string;
  expiredDate: string;
  category: string;
  icon: string;
  notes: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  constructor() {}

  private get STORAGE_KEY(): string {
    return 'products_guest';
  }

  getAll(): Product[] {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  getById(id: number): Product | undefined {
    return this.getAll().find((p) => p.id === id);
  }

  add(product: Omit<Product, 'id'>): void {
    const products = this.getAll();
    const newProduct: Product = { id: Date.now(), ...product };
    products.push(newProduct);
    this.saveAll(products);
  }

  update(id: number, updated: Omit<Product, 'id'>): void {
    const products = this.getAll();
    const idx = products.findIndex((p) => p.id === id);
    if (idx !== -1) {
      products[idx] = { id, ...updated };
      this.saveAll(products);
    }
  }

  delete(id: number): void {
    const products = this.getAll().filter((p) => p.id !== id);
    this.saveAll(products);
  }

  private saveAll(products: Product[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(products));
  }

  getDaysLeft(dateStr: string): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(dateStr);
    exp.setHours(0, 0, 0, 0);
    return Math.round((exp.getTime() - today.getTime()) / (1000 * 3600 * 24));
  }

  getStatusKey(dateStr: string): 'safe' | 'warning' | 'expired' {
    const diff = this.getDaysLeft(dateStr);
    if (diff < 0) return 'expired';
    if (diff <= 30) return 'warning';
    return 'safe';
  }

  getStatusLabel(dateStr: string): string {
    const key = this.getStatusKey(dateStr);
    if (key === 'expired') return 'Expired';
    if (key === 'warning') return 'Mendekati Expired';
    return 'Aman';
  }

  getStatusColor(dateStr: string): string {
    const key = this.getStatusKey(dateStr);
    if (key === 'expired') return 'danger';
    if (key === 'warning') return 'warning';
    return 'success';
  }

  getDaysText(dateStr: string): string {
    const diff = this.getDaysLeft(dateStr);
    if (diff < 0) return `Sudah expired ${Math.abs(diff)} hari lalu`;
    if (diff === 0) return 'Expired hari ini!';
    return `${diff} hari lagi`;
  }
}
