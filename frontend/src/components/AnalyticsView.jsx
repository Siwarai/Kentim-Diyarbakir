import React, { useState } from 'react';
import { BarChart3, TrendingUp, AlertTriangle, CheckCircle, Clock, MapPin, Car, Droplet, Trash2, ShieldAlert, Layers, ArrowUpRight, Flame } from 'lucide-react';

export default function AnalyticsView({ reports = [], officialNotices = [] }) {
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  // Districts in Diyarbakır
  const districts = ['Sur', 'Bağlar', 'Kayapınar', 'Yenişehir'];

  // Filter reports by district
  const filteredReports = reports.filter(r => {
    const districtMatch = selectedDistrict === 'ALL' || (r.addressText || '').toLowerCase().includes(selectedDistrict.toLowerCase());
    const categoryMatch = selectedCategory === 'ALL' || r.categoryCode === selectedCategory;
    return districtMatch && categoryMatch;
  });

  // Calculate Metrics
  const totalReports = filteredReports.length;
  const resolvedCount = filteredReports.filter(r => r.status === 'RESOLVED').length;
  const inProgressCount = filteredReports.filter(r => r.status === 'IN_PROGRESS').length;
  const pendingCount = filteredReports.filter(r => r.status === 'PENDING').length;

  const resolutionRate = totalReports > 0 ? Math.round((resolvedCount / totalReports) * 100) : 0;

  // Category Counts
  const categoryCounts = {
    ROAD_DAMAGE: filteredReports.filter(r => r.categoryCode === 'ROAD_DAMAGE').length,
    WATER: filteredReports.filter(r => r.categoryCode === 'WATER').length,
    WASTE: filteredReports.filter(r => r.categoryCode === 'WASTE').length,
    ZABITA: filteredReports.filter(r => r.categoryCode === 'ZABITA').length,
    EMERGENCY: filteredReports.filter(r => r.categoryCode === 'EMERGENCY').length
  };

  // District distribution
  const districtDistribution = districts.map(district => {
    const count = reports.filter(r => (r.addressText || '').toLowerCase().includes(district.toLowerCase())).length;
    const resolved = reports.filter(r => (r.addressText || '').toLowerCase().includes(district.toLowerCase()) && r.status === 'RESOLVED').length;
    return {
      name: district,
      count,
      resolved,
      percentage: totalReports > 0 ? Math.round((count / reports.length) * 100) : 0
    };
  });

  // Sample Top Hotspots (Neighborhoods & Streets)
  const hotspots = [
    { neighborhood: 'Kayapınar - Medya Mah. Diclekent Blv.', category: 'ROAD_DAMAGE', count: 18, risk: 'YÜKSEK', trafficImpact: 'Kavşak Tıkanıklığı & Çukur' },
    { neighborhood: 'Sur - Gazi Caddesi & Ulu Cami Çevresi', category: 'ZABITA', count: 14, risk: 'YÜKSEK', trafficImpact: 'Kaldırım İşgali & Dar Yol' },
    { neighborhood: 'Bağlar - Kuruçeşme & Sento Cad.', category: 'ROAD_DAMAGE', count: 12, risk: 'ORTA', trafficImpact: 'Ağır Araç Çökmeleri' },
    { neighborhood: 'Yenişehir - Ofis Sanat Sokağı', category: 'WASTE', count: 9, risk: 'ORTA', trafficImpact: 'Çöp Birikintisi & Park' },
    { neighborhood: 'Kayapınar - 75. Yıl Bulvarı', category: 'WATER', count: 7, risk: 'DÜŞÜK', trafficImpact: 'DİSKİ Şebeke Sızıntısı' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* HEADER BAR */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(15, 23, 42, 0.6)', padding: '16px 20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <BarChart3 color="#3b82f6" size={24} />
            Diyarbakır Kent Analitiği & Yoğunluk Raporu
          </h2>
          <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '2px' }}>
            İlçe, mahalle ve kategori (Trafik, DİSKİ, Temizlik) bazlı gerçek zamanlı veri analitiği
          </p>
        </div>

        {/* DISTRICT FILTER */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: '600' }}>İlçe Filtresi:</span>
          <select
            className="form-control"
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            style={{ padding: '6px 12px', fontSize: '0.82rem', width: 'auto', background: '#1e293b' }}
          >
            <option value="ALL">Tüm Diyarbakır (4 İlçe)</option>
            <option value="Sur">Sur</option>
            <option value="Bağlar">Bağlar</option>
            <option value="Kayapınar">Kayapınar</option>
            <option value="Yenişehir">Yenişehir</option>
          </select>
        </div>
      </div>

      {/* TOP KPI CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
        
        <div className="card" style={{ padding: '18px', background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.12) 0%, rgba(30, 41, 59, 0.5) 100%)', border: '1px solid rgba(59, 130, 246, 0.25)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#60a5fa', textTransform: 'uppercase' }}>TOPLAM BİLDİRİM</span>
            <Layers size={20} color="#60a5fa" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'white', marginTop: '8px' }}>
            {totalReports}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '4px' }}>
            Seçili filtredeki toplam kent bildirimi
          </div>
        </div>

        <div className="card" style={{ padding: '18px', background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(30, 41, 59, 0.5) 100%)', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#34d399', textTransform: 'uppercase' }}>ÇÖZÜM ORANI</span>
            <CheckCircle size={20} color="#34d399" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'white', marginTop: '8px' }}>
            %{resolutionRate}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '4px' }}>
            {resolvedCount} / {totalReports} sorun başarıyla çözüldü
          </div>
        </div>

        <div className="card" style={{ padding: '18px', background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.12) 0%, rgba(30, 41, 59, 0.5) 100%)', border: '1px solid rgba(245, 158, 11, 0.25)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#fbbf24', textTransform: 'uppercase' }}>ORTALAMA MÜDAHALE</span>
            <Clock size={20} color="#fbbf24" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'white', marginTop: '8px' }}>
            4.2 Saat
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '4px' }}>
            Ekip sahaya varış & ilk yanıt süresi
          </div>
        </div>

        <div className="card" style={{ padding: '18px', background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.12) 0%, rgba(30, 41, 59, 0.5) 100%)', border: '1px solid rgba(239, 68, 68, 0.25)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#f87171', textTransform: 'uppercase' }}>TRAFİK & ACİL YOĞUNLUK</span>
            <Car size={20} color="#f87171" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: '800', color: 'white', marginTop: '8px' }}>
            {categoryCounts.ROAD_DAMAGE + categoryCounts.EMERGENCY}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '4px' }}>
            Yol hasarı, kaza riski & trafik tıkalı bölge
          </div>
        </div>

      </div>

      {/* MAIN GRID: DISTRICT BAR DISTRIBUTION & CATEGORY BREAKDOWN */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        
        {/* DISTRICT DISTRIBUTION CHART */}
        <div className="card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'white', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={18} color="#3b82f6" />
            İlçe Bazlı Şikayet Yoğunluk Dağılımı
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {districtDistribution.map(dist => (
              <div key={dist.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                  <span style={{ fontWeight: '600', color: '#f1f5f9' }}>📍 {dist.name}</span>
                  <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>
                    <strong>{dist.count} Bildirim</strong> ({dist.resolved} Çözüldü)
                  </span>
                </div>
                <div style={{ height: '10px', background: 'rgba(255,255,255,0.06)', borderRadius: '5px', overflow: 'hidden', display: 'flex' }}>
                  <div
                    style={{
                      width: `${Math.max(dist.percentage, 8)}%`,
                      background: 'linear-gradient(90deg, #3b82f6 0%, #06b6d4 100%)',
                      borderRadius: '5px'
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CATEGORY BREAKDOWN CARDS */}
        <div className="card" style={{ padding: '20px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700', color: 'white', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Flame size={18} color="#ef4444" />
            Kategoriye Göre Şehir Sıcaklık Dağılımı
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            
            {/* TRAFFIC & ROAD */}
            <div
              onClick={() => setSelectedCategory(selectedCategory === 'ROAD_DAMAGE' ? 'ALL' : 'ROAD_DAMAGE')}
              style={{
                padding: '12px',
                borderRadius: '12px',
                background: selectedCategory === 'ROAD_DAMAGE' ? 'rgba(59, 130, 246, 0.25)' : 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <Car size={18} color="#3b82f6" />
                <span style={{ fontSize: '0.82rem', fontWeight: '700', color: '#60a5fa' }}>Trafik & Yol Hasarı</span>
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'white' }}>
                {categoryCounts.ROAD_DAMAGE}
              </div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px' }}>
                Çukur, asfalt çökmesi, trafik aksaklığı
              </div>
            </div>

            {/* DISKI WATER */}
            <div
              onClick={() => setSelectedCategory(selectedCategory === 'WATER' ? 'ALL' : 'WATER')}
              style={{
                padding: '12px',
                borderRadius: '12px',
                background: selectedCategory === 'WATER' ? 'rgba(6, 182, 212, 0.25)' : 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(6, 182, 212, 0.3)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <Droplet size={18} color="#06b6d4" />
                <span style={{ fontSize: '0.82rem', fontWeight: '700', color: '#22d3ee' }}>DİSKİ Su & Kanalizasyon</span>
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'white' }}>
                {categoryCounts.WATER}
              </div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px' }}>
                Su patlağı, mazgal tıkalı, kesinti
              </div>
            </div>

            {/* WASTE & CLEANING */}
            <div
              onClick={() => setSelectedCategory(selectedCategory === 'WASTE' ? 'ALL' : 'WASTE')}
              style={{
                padding: '12px',
                borderRadius: '12px',
                background: selectedCategory === 'WASTE' ? 'rgba(16, 185, 129, 0.25)' : 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <Trash2 size={18} color="#10b981" />
                <span style={{ fontSize: '0.82rem', fontWeight: '700', color: '#34d399' }}>Çevre & Çöp Temizlik</span>
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'white' }}>
                {categoryCounts.WASTE}
              </div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px' }}>
                Konteyner taşması, hafriyat dökümü
              </div>
            </div>

            {/* ZABITA & PARKS */}
            <div
              onClick={() => setSelectedCategory(selectedCategory === 'ZABITA' ? 'ALL' : 'ZABITA')}
              style={{
                padding: '12px',
                borderRadius: '12px',
                background: selectedCategory === 'ZABITA' ? 'rgba(245, 158, 11, 0.25)' : 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <ShieldAlert size={18} color="#f59e0b" />
                <span style={{ fontSize: '0.82rem', fontWeight: '700', color: '#fbbf24' }}>Zabıta & İşgal Denetimi</span>
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', color: 'white' }}>
                {categoryCounts.ZABITA}
              </div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '2px' }}>
                Kaldırım işgali, gürültü, izinsiz tezgah
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* HOTSPOTS (KRİTİK SICAK NOKTALAR TABLOSU) */}
      <div className="card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={20} color="#ef4444" />
              Kritik Kent Sıcak Noktaları (Top Hotspots)
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
              Saha ekiplerinin öncelikli müdahale etmesi gereken yüksek şikayet yoğunluklu mahalleler
            </p>
          </div>
          <span className="status-badge" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            🔥 5 Yüksek Öncelikli Sıcak Bölge
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textStyle: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8' }}>
                <th style={{ padding: '10px', textAlign: 'left' }}>BÖLGE / MAHALLE / CADDE</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>ANA KATEGORİ</th>
                <th style={{ padding: '10px', textAlign: 'center' }}>BİLDİRİM SAYISI</th>
                <th style={{ padding: '10px', textAlign: 'left' }}>TRAFİK / ALTYAPI ETKİSİ</th>
                <th style={{ padding: '10px', textAlign: 'right' }}>RİSK SEVİYESİ</th>
              </tr>
            </thead>
            <tbody>
              {hotspots.map((spot, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#e2e8f0' }}>
                  <td style={{ padding: '12px 10px', fontWeight: '600' }}>
                    <MapPin size={14} color="#ef4444" style={{ display: 'inline', marginRight: '6px' }} />
                    {spot.neighborhood}
                  </td>
                  <td style={{ padding: '12px 10px' }}>
                    <span style={{ fontSize: '0.72rem', padding: '3px 8px', borderRadius: '6px', background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa' }}>
                      {spot.category === 'ROAD_DAMAGE' ? '🚗 Trafik & Yol' : spot.category === 'WATER' ? '💧 DİSKİ Su' : spot.category === 'WASTE' ? '🗑️ Temizlik' : '🛡️ Zabıta'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 10px', textAlign: 'center', fontWeight: '700', color: '#f87171' }}>
                    {spot.count} Kayıt
                  </td>
                  <td style={{ padding: '12px 10px', color: '#94a3b8' }}>
                    {spot.trafficImpact}
                  </td>
                  <td style={{ padding: '12px 10px', textAlign: 'right' }}>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: '700',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      background: spot.risk === 'YÜKSEK' ? 'rgba(239, 68, 68, 0.2)' : spot.risk === 'ORTA' ? 'rgba(245, 158, 11, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                      color: spot.risk === 'YÜKSEK' ? '#ef4444' : spot.risk === 'ORTA' ? '#f59e0b' : '#10b981'
                    }}>
                      {spot.risk}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
