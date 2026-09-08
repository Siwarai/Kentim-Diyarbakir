import React, { useState } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity } from 'react-native';
import { Bell, Droplets, AlertTriangle, ShieldCheck, Info, MessageSquare } from 'lucide-react-native';
import { COLORS } from '../constants/theme';

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState([
    {
      id: "N1",
      title: "💧 DİSKİ Planlı Su Kesintisi Duyurusu",
      departmentName: "DİSKİ Genel Müdürlüğü",
      content: "Kayapınar 75. Yıl Bulvarı ve çevresinde ana boru vanası yenileme çalışması nedeniyle 08:00 - 17:00 arası su kesintisi olacaktır.",
      createdAt: "Bugün 10:30",
      type: "WATER",
      read: false,
    },
    {
      id: "N2",
      title: "📋 Şikayetiniz Ekip Sahaya Yönlendirildi",
      departmentName: "Fen İşleri Dairesi",
      content: "Açtığınız 'Kayapınar Yolu Asfalt Çukuru' bildirimi Fen İşleri 01 nolu saha ekibine atandı.",
      createdAt: "Dün 16:45",
      type: "STATUS",
      read: true,
    },
    {
      id: "N3",
      title: "🚨 Afet ve Acil Durum Teyakkuz Uyarısı",
      departmentName: "AKOM Afet İşleri Dairesi",
      content: "Meteoroloji raporlarına göre öğleden sonra kuvvetli yağış beklenmektedir. Su baskınlarına karşı dikkatli olunması rica olunur.",
      createdAt: "06.09.2026",
      type: "EMERGENCY",
      read: true,
    }
  ]);

  return (
    <View style={styles.container}>
      
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🔔 Resmî Duyurular & SMS Bildirim Merkezi</Text>
        <Text style={styles.headerSub}>
          DİSKİ su kesintileri, yol kapamaları ve şikayet süreçlerinize ait anlık mobil bildirimler.
        </Text>
      </View>

      {/* NOTIFICATIONS LIST */}
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={[styles.card, !item.read && styles.unreadCard]}>
            <View style={styles.cardTop}>
              <Text style={styles.typeBadge}>
                {item.type === 'WATER' ? '💧 DİSKİ Duyurusu' : item.type === 'EMERGENCY' ? '🚨 AKOM Uyarısı' : '📋 Durum Güncellemesi'}
              </Text>
              <Text style={styles.dateText}>{item.createdAt}</Text>
            </View>

            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardContent}>{item.content}</Text>
          </View>
        )}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  headerSub: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 4,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    gap: 6,
  },
  unreadCard: {
    borderColor: '#3b82f6',
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#60a5fa',
  },
  dateText: {
    fontSize: 10,
    color: '#94a3b8',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  cardContent: {
    fontSize: 12,
    color: '#cbd5e1',
    lineHeight: 16,
  },
});
