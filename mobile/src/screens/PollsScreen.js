import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Modal, ActivityIndicator, RefreshControl } from 'react-native';
import { Vote, CheckCircle, Award, BarChart2, ShieldCheck, Sparkles, Building2 } from 'lucide-react-native';
import { COLORS } from '../constants/theme';
import { votePoll, getCityPolls } from '../services/api';

export default function PollsScreen() {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPoll, setSelectedPoll] = useState(null);
  const [votedSuccessModal, setVotedSuccessModal] = useState(false);

  const fetchPolls = async () => {
    try {
      setLoading(true);
      const data = await getCityPolls();
      if (data && data.length > 0) {
        setPolls(data);
      } else {
        // Fallback demo data if server is unreachable
        setPolls([
          {
            id: 1,
            title: "Sur İçi Yürüyüş Yoluna Hangi Ağaçlar Dikilsin?",
            districtName: "Sur",
            description: "Tarihi Sur içi Gazi Caddesi ve Ulu Cami çevresindeki yayalaştırılan yürüyüş aksı için peyzaj ve ağaçlandırma projesi başlatıyoruz.",
            category: "PARK",
            estimatedBudget: "1.200.000 TL",
            yesCount: 142,
            noCount: 18,
            status: "ACTIVE"
          },
          {
            id: 2,
            title: "Kayapınar 75 Parkına Yeni Spor & Bisiklet Yolu Yapılsın mı?",
            districtName: "Kayapınar",
            description: "75 Metrelik yol boyunca kesintisiz 4 km kauçuk zeminli koşu ve bisiklet parkuru projesi kamuoyu onayına sunulmuştur.",
            category: "TRANSPORTATION",
            estimatedBudget: "3.500.000 TL",
            yesCount: 289,
            noCount: 34,
            status: "ACTIVE"
          }
        ]);
      }
    } catch (err) {
      console.warn("Polls fetch error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPolls();
  }, []);

  const handleVoteSubmit = async () => {
    if (!selectedPoll) return;
    try {
      const res = await votePoll(selectedPoll.poll.id, selectedPoll.choice);
      if (res && res.poll) {
        setPolls(prev => prev.map(p => p.id === res.poll.id ? res.poll : p));
      } else {
        // Optimistic UI update
        setPolls(prev => prev.map(p => {
          if (p.id === selectedPoll.poll.id) {
            return {
              ...p,
              yesCount: selectedPoll.choice === 'YES' ? p.yesCount + 1 : p.yesCount,
              noCount: selectedPoll.choice === 'NO' ? p.noCount + 1 : p.noCount,
            };
          }
          return p;
        }));
      }
    } catch (e) {
      console.warn("Vote submit error:", e);
    }
    setSelectedPoll(null);
    setVotedSuccessModal(true);
  };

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
      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 40 }}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={{ color: '#94a3b8', marginTop: 10, fontSize: 12 }}>Anketler yükleniyor...</Text>
        </View>
      ) : (
        <FlatList
          data={polls}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchPolls(); }} colors={['#3b82f6']} />
          }
          renderItem={({ item }) => {
            const totalVotes = (item.yesCount || 0) + (item.noCount || 0);
            const yesPercent = totalVotes > 0 ? Math.round(((item.yesCount || 0) / totalVotes) * 100) : 50;
            const noPercent = 100 - yesPercent;

            return (
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.districtBadge}>📍 {item.districtName || 'Diyarbakır Genel'}</Text>
                  <Text style={styles.totalVotesText}>👥 {totalVotes} Oy Kullanıldı</Text>
                </View>

                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardDesc}>{item.description}</Text>

                {item.estimatedBudget && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                    <Building2 color="#10b981" size={14} />
                    <Text style={{ color: '#10b981', fontSize: 11, fontWeight: 'bold' }}>
                      Tahmini Proje Bütçesi: {item.estimatedBudget}
                    </Text>
                  </View>
                )}

                {/* OPTIONS PREVIEW */}
                <View style={styles.optionsBox}>
                  <TouchableOpacity
                    style={styles.optionBtn}
                    onPress={() => setSelectedPoll({ poll: item, choice: 'YES', title: '👍 Projeyi Destekliyorum (EVET)' })}
                  >
                    <View style={styles.optionRow}>
                      <Text style={styles.optionTitle}>👍 EVET - Projeyi Destekliyorum ({item.yesCount || 0} Oy)</Text>
                      <Text style={styles.optionPercent}>%{yesPercent}</Text>
                    </View>
                    <View style={styles.progressBg}>
                      <View style={[styles.progressFill, { width: `${yesPercent}%`, backgroundColor: '#10b981' }]} />
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.optionBtn}
                    onPress={() => setSelectedPoll({ poll: item, choice: 'NO', title: '👎 Farklı Öncelik / Revize (HAYIR)' })}
                  >
                    <View style={styles.optionRow}>
                      <Text style={styles.optionTitle}>👎 HAYIR - Revize Edilmeli ({item.noCount || 0} Oy)</Text>
                      <Text style={[styles.optionPercent, { color: '#f43f5e' }]}>%{noPercent}</Text>
                    </View>
                    <View style={styles.progressBg}>
                      <View style={[styles.progressFill, { width: `${noPercent}%`, backgroundColor: '#f43f5e' }]} />
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      )}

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
                  <Text style={styles.voteSelectedText}>{selectedPoll.title}</Text>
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
                    onPress={handleVoteSubmit}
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

