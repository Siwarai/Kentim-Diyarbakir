import React, { useState } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Image, Modal } from 'react-native';
import { Clock, CheckCircle, AlertCircle, RotateCcw, ThumbsUp, MapPin, Building2, ChevronRight } from 'lucide-react-native';
import { COLORS } from '../constants/theme';

export default function MyReportsScreen() {
  const [reports, setReports] = useState([
    {
      id: "REP-2026-001",
      title: "Kayapınar 75. Yıl Yolu Asfalt Çukuru",
      categoryName: "Yol / Trafik Hasarı",
      departmentName: "Fen İşleri Dairesi Başkanlığı",
      status: "IN_PROGRESS",
      statusText: "Ekip Sahada / Müdahale Ediliyor",
      addressText: "75. Yıl Bulvarı, Kayapınar / Diyarbakır",
      createdAt: "07.09.2026 14:20",
      supportCount: 18,
      imageUrl: "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=800&q=80",
      proofImageUrl: null,
    },
    {
      id: "REP-2026-004",
      title: "Sur İçi Su Baskını ve Vana Arızası",
      categoryName: "DİSKİ Su Arızası",
      departmentName: "DİSKİ Genel Müdürlüğü",
      status: "RESOLVED",
      statusText: "🟢 Çözüldü (Kanıt Yüklendi)",
      addressText: "Gazi Caddesi No: 42, Sur / Diyarbakır",
      createdAt: "06.09.2026 09:15",
      supportCount: 34,
      imageUrl: "https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80",
      proofImageUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80",
    }
  ]);

  const [selectedReport, setSelectedReport] = useState(null);

  return (
    <View style={styles.container}>
      
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📋 Bildirim Takip & Süreç Çizelgesi</Text>
        <Text style={styles.headerSub}>
          Gönderdiğiniz kent şikayetlerinin belediye birimlerindeki anlık müdahale durumlarını takip edin.
        </Text>
      </View>

      {/* REPORT CARDS LIST */}
      <FlatList
        data={reports}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => setSelectedReport(item)}>
            <View style={styles.cardTop}>
              <Text style={styles.cardBadge}>{item.categoryName}</Text>
              <Text style={[styles.statusBadge, item.status === 'RESOLVED' ? styles.statusResolved : styles.statusInProgress]}>
                {item.statusText}
              </Text>
            </View>

            <Text style={styles.cardTitle}>{item.title}</Text>

            <View style={styles.infoRow}>
              <MapPin color="#94a3b8" size={13} />
              <Text style={styles.infoText}>{item.addressText}</Text>
            </View>

            <View style={styles.cardFooter}>
              <Text style={styles.footerDate}> Tarih: {item.createdAt}</Text>
              <Text style={styles.supportCount}>👍 {item.supportCount} Destek</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* TIMELINE & BEFORE-AFTER MODAL */}
      <Modal
        visible={!!selectedReport}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSelectedReport(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {selectedReport && (
              <ScrollView contentContainerStyle={{ gap: 12 }}>
                <Text style={styles.modalHeaderTitle}>🔍 Şikayet Süreç Detayı & Kanıt</Text>
                
                <Text style={styles.reportDetailTitle}>{selectedReport.title}</Text>
                <Text style={styles.reportDetailSub}>Birim: {selectedReport.departmentName}</Text>

                {/* TIMELINE STEPS */}
                <View style={styles.timelineBox}>
                  <View style={styles.timelineItem}>
                    <Text style={styles.timelineIcon}>🟡</Text>
                    <View>
                      <Text style={styles.timelineStepTitle}>1. Alındı & İncelemede</Text>
                      <Text style={styles.timelineStepSub}>Vatandaş bildirimi sisteme düştü (07.09.2026 14:20)</Text>
                    </View>
                  </View>

                  <View style={styles.timelineItem}>
                    <Text style={styles.timelineIcon}>🔵</Text>
                    <View>
                      <Text style={styles.timelineStepTitle}>2. Saha Ekibine Atandı</Text>
                      <Text style={styles.timelineStepSub}>Fen İşleri 01 nolu ekip sahaya yönlendirildi</Text>
                    </View>
                  </View>

                  <View style={styles.timelineItem}>
                    <Text style={styles.timelineIcon}>🟢</Text>
                    <View>
                      <Text style={styles.timelineStepTitle}>3. Müdahale Edildi & Çözüldü</Text>
                      <Text style={styles.timelineStepSub}>Asfalt yanal dökümü yapıldı ve yol trafiğe açıldı</Text>
                    </View>
                  </View>
                </View>

                {/* BEFORE & AFTER PROOF PHOTOS */}
                <Text style={styles.sectionLabel}>📸 Müdahale Öncesi & Çözüm KanıtFotoğrafı:</Text>
                <View style={styles.photoComparisonRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.photoLabel}>Müdahale Öncesi</Text>
                    <Image source={{ uri: selectedReport.imageUrl }} style={styles.comparisonImage} />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={[styles.photoLabel, { color: '#34d399' }]}>Çözüm Kanıt Fotoğrafı</Text>
                    <Image
                      source={{ uri: selectedReport.proofImageUrl || "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80" }}
                      style={styles.comparisonImage}
                    />
                  </View>
                </View>

                {/* OBJECTION / RE-OPEN ACTION */}
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.objectionBtn}
                    onPress={() => {
                      alert("İtirazınız Kaydedildi: Şikayet 24 saat içinde üst kurula aktarılıp yeniden incelenecektir.");
                      setSelectedReport(null);
                    }}
                  >
                    <RotateCcw color="#f87171" size={16} />
                    <Text style={styles.objectionBtnText}>Çözüme İtiraz Et & Yeniden İncele</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.closeBtn} onPress={() => setSelectedReport(null)}>
                  <Text style={styles.closeBtnText}>Kapat</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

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
    gap: 8,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#60a5fa',
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusInProgress: {
    color: '#fde047',
    backgroundColor: 'rgba(234, 179, 8, 0.15)',
  },
  statusResolved: {
    color: '#34d399',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  infoText: {
    fontSize: 11,
    color: '#cbd5e1',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
    paddingTop: 8,
    marginTop: 4,
  },
  footerDate: {
    fontSize: 10,
    color: '#94a3b8',
  },
  supportCount: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#34d399',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(9, 13, 22, 0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0f172a',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '85%',
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  modalHeaderTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#60a5fa',
  },
  reportDetailTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  reportDetailSub: {
    fontSize: 12,
    color: '#94a3b8',
  },
  timelineBox: {
    backgroundColor: 'rgba(30, 41, 59, 0.5)',
    borderRadius: 12,
    padding: 12,
    gap: 10,
    marginVertical: 4,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  timelineIcon: {
    fontSize: 14,
  },
  timelineStepTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  timelineStepSub: {
    fontSize: 10,
    color: '#cbd5e1',
    marginTop: 1,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#cbd5e1',
    marginTop: 6,
  },
  photoComparisonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  photoLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginBottom: 4,
  },
  comparisonImage: {
    width: '100%',
    height: 110,
    borderRadius: 10,
  },
  actionRow: {
    marginVertical: 6,
  },
  objectionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    padding: 12,
    borderRadius: 10,
  },
  objectionBtnText: {
    color: '#f87171',
    fontSize: 12,
    fontWeight: 'bold',
  },
  closeBtn: {
    backgroundColor: '#3b82f6',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  closeBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
});

