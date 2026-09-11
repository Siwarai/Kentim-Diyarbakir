import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Alert, Modal, TextInput } from 'react-native';

export default function FieldTeamTasksScreen({ route, navigation }) {
    const teamCode = route?.params?.teamCode || 'TEAM-DISKI-01';
    const [tasks, setTasks] = useState([
        {
            reportId: 'REP-102',
            title: 'Bağlar Mevlana Halit Su Borusu Patlağı',
            category: 'WATER',
            priority: 'HIGH',
            status: 'ASSIGNED',
            address: 'Mevlana Halit Mah. 488. Sokak No:12, Bağlar / Diyarbakır',
            latitude: 37.9150,
            longitude: 40.2100,
            assignedDepartment: 'DİSKİ Genel Müdürlüğü',
            assignedTeamCode: 'TEAM-DISKI-01'
        },
        {
            reportId: 'REP-105',
            title: 'Kayapınar 75 Yolunda Rogar Tıkanıklığı',
            category: 'WATER',
            priority: 'NORMAL',
            status: 'ASSIGNED',
            address: 'Diclekent Mah. 75m Yolu Üzeri, Kayapınar / Diyarbakır',
            latitude: 37.9250,
            longitude: 40.1980,
            assignedDepartment: 'DİSKİ Genel Müdürlüğü',
            assignedTeamCode: 'TEAM-DISKI-01'
        }
    ]);

    const [selectedTask, setSelectedTask] = useState(null);
    const [proofModalVisible, setProofModalVisible] = useState(false);
    const [proofNotes, setProofNotes] = useState('');

    const handleResolveTask = () => {
        if (!selectedTask) return;
        setTasks(prev => prev.map(t => t.reportId === selectedTask.reportId ? { ...t, status: 'RESOLVED', proofImageUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?w=600', resolutionNotes: proofNotes || 'Saha ekibi tarafından onarım tamamlandı.' } : t));
        setProofModalVisible(false);
        setProofNotes('');
        Alert.alert('İşlem Başarılı', 'Çözüldü kanıt fotoğrafı ve raporu kaydedildi. Bildirim durumu güncellendi.');
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>👷 Saha Ekibi Görev Paneli</Text>
                <Text style={styles.subtitle}>Ekip Kodu: {teamCode}</Text>
            </View>

            <FlatList
                data={tasks}
                keyExtractor={item => item.reportId}
                contentContainerStyle={{ padding: 16 }}
                renderItem={({ item }) => (
                    <View style={styles.taskCard}>
                        <View style={styles.badgeRow}>
                            <Text style={[styles.badge, item.priority === 'HIGH' ? styles.badgeHigh : styles.badgeNormal]}>
                                {item.priority} ÖNCELİK
                            </Text>
                            <Text style={[styles.statusBadge, item.status === 'RESOLVED' ? styles.statusResolved : styles.statusAssigned]}>
                                {item.status === 'RESOLVED' ? '✅ ÇÖZÜLDÜ' : '⏳ SAHADA GÖREVDE'}
                            </Text>
                        </View>
                        <Text style={styles.taskTitle}>{item.title}</Text>
                        <Text style={styles.taskAddress}>📍 {item.address}</Text>

                        {item.status !== 'RESOLVED' ? (
                            <TouchableOpacity
                                style={styles.actionBtn}
                                onPress={() => { setSelectedTask(item); setProofModalVisible(true); }}
                            >
                                <Text style={styles.actionBtnText}>📸 Çözüldü Kanıtı Yükle & Tamamla</Text>
                            </TouchableOpacity>
                        ) : (
                            <Text style={styles.completedText}>Kanıt Raporu Yüklendi • Onarım Tamamlandı</Text>
                        )}
                    </View>
                )}
            />

            <Modal visible={proofModalVisible} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>📸 Çözüm Kanıt Fotoğrafı</Text>
                        <Text style={styles.modalSub}>{selectedTask?.title}</Text>

                        <Image
                            source={{ uri: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?w=600' }}
                            style={styles.proofPreview}
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Onarımı açıklayan saha notu..."
                            placeholderTextColor="#999"
                            value={proofNotes}
                            onChangeText={setProofNotes}
                        />

                        <View style={styles.btnRow}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={() => setProofModalVisible(false)}>
                                <Text style={styles.cancelBtnText}>İptal</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.submitBtn} onPress={handleResolveTask}>
                                <Text style={styles.submitBtnText}>Onayla & Kaydet</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0f172a' },
    header: { padding: 20, paddingTop: 50, backgroundColor: '#1e293b', borderBottomWidth: 1, borderBottomColor: '#334155' },
    title: { color: '#f8fafc', fontSize: 20, fontWeight: '700' },
    subtitle: { color: '#38bdf8', fontSize: 13, marginTop: 4 },
    taskCard: { backgroundColor: '#1e293b', borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#334155' },
    badgeRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, fontSize: 11, fontWeight: '700', overflow: 'hidden' },
    badgeHigh: { backgroundColor: '#ef444422', color: '#f87171' },
    badgeNormal: { backgroundColor: '#3b82f622', color: '#60a5fa' },
    statusBadge: { fontSize: 12, fontWeight: '700' },
    statusAssigned: { color: '#f59e0b' },
    statusResolved: { color: '#10b981' },
    taskTitle: { color: '#f1f5f9', fontSize: 16, fontWeight: '600', marginBottom: 4 },
    taskAddress: { color: '#94a3b8', fontSize: 13, marginBottom: 12 },
    actionBtn: { backgroundColor: '#0284c7', paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
    actionBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
    completedText: { color: '#10b981', fontStyle: 'italic', fontSize: 12, marginTop: 4 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', padding: 20 },
    modalContent: { backgroundColor: '#1e293b', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#38bdf8' },
    modalTitle: { color: '#f8fafc', fontSize: 18, fontWeight: '700' },
    modalSub: { color: '#94a3b8', fontSize: 13, marginBottom: 12 },
    proofPreview: { width: '100%', height: 160, borderRadius: 10, marginBottom: 12 },
    input: { backgroundColor: '#0f172a', color: '#fff', borderRadius: 8, padding: 12, marginBottom: 16 },
    btnRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
    cancelBtn: { paddingVertical: 10, paddingHorizontal: 16 },
    cancelBtnText: { color: '#94a3b8', fontWeight: '600' },
    submitBtn: { backgroundColor: '#10b981', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
    submitBtnText: { color: '#fff', fontWeight: '700' }
});
