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

  const categories = [
    { code: 'ROAD_DAMAGE', label: '🚗 Yol / Trafik Hasarı', color: COLORS.catRoad },
    { code: 'WATER', label: '💧 DİSKİ Su Arızası', color: COLORS.catWater },
    { code: 'WASTE', label: '🧹 Çevre / Çöp Birikmesi', color: COLORS.catWaste },
    { code: 'ZABITA', label: '👮 Zabıta / İşgal', color: COLORS.catZabita },
    { code: 'EMERGENCY', label: '🚨 Acil Durum', color: COLORS.catEmergency },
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

      {/* TITLE & DESCRIPTION INPUTS */}
      <Text style={styles.fieldLabel}>Bildirim Başlığı:</Text>
      <TextInput
        style={styles.input}
        placeholder="Örn: 75 Yolu üzerinde büyük asfalt çukuru..."
        placeholderTextColor="#64748b"
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.fieldLabel}>Açıklama & Detaylar:</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Sorunun detaylarını, tam yerini ve aciliyetini yazınız..."
        placeholderTextColor="#64748b"
        multiline
        numberOfLines={4}
        value={description}
        onChangeText={setDescription}
      />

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
  input: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 14,
    color: '#ffffff',
    fontSize: 13,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  textArea: {
    height: 90,
    textAlignVertical: 'top',
  },
});
