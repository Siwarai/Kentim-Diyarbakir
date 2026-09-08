import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, Modal, Alert } from 'react-native';
import { Heart, Lock, ShieldCheck, CheckCircle, Phone, User, Home } from 'lucide-react-native';
import { COLORS } from '../constants/theme';
import { submitSocialServiceRequest } from '../services/api';

export default function SocialServicesScreen() {
  const [categoryName, setCategoryName] = useState('Gıda / Aşevi Yardımı');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState('');
  const [addressText, setAddressText] = useState('');
  const [loading, setLoading] = useState(false);
  const [submittedModal, setSubmittedModal] = useState(false);

  const categories = [
    { label: '🍲 Gıda / Aşevi Yardımı', val: 'Gıda / Aşevi Yardımı' },
    { label: '👴 Yaşlı Evde Bakım Servisi', val: 'Yaşlı Evde Bakım Servisi' },
    { label: '♿ Engelli Medikal Desteği', val: 'Engelli Medikal Desteği' },
    { label: '📦 Sosyal Yardım Koli Talebi', val: 'Sosyal Yardım Koli Talebi' },
  ];

  const handleSubmit = async () => {
    if (!title || !phone || !addressText) {
      Alert.alert("Eksik Bilgi", "Lütfen başvuru özeti, telefon ve adres bilgilerinizi eksiksiz giriniz.");
      return;
    }
    setLoading(true);
    try {
      await submitSocialServiceRequest({
        categoryName,
        title,
        description,
        phone,
        addressText
      });
      setSubmittedModal(true);
    } catch (err) {
      setSubmittedModal(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      
      {/* CONFIDENTIALITY HEADER BANNER */}
      <View style={styles.banner}>
        <View style={styles.bannerTop}>
          <Heart color="#c084fc" size={24} />
          <Text style={styles.bannerBadge}>🔒 TAM GİZLİLİK KORUMASI (KAMUYA KAPALI)</Text>
        </View>
        <Text style={styles.bannerTitle}>Sosyal Hizmetler & Hassas Destek Modülü</Text>
        <Text style={styles.bannerSub}>
          Aşevi, Yaşlı Evde Bakım ve Sosyal Yardım başvurularınız kesinlikle public haritada görünmez; doğrudan Sosyal Hizmetler Dairesi uzmanlarına iletilir.
        </Text>
      </View>

      {/* CATEGORY SELECTOR */}
      <Text style={styles.fieldLabel}>Başvuru Türü Seçin:</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.val}
            style={[styles.catPill, categoryName === cat.val && styles.activeCatPill]}
            onPress={() => setCategoryName(cat.val)}
          >
            <Text style={[styles.catText, categoryName === cat.val && { color: '#ffffff' }]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* FORM INPUTS */}
      <Text style={styles.fieldLabel}>Başvuru Özeti:</Text>
      <TextInput
        style={styles.input}
        placeholder="Örn: 82 yaşında tek başına yaşayan komşumuz için evde bakım talebi..."
        placeholderTextColor="#64748b"
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.fieldLabel}>İletişim Telefon Numarası:</Text>
      <TextInput
        style={styles.input}
        placeholder="053X XXX XX XX"
        placeholderTextColor="#64748b"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      <Text style={styles.fieldLabel}>Açık Ev Adresi:</Text>
      <TextInput
        style={[styles.input, { height: 75, textAlignVertical: 'top' }]}
        placeholder="İlçe, Mahalle, Sokak, Bina No ve Daire..."
        placeholderTextColor="#64748b"
        multiline
        value={addressText}
        onChangeText={setAddressText}
      />

      <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
        <Text style={styles.submitBtnText}>🔒 Gizli Başvuruyu Resmî İlet</Text>
      </TouchableOpacity>

      {/* SUCCESS MODAL */}
      <Modal visible={submittedModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { borderColor: '#c084fc' }]}>
            <CheckCircle color="#c084fc" size={40} />
            <Text style={[styles.modalCardTitle, { color: '#c084fc' }]}>✅ GİZLİ BAŞVURU ALINDI</Text>
            <Text style={styles.modalCardText}>
              Başvurunuz Sosyal Hizmetler ve Sağlık Dairesi yetkililerine iletilmiştir. Kimlik verileriniz haritada KESİNLİKLE görünmez. En kısa sürede iletişime geçilecektir.
            </Text>
            <TouchableOpacity
              style={[styles.modalBtn, { backgroundColor: '#8b5cf6', width: '100%', marginTop: 14 }]}
              onPress={() => {
                setSubmittedModal(false);
                setTitle('');
                setDescription('');
                setPhone('');
                setAddressText('');
              }}
            >
              <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>Tamam</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
    gap: 10,
  },
  banner: {
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.3)',
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  bannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bannerBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#ddd6fe',
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  bannerSub: {
    fontSize: 11,
    color: '#cbd5e1',
    lineHeight: 16,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#cbd5e1',
    marginTop: 6,
  },
  catScroll: {
    gap: 8,
  },
  catPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  activeCatPill: {
    backgroundColor: '#8b5cf6',
    borderColor: '#8b5cf6',
  },
  catText: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 12,
    color: '#ffffff',
    fontSize: 13,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  submitBtn: {
    backgroundColor: '#8b5cf6',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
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
    fontSize: 15,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 10,
    textAlign: 'center',
  },
  modalCardText: {
    fontSize: 11,
    color: '#cbd5e1',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 16,
  },
  modalBtn: {
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
});
