import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { HeartHandshake, Phone, MapPin, CheckCircle, Clock, Truck, ShieldCheck, Search, Filter, AlertCircle } from 'lucide-react';

const createSocialIcon = (symbol, color) => {
  return L.divIcon({
    className: 'custom-social-icon',
    html: `<div style="background: linear-gradient(135deg, #ec4899 0%, #db2777 100%); color: white; width: 34px; height: 34px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 16px rgba(236, 72, 153, 0.7); display: flex; align-items: center; justify-content: center; font-size: 17px;">${symbol}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18]
  });
};

export default function SocialServicesSplitView({ serviceRequests = [], onUpdateServiceRequestStatus }) {
  const [selectedReq, setSelectedReq] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL'); // 'ALL' | 'NEW' | 'IN_PROGRESS' | 'COMPLETED'
  const [searchQuery, setSearchQuery] = useState('');
  const [mapCenter, setMapCenter] = useState([37.9150, 40.2100]);
  const [mapZoom, setMapZoom] = useState(13);

  const defaultRequests = [
    {
      id: 'req-soc-101',
      applicantName: 'F.B. (68 Yaşında)',
      phone: '0532 *** ** 41',
      districtName: 'Sur / Fatih Mahallesi',
      addressText: 'Sur Fatih Mah. 12. Sokak No: 8',
      serviceType: 'ELDERLY_CARE',
      serviceTitle: 'Evde Sağlık & Yaşlı Bakım Hizmeti Talebi',
      description: 'Yalnız yaşayan kronik rahatsızlığı bulunan vatandaşımıza haftalık tansiyon takibi, pansuman ve kişisel öz bakım desteği verilmesi.',
      latitude: 37.9140,
      longitude: 40.2310,
      status: 'NEW',
      priority: 'HIGH',
      createdAt: '2026-09-17 14:20'
    },
    {
      id: 'req-soc-102',
      applicantName: 'M.A. (Gazi Ailesi)',
      phone: '0533 *** ** 92',
      districtName: 'Kayapınar / Diclekent Mah.',
      addressText: 'Kayapınar Diclekent Bulvarı 24. Sokak No: 14',
      serviceType: 'DISABILITY_RAMP',
      serviceTitle: 'Tekerlekli Sandalye Rampa & Medikal Araç Desteği',
      description: 'Bedensel engelli vatandaşımız için ev girişine modüler tekerlekli sandalye rampası montajı ve medikal ürün temini.',
      latitude: 37.9310,
      longitude: 40.1870,
      status: 'IN_PROGRESS',
      assignedTeam: 'YASLI-EKIP-01 (Mobil Evde Bakım)',
      priority: 'CRITICAL',
      createdAt: '2026-09-17 11:15'
    },
    {
      id: 'req-soc-103',
      applicantName: 'Z.T. (İhtiyaç Sahibi Aile)',
      phone: '0544 *** ** 18',
      districtName: 'Bağlar / Körhat Mahallesi',
      addressText: 'Bağlar Körhat Mah. 452. Sokak No: 3',
      serviceType: 'SOUP_KITCHEN',
      serviceTitle: 'Aşevi Sıcak Yemek & Gıda Kolisi Dağıtımı',
      description: '3 çocuklu dar gelirli aileye günlük 5 kişilik sıcak yemek ve aylık temel gıda desteği sağlanması.',
      latitude: 37.9150,
      longitude: 40.2010,
      status: 'COMPLETED',
      priority: 'NORMAL',
      createdAt: '2026-09-16 09:30'
    }
  ];

  const allRequests = (serviceRequests && serviceRequests.length > 0) ? serviceRequests : defaultRequests;

  const filteredRequests = allRequests.filter(req => {
    const matchesStatus = filterStatus === 'ALL' ? true : req.status === filterStatus;
    const matchesQuery = searchQuery === '' ? true : (
      (req.applicantName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (req.serviceTitle || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (req.districtName || '').toLowerCase().includes(searchQuery.toLowerCase())
    );
    return matchesStatus && matchesQuery;
  });

  const handleSelectRequest = (req) => {
    setSelectedReq(req);
    if (req.latitude && req.longitude) {
      setMapCenter([req.latitude, req.longitude]);
      setMapZoom(15);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: 'calc(100vh - 120px)' }}>
      
      {/* HEADER BANNER */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #831843 40%, #0f172a 100%)',
        border: '1px solid rgba(236, 72, 153, 0.35)',
        borderRadius: '16px',
        padding: '16px 22px',
        display: 'flex',
        justify: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        boxShadow: '0 10px 25px rgba(0,0,0,0.3)'
      }}>
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: '800', color: '#f472b6', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <HeartHandshake size={16} /> DİYARBAKIR BB • SOSYAL HİZMETLER DAİRESİ (GİZLİ BAŞVURULAR)
          </div>
          <h2 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'white', margin: '3px 0 0 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            🤝 Sosyal Destek, Evde Sağlık & Yaşlı Bakım Yönetim Ekranı
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.75rem', background: 'rgba(236, 72, 153, 0.25)', color: '#f472b6', padding: '4px 12px', borderRadius: '12px', border: '1px solid rgba(236, 72, 153, 0.4)', fontWeight: '700' }}>
            🔒 Gizli KVKK Korumalı
          </span>
          <span style={{ fontSize: '0.75rem', background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '4px 12px', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.3)', fontWeight: '700' }}>
            {filteredRequests.length} Başvuru
          </span>
        </div>
      </div>

      {/* SPLIT SCREEN WORKSPACE (SOL HARİTA | SAĞ BAŞVURU LİSTESİ) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', flex: 1, minHeight: 0 }}>
        
        {/* SOL YARI: GIS SOSYAL HİZMETLER HARİTASI */}
        <div className="glass-panel" style={{ padding: '12px', display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#f472b6', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MapPin size={16} /> Sosyal Hizmet Başvuru Konum Haritası
          </div>

          <div style={{ flex: 1, width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
            <MapContainer center={mapCenter} zoom={mapZoom} style={{ width: '100%', height: '100%' }}>
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {filteredRequests.map(req => {
                if (!req.latitude || !req.longitude) return null;
                const isSelected = selectedReq && selectedReq.id === req.id;
                let symbol = '🤝';
                if (req.serviceType === 'ELDERLY_CARE') symbol = '👴';
                if (req.serviceType === 'DISABILITY_RAMP') symbol = '🚑';
                if (req.serviceType === 'SOUP_KITCHEN') symbol = '🍲';

                const icon = createSocialIcon(symbol, isSelected ? '#ec4899' : '#a855f7');

                return (
                  <React.Fragment key={`soc-${req.id}`}>
                    <Circle
                      center={[req.latitude, req.longitude]}
                      pathOptions={{
                        color: isSelected ? '#ec4899' : '#a855f7',
                        fillColor: '#f472b6',
                        fillOpacity: 0.25,
                        weight: isSelected ? 3 : 1.5
                      }}
                      radius={300}
                    />
                    <Marker
                      position={[req.latitude, req.longitude]}
                      icon={icon}
                      eventHandlers={{
                        click: () => handleSelectRequest(req)
                      }}
                    >
                      <Popup>
                        <div style={{ padding: '6px', maxWidth: '240px' }}>
                          <div style={{ fontSize: '0.68rem', fontWeight: '800', color: '#ec4899', textTransform: 'uppercase' }}>
                            🔒 GİZLİ SOSYAL BAŞVURU
                          </div>
                          <h4 style={{ fontSize: '0.88rem', fontWeight: '700', color: '#f8fafc', margin: '3px 0' }}>
                            {req.applicantName}
                          </h4>
                          <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: '0 0 6px 0' }}>
                            {req.serviceTitle}
                          </p>
                          <div style={{ fontSize: '0.7rem', color: '#cbd5e1', background: 'rgba(236,72,153,0.1)', padding: '4px 6px', borderRadius: '4px' }}>
                            📍 {req.districtName}
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  </React.Fragment>
                );
              })}
            </MapContainer>
          </div>
        </div>

        {/* SAĞ YARI: GİZLİ SOSYAL BAŞVURU LİSTESİ VE AKSİYON PANELİ */}
        <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', height: '100%', overflowY: 'auto' }}>
          
          {/* SEARCH & FILTERS BAR */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Başvuru sahibi, mahalle veya hizmet ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ width: '100%', paddingLeft: '34px', fontSize: '0.8rem', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                />
                <Search size={15} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {[
                { id: 'ALL', label: 'Tümü' },
                { id: 'NEW', label: '🟡 Beklemede' },
                { id: 'IN_PROGRESS', label: '🔵 Ekip Yönlendirildi' },
                { id: 'COMPLETED', label: '🟢 Tamamlandı' }
              ].map(st => (
                <button
                  key={st.id}
                  onClick={() => setFilterStatus(st.id)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '8px',
                    fontSize: '0.74rem',
                    fontWeight: '700',
                    border: 'none',
                    cursor: 'pointer',
                    background: filterStatus === st.id ? '#ec4899' : 'rgba(15, 23, 42, 0.8)',
                    color: filterStatus === st.id ? 'white' : '#cbd5e1',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* APPLICATION CARDS LIST */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, overflowY: 'auto' }}>
            {filteredRequests.map(req => {
              const isSelected = selectedReq && selectedReq.id === req.id;
              return (
                <div
                  key={req.id}
                  className="glass-card"
                  onClick={() => handleSelectRequest(req)}
                  style={{
                    padding: '14px',
                    cursor: 'pointer',
                    borderLeft: req.priority === 'CRITICAL' ? '4px solid #ef4444' : '4px solid #ec4899',
                    background: isSelected ? 'rgba(236, 72, 153, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                    borderColor: isSelected ? '#ec4899' : 'rgba(255, 255, 255, 0.08)',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem', background: 'rgba(236, 72, 153, 0.2)', color: '#f472b6', padding: '2px 8px', borderRadius: '6px', fontWeight: '800' }}>
                      🔒 GİZLİ BAŞVURU
                    </span>
                    <span style={{ fontSize: '0.7rem', color: req.status === 'COMPLETED' ? '#34d399' : (req.status === 'IN_PROGRESS' ? '#60a5fa' : '#fde047'), fontWeight: '700' }}>
                      {req.status === 'COMPLETED' ? '🟢 TAMAMLANDI' : (req.status === 'IN_PROGRESS' ? '🔵 SAHA EKİBİ ADRESTE' : '🟡 BEKLEMEDE')}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '0.92rem', fontWeight: '700', color: 'white', margin: 0 }}>
                    {req.applicantName} - <span style={{ color: '#f472b6' }}>{req.serviceTitle}</span>
                  </h4>

                  <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: 0, lineHeight: '1.3' }}>
                    {req.description}
                  </p>

                  <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '8px', borderRadius: '6px', fontSize: '0.72rem', color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <div>📍 <strong>Adres:</strong> {req.addressText || req.districtName}</div>
                    <div>📞 <strong>İletişim:</strong> {req.phone || '0532 *** ** **'}</div>
                    {req.assignedTeam && <div style={{ color: '#34d399' }}>👷 <strong>Atanan Ekip:</strong> {req.assignedTeam}</div>}
                  </div>

                  {/* CONTROL ACTIONS */}
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
                    {req.status !== 'IN_PROGRESS' && req.status !== 'COMPLETED' && (
                      <button
                        className="btn-primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onUpdateServiceRequestStatus) onUpdateServiceRequestStatus(req.id, 'IN_PROGRESS', 'YASLI-EKIP-01 (Mobil Evde Bakım)');
                        }}
                        style={{ fontSize: '0.72rem', padding: '5px 10px', background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' }}
                      >
                        🚑 Mobil Sağlık / Saha Ekibi Yönlendir
                      </button>
                    )}

                    {req.status !== 'COMPLETED' && (
                      <button
                        className="btn-primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onUpdateServiceRequestStatus) onUpdateServiceRequestStatus(req.id, 'COMPLETED');
                        }}
                        style={{ fontSize: '0.72rem', padding: '5px 10px', background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)' }}
                      >
                        ✅ Hizmet Tamamlandı İşaretle
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>

    </div>
  );
}
