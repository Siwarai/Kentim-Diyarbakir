import React, { useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Send, Vote, Sparkles, Plus, MapPin, CheckCircle, AlertTriangle, Calendar, Building2, Eye, Camera, Image as ImageIcon, X, Navigation } from 'lucide-react';

function LocationPickerMarker({ lat, lng, onSelectLocation }) {
  useMapEvents({
    click(e) {
      onSelectLocation(e.latlng.lat, e.latlng.lng);
    },
  });

  return lat && lng ? (
    <Marker
      position={[lat, lng]}
      icon={L.divIcon({
        className: 'custom-event-picker-icon',
        html: `<div style="background: linear-gradient(135deg, #a855f7 0%, #ec4899 100%); color: white; width: 38px; height: 38px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 20px rgba(168, 85, 247, 0.9); display: flex; align-items: center; justify-content: center; font-size: 19px;">🎭</div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      })}
    />
  ) : null;
}

export default function BroadcastCommunicationView({ officialNotices = [], polls = [], onAddNotice, onDeleteNotice, onEditNotice, onPublishPoll, onDeletePoll, currentUser }) {
  const [activeTab, setActiveTab] = useState('notices'); // 'notices' | 'events' | 'polls'
  
  // Resmî Duyuru / Kesinti Form State
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');
  const [noticeDept, setNoticeDept] = useState('DİSKİ Genel Müdürlüğü');
  const [noticeType, setNoticeType] = useState('WATER');
  const [noticeDistrict, setNoticeDistrict] = useState('Kayapınar');
  const [showOnMap, setShowOnMap] = useState(true); // 📍 Haritada Göster (Opsiyonel)
  const [noticeSuccessMsg, setNoticeSuccessMsg] = useState('');

  // Etkinlik Form State
  const [eventTitle, setEventTitle] = useState('');
  const [eventContent, setEventContent] = useState('');
  const [eventDept, setEventDept] = useState('DBB Kültür ve Sosyal İşler Dairesi');
  const [eventType, setEventType] = useState('GASTRONOMI');
  const [eventAddressText, setEventAddressText] = useState('Sur / Fiskaya Seyir Terası');
  const [eventLat, setEventLat] = useState(37.9190);
  const [eventLng, setEventLng] = useState(40.2320);
  const [eventImageUrl, setEventImageUrl] = useState('');
  const [isMapPickerOpen, setIsMapPickerOpen] = useState(false);
  const [eventSuccessMsg, setEventSuccessMsg] = useState('');

  // Etkinlik Düzenleme (Edit) State
  const [editingNotice, setEditingNotice] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editType, setEditType] = useState('GASTRONOMI');
  const [editDistrict, setEditDistrict] = useState('');
  const [editLat, setEditLat] = useState(37.9190);
  const [editLng, setEditLng] = useState(40.2320);
  const [editImageUrl, setEditImageUrl] = useState('');
  const [isEditMapPickerOpen, setIsEditMapPickerOpen] = useState(false);

  // Anket Form State
  const [pollTitle, setPollTitle] = useState('');
  const [pollDescription, setPollDescription] = useState('');
  const [pollDistrict, setPollDistrict] = useState('Kayapınar');
  const [pollBudget, setPollBudget] = useState('2.500.000 TL');
  const [pollCategory, setPollCategory] = useState('PARK');
  const [pollImageUrl, setPollImageUrl] = useState('');
  const [pollSuccessMsg, setPollSuccessMsg] = useState('');

  const eventFileInputRef = useRef(null);
  const pollFileInputRef = useRef(null);

  const districtCoords = {
    'Sur': { lat: 37.9120, lng: 40.2350 },
    'Sur / Fiskaya': { lat: 37.9190, lng: 40.2320 },
    'Sur / Dağkapı': { lat: 37.9175, lng: 40.2185 },
    'Bağlar': { lat: 37.9152, lng: 40.2014 },
    'Kayapınar': { lat: 37.9300, lng: 40.1850 },
    'Yenişehir': { lat: 37.9189, lng: 40.2185 },
    'Yenişehir / Ofis': { lat: 37.9220, lng: 40.2110 },
    'Diyarbakır Genel': { lat: 37.9150, lng: 40.2100 }
  };

  const handlePublishNoticeSubmit = (e) => {
    e.preventDefault();
    if (!noticeTitle || !noticeContent) return;

    const coords = showOnMap ? (districtCoords[noticeDistrict] || { lat: 37.9150, lng: 40.2100 }) : { lat: null, lng: null };

    const newNotice = {
      id: "notice-" + Date.now(),
      departmentName: noticeDept,
      noticeType: noticeType,
      districtName: noticeDistrict,
      title: noticeTitle,
      content: noticeContent,
      priority: noticeType === 'EMERGENCY' ? "CRITICAL" : "HIGH",
      showOnMap: showOnMap,
      latitude: coords.lat,
      longitude: coords.lng,
      status: "PUBLISHED",
      createdAt: new Date().toISOString()
    };

    if (onAddNotice) {
      onAddNotice(newNotice);
    }
    setNoticeTitle('');
    setNoticeContent('');
    setNoticeSuccessMsg(showOnMap ? '📢 Duyuru başarıyla hem bültene hem de HARİTAYA PİN OLARAK yayınlandı!' : '📢 Duyuru başarıyla SADECE METİN BÜLTENİ olarak yayınlandı (Haritaya eklenmedi).');
    setTimeout(() => setNoticeSuccessMsg(''), 5000);
  };

  const handlePublishEventSubmit = (e) => {
    e.preventDefault();
    if (!eventTitle || !eventContent) return;

    const finalImage = eventImageUrl || null;

    const newEvent = {
      id: "evt-" + Date.now(),
      departmentName: eventDept,
      noticeType: "CULTURE",
      eventType: eventType,
      eventCategoryCode: eventType,
      districtName: eventAddressText || "Sur / Fiskaya",
      addressText: eventAddressText || "Diyarbakır",
      title: eventTitle,
      content: eventContent,
      priority: "HIGH",
      showOnMap: true, // Zorunlu harita pini!
      latitude: eventLat || 37.9190,
      longitude: eventLng || 40.2320,
      imageUrl: finalImage,
      imageUrls: finalImage ? [finalImage] : [],
      status: "PUBLISHED",
      createdAt: new Date().toISOString()
    };

    if (onAddNotice) {
      onAddNotice(newEvent);
    }
    setEventTitle('');
    setEventContent('');
    setEventImageUrl('');
    setEventSuccessMsg('🎭 Belediye Etkinliği afişi ve harita konumuyla birlikte ETKİNLİK HARİTASINDA YAYINLANDI!');
    setTimeout(() => setEventSuccessMsg(''), 5000);
  };

  const handleStartEditNotice = (n) => {
    setEditingNotice(n);
    setEditTitle(n.title || '');
    setEditContent(n.content || '');
    setEditDept(n.departmentName || 'DBB Kültür ve Sosyal İşler Dairesi');
    setEditType(n.eventType || n.eventCategoryCode || n.noticeType || 'GASTRONOMI');
    setEditDistrict(n.districtName || n.addressText || 'Sur / Fiskaya');
    setEditLat(n.latitude || 37.9190);
    setEditLng(n.longitude || 40.2320);
    setEditImageUrl(n.imageUrl || '');
  };

  const handleSaveEditNoticeSubmit = (e) => {
    e.preventDefault();
    if (!editingNotice || !editTitle || !editContent) return;

    const updated = {
      ...editingNotice,
      title: editTitle,
      content: editContent,
      departmentName: editDept,
      eventType: editType,
      eventCategoryCode: editType,
      districtName: editDistrict,
      addressText: editDistrict,
      latitude: editLat,
      longitude: editLng,
      imageUrl: editImageUrl || null,
      imageUrls: editImageUrl ? [editImageUrl] : []
    };

    if (onEditNotice) {
      onEditNotice(updated);
    }
    setEditingNotice(null);
  };

  const handlePublishPollSubmit = (e) => {
    e.preventDefault();
    if (!pollTitle || !pollDescription) return;

    const finalImage = pollImageUrl || "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=600";

    const newPoll = {
      id: "poll-" + Date.now(),
      title: pollTitle,
      description: pollDescription,
      districtName: pollDistrict,
      categoryCode: pollCategory,
      allocatedBudget: pollBudget,
      imageUrl: finalImage,
      createdByRole: "MANAGER",
      yesCount: 0,
      noCount: 0,
      createdAt: new Date().toISOString()
    };

    if (onPublishPoll) {
      onPublishPoll(newPoll);
    }
    setPollTitle('');
    setPollDescription('');
    setPollImageUrl('');
    setPollSuccessMsg('🗳️ Kamuoyu Anketi başarıyla görseli ve seçilen ilçe kapsama alanıyla yayınlandı!');
    setTimeout(() => setPollSuccessMsg(''), 5000);
  };

  const handlePollFileChange = (e) => {
    const file = e.target.files ? e.target.files[0] : null;
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        setPollImageUrl(evt.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const samplePollPosters = [
    { title: '🌳 Park & Peyzaj', url: 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?w=800' },
    { title: '🛣️ Yol & Yürüyüş Yolu', url: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=800' },
    { title: '🏛️ Meydan & Kültür', url: 'https://images.unsplash.com/photo-1477959858617-67f30ac4ce78?w=800' },
    { title: '🚌 Ulaşım & Durak', url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800' }
  ];

  const handleEventFileChange = (e) => {
    const file = e.target.files ? e.target.files[0] : null;
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        setEventImageUrl(evt.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const sampleEventPosters = [
    { title: '🥩 Gastronomi Festivali', url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800' },
    { title: '🎵 Konser & Müzik', url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800' },
    { title: '🏆 Karpuz Festivali', url: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800' },
    { title: '🎪 Kadın Kermesi', url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=800' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* HEADER BANNER */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
        border: '1px solid rgba(168, 85, 247, 0.35)',
        borderRadius: '18px',
        padding: '22px 26px',
        display: 'flex',
        justify: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '14px',
        boxShadow: '0 12px 32px rgba(0, 0, 0, 0.4)'
      }}>
        <div>
          <div style={{ fontSize: '0.78rem', fontWeight: '800', color: '#c084fc', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Send size={16} /> DİYARBAKIR BB • YAYIN VE İLETİŞİM KONTROL MERKEZİ
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: '800', color: 'white', margin: '4px 0 2px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
            📣 Resmî Duyuru, Etkinlik ve Anket Yönetimi
          </h2>
          <p style={{ fontSize: '0.82rem', color: '#cbd5e1', margin: 0 }}>
            Tüm kamuoyu anketlerini, şehir geneli resmî duyuruları ve kermes/konser/festival etkinliklerini tek bir merkezden yönetin.
          </p>
        </div>

        {/* INNER MODAL / TAB NAVIGATION */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', background: 'rgba(15, 23, 42, 0.8)', padding: '6px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <button
            onClick={() => setActiveTab('notices')}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              fontSize: '0.8rem',
              fontWeight: '700',
              border: 'none',
              cursor: 'pointer',
              background: activeTab === 'notices' ? '#3b82f6' : 'transparent',
              color: activeTab === 'notices' ? 'white' : '#94a3b8',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            📢 Resmî Duyuru & Kesinti
          </button>

          <button
            onClick={() => setActiveTab('events')}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              fontSize: '0.8rem',
              fontWeight: '700',
              border: 'none',
              cursor: 'pointer',
              background: activeTab === 'events' ? 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)' : 'transparent',
              color: activeTab === 'events' ? 'white' : '#94a3b8',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Sparkles size={15} /> 🎭 Belediye Etkinliği (Afiş & Harita Konumu)
          </button>

          <button
            onClick={() => setActiveTab('polls')}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              fontSize: '0.8rem',
              fontWeight: '700',
              border: 'none',
              cursor: 'pointer',
              background: activeTab === 'polls' ? '#10b981' : 'transparent',
              color: activeTab === 'polls' ? 'white' : '#94a3b8',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Vote size={15} /> 🗳️ Kamuoyu Anketi Başlat
          </button>
        </div>
      </div>

      {/* TAB 1: RESMÎ DUYURU / KESİNTİ YAYINLA */}
      {activeTab === 'notices' && (
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            📢 Yeni Resmî Duyuru veya Yol/Su Kesintisi Yayınla
          </h3>

          {noticeSuccessMsg && (
            <div style={{ background: 'rgba(16, 185, 129, 0.2)', border: '1px solid #10b981', color: '#34d399', padding: '12px 16px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle size={18} /> {noticeSuccessMsg}
            </div>
          )}

          <form onSubmit={handlePublishNoticeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Sorumlu Birim:</label>
                <select
                  className="form-control"
                  value={noticeDept}
                  onChange={(e) => setNoticeDept(e.target.value)}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                >
                  <option value="DİSKİ Genel Müdürlüğü">DİSKİ Genel Müdürlüğü</option>
                  <option value="DBB Ulaşım Dairesi">DBB Ulaşım Dairesi</option>
                  <option value="DBB Afet Koordinasyon Merkezi">DBB Afet Koordinasyon Merkezi</option>
                  <option value="DBB Çevre Koruma Dairesi">DBB Çevre Koruma Dairesi</option>
                  <option value="DBB Basın ve Halkla İlişkiler">DBB Basın ve Halkla İlişkiler</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Duyuru Tipi / Kategorisi:</label>
                <select
                  className="form-control"
                  value={noticeType}
                  onChange={(e) => setNoticeType(e.target.value)}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                >
                  <option value="WATER">💧 DİSKİ Su Kesintisi & Bakım</option>
                  <option value="ROAD">🛣️ Yol Çalışması / Asfalt Kapama</option>
                  <option value="EMERGENCY">🚨 Afet & Şiddetli Yağış Uyarısı</option>
                  <option value="GENERAL">📢 Genel İdari / Resmi Tatil Duyurusu</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>İlçe / Bölge:</label>
                <select
                  className="form-control"
                  value={noticeDistrict}
                  onChange={(e) => setNoticeDistrict(e.target.value)}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                >
                  <option value="Kayapınar">Kayapınar</option>
                  <option value="Sur">Sur</option>
                  <option value="Bağlar">Bağlar</option>
                  <option value="Yenişehir">Yenişehir</option>
                  <option value="Diyarbakır Genel">Diyarbakır Genel (Tüm Kent)</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Duyuru Başlığı:</label>
              <input
                type="text"
                className="form-control"
                placeholder="Örn: Kayapınar Medya Mah. Ana Boru Islahı Su Kesintisi"
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Duyuru Detayı ve Açıklaması:</label>
              <textarea
                className="form-control"
                rows={3}
                placeholder="Kesinti saatleri, alternatif güzergahlar veya idari açıklama..."
                value={noticeContent}
                onChange={(e) => setNoticeContent(e.target.value)}
                style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                required
              />
            </div>

            {/* 📍 HARİTADA GÖSTER (KRİTİK OPSİYONEL KURAL) */}
            <div style={{
              background: showOnMap ? 'rgba(59, 130, 246, 0.12)' : 'rgba(255, 255, 255, 0.03)',
              border: showOnMap ? '1px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.1)',
              padding: '14px 18px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justify: 'space-between',
              gap: '12px'
            }}>
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: '700', color: showOnMap ? '#60a5fa' : 'white', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <MapPin size={18} color={showOnMap ? '#60a5fa' : '#94a3b8'} />
                  📍 Haritada Göster (Haritaya Pin Olarak Ekle)
                </div>
                <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginTop: '2px' }}>
                  {showOnMap ? '✅ Bu duyuru harita üzerinde ilgili bölgeye canlı pin olarak yerleştirilecektir (Yol/Su kesintisi vb.).' : 'ℹ️ Harita pini eklenmeyecektir; duyuru sadece sistemsel resmi bildirim listesinde yayınlanacaktır (Resmi Tatil vb.).'}
                </div>
              </div>
              <input
                type="checkbox"
                checked={showOnMap}
                onChange={(e) => setShowOnMap(e.target.checked)}
                style={{ width: '22px', height: '22px', cursor: 'pointer', accentColor: '#3b82f6' }}
              />
            </div>

            <button className="btn-primary" type="submit" style={{ padding: '12px', justifyContent: 'center', fontSize: '0.88rem', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' }}>
              <Plus size={18} /> Resmî Duyuruyu Yayınla
            </button>
          </form>
        </div>
      )}

      {/* TAB 2: BELEDİYE ETKİNLİĞİ YAYINLA (ESNEK HARİTA SEÇİMİ & AFİŞ YÜKLEME) */}
      {activeTab === 'events' && (
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#f0abfc', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles color="#c084fc" size={20} /> Belediye Etkinliği Yayınla (Kermes, Konser, Festival)
              </h3>
              <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: '4px 0 0 0' }}>
                📌 Haritadan konum seçebilir, manuel cadde/sokak adresi yazabilir ve etkinliğe özel afiş görseli yükleyebilirsiniz.
              </p>
            </div>
          </div>

          {eventSuccessMsg && (
            <div style={{ background: 'rgba(168, 85, 247, 0.2)', border: '1px solid #c084fc', color: '#e9d5ff', padding: '12px 16px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle size={18} /> {eventSuccessMsg}
            </div>
          )}

          <form onSubmit={handlePublishEventSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Etkinlik Düzenleyen Birim:</label>
                <select
                  className="form-control"
                  value={eventDept}
                  onChange={(e) => setEventDept(e.target.value)}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                >
                  <option value="DBB Kültür ve Sosyal İşler Dairesi">DBB Kültür ve Sosyal İşler Dairesi</option>
                  <option value="DBB Gençlik ve Spor Hizmetleri Dairesi">DBB Gençlik ve Spor Hizmetleri Dairesi</option>
                  <option value="DBB Tarımsal Hizmetler Dairesi">DBB Tarımsal Hizmetler Dairesi</option>
                  <option value="DBB Kadın ve Aile Hizmetleri Dairesi">DBB Kadın ve Aile Hizmetleri Dairesi</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Etkinlik Türü / Harita Simgesi:</label>
                <select
                  className="form-control"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: '#f0abfc', fontWeight: '700', borderColor: 'rgba(168, 85, 247, 0.4)' }}
                >
                  <option value="GASTRONOMI">🍖 Gastronomi & Yemek Şenliği</option>
                  <option value="KONSER">🎵 Konser & Canlı Müzik Programı</option>
                  <option value="FESTIVAL">🎪 Festival & Kent Şenliği</option>
                  <option value="KERMES">🛍️ Kermes & El Emeği Pazarı</option>
                  <option value="TIYATRO">🎭 Tiyatro & Sahne Sanatları</option>
                  <option value="KITAP">📚 Kitap Fuarı & İmza Günleri</option>
                  <option value="SPOR">🏆 Spor Turnuvası & Şenliği</option>
                  <option value="SINEMA">🎬 Sinema & Açık Hava Gösterimi</option>
                  <option value="COCUK">🎈 Çocuk & Gençlik Şenliği</option>
                  <option value="SERGI">🎨 Sergi & Sanat Galerisi</option>
                  <option value="SOYLESI">🎤 Konferans, Panel & Söyleşi</option>
                  <option value="DOGA">🥾 Doğa Yürüyüşü & Kamp</option>
                  <option value="BAYRAM">🎆 Milli Bayram & Resmi Kutlama</option>
                  <option value="CEVRE">🌱 Fidan Dikişi & Çevre Etkinliği</option>
                  <option value="DIGER">🍹 Diğer (Patlayan Kokteyl & Kutlama)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Etkinlik Başlığı:</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Örn: Güneydoğu Anadolu Gastronomi ve Mutfak Sanatları Festivali"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                  required
                />
              </div>
            </div>

            {/* 🗺️ ETKİNLİK HARİTA KONUMU SEÇİMİ (PÜR HARİTA PİNİ) */}
            <div style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(168, 85, 247, 0.3)', borderRadius: '14px', padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#e9d5ff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <MapPin size={18} color="#c084fc" /> Haritada Etkinlik Konum Pini
                </div>
                <div style={{ fontSize: '0.78rem', color: '#a7f3d0', marginTop: '4px', fontWeight: '600' }}>
                  📍 Seçili Konum: {eventAddressText || 'Diyarbakır'} (Enlem: {eventLat ? eventLat.toFixed(4) : '37.9190'}, Boylam: {eventLng ? eventLng.toFixed(4) : '40.2320'})
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsMapPickerOpen(true)}
                style={{
                  background: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
                  color: 'white',
                  padding: '10px 18px',
                  borderRadius: '10px',
                  fontSize: '0.82rem',
                  fontWeight: '800',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 4px 16px rgba(168, 85, 247, 0.4)'
                }}
              >
                <Navigation size={16} /> 🗺️ Haritadan Konum Seç (Pin Tıkla)
              </button>
            </div>

            {/* 📸 ETKİNLİK AFİŞİ VE GÖRSEL YÜKLEME ALANI */}
            <div style={{ background: 'rgba(15, 23, 42, 0.7)', border: '1px solid rgba(236, 72, 153, 0.3)', borderRadius: '14px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ fontSize: '0.88rem', fontWeight: '700', color: '#f472b6', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ImageIcon size={18} color="#ec4899" /> Etkinlik Afişi & Tanıtım Görseli Yükle
              </div>

              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  type="file"
                  ref={eventFileInputRef}
                  onChange={handleEventFileChange}
                  accept="image/*"
                  style={{ display: 'none' }}
                />

                <button
                  type="button"
                  onClick={() => eventFileInputRef.current && eventFileInputRef.current.click()}
                  style={{
                    background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
                    color: 'white',
                    padding: '10px 16px',
                    borderRadius: '10px',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 14px rgba(236, 72, 153, 0.4)'
                  }}
                >
                  <Camera size={16} /> 📸 Cihazdan Afiş Görseli Yükle
                </button>

                {/* ÖRNEK HAZIR ETKİNLİK AFİŞLERİ */}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>veya Hazır Afiş Seç:</span>
                  {sampleEventPosters.map((poster, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setEventImageUrl(poster.url)}
                      style={{
                        background: eventImageUrl === poster.url ? 'rgba(236, 72, 153, 0.3)' : 'rgba(255,255,255,0.05)',
                        border: eventImageUrl === poster.url ? '1px solid #ec4899' : '1px solid rgba(255,255,255,0.1)',
                        color: eventImageUrl === poster.url ? '#f472b6' : '#cbd5e1',
                        fontSize: '0.72rem',
                        padding: '4px 8px',
                        borderRadius: '6px',
                        cursor: 'pointer'
                      }}
                    >
                      {poster.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* SEÇİLİ AFİŞ ÖNİZLEME KARTI */}
              {eventImageUrl && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(15, 23, 42, 0.9)', padding: '10px', borderRadius: '10px', border: '1px solid rgba(236, 72, 153, 0.3)', width: 'fit-content' }}>
                  <img src={eventImageUrl} alt="Etkinlik Afiş Önizleme" style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '6px' }} />
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#f472b6' }}>✨ Seçili Etkinlik Afişi</div>
                    <div style={{ fontSize: '0.7rem', color: '#cbd5e1' }}>Harita kartında ve etkinlik listesinde görüntülenecektir.</div>
                  </div>
                  <button type="button" onClick={() => setEventImageUrl('')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', marginLeft: '10px' }}>
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Etkinlik Programı ve Açıklama:</label>
              <textarea
                className="form-control"
                rows={3}
                placeholder="Yöresel lezzet sunumları, açık hava konseri, kadın kermesi stantları ve saat bilgisi..."
                value={eventContent}
                onChange={(e) => setEventContent(e.target.value)}
                style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                required
              />
            </div>

            <button className="btn-primary" type="submit" style={{ padding: '12px', justifyContent: 'center', fontSize: '0.88rem', background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)' }}>
              <Sparkles size={18} /> Etkinliği Afişi ve Konum Pini ile Haritada Yayınla
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: KAMUOYU ANKETİ AÇ */}
      {activeTab === 'polls' && (
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            🗳️ Vatandaş Katılımlı Yeni Kamuoyu Anketi Başlat
          </h3>

          {pollSuccessMsg && (
            <div style={{ background: 'rgba(16, 185, 129, 0.2)', border: '1px solid #10b981', color: '#34d399', padding: '12px 16px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle size={18} /> {pollSuccessMsg}
            </div>
          )}

          <form onSubmit={handlePublishPollSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>İlçe / Hedef Bölge:</label>
                <select
                  className="form-control"
                  value={pollDistrict}
                  onChange={(e) => setPollDistrict(e.target.value)}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                >
                  <option value="Diyarbakır Genel (Tüm Kent)">Diyarbakır Genel (Tüm Kent)</option>
                  <option value="Bağlar">Bağlar</option>
                  <option value="Bismil">Bismil</option>
                  <option value="Çermik">Çermik</option>
                  <option value="Çınar">Çınar</option>
                  <option value="Çüngüş">Çüngüş</option>
                  <option value="Dicle">Dicle</option>
                  <option value="Eğil">Eğil</option>
                  <option value="Ergani">Ergani</option>
                  <option value="Hani">Hani</option>
                  <option value="Hazro">Hazro</option>
                  <option value="Kayapınar">Kayapınar</option>
                  <option value="Kocaköy">Kocaköy</option>
                  <option value="Kulp">Kulp</option>
                  <option value="Lice">Lice</option>
                  <option value="Silvan">Silvan</option>
                  <option value="Sur">Sur</option>
                  <option value="Yenişehir">Yenişehir</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Proje Bütçesi (Örnek):</label>
                <input
                  type="text"
                  className="form-control"
                  value={pollBudget}
                  onChange={(e) => setPollBudget(e.target.value)}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Anket Sorusu / Başlık:</label>
              <input
                type="text"
                className="form-control"
                placeholder="Örn: Sur İçi Yürüyüş Yoluna Hangi Ağaçlar Dikilsin?"
                value={pollTitle}
                onChange={(e) => setPollTitle(e.target.value)}
                style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Anket Açıklaması ve Vatandaş Seçenekleri:</label>
              <textarea
                className="form-control"
                rows={3}
                placeholder="Proje detayları ve vatandaşların oylayacağı tercihler..."
                value={pollDescription}
                onChange={(e) => setPollDescription(e.target.value)}
                style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                required
              />
            </div>

            {/* FOTOĞRAF EKLEME SEÇENEĞİ */}
            <div>
              <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>
                📷 Anket Görseli / Proje Fotoğrafı (Opsiyonel):
              </label>
              <input
                type="file"
                ref={pollFileInputRef}
                onChange={handlePollFileChange}
                accept="image/*"
                style={{ display: 'none' }}
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => pollFileInputRef.current?.click()}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '8px',
                      background: 'rgba(59, 130, 246, 0.2)',
                      color: '#60a5fa',
                      border: '1px solid rgba(59, 130, 246, 0.4)',
                      fontSize: '0.8rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Camera size={16} /> Cihazdan Fotoğraf Yükle
                  </button>

                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>veya Örnek Proje Şablonu Seçin:</span>
                </div>

                {/* Örnek Şablonlar */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {samplePollPosters.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPollImageUrl(p.url)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '8px',
                        background: pollImageUrl === p.url ? 'rgba(16, 185, 129, 0.3)' : 'rgba(255, 255, 255, 0.05)',
                        color: pollImageUrl === p.url ? '#34d399' : '#cbd5e1',
                        border: pollImageUrl === p.url ? '1px solid #10b981' : '1px solid rgba(255, 255, 255, 0.1)',
                        fontSize: '0.72rem',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}
                    >
                      {p.title}
                    </button>
                  ))}
                </div>

                {/* Foto Önizlemesi */}
                {pollImageUrl && (
                  <div style={{ position: 'relative', width: '220px', height: '120px', borderRadius: '10px', overflow: 'hidden', border: '2px solid #10b981', marginTop: '6px' }}>
                    <img src={pollImageUrl} alt="Anket Görsel Önizleme" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button
                      type="button"
                      onClick={() => setPollImageUrl('')}
                      style={{
                        position: 'absolute',
                        top: '4px',
                        right: '4px',
                        background: 'rgba(239, 68, 68, 0.9)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        width: '24px',
                        height: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <button className="btn-primary" type="submit" style={{ padding: '12px', justifyContent: 'center', fontSize: '0.88rem', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
              <Vote size={18} /> Kamuoyu Anketini Başlat
            </button>
          </form>

          {/* YAYINDAKİ KAMUOYU ANKETLERİ LİSTESİ */}
          <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: '700', color: '#f8fafc', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Vote size={18} color="#10b981" /> Yayındaki Kamuoyu Anketleri ({polls.length})
            </h4>

            {polls.length === 0 ? (
              <div style={{ padding: '16px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: '12px', color: '#94a3b8', fontSize: '0.82rem', textAlign: 'center' }}>
                Henüz yayınlanmış kamuoyu anketi bulunmuyor.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px' }}>
                {polls.map((p) => {
                  const totalVotes = (p.yesCount || 0) + (p.noCount || 0);
                  const yesPercent = totalVotes > 0 ? Math.round(((p.yesCount || 0) / totalVotes) * 100) : 0;
                  const noPercent = totalVotes > 0 ? Math.round(((p.noCount || 0) / totalVotes) * 100) : 0;

                  return (
                    <div key={p.id} className="glass-card" style={{ padding: '14px', borderLeft: '4px solid #10b981', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {p.imageUrl && (
                        <div style={{ position: 'relative', width: '100%', height: '130px', borderRadius: '8px', overflow: 'hidden' }}>
                          <img src={p.imageUrl} alt={p.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <span style={{ position: 'absolute', top: '6px', right: '6px', background: 'rgba(16, 185, 129, 0.9)', color: 'white', padding: '2px 8px', borderRadius: '6px', fontSize: '0.65rem', fontWeight: '800' }}>
                            🗳️ KAMUOYU ANKETİ
                          </span>
                        </div>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.72rem', background: 'rgba(16, 185, 129, 0.2)', color: '#34d399', padding: '2px 8px', borderRadius: '6px', fontWeight: '800' }}>
                          📍 Bölge: {p.districtName || 'Diyarbakır Genel'}
                        </span>
                        {p.allocatedBudget && (
                          <span style={{ fontSize: '0.72rem', color: '#fbbf24', fontWeight: '700' }}>
                            💰 Bütçe: {p.allocatedBudget}
                          </span>
                        )}
                      </div>

                      <h4 style={{ fontSize: '0.92rem', fontWeight: '700', color: 'white', margin: 0 }}>
                        {p.title}
                      </h4>

                      <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: 0, lineHeight: '1.3' }}>
                        {p.description}
                      </p>

                      <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '10px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: '#cbd5e1', fontWeight: '700' }}>
                          <span>Katılım: {totalVotes} Oy</span>
                          <span style={{ color: '#34d399' }}>👍 Evet %{yesPercent} ({p.yesCount || 0})</span>
                          <span style={{ color: '#f87171' }}>👎 Hayır %{noPercent} ({p.noCount || 0})</span>
                        </div>
                        <div style={{ width: '100%', height: '6px', background: 'rgba(239, 68, 68, 0.4)', borderRadius: '3px', overflow: 'hidden', display: 'flex' }}>
                          <div style={{ width: `${yesPercent}%`, height: '100%', background: '#10b981' }} />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`"${p.title}" anketi silinsin ve yayından kaldırılsın mı?`)) {
                            if (onDeletePoll) onDeletePoll(p.id);
                          }
                        }}
                        style={{
                          marginTop: 'auto',
                          padding: '6px 10px',
                          borderRadius: '8px',
                          background: 'rgba(239, 68, 68, 0.18)',
                          color: '#f87171',
                          border: '1px solid rgba(239, 68, 68, 0.4)',
                          fontSize: '0.74rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px'
                        }}
                      >
                        🗑️ Anketi Sil / Yayından Kaldır
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* AKTİF İLAN VE YAYINLAR LİSTESİ */}
      <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Eye size={18} color="#60a5fa" /> Yayındaki Tüm Duyuru ve İlanlar ({officialNotices.length})
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '14px' }}>
          {officialNotices.map((n) => (
            <div key={n.id} className="glass-card" style={{ padding: '14px', borderLeft: n.noticeType === 'CULTURE' ? '4px solid #a855f7' : '4px solid #3b82f6', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              
              {/* AFİŞ FOTOĞRAFI VARSA GÖSTER */}
              {n.imageUrl && (
                <div style={{ position: 'relative', width: '100%', height: '140px', borderRadius: '8px', overflow: 'hidden', marginBottom: '4px' }}>
                  <img src={n.imageUrl} alt={n.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span style={{ position: 'absolute', top: '6px', right: '6px', background: 'rgba(168, 85, 247, 0.85)', color: 'white', padding: '2px 8px', borderRadius: '6px', fontSize: '0.65rem', fontWeight: '800' }}>
                    🎭 BELEDİYE ETKİNLİK AFİŞİ
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.7rem', background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '2px 8px', borderRadius: '6px', fontWeight: '800' }}>
                  🏛️ {n.departmentName || 'Belediye Birimi'}
                </span>
                <span style={{ fontSize: '0.68rem', color: n.showOnMap !== false ? '#34d399' : '#94a3b8', fontWeight: '700' }}>
                  {n.showOnMap !== false ? '📍 HARİTADA PİNLİ' : '📢 SADECE BÜLTEN'}
                </span>
              </div>

              <h4 style={{ fontSize: '0.92rem', fontWeight: '700', color: 'white', margin: 0 }}>
                {n.title}
              </h4>

              <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: 0, lineHeight: '1.3' }}>
                {n.content}
              </p>

              <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 'auto' }}>
                📍 Bölge / Konum: {n.districtName || n.addressText || 'Diyarbakır'}
              </div>

              {/* ⚙️ ETKİNLİK YÖNETİMİ: DÜZENLE (ADRES DEĞİŞTİR) & SİL (SÜRESİ DOLDU) */}
              <div style={{ display: 'flex', gap: '6px', marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <button
                  type="button"
                  onClick={() => handleStartEditNotice(n)}
                  style={{
                    flex: 1,
                    padding: '6px 10px',
                    borderRadius: '8px',
                    background: 'rgba(59, 130, 246, 0.18)',
                    color: '#60a5fa',
                    border: '1px solid rgba(59, 130, 246, 0.4)',
                    fontSize: '0.74rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px'
                  }}
                >
                  ✏️ Düzenle / Adres Değiştir
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`"${n.title}" etkinliği/duyurusu silinsin ve haritadan kaldırılsın mı?`)) {
                      if (onDeleteNotice) onDeleteNotice(n.id);
                    }
                  }}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '8px',
                    background: 'rgba(239, 68, 68, 0.18)',
                    color: '#f87171',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    fontSize: '0.74rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px'
                  }}
                >
                  🗑️ Sil / Süresi Doldu
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ✏️ ETKİNLİK / DUYURU DÜZENLEME MODALI */}
      {editingNotice && (
        <div className="modal-overlay" style={{ zIndex: 9998 }}>
          <div className="modal-content" style={{ maxWidth: '600px', width: '90%', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                ✏️ Etkinlik & İlan Bilgilerini Düzenle
              </h3>
              <button onClick={() => setEditingNotice(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEditNoticeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '4px', display: 'block' }}>Etkinlik / İlan Başlığı:</label>
                <input
                  type="text"
                  className="form-control"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '4px', display: 'block' }}>Etkinlik Türü / Harita Simgesi:</label>
                  <select
                    className="form-control"
                    value={editType}
                    onChange={(e) => setEditType(e.target.value)}
                    style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: '#f0abfc', fontWeight: '700' }}
                  >
                    <option value="GASTRONOMI">🍖 Gastronomi & Yemek Şenliği</option>
                    <option value="KONSER">🎵 Konser & Canlı Müzik</option>
                    <option value="FESTIVAL">🎪 Festival & Kent Şenliği</option>
                    <option value="KERMES">🛍️ Kermes & El Emeği</option>
                    <option value="TIYATRO">🎭 Tiyatro & Sahne Sanatları</option>
                    <option value="KITAP">📚 Kitap Fuarı & İmza Günleri</option>
                    <option value="SPOR">🏆 Spor Turnuvası & Şenliği</option>
                    <option value="SINEMA">🎬 Sinema & Film Gösterimi</option>
                    <option value="COCUK">🎈 Çocuk & Gençlik Şenliği</option>
                    <option value="SERGI">🎨 Sergi & Sanat Galerisi</option>
                    <option value="SOYLESI">🎤 Konferans & Panel & Söyleşi</option>
                    <option value="DOGA">🥾 Doğa Yürüyüşü & Kamp</option>
                    <option value="BAYRAM">🎆 Milli Bayram & Kutlama</option>
                    <option value="CEVRE">🌱 Fidan Dikişi & Çevre</option>
                    <option value="DIGER">🍹 Diğer (Patlayan Kokteyl)</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '4px', display: 'block' }}>Düzenleyen Birim:</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editDept}
                    onChange={(e) => setEditDept(e.target.value)}
                    style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                  />
                </div>
              </div>

              {/* 🗺️ DÜZENLEME HARİTA KONUM SEÇİMİ */}
              <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(168, 85, 247, 0.3)', padding: '12px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: '700', color: '#e9d5ff' }}>📍 Harita Konumu & Adres:</div>
                  <div style={{ fontSize: '0.74rem', color: '#a7f3d0', marginTop: '2px' }}>{editDistrict} (Enlem: {editLat.toFixed(4)}, Boylam: {editLng.toFixed(4)})</div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditMapPickerOpen(true)}
                  style={{ background: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)', color: 'white', padding: '6px 12px', borderRadius: '8px', fontSize: '0.76rem', fontWeight: '700', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Navigation size={14} /> Haritada Adresi Değiştir
                </button>
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '4px', display: 'block' }}>Program ve İçerik Açıklaması:</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '6px' }}>
                <button type="button" onClick={() => setEditingNotice(null)} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.8rem' }}>
                  İptal
                </button>
                <button type="submit" className="btn-primary" style={{ padding: '8px 18px', fontSize: '0.8rem', background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' }}>
                  <CheckCircle size={16} /> Değişiklikleri Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🗺️ DÜZENLEME İÇİN HARİTA KONUMU SEÇME MODALI */}
      {isEditMapPickerOpen && (
        <div className="modal-overlay" style={{ zIndex: 99999 }}>
          <div className="modal-content" style={{ maxWidth: '750px', width: '90%', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Navigation size={20} color="#c084fc" /> Haritada Yeni Konumu Seç
                </h3>
                <p style={{ fontSize: '0.76rem', color: '#cbd5e1', margin: '2px 0 0 0' }}>
                  Etkinliğin yeni yapılacağı yere tıklayarak pini yerleştirin.
                </p>
              </div>
              <button onClick={() => setIsEditMapPickerOpen(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ width: '100%', height: '380px', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(168, 85, 247, 0.4)' }}>
              <MapContainer center={[editLat || 37.9150, editLng || 40.2100]} zoom={13} style={{ width: '100%', height: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <LocationPickerMarker
                  lat={editLat}
                  lng={editLng}
                  onSelectLocation={(newLat, newLng) => {
                    setEditLat(newLat);
                    setEditLng(newLng);
                    let district = 'Diyarbakır';
                    if (newLat > 37.928) district = 'Kayapınar';
                    else if (newLng > 40.222) district = 'Sur';
                    else if (newLat > 37.915 && newLng > 40.200) district = 'Yenişehir';
                    else district = 'Bağlar';
                    setEditDistrict(`${district} (Koordinat: ${newLat.toFixed(4)}, ${newLng.toFixed(4)})`);
                  }}
                />
              </MapContainer>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.8)', padding: '10px 14px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', color: '#e9d5ff', fontWeight: '600' }}>
                📍 Yeni Koordinat: Enlem {editLat ? editLat.toFixed(4) : '37.9150'}, Boylam {editLng ? editLng.toFixed(4) : '40.2100'}
              </span>
              <button
                className="btn-primary"
                onClick={() => setIsEditMapPickerOpen(false)}
                style={{ padding: '8px 16px', fontSize: '0.8rem', background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)' }}
              >
                <CheckCircle size={16} /> Yeni Konumu Onayla & Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🗺️ HARİTADAN ETKİNLİK KONUMU SEÇME MODAL'I */}
      {isMapPickerOpen && (
        <div className="modal-overlay" style={{ zIndex: 9999 }}>
          <div className="modal-content" style={{ maxWidth: '750px', width: '90%', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Navigation size={20} color="#c084fc" /> Haritada Tıklayarak Etkinlik Konumu Seç
                </h3>
                <p style={{ fontSize: '0.76rem', color: '#cbd5e1', margin: '2px 0 0 0' }}>
                  Harita üzerinde etkinliğin yapılacağı cadde, sokak veya alana tıklayarak pini yerleştirin.
                </p>
              </div>
              <button onClick={() => setIsMapPickerOpen(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ width: '100%', height: '380px', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(168, 85, 247, 0.4)' }}>
              <MapContainer center={[eventLat || 37.9150, eventLng || 40.2100]} zoom={13} style={{ width: '100%', height: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <LocationPickerMarker
                  lat={eventLat}
                  lng={eventLng}
                  onSelectLocation={(newLat, newLng) => {
                    setEventLat(newLat);
                    setEventLng(newLng);
                    let district = 'Diyarbakır';
                    if (newLat > 37.928) district = 'Kayapınar';
                    else if (newLng > 40.222) district = 'Sur';
                    else if (newLat > 37.915 && newLng > 40.200) district = 'Yenişehir';
                    else district = 'Bağlar';
                    setEventAddressText(`${district} (Koordinat: ${newLat.toFixed(4)}, ${newLng.toFixed(4)})`);
                  }}
                />
              </MapContainer>
            </div>

            <div style={{ background: 'rgba(15, 23, 42, 0.8)', padding: '10px 14px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', color: '#e9d5ff', fontWeight: '600' }}>
                📍 Seçili Koordinat: Enlem {eventLat ? eventLat.toFixed(4) : '37.9150'}, Boylam {eventLng ? eventLng.toFixed(4) : '40.2100'}
              </span>
              <button
                className="btn-primary"
                onClick={() => setIsMapPickerOpen(false)}
                style={{ padding: '8px 16px', fontSize: '0.8rem', background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)' }}
              >
                <CheckCircle size={16} /> Konumu Onayla & Kapat
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
