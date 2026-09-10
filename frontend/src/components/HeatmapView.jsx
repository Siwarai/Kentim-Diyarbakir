import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip } from 'react-leaflet';
import { Flame, MapPin, TrendingUp, AlertTriangle, CheckCircle2, RefreshCw, BarChart2, Shield } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

export default function HeatmapView() {
  const [heatmapData, setHeatmapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDistrictFilter, setSelectedDistrictFilter] = useState('ALL');

  const fetchHeatmapStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8080/api/reports/heatmap-stats');
      if (res.ok) {
        const data = await res.json();
        setHeatmapData(data);
      }
    } catch (e) {
      console.warn("Heatmap stats fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHeatmapStats();
  }, []);

  const heatPoints = (heatmapData?.heatPoints || [
    { id: '1', lat: 37.9120, lng: 40.2350, title: 'Sur İçi Taş Parke Hasarı', district: 'Sur', weight: 1.0, status: 'IN_PROGRESS' },
    { id: '2', lat: 37.9300, lng: 40.1850, title: 'Medya Mah. Su Kesintisi', district: 'Kayapınar', weight: 0.8, status: 'IN_PROGRESS' },
    { id: '3', lat: 37.9180, lng: 40.2050, title: 'Bağlar Kaldırım İşgali', district: 'Bağlar', weight: 0.9, status: 'RECEIVED' },
    { id: '4', lat: 37.9220, lng: 40.2110, title: 'Ofis Sanat Sokağı Lambası Arızalı', district: 'Yenişehir', weight: 0.6, status: 'RESOLVED' },
    { id: '5', lat: 37.9150, lng: 40.2200, title: 'Ulu Cami Meydan Çöp Birikintisi', district: 'Sur', weight: 1.0, status: 'IN_PROGRESS' },
  ]).filter(pt => {
    if (selectedDistrictFilter === 'ALL') return true;
    return (pt.district || '').toLowerCase().includes(selectedDistrictFilter.toLowerCase());
  });

  const districtCounts = heatmapData?.districtCounts || { Sur: 12, Kayapınar: 18, Bağlar: 15, Yenişehir: 9 };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', color: 'white' }}>
      
      {/* HEADER BAR */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', padding: '20px', borderRadius: '18px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Flame color="#ef4444" size={28} />
            Diyarbakır Akıllı Şehir Isı Haritası (Heatmap Analytics)
          </h2>
          <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '4px 0 0 0' }}>
            Sur, Kayapınar, Bağlar ve Yenişehir ilçelerindeki bildirim yoğunluğu, kentsel problem odakları ve canlı kriz analizi
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={fetchHeatmapStats}
            style={{ padding: '10px 16px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.15)', border: '1px solid rgba(59, 130, 246, 0.3)', color: '#60a5fa', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <RefreshCw size={16} /> Verileri Yenile
          </button>
        </div>
      </div>

      {/* KPI METRICS ROW */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
        <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '700' }}>📍 Toplam Şehir Bildirim Sayısı</div>
          <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#60a5fa', marginTop: '4px' }}>
            {heatmapData?.totalReports || 54}
          </div>
        </div>

        <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '700' }}>✅ Çözülen Sorun Oranı</div>
          <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#34d399', marginTop: '4px' }}>
            %{heatmapData?.resolvedRate || 78}
          </div>
        </div>

        <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '700' }}>🔥 Yoğunluk Odak Noktaları (Sur)</div>
          <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#f87171', marginTop: '4px' }}>
            {districtCounts.Sur || 12} Bildirim
          </div>
        </div>

        <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '700' }}>🏙️ Kayapınar Bildirim Hacmi</div>
          <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#fbbf24', marginTop: '4px' }}>
            {districtCounts.Kayapınar || 18} Bildirim
          </div>
        </div>
      </div>

      {/* DISTRICT FILTER TABS */}
      <div style={{ display: 'flex', gap: '10px' }}>
        {['ALL', 'Sur', 'Kayapınar', 'Bağlar', 'Yenişehir'].map(dist => (
          <button
            key={dist}
            onClick={() => setSelectedDistrictFilter(dist)}
            style={{
              padding: '8px 16px',
              borderRadius: '10px',
              border: selectedDistrictFilter === dist ? '1px solid #3b82f6' : '1px solid rgba(255, 255, 255, 0.08)',
              background: selectedDistrictFilter === dist ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)' : 'rgba(15, 23, 42, 0.8)',
              color: selectedDistrictFilter === dist ? 'white' : '#94a3b8',
              fontWeight: '700',
              fontSize: '0.8rem',
              cursor: 'pointer'
            }}
          >
            {dist === 'ALL' ? '🌍 Tüm Kent Isı Yoğunluğu' : `📍 ${dist} Bölgesi`}
          </button>
        ))}
      </div>

      {/* LEAFLET HEATMAP CONTAINER */}
      <div style={{ height: '480px', borderRadius: '18px', overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.12)', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', position: 'relative' }}>
        <MapContainer
          center={[37.9150, 40.2100]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />

          {heatPoints.map(point => {
            const isResolved = point.status === 'RESOLVED';
            const color = isResolved ? '#10b981' : point.weight > 0.8 ? '#ef4444' : '#f59e0b';
            
            return (
              <CircleMarker
                key={point.id}
                center={[point.lat, point.lng]}
                radius={isResolved ? 16 : 28}
                pathOptions={{
                  fillColor: color,
                  fillOpacity: 0.45,
                  color: color,
                  weight: 3
                }}
              >
                <Tooltip permanent direction="top" offset={[0, -10]} opacity={0.9}>
                  <div style={{ fontWeight: 'bold', fontSize: '11px' }}>
                    {point.title} ({point.district})
                  </div>
                </Tooltip>
                <Popup>
                  <div style={{ color: '#0f172a', padding: '4px' }}>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: 'bold' }}>{point.title}</h4>
                    <p style={{ margin: 0, fontSize: '12px' }}>📍 Bölge: <b>{point.district}</b></p>
                    <p style={{ margin: '2px 0 0 0', fontSize: '12px' }}>Durum: <b style={{ color }}>{point.status}</b></p>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>

        {/* MAP LEGEND overlay */}
        <div style={{ position: 'absolute', bottom: '20px', left: '20px', zIndex: 1000, background: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(8px)', padding: '12px 16px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: '800', color: 'white' }}>🔥 Yoğunluk & Durum Lejantı</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.72rem', color: '#f87171' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }} /> Yüksek Aciliyet / Kritik Hasar
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.72rem', color: '#fbbf24' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b' }} /> İncelemede / Normal Bildirim
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.72rem', color: '#34d399' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }} /> Çözülmüş Tamamlanan Nokta
          </div>
        </div>
      </div>
    </div>
  );
}
