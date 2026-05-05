import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';

import { ProductService } from '../services/product.service';

@Component({
  selector: 'app-add',
  templateUrl: 'add.page.html',
  styleUrls: ['add.page.scss'],
  standalone: false,
})
export class AddPage implements OnInit {
  isEdit: boolean = false;
  editId: number | null = null;
  minDate: string = '';

  product = {
    name: '',
    expiredDate: '',
    category: 'Makanan & Minuman',
    icon: '🍼',
    notes: '',
  };

  categories = [
    { label: 'Makanan & Minuman', icon: '🍼' },
    { label: 'Obat & Suplemen', icon: '💊' },
    { label: 'Kosmetik & Perawatan', icon: '🧴' },
    { label: 'Produk Rumah Tangga', icon: '🧹' },
    { label: 'Lainnya', icon: '📦' },
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private toastCtrl: ToastController,
    private productService: ProductService
  ) { }

  ngOnInit(): void {
    this.minDate = new Date().toISOString().split('T')[0];

    this.route.queryParams.subscribe((params) => {
      if (params['id']) {
        this.isEdit = true;
        this.editId = +params['id'];
        this.loadExistingProduct(this.editId);
      }
    });
  }

  private loadExistingProduct(id: number): void {
    const found = this.productService.getById(id);
    if (found) {
      this.product = {
        name: found.name,
        expiredDate: found.expiredDate,
        category: found.category,
        icon: found.icon,
        notes: found.notes || '',
      };
    }
  }

  selectCategory(cat: { label: string; icon: string }): void {
    this.product.category = cat.label;
    this.product.icon = cat.icon;
  }

  onCategoryChange(): void {
    const cat = this.categories.find((c) => c.label === this.product.category);
    if (cat) {
      this.product.icon = cat.icon;
    }
  }

  async save(): Promise<void> {
    if (!this.product.name.trim()) {
      await this.showToast('Nama produk tidak boleh kosong!', 'warning');
      return;
    }
    if (!this.product.expiredDate) {
      await this.showToast('Tanggal expired tidak boleh kosong!', 'warning');
      return;
    }

    const allProducts = this.productService.getAll();
    const isDuplicate = allProducts.some(p => p.name.trim().toLowerCase() === this.product.name.trim().toLowerCase() && p.id !== this.editId);

    if (isDuplicate) {
      await this.showToast('Nama produk sudah ada!', 'danger');
      return;
    }

    if (this.isEdit && this.editId !== null) {
      this.productService.update(this.editId, this.product);
      await this.showToast('Produk berhasil diperbarui');
    } else {
      this.productService.add(this.product);
      await this.showToast('Produk berhasil ditambahkan');
    }

    this.router.navigate(['/home']);
  }

  cancel(): void {
    this.router.navigate(['/home']);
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