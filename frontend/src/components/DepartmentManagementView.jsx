import React, { useState, useEffect } from 'react';
import { Building2, Phone, Mail, Users, CheckCircle, Clock, AlertTriangle, ShieldCheck, RefreshCw, Search } from 'lucide-react';

export default function DepartmentManagementView() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/departments');
      if (res.ok) {
        const data = await res.json();
        setDepartments(data);
      } else {
        // Fallback default list if backend endpoint still loading
        setDepartments(getFallbackDepartments());
      }
    } catch (err) {
      console.warn("Using default department fallback data", err);
      setDepartments(getFallbackDepartments());
    } finally {
      setLoading(false);
    }
  };

  const getFallbackDepartments = () => [
    { code: "FEN", name: "Fen İşleri Dairesi Başkanlığı", iconEmoji: "🏗️", emergencyPhone: "444 21 21 / 153", email: "fenisleri@diyarbakir.bel.tr", activePersonnel: 450, activeTaskCount: 12, operationalStatus: "7/24 Nöbetçi Sahada" },
    { code: "DISKI", name: "DİSKİ Genel Müdürlüğü (Su ve Kanalizasyon)", iconEmoji: "💧", emergencyPhone: "185 (ALO DİSKİ)", email: "info@diski.gov.tr", activePersonnel: 820, activeTaskCount: 18, operationalStatus: "7/24 Acil Müdahale" },
    { code: "ZABITA", name: "Zabıta Dairesi Başkanlığı", iconEmoji: "👮", emergencyPhone: "153 / 0412 229 40 40", email: "zabita@diyarbakir.bel.tr", activePersonnel: 310, activeTaskCount: 8, operationalStatus: "Aktif Devriye" },
    { code: "SOSYAL", name: "Sosyal Hizmetler Dairesi Başkanlığı", iconEmoji: "🤝", emergencyPhone: "0412 228 10 50", email: "sosyalhizmetler@diyarbakir.bel.tr", activePersonnel: 190, activeTaskCount: 5, operationalStatus: "Aktif Destek" },
    { code: "YASLI_SAGLIK", name: "Sağlık ve Engelli Hizmetleri Dairesi (Yaşlı Bakım)", iconEmoji: "👴", emergencyPhone: "0412 224 20 20", email: "saglik@diyarbakir.bel.tr", activePersonnel: 125, activeTaskCount: 4, operationalStatus: "Aktif Mobil Evde Bakım" },
    { code: "KULTUR", name: "Kültür ve Sosyal İşler Dairesi (Kütüphaneler)", iconEmoji: "📚", emergencyPhone: "0412 229 00 00", email: "kultur@diyarbakir.bel.tr", activePersonnel: 85, activeTaskCount: 2, operationalStatus: "Açık / Hizmette" },
    { code: "ULASIM", name: "Ulaşım Dairesi Başkanlığı (UKOME & Otobüs)", iconEmoji: "🚌", emergencyPhone: "444 21 21", email: "ulasim@diyarbakir.bel.tr", activePersonnel: 290, activeTaskCount: 9, operationalStatus: "7/24 Canlı Takip" },
    { code: "PARK_BAHCE", name: "Park ve Bahçeler Dairesi Başkanlığı", iconEmoji: "🌳", emergencyPhone: "0412 226 15 15", email: "parkbahce@diyarbakir.bel.tr", activePersonnel: 210, activeTaskCount: 6, operationalStatus: "Aktif Bakım" },
    { code: "CEVRE_TEMIZLIK", name: "Çevre Koruma ve Kontrol Dairesi Başkanlığı", iconEmoji: "🧹", emergencyPhone: "153", email: "cevre@diyarbakir.bel.tr", activePersonnel: 380, activeTaskCount: 11, operationalStatus: "7/24 Temizlik Akışı" },
    { code: "ITFAYYE", name: "İtfaiye Dairesi Başkanlığı", iconEmoji: "🚒", emergencyPhone: "112 / 0412 233 11 00", email: "itfaiye@diyarbakir.bel.tr", activePersonnel: 240, activeTaskCount: 1, operationalStatus: "7/24 Nöbetçi Alarm" },
    { code: "IMAR", name: "İmar ve Şehircilik Dairesi Başkanlığı", iconEmoji: "📐", emergencyPhone: "0412 229 40 00", email: "imar@diyarbakir.bel.tr", activePersonnel: 95, activeTaskCount: 3, operationalStatus: "Mesai Saatleri" },
    { code: "AFET", name: "Afet İşleri Dairesi Başkanlığı (AKOM)", iconEmoji: "🚨", emergencyPhone: "0412 223 55 55", email: "akom@diyarbakir.bel.tr", activePersonnel: 160, activeTaskCount: 0, operationalStatus: "7/24 Teyakkuzda" },
    { code: "KADIN_AILE", name: "Kadın ve Aile Hizmetleri Dairesi Başkanlığı", iconEmoji: "👩", emergencyPhone: "0412 228 10 55", email: "kadin@diyarbakir.bel.tr", activePersonnel: 75, activeTaskCount: 2, operationalStatus: "Aktif Danışma" },
    { code: "GENCLIK_SPOR", name: "Gençlik ve Spor Hizmetleri Dairesi Başkanlığı", iconEmoji: "⚽", emergencyPhone: "0412 224 12 00", email: "genclikspor@diyarbakir.bel.tr", activePersonnel: 65, activeTaskCount: 1, operationalStatus: "Açık Tesisler" },
    { code: "MUHTARLIK", name: "Muhtarlık İşleri Dairesi Başkanlığı", iconEmoji: "🏛️", emergencyPhone: "0412 229 40 10", email: "muhtarlik@diyarbakir.bel.tr", activePersonnel: 40, activeTaskCount: 3, operationalStatus: "Aktif İletişim" }
  ];

  const filteredDepts = departments.filter(dept => {
    const matchesSearch = dept.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          dept.code.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* HEADER SECTION */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px' }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: '700', color: '#60a5fa', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Building2 size={26} color="#3b82f6" /> Diyarbakır Büyükşehir Belediyesi Daire Başkanlıkları (15 Birim)
          </h2>
          <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '4px 0 0 0' }}>
            Kentim Diyarbakır Akıllı Belediye Yönetim Platformu entegre resmî departman ve birim yapısı.
          </p>
        </div>

        <button 
          onClick={fetchDepartments}
          className="btn-secondary"
          style={{ fontSize: '0.82rem', padding: '8px 14px', display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Birim Verilerini Yenile
        </button>
      </div>

      {/* SEARCH BAR & STATS SUMMARY */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
        <div style={{ position: 'relative' }}>
          <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Daire başkanlığı veya kod ara (örn: DİSKİ, Fen İşleri)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px 10px 38px',
              borderRadius: '10px',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              background: '#0f172a',
              color: 'white',
              fontSize: '0.85rem'
            }}
          />
        </div>

        <div style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)', padding: '10px 16px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Toplam Birim Sayısı:</span>
          <span style={{ fontSize: '1.1rem', fontWeight: '800', color: '#60a5fa' }}>{departments.length} Daire</span>
        </div>

        <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '10px 16px', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Toplam Sahadaki Personel:</span>
          <span style={{ fontSize: '1.1rem', fontWeight: '800', color: '#34d399' }}>
            {departments.reduce((acc, d) => acc + (d.activePersonnel || 0), 0)} Personel
          </span>
        </div>
      </div>

      {/* DEPARTMENT CARDS GRID */}
      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
          Belediye birim bilgileri yükleniyor...
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
          {filteredDepts.map((dept) => (
            <div 
              key={dept.code} 
              className="glass-card"
              style={{
                padding: '18px',
                borderLeft: '4px solid #3b82f6',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                background: 'rgba(15, 23, 42, 0.75)',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '1.5rem' }}>{dept.iconEmoji || '🏛️'}</span>
                  <div>
                    <span style={{ fontSize: '0.7rem', color: '#60a5fa', fontWeight: '800', background: 'rgba(59, 130, 246, 0.2)', padding: '2px 6px', borderRadius: '4px' }}>
                      {dept.code}
                    </span>
                    <h3 style={{ fontSize: '0.98rem', fontWeight: '700', color: 'white', margin: '3px 0 0 0' }}>
                      {dept.name}
                    </h3>
                  </div>
                </div>
              </div>

              <div style={{ background: 'rgba(30, 41, 59, 0.6)', padding: '10px', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.78rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
                  <span>🟢 Operasyon Durumu:</span>
                  <strong style={{ color: '#34d399' }}>{dept.operationalStatus || '7/24 Nöbetçi'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
                  <span>👷 Sahadaki Aktif Personel:</span>
                  <strong style={{ color: '#60a5fa' }}>{dept.activePersonnel || 0} Kişi</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
                  <span>📋 Bekleyen / Aktif Görev:</span>
                  <strong style={{ color: '#fde047' }}>{dept.activeTaskCount || 0} İş Emri</strong>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.75rem', color: '#94a3b8' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Phone size={13} color="#f59e0b" />
                  <span><strong>Santral / Alo Direct:</strong> {dept.emergencyPhone || '153'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Mail size={13} color="#a78bfa" />
                  <span><strong>E-Posta:</strong> {dept.email || 'info@diyarbakir.bel.tr'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
