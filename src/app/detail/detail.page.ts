import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { Product, ProductService } from '../services/product.service';

@Component({
  selector: 'app-detail',
  templateUrl: './detail.page.html',
  styleUrls: ['./detail.page.scss'],
  standalone: false,
})
export class DetailPage {
  product: Product | undefined;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  ionViewWillEnter() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.product = this.productService.getById(Number(idParam));
    }
    if (!this.product) {
      this.showToast('Produk tidak ditemukan', 'danger');
      this.router.navigate(['/home']);
    }
  }

  get statusKey(): 'safe' | 'warning' | 'expired' {
    if (!this.product) return 'safe';
    return this.productService.getStatusKey(this.product.expiredDate);
  }

  get statusLabel(): string {
    if (!this.product) return '';
    return this.productService.getStatusLabel(this.product.expiredDate);
  }

  get daysText(): string {
    if (!this.product) return '';
    return this.productService.getDaysText(this.product.expiredDate);
  }

  get daysLeft(): number {
    if (!this.product) return 0;
    return this.productService.getDaysLeft(this.product.expiredDate);
  }

  goToEdit() {
    if (this.product) {
      this.router.navigate(['/add'], { queryParams: { id: this.product.id } });
    }
  }

  async confirmDelete() {
    if (!this.product) return;
    const alert = await this.alertCtrl.create({
      header: 'Hapus Produk',
      message: `Yakin ingin menghapus "${this.product.name}"?`,
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Hapus',
          role: 'destructive',
          handler: () => {
            this.productService.delete(this.product!.id);
            this.showToast('Produk berhasil dihapus', 'danger');
            this.router.navigate(['/home']);
          },
        },
      ],
    });
    await alert.present();
  }

  private async showToast(message: string, color: string = 'success') {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      color,
      position: 'bottom',
    });
    await toast.present();
  }
}
