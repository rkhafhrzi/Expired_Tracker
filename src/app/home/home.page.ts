import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';

import { ProductService, Product } from '../services/product.service';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  activeFilter: string = 'all';
  userName: string = '';

  constructor(
    private router: Router,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController,
    private productService: ProductService,
    private notificationService: NotificationService
  ) { }

  // ionViewWillEnter dipanggil setiap kali halaman ditampilkan (lebih baik dari ngOnInit untuk Ionic)
  ionViewWillEnter(): void {
    this.userName = 'Guest';
    this.loadProducts();
  }

  loadProducts(): void {
    this.products = this.productService.getAll();
    this.applyFilter(this.activeFilter);
    this.notificationService.scheduleAll();
  }

  applyFilter(filter: string): void {
    this.activeFilter = filter;

    const filtered =
      filter === 'all'
        ? [...this.products]
        : this.products.filter(
          (p) => this.productService.getStatusKey(p.expiredDate) === filter
        );

    // Urutkan: expired → warning → safe
    const order: Record<string, number> = { expired: 0, warning: 1, safe: 2 };
    this.filteredProducts = filtered.sort(
      (a, b) =>
        order[this.productService.getStatusKey(a.expiredDate)] -
        order[this.productService.getStatusKey(b.expiredDate)]
    );
  }

  getStatusKey(date: string): string {
    return this.productService.getStatusKey(date);
  }

  getStatusLabel(date: string): string {
    return this.productService.getStatusLabel(date);
  }

  getStatusColor(date: string): string {
    return this.productService.getStatusColor(date);
  }

  getDaysText(date: string): string {
    return this.productService.getDaysText(date);
  }

  getCountByStatus(key: string): number {
    return this.products.filter(
      (p) => this.productService.getStatusKey(p.expiredDate) === key
    ).length;
  }

  goToAdd(): void {
    this.router.navigate(['/add']);
  }

  goToEdit(id: number, event: Event): void {
    event.stopPropagation();
    this.router.navigate(['/add'], { queryParams: { id } });
  }

  async confirmDelete(product: Product, event: Event): Promise<void> {
    event.stopPropagation();
    const alert = await this.alertCtrl.create({
      header: 'Hapus Produk',
      message: `Yakin ingin menghapus "${product.name}"?`,
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Hapus',
          role: 'destructive',
          handler: () => {
            this.productService.delete(product.id);
            this.loadProducts();
            this.showToast('Produk berhasil dihapus', 'danger');
          },
        },
      ],
    });
    await alert.present();
  }

  private async showToast(message: string, color: string = 'success'): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      color,
      position: 'bottom',
    });
    await toast.present();
  }
}