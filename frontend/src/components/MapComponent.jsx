import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { Flame, MapPin } from 'lucide-react';

// Custom Map Marker Colors based on categories
const createCustomIcon = (color) => {
  return L.divIcon({
    className: 'custom-map-icon',
    html: `<div style="background-color: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 12px ${color};"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11]
  });
};

const categoryColors = {
  ROAD_DAMAGE: '#ef4444', // Kırmızı (Yol/Trafik Hasarı - Yüksek Yoğunluk)
  WASTE: '#10b981',      // Yeşil (Çevre/Çöp)
  WATER: '#06b6d4',      // Açık Mavi (DİSKİ Su)
  ZABITA: '#f59e0b',     // Turuncu (Zabıta)
  EMERGENCY: '#dc2626',  // Koyu Kırmızı (Acil Durum)
  NOTICE: '#a855f7'      // Mor (Resmî Duyuru)
};

export default function MapComponent({ reports = [], officialNotices = [], onSelectReport, selectedReportId }) {
  const [isHeatmapMode, setIsHeatmapMode] = useState(false);

  // Diyarbakır Merkez Koordinatı
  const diyarbakirCenter = [37.9150, 40.2100];

  return (
    <div style={{ width: '100%', height: '100%', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', position: 'relative' }}>
      
      {/* HEATMAP / MARKER TOGGLE OVERLAY BUTTON */}
      <div style={{ position: 'absolute', top: '14px', right: '14px', zIndex: 1000, display: 'flex', gap: '8px' }}>
        <button
          onClick={() => setIsHeatmapMode(false)}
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
            background: !isHeatmapMode ? '#3b82f6' : 'rgba(15, 23, 42, 0.85)',
            color: 'white',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            backdropFilter: 'blur(8px)',
            transition: 'all 0.2s'
          }}
        >
          <MapPin size={16} />
          📍 Pim Görünümü
        </button>

        <button
          onClick={() => setIsHeatmapMode(true)}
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
            background: isHeatmapMode ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' : 'rgba(15, 23, 42, 0.85)',
            color: 'white',
            boxShadow: isHeatmapMode ? '0 0 16px rgba(239, 68, 68, 0.5)' : '0 4px 12px rgba(0,0,0,0.3)',
            backdropFilter: 'blur(8px)',
            transition: 'all 0.2s'
          }}
        >
          <Flame size={16} color={isHeatmapMode ? '#fef08a' : '#ef4444'} />
          🔥 Isı Haritası (Heatmap Modu)
        </button>
      </div>

      <MapContainer center={diyarbakirCenter} zoom={13} style={{ width: '100%', height: '100%' }}>
        {/* OpenStreetMap Standard Tile Layer */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* HEATMAP CIRCLES (Yoğunluk Haritası Katmanı) */}
        {isHeatmapMode && reports.map((report) => {
          if (!report.latitude || !report.longitude) return null;
          const color = categoryColors[report.categoryCode] || '#ef4444';
          const radius = 300 + (report.supportCount || 1) * 80;

          return (
            <Circle
              key={`heat-${report.id}`}
              center={[report.latitude, report.longitude]}
              pathOptions={{
                color: color,
                fillColor: color,
                fillOpacity: 0.38,
                weight: 2
              }}
              radius={radius}
            >
              <Popup>
                <div style={{ padding: '6px', maxWidth: '220px' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: '800', color: color, textTransform: 'uppercase' }}>
                    🔥 YOĞUNLUK BÖLGESİ ({report.categoryName || report.categoryCode})
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: '700', marginTop: '4px', color: '#f8fafc' }}>
                    {report.title}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#cbd5e1', marginTop: '4px' }}>
                    📍 {report.addressText || 'Diyarbakır'}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '6px' }}>
                    👍 {report.supportCount || 0} Vatandaş Desteği
                  </div>
                </div>
              </Popup>
            </Circle>
          );
        })}

        {/* STANDARD MARKERS (Pim Görünümü) */}
        {!isHeatmapMode && reports.map((report) => {
          if (!report.latitude || !report.longitude) return null;
          const color = categoryColors[report.categoryCode] || '#3b82f6';
          const icon = createCustomIcon(color);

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
                <div style={{ padding: '6px', maxWidth: '240px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: '700', color: color, textTransform: 'uppercase' }}>
                      {report.categoryName || report.categoryCode}
                    </span>
                    <span style={{ fontSize: '0.65rem', background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px' }}>
                      {report.status}
                    </span>
                  </div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: '600', marginBottom: '4px', color: '#f8fafc' }}>
                    {report.title}
                  </h4>
                  <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '8px' }}>
                    {report.addressText || 'Diyarbakır'}
                  </p>
                  {report.imageUrl && (
                    <img
                      src={report.imageUrl}
                      alt="Bildirim Fotoğrafı"
                      style={{ width: '100%', height: '110px', objectFit: 'cover', borderRadius: '8px', marginBottom: '6px' }}
                    />
                  )}
                  <div style={{ fontSize: '0.72rem', color: '#64748b', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Vatandaş: {report.publicDisplayName || 'A.Y.'}</span>
                    <span>👍 {report.supportCount || 0} Destek</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* RESMÎ BELEDİYE DUYURULARI MARKER'LARI */}
        {officialNotices.map((notice) => {
          if (!notice.latitude || !notice.longitude) return null;
          
          let noticeColor = '#a855f7';
          let noticeIconSymbol = '📢';
          const typeUpper = (notice.noticeType || '').toUpperCase();

          if (typeUpper === 'WATER') {
            noticeColor = '#0284c7';
            noticeIconSymbol = '💧';
          } else if (typeUpper === 'ROAD') {
            noticeColor = '#f59e0b';
            noticeIconSymbol = '🚧';
          } else if (typeUpper === 'EMERGENCY') {
            noticeColor = '#ef4444';
            noticeIconSymbol = '🚨';
          } else if (typeUpper === 'PEST') {
            noticeColor = '#10b981';
            noticeIconSymbol = '🧼';
          } else if (typeUpper === 'CULTURE') {
            noticeColor = '#a855f7';
            noticeIconSymbol = '🎭';
          }

          const icon = createCustomIcon(noticeColor);

          return (
            <Marker
              key={`notice-${notice.id}`}
              position={[notice.latitude, notice.longitude]}
              icon={icon}
            >
              <Popup>
                <div style={{ padding: '6px', maxWidth: '250px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.75rem' }}>{noticeIconSymbol}</span>
                    <span style={{ fontSize: '0.7rem', fontWeight: '700', color: noticeColor, textTransform: 'uppercase' }}>
                      {notice.departmentName || 'RESMÎ DUYURU'}
                    </span>
                  </div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: '600', margin: '4px 0', color: '#f8fafc' }}>
                    {notice.title}
                  </h4>
                  <p style={{ fontSize: '0.78rem', color: '#cbd5e1', lineHeight: '1.3' }}>
                    {notice.content}
                  </p>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '6px', display: 'flex', justifyContent: 'space-between' }}>
                    <span>📍 {notice.districtName || 'Diyarbakır'}</span>
                    <span>⏳ Active Notice</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Map Legend */}
      <div style={{ position: 'absolute', bottom: '16px', right: '16px', zIndex: 1000, background: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(8px)', padding: '10px 14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.75rem' }}>
        <div style={{ fontWeight: '600', marginBottom: '6px', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {isHeatmapMode ? <Flame size={14} color="#ef4444" /> : <MapPin size={14} color="#3b82f6" />}
          {isHeatmapMode ? 'Yoğunluk Sıcaklık Lejantı' : 'Harita Katmanları & Kesintiler'}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }}></span> 🚗 Trafik & Yol Hasarı
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#0284c7' }}></span> 💧 DİSKİ Su Kesintisi
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b' }}></span> 🚧 Yol Çalışması
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#dc2626' }}></span> 🚨 Acil Uharı / Afet
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }}></span> 🧼 İlaçlama Programı
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#a855f7' }}></span> 🎭 Sosyal / Etkinlik
          </div>
        </div>
      </div>
    </div>
  );
}
