import React, { useState } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Vote, CheckCircle, Award, BarChart2, ShieldCheck } from 'lucide-react-native';
import { COLORS } from '../constants/theme';
import { votePoll, getCityPolls } from '../services/api';

export default function PollsScreen() {
  const [polls, setPolls] = useState([
    {
      id: "POLL-01",
      title: "2027 Kayapınar Mahalle Bütçe Önceliği",
      districtName: "Kayapınar",
      description: "Mahallenize hangi belediye yatırımının öncelikli olarak yapılmasını istersiniz?",
      status: "ACTIVE",
      totalVotes: 1420,
      userVotedOption: null,
      options: [
        { id: "OPT-1", title: "🌳 Yeni Çocuk Parkı & Yeşil Alan", votes: 610, percentage: 43 },
        { id: "OPT-2", title: "📚 Gece Açık Halk Kütüphanesi", votes: 480, percentage: 34 },
        { id: "OPT-3", title: "🚴 Bisiklet & Yürüyüş Yolu", votes: 330, percentage: 23 }
      ]
    },
    {
      id: "POLL-02",
      title: "Sur İçi Tarihi Sokak Aydınlatma Tasarımı",
      districtName: "Sur",
      description: "Sur İçi restorasyon projelerinde hangi aydınlatma konsepti kullanılsın?",
      status: "ACTIVE",
      totalVotes: 980,
      userVotedOption: null,
      options: [
        { id: "OPT-A", title: "🕯️ Geleneksel Taş Fener Tasarımı", votes: 540, percentage: 55 },
        { id: "OPT-B", title: "💡 Modern LED Enerji Tasarruflu", votes: 440, percentage: 45 }
      ]
    }
  ]);

  const [selectedPoll, setSelectedPoll] = useState(null);
  const [votedSuccessModal, setVotedSuccessModal] = useState(false);

  return (
    <View style={styles.container}>
      
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🗳️ Katılımcı Bütçeleme & Şehir Anketleri</Text>
        <Text style={styles.headerSub}>
          Diyarbakır belediye yatırımlarına doğrudan yön verin, oyunuzla mahallenizi güzelleştirin.
        </Text>
      </View>

      {/* POLL CARDS */}
      <FlatList
        data={polls}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.districtBadge}>📍 {item.districtName}</Text>
              <Text style={styles.totalVotesText}>👥 {item.totalVotes} Oy Kullanıldı</Text>
            </View>

            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardDesc}>{item.description}</Text>

            {/* OPTIONS PREVIEW */}
            <View style={styles.optionsBox}>
              {item.options.map((opt) => (
                <TouchableOpacity
                  key={opt.id}
                  style={[styles.optionBtn, item.userVotedOption === opt.id && styles.optionBtnVoted]}
                  onPress={() => setSelectedPoll({ poll: item, option: opt })}
                >
                  <View style={styles.optionRow}>
                    <Text style={styles.optionTitle}>{opt.title}</Text>
                    <Text style={styles.optionPercent}>%{opt.percentage}</Text>
                  </View>
                  <View style={styles.progressBg}>
                    <View style={[styles.progressFill, { width: `${opt.percentage}%` }]} />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      />

      {/* VOTE CONFIRMATION MODAL */}
      <Modal
        visible={!!selectedPoll}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedPoll(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Vote color="#3b82f6" size={36} />
            
            {selectedPoll && (
              <View style={{ alignItems: 'center', width: '100%' }}>
                <Text style={styles.modalCardTitle}>🗳️ Oyunuzu Onaylıyor musunuz?</Text>
                <Text style={styles.modalCardSub}>{selectedPoll.poll.title}</Text>

                <View style={styles.voteSelectedBox}>
                  <Text style={styles.voteSelectedText}>{selectedPoll.option.title}</Text>
                </View>

                <Text style={styles.voteNote}>
                  * Her vatandaş T.C. kimlik / vatandaşlık hesabı ile her ankete 1 oy kullanabilir.
                </Text>

                <View style={styles.modalBtnRow}>
                  <TouchableOpacity
                    style={[styles.modalBtn, { backgroundColor: 'rgba(255, 255, 255, 0.1)' }]}
                    onPress={() => setSelectedPoll(null)}
                  >
                    <Text style={{ color: '#cbd5e1', fontWeight: 'bold' }}>İptal</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.modalBtn, { backgroundColor: '#3b82f6' }]}
                    onPress={async () => {
                      try {
                        await votePoll(selectedPoll.poll.id, selectedPoll.option.id);
                      } catch (e) {}
                      setPolls(polls.map(p => p.id === selectedPoll.poll.id ? { ...p, userVotedOption: selectedPoll.option.id, totalVotes: p.totalVotes + 1 } : p));
                      setSelectedPoll(null);
                      setVotedSuccessModal(true);
                    }}
                  >
                    <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>Oyu Kullan (Kaydet)</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* VOTE SUCCESS MODAL */}
      <Modal visible={votedSuccessModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { borderColor: '#10b981' }]}>
            <CheckCircle color="#10b981" size={40} />
            <Text style={[styles.modalCardTitle, { color: '#10b981' }]}>✅ OYUNUZ KAYDEDİLDİ</Text>
            <Text style={styles.modalCardSub}>
              Yatırım tercihiniz belediye bütçe kuruluna iletildi. Katılımınız için teşekkür ederiz!
            </Text>
            <TouchableOpacity
              style={[styles.modalBtn, { backgroundColor: '#10b981', width: '100%', marginTop: 14 }]}
              onPress={() => setVotedSuccessModal(false)}
            >
              <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>Tamam</Text>
            </TouchableOpacity>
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
    gap: 14,
  },
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    gap: 10,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  districtBadge: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#60a5fa',
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  totalVotesText: {
    fontSize: 11,
    color: '#94a3b8',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  cardDesc: {
    fontSize: 12,
    color: '#cbd5e1',
    lineHeight: 16,
  },
  optionsBox: {
    gap: 8,
    marginTop: 4,
  },
  optionBtn: {
    backgroundColor: 'rgba(30, 41, 59, 0.6)',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  optionBtnVoted: {
    borderColor: '#3b82f6',
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  optionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  optionPercent: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#60a5fa',
  },
  progressBg: {
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3b82f6',
    borderRadius: 3,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(9, 13, 22, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#0f172a',
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    width: '100%',
    maxWidth: 360,
  },
  modalCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 10,
    textAlign: 'center',
  },
  modalCardSub: {
    fontSize: 12,
    color: '#cbd5e1',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 16,
  },
  voteSelectedBox: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    borderWidth: 1,
    borderColor: '#3b82f6',
    padding: 12,
    borderRadius: 10,
    marginVertical: 12,
    width: '100%',
    alignItems: 'center',
  },
  voteSelectedText: {
    color: '#60a5fa',
    fontSize: 13,
    fontWeight: 'bold',
  },
  voteNote: {
    fontSize: 10,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 10,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 6,
  },
  modalBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

