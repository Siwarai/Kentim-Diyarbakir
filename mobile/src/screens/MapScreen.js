import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Modal, Image, ActivityIndicator } from 'react-native';
import MapView, { Marker, Callout, Circle } from 'react-native-maps';
import { Flame, MapPin, Filter, Layers, RefreshCw, X, ShieldAlert, Truck, Droplets, AlertTriangle, Phone } from 'lucide-react-native';
import { COLORS, DISTRICTS } from '../constants/theme';
import { getReports, getOfficialNotices, getFieldTeams } from '../services/api';

export default function MapScreen() {
  const [selectedDistrict, setSelectedDistrict] = useState('Tümü');
  const [isHeatmapMode, setIsHeatmapMode] = useState(false);
  const [reports, setReports] = useState([]);
  const [notices, setNotices] = useState([]);
  const [fieldTeams, setFieldTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPin, setSelectedPin] = useState(null);

  // Diyarbakır Center Coordinates
  const initialRegion = {
    latitude: 37.9150,
    longitude: 40.2100,
    latitudeDelta: 0.0822,
    longitudeDelta: 0.0821,
  };

  useEffect(() => {
    loadMapData();
  }, [selectedDistrict]);

  const loadMapData = async () => {
    setLoading(true);
    try {
      const reportsData = await getReports(null, selectedDistrict === 'Tümü' ? null : selectedDistrict);
      const noticesData = await getOfficialNotices();
      const teamsData = await getFieldTeams();

      setReports(reportsData.length > 0 ? reportsData : getDemoReports());
      setNotices(noticesData.length > 0 ? noticesData : getDemoNotices());
      setFieldTeams(teamsData.length > 0 ? teamsData : getDemoTeams());
    } catch (err) {
      setReports(getDemoReports());
      setNotices(getDemoNotices());
      setFieldTeams(getDemoTeams());
    } finally {
      setLoading(false);
    }
  };

  const getDemoReports = () => [
    { id: "REP-1", title: "Kayapınar 75 Yolunda Çukur", categoryCode: "ROAD_DAMAGE", departmentName: "Fen İşleri", latitude: 37.9320, longitude: 40.1890, addressText: "75. Yıl Bulvarı, Kayapınar", supportCount: 14, status: "IN_PROGRESS", publicDisplayName: "A.Y." },
    { id: "REP-2", title: "Sur İçi Su Baskını Vana Patlağı", categoryCode: "WATER", departmentName: "DİSKİ", latitude: 37.9135, longitude: 40.2370, addressText: "Gazi Caddesi, Sur", supportCount: 29, status: "REVIEWING", publicDisplayName: "M.K." },
    { id: "REP-3", title: "Bağlar 5 Nolu Çöp Birikmesi", categoryCode: "WASTE", departmentName: "Çevre Koruma", latitude: 37.9160, longitude: 40.2030, addressText: "Cemiloğlu Cad., Bağlar", supportCount: 8, status: "RESOLVED", publicDisplayName: "S.B." }
  ];

  const getDemoNotices = () => [
    { id: "NOT-1", title: "Kayapınar Planlı Su Kesintisi", noticeType: "WATER", departmentName: "DİSKİ Genel Müdürlüğü", latitude: 37.9300, longitude: 40.1850, districtName: "Kayapınar", content: "Ana boru yenileme çalışması nedeniyle 08:00 - 17:00 arası su verilemeyecektir." },
    { id: "NOT-2", title: "Sur İçi Asfalt Yenileme Yol Kapama", noticeType: "ROAD", departmentName: "Fen İşleri Dairesi", latitude: 37.9120, longitude: 40.2350, districtName: "Sur", content: "Tarihi Sur içi kavşakta yol kapaması yapılacaktır." }
  ];

  const getDemoTeams = () => [
    { teamCode: "FEN-EKIP-01", departmentCode: "FEN", teamName: "Kayapınar Asfalt Yanal Ekibi", leaderName: "Ahmet Yılmaz", vehiclePlate: "21 AB 101", currentLatitude: 37.9340, currentLongitude: 40.1910, status: "ON_ROUTE" },
    { teamCode: "DISKI-EKIP-04", departmentCode: "DISKI", teamName: "Sur İçi Su Şebeke Ekibi", leaderName: "Mehmet Demir", vehiclePlate: "21 DC 404", currentLatitude: 37.9140, currentLongitude: 40.2380, status: "ON_SITE" },
    { teamCode: "ZABITA-EKIP-02", departmentCode: "ZABITA", teamName: "Bağlar Esnaf Devriyesi", leaderName: "Hasan Çelik", vehiclePlate: "21 ZBT 02", currentLatitude: 37.9170, currentLongitude: 40.2050, status: "ON_ROUTE" }
  ];

  return (
    <View style={styles.container}>
      
      {/* DISTRICT FILTER SCROLLBAR */}
      <View style={styles.filterHeader}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.districtScroll}>
          {DISTRICTS.map((dist) => (
            <TouchableOpacity
              key={dist}
              style={[styles.districtPill, selectedDistrict === dist && styles.activeDistrictPill]}
              onPress={() => setSelectedDistrict(dist)}
            >
              <Text style={[styles.districtText, selectedDistrict === dist && styles.activeDistrictText]}>
                {dist}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* HEATMAP / PIN TOGGLE FLOATING BUTTON */}
      <View style={styles.floatingControls}>
        <TouchableOpacity
          style={[styles.controlBtn, isHeatmapMode && styles.activeHeatmapBtn]}
          onPress={() => setIsHeatmapMode(!isHeatmapMode)}
        >
          <Flame color={isHeatmapMode ? '#fef08a' : '#ef4444'} size={18} />
          <Text style={styles.controlBtnText}>
            {isHeatmapMode ? '🔥 Isı Haritası' : '📍 Pim Görünümü'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlBtn} onPress={loadMapData}>
          <RefreshCw color="#60a5fa" size={16} />
        </TouchableOpacity>
      </View>

      {/* MAPVIEW BASE CONTAINER */}
      <MapView
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {/* HEATMAP CIRCLES */}
        {isHeatmapMode && reports.map((rep) => (
          <Circle
            key={`heat-${rep.id}`}
            center={{ latitude: rep.latitude, longitude: rep.longitude }}
            radius={250 + (rep.supportCount || 1) * 30}
            fillColor="rgba(239, 68, 68, 0.35)"
            strokeColor="rgba(239, 68, 68, 0.8)"
          />
        ))}

        {/* CITIZEN REPORT MARKERS */}
        {!isHeatmapMode && reports.map((rep) => {
          let pinColor = COLORS.catRoad;
          if (rep.categoryCode === 'WATER') pinColor = COLORS.catWater;
          else if (rep.categoryCode === 'WASTE') pinColor = COLORS.catWaste;
          else if (rep.categoryCode === 'ZABITA') pinColor = COLORS.catZabita;

          return (
            <Marker
              key={`report-${rep.id}`}
              coordinate={{ latitude: rep.latitude, longitude: rep.longitude }}
              pinColor={pinColor}
              onPress={() => setSelectedPin({ type: 'REPORT', data: rep })}
            >
              <Callout onPress={() => setSelectedPin({ type: 'REPORT', data: rep })}>
                <View style={styles.calloutBox}>
                  <Text style={styles.calloutTitle}>{rep.title}</Text>
                  <Text style={styles.calloutSub}>{rep.addressText}</Text>
                  <Text style={styles.calloutBadge}>{rep.departmentName} • {rep.supportCount} Destek</Text>
                </View>
              </Callout>
            </Marker>
          );
        })}

        {/* OFFICIAL MUNICIPALITY NOTICES MARKERS */}
        {!isHeatmapMode && notices.map((not) => (
          <Marker
            key={`notice-${not.id}`}
            coordinate={{ latitude: not.latitude, longitude: not.longitude }}
            pinColor={COLORS.purple}
            onPress={() => setSelectedPin({ type: 'NOTICE', data: not })}
          >
            <Callout onPress={() => setSelectedPin({ type: 'NOTICE', data: not })}>
              <View style={styles.calloutBox}>
                <Text style={[styles.calloutTitle, { color: COLORS.purple }]}>📢 {not.title}</Text>
                <Text style={styles.calloutSub}>{not.departmentName}</Text>
              </View>
            </Callout>
          </Marker>
        ))}

        {/* LIVE FIELD TEAMS VEHICLE MARKERS */}
        {!isHeatmapMode && fieldTeams.map((team) => (
          <Marker
            key={`team-${team.teamCode}`}
            coordinate={{ latitude: team.currentLatitude, longitude: team.currentLongitude }}
            pinColor={COLORS.secondary}
            onPress={() => setSelectedPin({ type: 'TEAM', data: team })}
          >
            <Callout onPress={() => setSelectedPin({ type: 'TEAM', data: team })}>
              <View style={styles.calloutBox}>
                <Text style={[styles.calloutTitle, { color: COLORS.secondary }]}>🚜 {team.teamName}</Text>
                <Text style={styles.calloutSub}>Şef: {team.leaderName} ({team.vehiclePlate})</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  filterHeader: {
    position: 'absolute',
    top: 12,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  districtScroll: {
    paddingHorizontal: 12,
    gap: 8,
  },
  districtPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  activeDistrictPill: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  districtText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  activeDistrictText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  floatingControls: {
    position: 'absolute',
    top: 60,
    right: 14,
    zIndex: 10,
    flexDirection: 'row',
    gap: 8,
  },
  controlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  activeHeatmapBtn: {
    backgroundColor: COLORS.danger,
    borderColor: COLORS.danger,
  },
  controlBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  map: {
    flex: 1,
  },
});
