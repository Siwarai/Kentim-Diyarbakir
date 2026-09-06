import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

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
  ROAD_DAMAGE: '#3b82f6', // Mavi (Yol/Kaldırım)
  WASTE: '#10b981',      // Yeşil (Çevre/Çöp)
  WATER: '#06b6d4',      // Açık Mavi (DİSKİ Su)
  ZABITA: '#f59e0b',     // Turuncu (Zabıta)
  EMERGENCY: '#ef4444',  // Kırmızı (Acil Durum)
  NOTICE: '#a855f7'      // Mor (Resmî Duyuru)
};

export default function MapComponent({ reports = [], officialNotices = [], onSelectReport, selectedReportId }) {
  // Diyarbakır Merkez Koordinatı
  const diyarbakirCenter = [37.9150, 40.2100];

  return (
    <div style={{ width: '100%', height: '100%', borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', position: 'relative' }}>
      <MapContainer center={diyarbakirCenter} zoom={13} style={{ width: '100%', height: '100%' }}>
        {/* OpenStreetMap Standard Tile Layer (No API Key Required) */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Vatandaş Bildirimleri Marker'ları */}
        {reports.map((report) => {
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

        {/* Resmî Belediye Duyuruları Marker'ları */}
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
                    <span>⏳ 08:00 - 16:00</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Map Legend */}
      <div style={{ position: 'absolute', bottom: '16px', right: '16px', zIndex: 1000, background: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(8px)', padding: '10px 14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.75rem' }}>
        <div style={{ fontWeight: '600', marginBottom: '6px', color: '#f8fafc' }}>Harita Katmanları & Kesintiler</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#3b82f6' }}></span> Vatandaş Bildirimi
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#0284c7' }}></span> 💧 DİSKİ Su Kesintisi
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b' }}></span> 🚧 Yol Çalışması
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }}></span> 🚨 Acil Uarı / Afet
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
