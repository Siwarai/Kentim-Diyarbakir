import { Alert, Platform } from 'react-native';

class PushNotificationHandler {
    constructor() {
        this.deviceToken = null;
        this.isRegistered = false;
    }

    /**
     * Firebase FCM / OneSignal İzin İsteme ve Token Kaydı
     */
    async requestPermissionAndRegister() {
        try {
            // Mock FCM / OneSignal Token Generator
            this.deviceToken = `FCM-TOKEN-DIYARBAKIR-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
            this.isRegistered = true;
            
            console.log('📲 [PUSH SERVICE] Device registered with FCM token:', this.deviceToken);

            // Send to Backend API
            fetch('http://10.0.2.2:8080/api/notifications/register-token', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    deviceToken: this.deviceToken,
                    deviceOs: Platform.OS.toUpperCase(),
                    userId: 1,
                    platformProvider: 'FIREBASE_FCM'
                })
            }).catch(() => {
                console.log('📲 [PUSH SERVICE] Offline simulation mode active.');
            });

            return this.deviceToken;
        } catch (error) {
            console.error('📲 [PUSH SERVICE ERROR]', error);
            return null;
        }
    }

    /**
     * Ön Planda (Foreground) Gelen Push Notification Dinleyicisi
     */
    listenForForegroundNotifications(onNotificationReceived) {
        console.log('📲 [PUSH SERVICE] Listener initialized for foreground push messages.');
        
        // Simüle Edilmiş Test Bildirim Tetikleyicisi
        setTimeout(() => {
            const mockNotification = {
                title: '🔔 Şikayetinizin Durumu Güncellendi',
                body: 'Sur İçi Asfalt Bozukluğu bildiriminiz Fen İşleri Dairesi tarafından İŞLEME ALINDI.',
                data: { reportId: 'REP-101', status: 'IN_PROGRESS' }
            };
            if (onNotificationReceived) {
                onNotificationReceived(mockNotification);
            }
        }, 4000);
    }
}

export default new PushNotificationHandler();
