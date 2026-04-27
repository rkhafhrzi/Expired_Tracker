import { Component, OnInit } from '@angular/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { NotificationService } from './services/notification.service'; // sesuaikan path

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  constructor(private notificationService: NotificationService) {}

  async ngOnInit(): Promise<void> {
    // Step 1: Buat notification channel untuk Android 8+ (wajib ada sebelum schedule)
    try {
      await LocalNotifications.createChannel({
        id: 'expired_tracker_alert',
        name: 'Expired Tracker',
        description: 'Notifikasi produk mendekati atau sudah expired',
        importance: 5,   // IMPORTANCE_HIGH → heads-up notification
        visibility: 1,   // VISIBILITY_PUBLIC
        sound: 'default',
        vibration: true,
        lights: true,
        lightColor: '#1a3db5',  // Warna brand biru
      });
    } catch (err) {
      console.warn('createChannel error (mungkin bukan Android):', err);
    }

    // Step 2: Jadwalkan semua notifikasi produk
    await this.notificationService.scheduleAll();
  }
}