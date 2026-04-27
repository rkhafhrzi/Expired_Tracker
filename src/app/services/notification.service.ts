import { Injectable } from '@angular/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { ProductService, Product } from './product.service';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  constructor(
    private productService: ProductService
  ) {}

  /**
   * Konversi product ID (timestamp 13 digit) ke 32-bit safe integer.
   * Menggabungkan digit ID unik dan tipe notifikasi.
   */
  private toNotifId(productId: number, type: number): number {
    // Ambil 8 angka dari ID, lalu tambahkan angka 'type' (0, 1, 2) di belakangnya
    const shortId = Math.abs(productId % 100_000_000);
    return parseInt(`${shortId}${type}`, 10) || Math.floor(Math.random() * 1000000);
  }

  /**
   * Properti bawaan untuk branding notifikasi Expired Tracker.
   * - smallIcon : ikon putih monokrom di status bar & notification shade
   * - largeIcon : app icon berwarna penuh di expanded notification
   * - iconColor : warna aksen (biru brand) di sekitar ikon
   */
  private readonly brandNotif = {
    smallIcon: 'ic_stat_notification',
    largeIcon: 'transparent_clock_logo',
    iconColor: '#1a3db5',
    channelId: 'expired_tracker_alert',
  };

  async scheduleAll(): Promise<void> {
    try {
      // 1. Minta izin notifikasi
      const permission = await LocalNotifications.requestPermissions();
      if (permission.display !== 'granted') {
        console.warn('Izin notifikasi tidak diberikan');
        return;
      }

      // 2. Batalkan semua notifikasi lama (supaya bisa di-refresh dengan data terbaru)
      const pending = await LocalNotifications.getPending();
      if (pending.notifications.length > 0) {
        await LocalNotifications.cancel({ notifications: pending.notifications });
      }

      const products = this.productService.getAll();
      if (products.length === 0) return;

      const notifications: any[] = [];
      const now = new Date();

      products.forEach((p: Product) => {
        const expDate = new Date(p.expiredDate);
        expDate.setHours(8, 0, 0, 0); // Jadwalkan pada pukul 08:00 pagi

        // Helper untuk menjadwalkan hari ini juga jika jam 8 pagi sudah lewat
        const getScheduleTime = (target: Date): Date | null => {
          if (target > now) return target;
          if (
            target.getDate() === now.getDate() &&
            target.getMonth() === now.getMonth() &&
            target.getFullYear() === now.getFullYear()
          ) {
            // Sudah lewat jam 8 pagi hari ini, jadwalkan dalam 10 detik
            return new Date(now.getTime() + 10000);
          }
          return null;
        };

        // a) Jadwal H-7 (7 Hari Sebelum Expired)
        const hMinus7 = new Date(expDate);
        hMinus7.setDate(hMinus7.getDate() - 7);
        const scheduleH7 = getScheduleTime(hMinus7);
        if (scheduleH7) {
          notifications.push({
            id: this.toNotifId(p.id, 7),
            title: `⏰ Produk Hampir Expired`,
            body: `${p.icon || '📦'} ${p.name} akan expired dalam 7 hari.`,
            schedule: { at: scheduleH7 },
            ...this.brandNotif,
          });
        }

        // b) Jadwal H-3 (3 Hari Sebelum Expired)
        const hMinus3 = new Date(expDate);
        hMinus3.setDate(hMinus3.getDate() - 3);
        const scheduleH3 = getScheduleTime(hMinus3);
        if (scheduleH3) {
          notifications.push({
            id: this.toNotifId(p.id, 3),
            title: `⚠️ Produk Hampir Expired!`,
            body: `${p.icon || '📦'} ${p.name} akan expired dalam 3 hari!`,
            schedule: { at: scheduleH3 },
            ...this.brandNotif,
          });
        }

        // c) Jadwal Hari H (Tepat saat Expired)
        const scheduleH0 = getScheduleTime(expDate);
        if (scheduleH0) {
          notifications.push({
            id: this.toNotifId(p.id, 0),
            title: `🚨 Produk Expired Hari Ini!`,
            body: `${p.icon || '📦'} ${p.name} expired hari ini, segera periksa!`,
            schedule: { at: scheduleH0 },
            ...this.brandNotif,
          });
        }

        // d) Jadwal Hari-Hari Setelah Expired (Sudah Lewat Hari H)
        // Jika tanggal expired sudah lewat dari hari ini, berikan pengingat berulang setiap hari
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const startOfExp = new Date(expDate.getFullYear(), expDate.getMonth(), expDate.getDate());
        if (startOfExp < startOfToday) {
          notifications.push({
            id: this.toNotifId(p.id, 9), // 9 sebagai kode notifikasi "Sudah Expired"
            title: `☠️ Produk Sudah Expired!`,
            body: `${p.icon || '📦'} ${p.name} sudah lewat masa berlakunya. Segera buang!`,
            schedule: { 
              on: { hour: 8, minute: 0 }
            },
            ...this.brandNotif,
          });
        }
      });

      // 3. Tambahkan pengingat harian (Daily Reminder) jika ada produk yang butuh perhatian (<= 30 hari)
      const warnCount = products.filter(
        (p) => this.productService.getDaysLeft(p.expiredDate) <= 30
      ).length;

      if (warnCount > 0) {
        notifications.push({
          id: 999_999_999,
          title: `📋 Expired Tracker – Pengingat Harian`,
          body: `Ada ${warnCount} produk yang hampir atau sudah expired. Yuk cek sekarang!`,
          schedule: {
            on: { hour: 8, minute: 0 }
          },
          ...this.brandNotif,
        });
      }

      // Jadwalkan ke sistem operasi (Android/iOS)
      if (notifications.length > 0) {
        await LocalNotifications.schedule({ notifications });
        console.log(`✅ ${notifications.length} notifikasi terjadwal di latar belakang.`);
      }
    } catch (err) {
      console.warn('Gagal menjadwalkan notifikasi:', err);
    }
  }
}