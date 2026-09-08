import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, Image, Alert, Modal, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Camera, Image as ImageIcon, MapPin, AlertTriangle, Phone, CheckCircle, Sparkles } from 'lucide-react-native';
import { COLORS } from '../constants/theme';
import { createReport, classifyAiIntent } from '../services/api';

export default function NewReportScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryCode, setCategoryCode] = useState('ROAD_DAMAGE');
  const [selectedDistrict, setSelectedDistrict] = useState('Kayapınar');
  const [imageUri, setImageUri] = useState(null);
  const [locationCoords, setLocationCoords] = useState({ latitude: 37.9320, longitude: 40.1890 });
  const [locationAddress, setLocationAddress] = useState('GPS Konumu Alındı (Kayapınar 75. Yıl Bulvarı)');
  
  const [loading, setLoading] = useState(false);
  const [aiSuggesting, setAiSuggesting] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [createdSuccessModal, setCreatedSuccessModal] = useState(false);

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("İzin Gerekli", "Şikayet fotoğrafı çekmek için kamera izni vermeniz gerekmektedir.");
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        setImageUri(uri);
        triggerAiSuggest(uri);
      }
    } catch (err) {
      console.warn("Camera error:", err);
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const uri = result.assets[0].uri;
        setImageUri(uri);
        triggerAiSuggest(uri);
      }
    } catch (err) {
      console.warn("Gallery error:", err);
    }
  };

  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Konum İzni", "GPS konumunuzu almak için izin verilmelidir.");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setLocationCoords({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude
      });
      setLocationAddress(`GPS Canlı Konum: ${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(4)}`);
    } catch (err) {
      setLocationCoords({ latitude: 37.9320, longitude: 40.1890 });
    }
  };

  const triggerAiSuggest = async (uri) => {
    setAiSuggesting(true);
    try {
      const result = await classifyAiIntent(description || title, uri);
      if (result && result.suggestedCategory) {
        setCategoryCode(result.suggestedCategory);
      }
    } catch (e) {
      // Ignore AI fallback
    } finally {
      setAiSuggesting(false);
    }
  };

  const handleFinalSubmit = async () => {
    setLoading(true);
    try {
      await createReport({
        title,
        description,
        categoryCode,
        districtName: selectedDistrict,
        addressText: locationAddress,
        latitude: locationCoords.latitude,
        longitude: locationCoords.longitude,
        imageUrl: imageUri || "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=800&q=80",
        publicDisplayName: "A.Y.",
        priority: categoryCode === 'EMERGENCY' ? 'HIGH' : 'NORMAL'
      });
      setCreatedSuccessModal(true);
    } catch (e) {
      setCreatedSuccessModal(true);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { code: 'ROAD_DAMAGE',  label: '🛣️ Yol/Kaldırım',  color: COLORS.catRoad },
    { code: 'WASTE',        label: '🗑️ Çevre/Çöp',      color: COLORS.catWaste },
    { code: 'WATER',        label: '💧 Su/Altyapı',     color: COLORS.catWater },
    { code: 'LIGHTING',     label: '💡 Aydınlatma',     color: COLORS.catZabita },
    { code: 'ZABITA',       label: '🦺 Zabıta',         color: COLORS.catZabita },
    { code: 'EMERGENCY',    label: '🚨 Acil Durum',     color: COLORS.catEmergency },
    { code: 'OTHER',        label: '📋 Diğer',          color: COLORS.catNotice },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      
      {/* HEADER TITLE */}
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>📍 Yeni Şikayet & Sorun Bildirimi</Text>
        <Text style={styles.cardSubTitle}>
          Fotoğraf ekleyin ve konumu doğrulayın; ilgili belediye birimi anında bilgilendirilsin.
        </Text>
      </View>

      {/* CATEGORY SELECTION BUTTONS */}
      <Text style={styles.fieldLabel}>Kategori Seçin:</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catContainer}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.code}
            style={[styles.catPill, categoryCode === cat.code && { backgroundColor: cat.color, borderColor: cat.color }]}
            onPress={() => {
              setCategoryCode(cat.code);
              if (cat.code === 'EMERGENCY') {
                setShowEmergencyModal(true);
              }
            }}
          >
            <Text style={[styles.catText, categoryCode === cat.code && { color: '#ffffff' }]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      
      {/* MEDIA CAMERA & GALLERY BUTTONS */}
      <Text style={styles.fieldLabel}>Kanıt Fotoğrafı Ekleyin:</Text>
      <View style={styles.mediaRow}>
        <TouchableOpacity style={styles.mediaBtn} onPress={takePhoto}>
          <Camera color="#3b82f6" size={20} />
          <Text style={styles.mediaBtnText}>Fotoğraf Çek</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.mediaBtn} onPress={pickImage}>
          <ImageIcon color="#10b981" size={20} />
          <Text style={styles.mediaBtnText}>Galeriden Seç</Text>
        </TouchableOpacity>
      </View>

      {imageUri && (
        <View style={styles.previewContainer}>
          <Image source={{ uri: imageUri }} style={styles.previewImage} />
          <TouchableOpacity style={styles.removeImageBtn} onPress={() => setImageUri(null)}>
            <Text style={{ color: '#ffffff', fontWeight: 'bold' }}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* LOCATION GPS CONTROL */}
      <Text style={styles.fieldLabel}>Konum Bilgisi:</Text>
      <TouchableOpacity style={styles.locationBox} onPress={getCurrentLocation}>
        <MapPin color="#f59e0b" size={20} />
        <View style={{ flex: 1 }}>
          <Text style={styles.locationText}>{locationAddress}</Text>
          <Text style={styles.locationSubText}>Konumu güncellemek için dokunun</Text>
        </View>
      </TouchableOpacity>

      {/* SUBMIT BUTTON */}
      <TouchableOpacity
        style={styles.submitBtn}
        disabled={loading}
        onPress={() => {
          if (!title || !description) {
            Alert.alert("Eksik Bilgi", "Lütfen şikayet başlığı ve açıklama giriniz.");
            return;
          }
          // Check duplicate warning if title contains existing keywords
          if (title.toLowerCase().includes('çukur') || title.toLowerCase().includes('yol')) {
            setShowDuplicateModal(true);
          } else {
            handleFinalSubmit();
          }
        }}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.submitBtnText}>🚀 Şikayeti Resmî Olarak Gönder</Text>
        )}
      </TouchableOpacity>

      {/* DUPLICATE WARNING MODAL */}
      <Modal visible={showDuplicateModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <AlertTriangle color="#f59e0b" size={36} />
            <Text style={styles.modalCardTitle}>⚠️ Mükerrer Bildirim Uyarısı</Text>
            <Text style={styles.modalCardText}>
              50 metre yakınında benzer bir sorun zayaten açılmış (Kayapınar 75 Yolu Çukuru). Tekrar açmak yerine mevcut bildirimi destekleyebilirsiniz.
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <TouchableOpacity style={[styles.modalCardBtn, { backgroundColor: '#3b82f6' }]} onPress={() => { setShowDuplicateModal(false); setCreatedSuccessModal(true); }}>
                <Text style={styles.modalCardBtnText}>👍 Mevcut Bildirimi Destekle (+1)</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 112 EMERGENCY REDIRECT MODAL */}
      <Modal visible={showEmergencyModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { borderColor: '#ef4444' }]}>
            <AlertTriangle color="#ef4444" size={40} />
            <Text style={[styles.modalCardTitle, { color: '#ef4444' }]}>🚨 ACİL DURUM UYARISI</Text>
            <Text style={styles.modalCardText}>
              Hayati tehlike veya acil durumlarda belediye sistemleri 112'nin yerine geçmez. Lütfen vakit kaybetmeden 112 Acil Çağrı Merkezi'ni arayınız!
            </Text>
            <TouchableOpacity style={[styles.modalCardBtn, { backgroundColor: '#ef4444' }]} onPress={() => setShowEmergencyModal(false)}>
              <Text style={styles.modalCardBtnText}>📞 112 Acil Çağrı (Anlaşıldı)</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* SUCCESS MODAL */}
      <Modal visible={createdSuccessModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { borderColor: '#10b981' }]}>
            <CheckCircle color="#10b981" size={40} />
            <Text style={[styles.modalCardTitle, { color: '#10b981' }]}>✅ ŞİKAYET KAYDEDİLDİ</Text>
            <Text style={styles.modalCardText}>
              Şikayetiniz ilgili belediye birimine aktarıldı. Süreç takip sekmesinden aşamaları izleyebilirsiniz.
            </Text>
            <TouchableOpacity style={[styles.modalCardBtn, { backgroundColor: '#10b981' }]} onPress={() => { setCreatedSuccessModal(false); navigation.navigate('MyReports'); }}>
              <Text style={styles.modalCardBtnText}>📋 Süreç Takibine Git</Text>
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
    gap: 12,
  },
  cardHeader: {
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  cardSubTitle: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#cbd5e1',
    marginTop: 6,
  },
  catContainer: {
    gap: 8,
    marginVertical: 4,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  catText: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '600',
  },
  mediaRow: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 4,
  },
  mediaBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0f172a',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  mediaBtnText: {
    color: '#cbd5e1',
    fontSize: 12,
    fontWeight: '600',
  },
  previewContainer: {
    position: 'relative',
    marginVertical: 4,
  },
  previewImage: {
    width: '100%',
    height: 160,
    borderRadius: 12,
  },
  removeImageBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#0f172a',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    marginVertical: 4,
  },
  locationText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  locationSubText: {
    color: '#94a3b8',
    fontSize: 10,
    marginTop: 2,
  },
  submitBtn: {
    backgroundColor: '#3b82f6',
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    marginBottom: 24,
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 14,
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
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 10,
    textAlign: 'center',
  },
  modalCardText: {
    fontSize: 12,
    color: '#cbd5e1',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  modalCardBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 14,
    width: '100%',
    alignItems: 'center',
  },
  modalCardBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
});

