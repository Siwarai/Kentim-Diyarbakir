/**
 * MapComponent - Diyarbakır GIS & Interactive Issue/Request Map
 * Includes seamless map-to-feed post navigation, auto-scrolling & comment expansion
 */
import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Truck, QrCode, Navigation, Sparkles, Pin } from 'lucide-react';
import QrVerificationModal from './QrVerificationModal';

// Custom Map Marker Colors based on categories
const createCustomIcon = (color) => {
  return L.divIcon({
    className: 'custom-map-icon',
    html: `<div style="background-color: ${color}; width: 22px; height: 22px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 14px ${color};"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

const createEventIcon = (symbol, bgGradient = 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)', shadowColor = 'rgba(168, 85, 247, 0.8)') => {
  return L.divIcon({
    className: 'custom-event-icon',
    html: `<div style="
      background: ${bgGradient};
      color: white;
      width: 38px;
      height: 38px;
      border-radius: 50%;
      border: 2px solid #ffffff;
      box-shadow: 0 0 20px ${shadowColor}, 0 4px 14px rgba(0,0,0,0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 19px;
      transition: transform 0.2s ease;
    ">${symbol}</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  });
};

const getEventCategoryDetails = (evt) => {
  const typeUpper = (evt.eventType || evt.eventCategoryCode || '').toUpperCase();
  const textUpper = ((evt.title || '') + ' ' + (evt.content || '')).toUpperCase();

  if (typeUpper === 'KONSER' || textUpper.includes('KONSER') || textUpper.includes('MÜZİK') || textUpper.includes('DENGBÊJ')) {
    return { symbol: '🎵', categoryName: 'Konser & Canlı Müzik', bg: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)', shadow: 'rgba(168, 85, 247, 0.8)' };
  }
  if (typeUpper === 'FESTIVAL' || textUpper.includes('FESTİVAL') || textUpper.includes('ŞENLİK')) {
    return { symbol: '🎪', categoryName: 'Festival & Kent Şenliği', bg: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)', shadow: 'rgba(236, 72, 153, 0.8)' };
  }
  if (typeUpper === 'TIYATRO' || textUpper.includes('TİYATRO') || textUpper.includes('SAHNE') || textUpper.includes('GOSTERI')) {
    return { symbol: '🎭', categoryName: 'Tiyatro & Sahne Sanatları', bg: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)', shadow: 'rgba(244, 63, 94, 0.8)' };
  }
  if (typeUpper === 'GASTRONOMI' || textUpper.includes('GASTRONOMİ') || textUpper.includes('MUTFAK') || textUpper.includes('LEZZET') || textUpper.includes('YEMEK') || textUpper.includes('MEFTUNE')) {
    return { symbol: '🍖', categoryName: 'Gastronomi & Yemek Şenliği', bg: 'linear-gradient(135deg, #f97316 0%, #c2410c 100%)', shadow: 'rgba(249, 115, 22, 0.8)' };
  }
  if (typeUpper === 'KERMES' || textUpper.includes('KERMES') || textUpper.includes('EL EMEĞİ') || textUpper.includes('PAZAR')) {
    return { symbol: '🛍️', categoryName: 'Kermes & El Emeği Pazarı', bg: 'linear-gradient(135deg, #14b8a6 0%, #0f766e 100%)', shadow: 'rgba(20, 184, 166, 0.8)' };
  }
  if (typeUpper === 'KITAP' || textUpper.includes('KİTAP') || textUpper.includes('İMZA') || textUpper.includes('YAZAR')) {
    return { symbol: '📚', categoryName: 'Kitap Fuarı & İmza Günleri', bg: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', shadow: 'rgba(59, 130, 246, 0.8)' };
  }
  if (typeUpper === 'SPOR' || textUpper.includes('SPOR') || textUpper.includes('TURNUVA') || textUpper.includes('MARATON') || textUpper.includes('KARPUZ')) {
    return { symbol: '🏆', categoryName: 'Spor Turnuvası & Yarışma', bg: 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)', shadow: 'rgba(234, 179, 8, 0.8)' };
  }
  if (typeUpper === 'SINEMA' || textUpper.includes('SİNEMA') || textUpper.includes('FİLM') || textUpper.includes('AÇIK HAVA SİNEMA')) {
    return { symbol: '🎬', categoryName: 'Sinema & Film Gösterimi', bg: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)', shadow: 'rgba(139, 92, 246, 0.8)' };
  }
  if (typeUpper === 'COCUK' || textUpper.includes('ÇOCUK') || textUpper.includes('GENÇLİK') || textUpper.includes('PARKURU')) {
    return { symbol: '🎈', categoryName: 'Çocuk & Gençlik Şenliği', bg: 'linear-gradient(135deg, #d946ef 0%, #a21caf 100%)', shadow: 'rgba(217, 70, 239, 0.8)' };
  }
  if (typeUpper === 'SERGI' || textUpper.includes('SERGİ') || textUpper.includes('RESİM') || textUpper.includes('GALERİ')) {
    return { symbol: '🎨', categoryName: 'Sergi & Sanat Galerisi', bg: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)', shadow: 'rgba(99, 102, 241, 0.8)' };
  }
  if (typeUpper === 'SOYLESI' || textUpper.includes('SÖYLEŞİ') || textUpper.includes('PANEL') || textUpper.includes('KONFERANS')) {
    return { symbol: '🎤', categoryName: 'Konferans, Panel & Söyleşi', bg: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', shadow: 'rgba(2, 132, 199, 0.8)' };
  }
  if (typeUpper === 'DOGA' || textUpper.includes('DOĞA') || textUpper.includes('YÜRÜYÜŞ') || textUpper.includes('KAMP') || textUpper.includes('BİSİKLET')) {
    return { symbol: '🥾', categoryName: 'Doğa Yürüyüşü & Kamp', bg: 'linear-gradient(135deg, #10b981 0%, #047857 100%)', shadow: 'rgba(16, 185, 129, 0.8)' };
  }
  if (typeUpper === 'BAYRAM' || textUpper.includes('BAYRAM') || textUpper.includes('RESMİ TÖREN') || textUpper.includes('KUTLAMA')) {
    return { symbol: '🎆', categoryName: 'Milli Bayram & Resmi Kutlama', bg: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)', shadow: 'rgba(239, 68, 68, 0.8)' };
  }
  if (typeUpper === 'CEVRE' || textUpper.includes('FİDAN') || textUpper.includes('AĞAÇ') || textUpper.includes('ÇEVRE')) {
    return { symbol: '🌱', categoryName: 'Fidan Dikişi & Çevre Etkinliği', bg: 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)', shadow: 'rgba(34, 197, 94, 0.8)' };
  }

  // Fallback for "Diğer" (Unspecified): Exploding Cocktail & Celebration Icon 🍹 / 🎉
  return { symbol: '🍹', categoryName: 'Diğer Etkinlikler', bg: 'linear-gradient(135deg, #f43f5e 0%, #d946ef 100%)', shadow: 'rgba(244, 63, 94, 0.8)' };
};

const createTeamIcon = (emoji, color) => {
  return L.divIcon({
    className: 'custom-team-icon',
    html: `<div style="background: ${color}; color: white; width: 32px; height: 32px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 14px ${color}; display: flex; align-items: center; justify-content: center; font-size: 16px;">${emoji}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17]
  });
};

const getCategoryIconDetails = (catCode) => {
  switch ((catCode || '').toUpperCase()) {
    case 'ROAD_DAMAGE':
      return { icon: '🛣️', bg: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', shadow: 'rgba(239, 68, 68, 0.7)' };
    case 'WATER':
      return { icon: '💧', bg: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', shadow: 'rgba(2, 132, 199, 0.7)' };
    case 'ELECTRICITY':
      return { icon: '⚡', bg: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', shadow: 'rgba(245, 158, 11, 0.7)' };
    case 'WASTE':
      return { icon: '🗑️', bg: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', shadow: 'rgba(16, 185, 129, 0.7)' };
    case 'ZABITA':
      return { icon: '👮', bg: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', shadow: 'rgba(249, 115, 22, 0.7)' };
    case 'FIRE_STUBBLE':
      return { icon: '🔥', bg: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', shadow: 'rgba(220, 38, 38, 0.7)' };
    case 'SOCIAL_ASSIST':
      return { icon: '🤝', bg: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)', shadow: 'rgba(168, 85, 247, 0.8)' };
    case 'ELDERLY_CARE':
      return { icon: '👴', bg: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)', shadow: 'rgba(236, 72, 153, 0.7)' };
    case 'LIGHTING':
      return { icon: '💡', bg: 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)', shadow: 'rgba(234, 179, 8, 0.7)' };
    case 'ANIMALS':
      return { icon: '🐾', bg: 'linear-gradient(135deg, #0d9488 0%, #0f766e 100%)', shadow: 'rgba(20, 184, 166, 0.95)', isLarge: true };
    case 'PARK_DAMAGE':
      return { icon: '🌳', bg: 'linear-gradient(135deg, #22c55e 0%, #15803d 100%)', shadow: 'rgba(34, 197, 94, 0.7)' };
    case 'TRANSPORT':
      return { icon: '🚌', bg: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', shadow: 'rgba(59, 130, 246, 0.7)' };
    case 'NOISE':
      return { icon: '📢', bg: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)', shadow: 'rgba(139, 92, 246, 0.7)' };
    case 'EMERGENCY':
      return { icon: '🚨', bg: 'linear-gradient(135deg, #ef4444 0%, #991b1b 100%)', shadow: 'rgba(239, 68, 68, 0.9)' };
    case 'OTHER':
    default:
      return { icon: '...', bg: 'linear-gradient(135deg, #1e293b 0%, #020617 100%)', shadow: 'rgba(255, 255, 255, 0.4)' };
  }
};

const createReportCategoryIcon = (catCode) => {
  const details = getCategoryIconDetails(catCode);
  const isDots = details.icon === '...';
  const isAnimals = (catCode || '').toUpperCase() === 'ANIMALS';

  const size = isAnimals ? 42 : 36;
  const fontSize = isDots ? '18px' : (isAnimals ? '22px' : '17px');
  const anchor = size / 2;

  return L.divIcon({
    className: 'custom-report-category-icon',
    html: `
      <div style="
        background: ${details.bg};
        color: white;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        border: ${isAnimals ? '3px solid #ffffff' : '2px solid #ffffff'};
        box-shadow: 0 0 ${isAnimals ? '22px' : '18px'} ${details.shadow}, 0 4px 12px rgba(0,0,0,0.6);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: ${fontSize};
        font-weight: ${isDots || isAnimals ? '900' : 'bold'};
        letter-spacing: ${isDots ? '-1px' : 'normal'};
        line-height: 1;
        transition: transform 0.2s ease;
      ">
        ${details.icon}
      </div>
    `,
    iconSize: [size + 2, size + 2],
    iconAnchor: [anchor + 1, anchor + 1]
  });
};

const categoryColors = {
  ROAD_DAMAGE: '#ef4444',
  WASTE: '#10b981',
  WATER: '#0284c7',
  ELECTRICITY: '#f59e0b',
  ZABITA: '#f97316',
  EMERGENCY: '#dc2626',
  NOTICE: '#a855f7'
};

export default function MapComponent({ reports = [], officialNotices = [], onSelectReport, selectedReportId, onDeleteReport, onUpdateStatus, currentUser }) {
  const [mapViewMode, setMapViewMode] = useState('reports'); // 'reports' (Sorun/Talep Haritası) | 'events' (Etkinlik Haritası) | 'traffic' (Canlı Trafik)
  const [trafficProvider, setTrafficProvider] = useState('yandex'); // 'yandex' | 'google'
  const [fieldTeams, setFieldTeams] = useState([]);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [selectedTeamForQr, setSelectedTeamForQr] = useState(null);
  const [proofModalReport, setProofModalReport] = useState(null);
  const [proofPhotoUrl, setProofPhotoUrl] = useState('');

  const isSuperAdminOrAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_yonetici' || currentUser?.role === 'super_admin' || currentUser?.role === 'manager' || currentUser?.role === 'area_manager';

  useEffect(() => {
    fetchFieldTeams();
  }, []);

  const fetchFieldTeams = async () => {
    try {
      const res = await fetch('/api/field-teams');
      if (res.ok) {
        const data = await res.json();
        setFieldTeams(data);
      } else {
        setFieldTeams(getDemoTeams());
      }
    } catch (err) {
      setFieldTeams(getDemoTeams());
    }
  };

  const getDemoTeams = () => [
    { teamCode: "FEN-EKIP-01", departmentCode: "FEN", teamName: "Kayapınar Asfalt Yanal Ekibi", leaderName: "Ahmet Yılmaz", vehiclePlate: "21 AB 101", vehicleType: "Asfalt Aracı", currentLatitude: 37.9320, currentLongitude: 40.1890, status: "ON_ROUTE", qrSecretCode: "QR-FEN-101" },
    { teamCode: "DISKI-EKIP-04", departmentCode: "DISKI", teamName: "Sur İçi Su Şebeke Ekibi", leaderName: "Mehmet Demir", vehiclePlate: "21 DC 404", vehicleType: "Vidanjör", currentLatitude: 37.9135, currentLongitude: 40.2370, status: "ON_SITE", qrSecretCode: "QR-DISKI-404" },
    { teamCode: "ZABITA-EKIP-02", departmentCode: "ZABITA", teamName: "Bağlar Esnaf Devriyesi", leaderName: "Hasan Çelik", vehiclePlate: "21 ZBT 02", vehicleType: "Devriye", currentLatitude: 37.9160, currentLongitude: 40.2030, status: "ON_ROUTE", qrSecretCode: "QR-ZABITA-02" },
    { teamCode: "YASLI-EKIP-01", departmentCode: "YASLI_SAGLIK", teamName: "Yenişehir Mobil Evde Bakım", leaderName: "Ayşe Kaya", vehiclePlate: "21 SGK 01", vehicleType: "Ambulans", currentLatitude: 37.9210, currentLongitude: 40.2190, status: "ON_SITE", qrSecretCode: "QR-YASLI-01" },
    { teamCode: "PARK-EKIP-03", departmentCode: "PARK_BAHCE", teamName: "75 Parkı Peyzaj Ekibi", leaderName: "Ömer Aslan", vehiclePlate: "21 PB 03", vehicleType: "Sulama", currentLatitude: 37.9360, currentLongitude: 40.1780, status: "STANDBY", qrSecretCode: "QR-PARK-03" }
  ];

  // Diyarbakır Merkez Koordinatı
  const diyarbakirCenter = [37.9150, 40.2100];
  const isReportsMode = mapViewMode === 'reports';
  const isEventsMode = mapViewMode === 'events';
  const isTrafficMode = mapViewMode === 'traffic';

  // Yandex & Google Canlı Trafik Embed URL'leri
  const yandexTrafficUrl = "https://yandex.com.tr/map-widget/v1/?ll=40.214081%2C37.917118&z=12.5&l=map%2Ctrf";
  const googleTrafficUrl = "https://maps.google.com/maps?q=Diyarbak%C4%B1r&t=m&z=13&layer=t&output=embed";

  // Resmî Belediye Etkinlikleri Listesi (Etkinlik Haritasında Görüntülenecek)
  const municipalEvents = (officialNotices && officialNotices.length > 0) ? officialNotices : [
    { id: 'evt-1', departmentName: 'DBB Kültür ve Sosyal İşler Dairesi', noticeType: 'CULTURE', title: 'Güneydoğu Anadolu Gastronomi ve Mutfak Sanatları Festivali', content: 'Fiskaya Seyir Terası ve Hevsel Bahçeleri alanında yöresel lezzet sunumları, meftune ve kaburga dolması atölyeleri, el emeği kadın kermesi ve akşam dengbêj dinletileri.', districtName: 'Sur / Fiskaya', latitude: 37.9190, longitude: 40.2320 },
    { id: 'evt-2', departmentName: 'DBB Gençlik ve Spor Hizmetleri Dairesi', noticeType: 'CULTURE', title: 'Sur Kültür Yolu & Dağkapı Meydanı Açık Hava Konser Programı', content: 'Dağkapı Meydanı açık hava sahnesinde yerel sanatçılarımızın katılımıyla kültür sanat konserleri, erbane gösterileri ve kermes alanı.', districtName: 'Sur / Dağkapı', latitude: 37.9175, longitude: 40.2185 },
    { id: 'evt-3', departmentName: 'DBB Tarımsal Hizmetler Dairesi', noticeType: 'CULTURE', title: '75 Parkı Geleneksel Diyarbakır Karpuz Festivali & Yarışması', content: 'Kayapınar 75 Parkı amfisinde en ağır karpuz yarışması, halk oyunları şöleni, çocuk oyun parkuru ve yöresel çiftçi kermesi stantları.', districtName: 'Kayapınar', latitude: 37.9370, longitude: 40.1760 },
    { id: 'evt-4', departmentName: 'DBB Kadın ve Aile Hizmetleri Dairesi', noticeType: 'CULTURE', title: 'Ofis Sanat Sokağı Gençlik El Emeği Kermesi ve Kitap İmzalamaları', content: 'Ofis Sanat Sokağı ve Anıtpark meydanında kadın kooperatiflerimizin ürettiği el sanatı ürünler kermesi ve yazar buluşmaları.', districtName: 'Yenişehir / Ofis', latitude: 37.9220, longitude: 40.2110 },
  ];

  return (
    <div style={{ width: '100%', height: '100%', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', position: 'relative' }}>
      
      {/* MAP VIEW TOGGLE OVERLAY BUTTONS */}
      <div style={{ position: 'absolute', top: '14px', right: '14px', zIndex: 1000, display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setMapViewMode('reports')}
          style={{
            padding: '8px 14px',
            borderRadius: '10px',
            fontSize: '0.8rem',
            fontWeight: '700',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: isReportsMode ? '#3b82f6' : 'rgba(15, 23, 42, 0.9)',
            color: 'white',
            boxShadow: isReportsMode ? '0 0 14px rgba(59, 130, 246, 0.5)' : '0 4px 12px rgba(0,0,0,0.3)',
            backdropFilter: 'blur(8px)',
            transition: 'all 0.2s'
          }}
        >
          <Pin size={16} />
          📌 Sorun/Talep Haritası
        </button>

        <button
          onClick={() => setMapViewMode('events')}
          style={{
            padding: '8px 14px',
            borderRadius: '10px',
            fontSize: '0.8rem',
            fontWeight: '700',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: isEventsMode ? 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)' : 'rgba(15, 23, 42, 0.9)',
            color: 'white',
            boxShadow: isEventsMode ? '0 0 16px rgba(168, 85, 247, 0.6)' : '0 4px 12px rgba(0,0,0,0.3)',
            backdropFilter: 'blur(8px)',
            transition: 'all 0.2s'
          }}
        >
          <Sparkles size={16} color={isEventsMode ? '#fef08a' : '#c084fc'} />
          🎭 Etkinlik Haritası (Kermes, Konser, Festival)
        </button>

        <button
          onClick={() => setMapViewMode('traffic')}
          style={{
            padding: '8px 14px',
            borderRadius: '10px',
            fontSize: '0.8rem',
            fontWeight: '700',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: isTrafficMode ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'rgba(15, 23, 42, 0.9)',
            color: 'white',
            boxShadow: isTrafficMode ? '0 0 16px rgba(16, 185, 129, 0.5)' : '0 4px 12px rgba(0,0,0,0.3)',
            backdropFilter: 'blur(8px)',
            transition: 'all 0.2s'
          }}
        >
          <Truck size={16} color={isTrafficMode ? '#a7f3d0' : '#34d399'} />
          🚦 Diyarbakır Canlı Trafik Haritası
        </button>
      </div>

      {/* CANLI TRAFİK SEÇENEĞİ SOL ÜST SEÇİM BUTONLARI (Sadece Trafik Modunda) */}
      {isTrafficMode && (
        <div style={{
          position: 'absolute',
          top: '14px',
          left: '14px',
          zIndex: 1000,
          display: 'flex',
          gap: '6px',
          background: 'rgba(15, 23, 42, 0.92)',
          backdropFilter: 'blur(8px)',
          padding: '6px',
          borderRadius: '12px',
          border: '1px solid rgba(16, 185, 129, 0.3)'
        }}>
          <button
            onClick={() => setTrafficProvider('yandex')}
            style={{
              padding: '6px 12px',
              fontSize: '0.75rem',
              fontWeight: '700',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              background: trafficProvider === 'yandex' ? '#10b981' : 'transparent',
              color: trafficProvider === 'yandex' ? '#0f172a' : '#cbd5e1',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Navigation size={13} />
            🔴 Yandex Canlı Trafik Haritası
          </button>
          <button
            onClick={() => setTrafficProvider('google')}
            style={{
              padding: '6px 12px',
              fontSize: '0.75rem',
              fontWeight: '700',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              background: trafficProvider === 'google' ? '#3b82f6' : 'transparent',
              color: trafficProvider === 'google' ? 'white' : '#cbd5e1',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Navigation size={13} />
            🌐 Google Traffic Haritası
          </button>
        </div>
      )}

      {/* DİYARBAKIR GERÇEK ZAMANLI TRAFİK YOĞUNLUK HARİTASI (Yandex / Google Embed) */}
      {isTrafficMode ? (
        <iframe
          title="Diyarbakır Canlı Trafik Yoğunluk Haritası"
          src={trafficProvider === 'yandex' ? yandexTrafficUrl : googleTrafficUrl}
          width="100%"
          height="100%"
          style={{ border: 0, borderRadius: '16px', background: '#0f172a' }}
          allowFullScreen
        />
      ) : (
        <MapContainer center={diyarbakirCenter} zoom={13} style={{ width: '100%', height: '100%' }}>
        {/* OpenStreetMap Tile Layer */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* 🎭 ETKİNLİK HARİTASI (BELEDİYE KERMES, KONSER, FESTİVAL VE YARIŞMALARI) */}
        {isEventsMode && municipalEvents.map((evt) => {
          if (!evt.latitude || !evt.longitude) return null;

          const evtDetails = getEventCategoryDetails(evt);
          const icon = createEventIcon(evtDetails.symbol, evtDetails.bg, evtDetails.shadow);

          return (
            <React.Fragment key={`evt-${evt.id}`}>
              {/* Etkinlik Çevresi Halka Vurgusu (Mor/Pembe Işıltılı Daire) */}
              <Circle
                center={[evt.latitude, evt.longitude]}
                pathOptions={{
                  color: '#c084fc',
                  fillColor: '#a855f7',
                  fillOpacity: 0.22,
                  weight: 2
                }}
                radius={380}
              />
              <Marker
                position={[evt.latitude, evt.longitude]}
                icon={icon}
              >
                <Popup>
                  <div style={{ padding: '8px', maxWidth: '280px' }}>
                    
                    {/* AFİŞ FOTOĞRAFI VARSA POPUP İÇİNDE ŞIK GÖSTER */}
                    {evt.imageUrl && (
                      <div style={{ position: 'relative', width: '100%', height: '130px', borderRadius: '8px', overflow: 'hidden', marginBottom: '8px', border: '1px solid rgba(255,255,255,0.15)' }}>
                        <img src={evt.imageUrl} alt={evt.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <span style={{ position: 'absolute', bottom: '4px', right: '4px', background: 'rgba(15, 23, 42, 0.85)', color: '#f472b6', padding: '2px 6px', borderRadius: '4px', fontSize: '0.62rem', fontWeight: '800' }}>
                          📸 AFİŞ
                        </span>
                      </div>
                    )}

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                      <span style={{ fontSize: '1.1rem' }}>{evtDetails.symbol}</span>
                      <span style={{ fontSize: '0.72rem', fontWeight: '800', color: '#c084fc', textTransform: 'uppercase' }}>
                        {evtDetails.categoryName}
                      </span>
                    </div>
                    <h4 style={{ fontSize: '0.92rem', fontWeight: '700', margin: '0 0 6px 0', color: '#f8fafc', lineHeight: '1.3' }}>
                      {evt.title}
                    </h4>
                    <p style={{ fontSize: '0.78rem', color: '#cbd5e1', lineHeight: '1.35', marginBottom: '8px' }}>
                      {evt.content}
                    </p>
                    <div style={{ background: 'rgba(168, 85, 247, 0.12)', padding: '6px 8px', borderRadius: '6px', fontSize: '0.72rem', color: '#e9d5ff', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <div>📍 <strong>Konum:</strong> {evt.districtName || evt.addressText || 'Diyarbakır'}</div>
                      <div>🏛️ <strong>Birim:</strong> {evt.departmentName || 'DBB Kültür Dairesi'}</div>
                      <div>🎟️ <strong>Katılım:</strong> <span style={{ color: '#34d399', fontWeight: '700' }}>Ücretsiz (Tüm Halkımız Davetlidir)</span></div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            </React.Fragment>
          );
        })}

        {/* 📌 SORUN/TALEP HARİTASI (VATANDAŞ BİLDİRİM PİMLERİ) */}
        {isReportsMode && reports.map((report) => {
          if (!report.latitude || !report.longitude) return null;
          const color = categoryColors[report.categoryCode] || '#3b82f6';
          const icon = createReportCategoryIcon(report.categoryCode);

          return (
            <Marker
              key={report.id}
              position={[report.latitude, report.longitude]}
              icon={icon}
              eventHandlers={{
                click: () => onSelectReport && onSelectReport(report)
              }}
            >
              <Popup>
                <div 
                  onClick={() => onSelectReport && onSelectReport(report)}
                  style={{ 
                    padding: '8px', 
                    maxWidth: '280px', 
                    cursor: 'pointer',
                    borderRadius: '10px',
                    transition: 'all 0.2s ease'
                  }}
                  title="Gönderiye Git ve Yorum/Destek Yap"
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: '800', color: color, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      {report.categoryName || report.categoryCode}
                    </span>
                    <span style={{ fontSize: '0.65rem', background: report.status === 'RESOLVED' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(59, 130, 246, 0.2)', color: report.status === 'RESOLVED' ? '#34d399' : '#60a5fa', border: report.status === 'RESOLVED' ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid rgba(59, 130, 246, 0.4)', padding: '2px 7px', borderRadius: '6px', fontWeight: '700' }}>
                      {report.status === 'RESOLVED' ? '🟢 ÇÖZÜLDÜ' : report.status}
                    </span>
                  </div>
                  <h4 style={{ fontSize: '0.92rem', fontWeight: '700', marginBottom: '4px', color: '#f8fafc', lineHeight: '1.3' }}>
                    {report.title}
                  </h4>
                  <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '8px', lineHeight: '1.3' }}>
                    📍 {report.addressText || 'Diyarbakır'}
                  </p>

                  {/* 📸 ÖNCE / SONRA ÇÖZÜM KANITI FOTOĞRAF KARŞILAŞTIRMASI */}
                  {(report.beforeAfterImageUrl || report.status === 'RESOLVED') ? (
                    <div style={{ marginBottom: '8px', background: 'rgba(15, 23, 42, 0.8)', padding: '6px', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                      <div style={{ fontSize: '0.68rem', fontWeight: '800', color: '#34d399', marginBottom: '4px', textTransform: 'uppercase' }}>
                        ✨ Önce / Sonra Çözüm Kanıtı
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                        <div style={{ position: 'relative', height: '85px', borderRadius: '6px', overflow: 'hidden', border: '1px solid rgba(239, 68, 68, 0.4)' }}>
                          <img src={report.imageUrl || "/uploads/desktop_img_1_Ekran_goruntusu_2026-09-08_172340.png"} alt="Önce" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <span style={{ position: 'absolute', bottom: '2px', left: '2px', background: 'rgba(239, 68, 68, 0.85)', color: 'white', padding: '1px 5px', borderRadius: '4px', fontSize: '0.6rem', fontWeight: '800' }}>🔴 Önce</span>
                        </div>
                        <div style={{ position: 'relative', height: '85px', borderRadius: '6px', overflow: 'hidden', border: '1px solid rgba(16, 185, 129, 0.4)' }}>
                          <img src={report.beforeAfterImageUrl || report.imageUrl || "/uploads/desktop_img_3_Ekran_goruntusu_2026-09-08_211316.png"} alt="Sonra" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <span style={{ position: 'absolute', bottom: '2px', left: '2px', background: 'rgba(16, 185, 129, 0.85)', color: 'white', padding: '1px 5px', borderRadius: '4px', fontSize: '0.6rem', fontWeight: '800' }}>🟢 Sonra</span>
                        </div>
                      </div>
                    </div>
                  ) : report.imageUrl ? (
                    <div style={{ position: 'relative', width: '100%', height: '115px', borderRadius: '8px', overflow: 'hidden', marginBottom: '8px', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <img
                        src={report.imageUrl}
                        alt="Bildirim Fotoğrafı"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <div style={{ position: 'absolute', bottom: '6px', right: '6px', background: 'rgba(15, 23, 42, 0.85)', color: '#38bdf8', padding: '3px 8px', borderRadius: '6px', fontSize: '0.68rem', fontWeight: '700', backdropFilter: 'blur(4px)' }}>
                        🔍 Dokun & İncele
                      </div>
                    </div>
                  ) : null}

                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span>👤 {report.publicDisplayName || 'A.Y.'}</span>
                    <span style={{ color: '#60a5fa', fontWeight: '700' }}>👍 {report.supportCount || 0} Destek</span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {/* Prominent Action Button to Navigate to Post */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onSelectReport) onSelectReport(report);
                      }}
                      style={{
                        width: '100%',
                        padding: '7px 10px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                        color: 'white',
                        border: 'none',
                        fontSize: '0.76rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        boxShadow: '0 4px 12px rgba(59, 130, 246, 0.4)'
                      }}
                    >
                      👉 Gönderiye Git & Destek Ol
                    </button>

                    {/* SÜPER YÖNETİCİ HARİTA ÖZEL EYLEMLERİ (SİL & KANIT GÖRSELİ YÜKLE) */}
                    {isSuperAdminOrAdmin && (
                      <div style={{ display: 'flex', gap: '4px', marginTop: '2px' }}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setProofModalReport(report);
                          }}
                          style={{
                            flex: 1,
                            padding: '6px 8px',
                            borderRadius: '8px',
                            background: 'rgba(16, 185, 129, 0.2)',
                            color: '#34d399',
                            border: '1px solid rgba(16, 185, 129, 0.4)',
                            fontSize: '0.72rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px'
                          }}
                        >
                          📸 Çözüm Kanıtı Yükle
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm(`"${report.title}" sorun/talebi haritadan ve sistemden silinsin mi?`)) {
                              if (onDeleteReport) onDeleteReport(report.id);
                            }
                          }}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '8px',
                            background: 'rgba(239, 68, 68, 0.2)',
                            color: '#f87171',
                            border: '1px solid rgba(239, 68, 68, 0.4)',
                            fontSize: '0.72rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px'
                          }}
                        >
                          🗑️ Sil
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* SAHA EKİPLERİ CANLI GPS ARAÇ MARKER'LARI */}
        {isReportsMode && fieldTeams.map((team) => {
          if (!team.currentLatitude || !team.currentLongitude) return null;
          
          let emoji = '🚜';
          let color = '#3b82f6';
          if (team.departmentCode === 'DISKI') { emoji = '💧'; color = '#0284c7'; }
          else if (team.departmentCode === 'ZABITA') { emoji = '👮'; color = '#f59e0b'; }
          else if (team.departmentCode === 'YASLI_SAGLIK') { emoji = '🚑'; color = '#ec4899'; }
          else if (team.departmentCode === 'PARK_BAHCE') { emoji = '🌳'; color = '#10b981'; }
          else if (team.departmentCode === 'AFET') { emoji = '🚨'; color = '#ef4444'; }

          const teamIcon = createTeamIcon(emoji, color);

          return (
            <Marker
              key={`team-${team.teamCode}`}
              position={[team.currentLatitude, team.currentLongitude]}
              icon={teamIcon}
            >
              <Popup>
                <div style={{ padding: '8px', maxWidth: '240px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: '800', color: color, background: 'rgba(59, 130, 246, 0.15)', padding: '2px 6px', borderRadius: '4px' }}>
                      {team.teamCode}
                    </span>
                    <span style={{ fontSize: '0.68rem', color: team.status === 'ON_SITE' ? '#34d399' : '#fde047', fontWeight: '700' }}>
                      ● {team.status === 'ON_SITE' ? 'SAHADA ÇALIŞIYOR' : 'YOLDA / İNTİKAL'}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '0.88rem', fontWeight: '700', margin: 0, color: '#f8fafc' }}>
                    {team.teamName}
                  </h4>

                  <div style={{ fontSize: '0.75rem', color: '#cbd5e1' }}>
                    <div>👤 <strong>Şef:</strong> {team.leaderName}</div>
                    <div>🚛 <strong>Plaka:</strong> {team.vehiclePlate}</div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedTeamForQr(team);
                      setQrModalOpen(true);
                    }}
                    className="btn-primary"
                    style={{ fontSize: '0.72rem', padding: '6px 10px', justifyContent: 'center', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', marginTop: '4px' }}
                  >
                    <QrCode size={13} /> QR Saha Doğrulaması Yap
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
      )}

      {/* QR VERIFICATION MODAL */}
      <QrVerificationModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        selectedTeam={selectedTeamForQr}
        onVerifySuccess={(res) => {
          fetchFieldTeams();
        }}
      />

      {/* Map Legend */}
      {!isTrafficMode && (
        <div style={{ position: 'absolute', bottom: '16px', right: '16px', zIndex: 1000, background: 'rgba(15, 23, 42, 0.92)', backdropFilter: 'blur(8px)', padding: '10px 14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.75rem' }}>
          <div style={{ fontWeight: '600', marginBottom: '6px', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '6px' }}>
            {isEventsMode ? <Sparkles size={14} color="#c084fc" /> : <MapPin size={14} color="#3b82f6" />}
            {isEventsMode ? '🎭 Belediye Etkinlik Lejantı' : '📌 Sorun/Talep Haritası Lejantı'}
          </div>
          {isEventsMode ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>🍖</span> Gastronomi & Mutfak
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>🛍️</span> Kermes & El Emeği
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>🎵</span> Açık Hava Konseri
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>🎪</span> Kent Festivali
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>📚</span> Kitap Fuarı & İmza
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>🎭</span> Tiyatro & Gösteri
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>🏆</span> Spor & Yarışma
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>🍹</span> Diğer (Kokteyl/Kutlama)
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>🛣️</span> Yol / Asfalt Hasarı
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>💧</span> DİSKİ Su Arızası
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>⚡</span> Elektrik & Aydınlatma
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>🗑️</span> Çöp & Çevre Temizlik
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>🚨</span> Acil / Afet İhbarı
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ background: '#020617', color: 'white', padding: '0 4px', borderRadius: '50%', border: '1px solid white', fontSize: '0.7rem', fontWeight: 'bold' }}>...</span> Diğer (3 Nokta)
              </div>
            </div>
          )}
        </div>
      )}
      {/* 📸 SÜPER YÖNETİCİ HARİTADAN ÇÖZÜM KANITI YÜKLEME MODALI */}
      {proofModalReport && (
        <div className="modal-overlay" style={{ zIndex: 99999 }}>
          <div className="modal-content" style={{ maxWidth: '440px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
                📸 Harita Üzerinden Çözüm Kanıtı Fotoğrafı Yükle
              </h3>
              <button onClick={() => setProofModalReport(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '1.2rem' }}>
                ✕
              </button>
            </div>

            <p style={{ fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '14px' }}>
              <strong>"{proofModalReport.title}"</strong> bildiriminin müdahale sonrası (After) çözüm fotoğrafını yükleyerek haritada Önce / Sonra kanıtını sunabilirsiniz.
            </p>

            <form onSubmit={(e) => {
              e.preventDefault();
              const sampleImages = [
                "/uploads/desktop_img_1_Ekran_goruntusu_2026-09-08_172340.png",
                "/uploads/desktop_img_3_Ekran_goruntusu_2026-09-08_211316.png",
                "/uploads/desktop_img_5_Ekran_goruntusu_2026-09-09_114658.png"
              ];
              const finalImage = proofPhotoUrl || sampleImages[Math.floor(Math.random() * sampleImages.length)];
              if (onUpdateStatus) {
                onUpdateStatus(proofModalReport.id, 'RESOLVED', finalImage);
              }
              setProofModalReport(null);
              setProofPhotoUrl('');
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
                <label style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Çözüm Fotoğrafı Yükle veya Seç:</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => setProofPhotoUrl(reader.result);
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="form-control"
                  style={{ fontSize: '0.78rem', background: '#0f172a', color: 'white' }}
                />

                <div style={{ fontSize: '0.72rem', color: '#64748b', textAlign: 'center' }}>- VEYA HIZLI ÖRNEK SEÇ -</div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  {[
                    "/uploads/desktop_img_1_Ekran_goruntusu_2026-09-08_172340.png",
                    "/uploads/desktop_img_3_Ekran_goruntusu_2026-09-08_211316.png",
                    "/uploads/desktop_img_5_Ekran_goruntusu_2026-09-09_114658.png"
                  ].map((img, idx) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`Örnek ${idx}`}
                      onClick={() => setProofPhotoUrl(img)}
                      style={{
                        width: '31%',
                        height: '60px',
                        objectFit: 'cover',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        border: proofPhotoUrl === img ? '2px solid #10b981' : '1px solid rgba(255,255,255,0.1)'
                      }}
                    />
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setProofModalReport(null)} className="btn-secondary" style={{ fontSize: '0.8rem', padding: '8px 14px' }}>
                  İptal
                </button>
                <button type="submit" className="btn-primary" style={{ fontSize: '0.8rem', padding: '8px 16px', background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                  ✅ Çözüldü Olarak İşaretle & Kanıt Yükle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
