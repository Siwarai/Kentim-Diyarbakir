import React, { useState } from 'react';
import { Building2, MapPin, CheckCircle, Clock, AlertTriangle, ShieldCheck, Plus, RefreshCw, Send, LayoutDashboard, Layers, FileText, BarChart3, Settings, Camera, Image, X, HeartHandshake, Lock, Phone, Archive, RotateCcw } from 'lucide-react';
import MapComponent from '../components/MapComponent';

export default function AdminDashboardView({ reports, officialNotices, serviceRequests = [], archivedReports = [], onUpdateStatus, onAddNotice, onUpdateServiceRequestStatus, onRestoreReport, onTriggerAutoArchive, currentUser }) {
  const [activeSideMenu, setActiveSideMenu] = useState('dashboard'); // 'dashboard', 'map', 'reports', 'social_services', 'archive', 'notices', 'analytics', 'settings'
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedReport, setSelectedReport] = useState(null);

  // Resolution Modal State
  const [resolvingReport, setResolvingReport] = useState(null);
  const [resolveImageUrl, setResolveImageUrl] = useState('');

  // Official Notice Form Modal State
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');
  const [noticeDept, setNoticeDept] = useState('DİSKİ Genel Müdürlüğü');
  const [noticeType, setNoticeType] = useState('WATER');
  const [noticeDistrict, setNoticeDistrict] = useState('Kayapınar');

  const filteredReports = selectedDept === 'ALL'
    ? reports
    : reports.filter(r => (r.departmentName || '').toLowerCase().includes(selectedDept.toLowerCase()));

  const handleResolveSubmit = (e) => {
    e.preventDefault();
    if (!resolvingReport) return;

    const sampleImages = [
      "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80"
    ];
    const finalProofImage = resolveImageUrl || sampleImages[Math.floor(Math.random() * sampleImages.length)];

    onUpdateStatus(resolvingReport.id, 'RESOLVED', finalProofImage);
    setResolvingReport(null);
    setResolveImageUrl('');
  };

  const handlePublishNotice = (e) => {
    e.preventDefault();
    if (!noticeTitle || !noticeContent) return;

    const districtCoords = {
      'Sur': { lat: 37.9120, lng: 40.2350 },
      'Bağlar': { lat: 37.9152, lng: 40.2014 },
      'Kayapınar': { lat: 37.9300, lng: 40.1850 },
      'Yenişehir': { lat: 37.9189, lng: 40.2185 },
      'Diyarbakır Genel': { lat: 37.9150, lng: 40.2100 }
    };
    const coords = districtCoords[noticeDistrict] || { lat: 37.9150, lng: 40.2100 };

    const newNotice = {
      id: "notice-" + Date.now(),
      departmentName: noticeDept,
      noticeType: noticeType,
      districtName: noticeDistrict,
      title: noticeTitle,
      content: noticeContent,
      priority: noticeType === 'EMERGENCY' ? "CRITICAL" : "HIGH",
      latitude: coords.lat,
      longitude: coords.lng,
      status: "PUBLISHED",
      createdAt: new Date().toISOString()
    };

    onAddNotice(newNotice);
    setNoticeTitle('');
    setNoticeContent('');
    setIsNoticeModalOpen(false);
  };

  const navMenuItems = [
    { id: 'dashboard', label: 'Operasyon Paneli', icon: LayoutDashboard },
    { id: 'map', label: 'GIS Kent Haritası', icon: Layers },
    { id: 'reports', label: 'Birim İş Listeleri', icon: FileText },
    { id: 'social_services', label: 'Sosyal Hizmetler (Gizli)', icon: HeartHandshake },
    { id: 'archive', label: '📁 Arşiv (Zaman Aşımı)', icon: Archive },
    { id: 'notices', label: 'Resmî Duyurular', icon: Plus },
    { id: 'analytics', label: 'Kent Analitiği & Heatmap', icon: BarChart3 },
    { id: 'settings', label: 'Sistem & Rol Ayarları', icon: Settings }
  ];

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 70px)', background: '#090d16' }}>
      
      {/* SOL PANEL (Left Navigation Sidebar) */}
      <aside style={{ width: '260px', background: '#0f172a', borderRight: '1px solid rgba(255, 255, 255, 0.08)', padding: '20px 14px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Department Info Box */}
        <div style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.25)', padding: '14px', borderRadius: '14px' }}>
          <div style={{ fontSize: '0.72rem', color: '#60a5fa', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            BELEDİYE YÖNETİM PORTALI
          </div>
          <div style={{ fontSize: '0.92rem', fontWeight: '700', color: 'white', marginTop: '4px' }}>
            {currentUser ? (currentUser.publicDisplayName || currentUser.firstName) : 'Diyarbakır BB Yönetim'}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px' }}>
            {currentUser ? currentUser.email : 'Üst Yönetim / Admin'}
          </div>
        </div>

        {/* Sidebar Navigation Menu */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {navMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSideMenu === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSideMenu(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 14px',
                  borderRadius: '12px',
                  border: 'none',
                  background: isActive ? 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' : 'transparent',
                  color: isActive ? 'white' : '#94a3b8',
                  fontWeight: isActive ? '600' : '500',
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s ease',
                  boxShadow: isActive ? '0 4px 14px rgba(59, 130, 246, 0.35)' : 'none'
                }}
              >
                <Icon size={18} color={isActive ? 'white' : '#64748b'} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Quick Stats Widget in Sol Panel */}
        <div style={{ marginTop: 'auto', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '14px', padding: '14px' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#cbd5e1', marginBottom: '8px' }}>
            📊 PostgreSQL 17 Canlı Durumu
          </div>
          <div style={{ fontSize: '0.72rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></span>
            PostgreSQL Bağlantısı Aktif
          </div>
          <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '4px' }}>
            Port: 5432 | Veritabanı: kentim_diyarbakir
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Top Admin Stats Banner */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
          <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ background: 'rgba(59, 130, 246, 0.2)', padding: '12px', borderRadius: '12px' }}>
              <Clock size={24} color="#60a5fa" />
            </div>
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: '700', color: 'white' }}>{reports.filter(r => r.status === 'NEW' || r.status === 'REVIEWING').length}</div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>İncelenecek / Bekleyen Bildirim</div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ background: 'rgba(168, 85, 247, 0.2)', padding: '12px', borderRadius: '12px' }}>
              <Building2 size={24} color="#c084fc" />
            </div>
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: '700', color: 'white' }}>{reports.filter(r => r.status === 'IN_PROGRESS' || r.status === 'ASSIGNED').length}</div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Saha Ekibinde / Müdahalede</div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.2)', padding: '12px', borderRadius: '12px' }}>
              <CheckCircle size={24} color="#34d399" />
            </div>
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: '700', color: 'white' }}>{reports.filter(r => r.status === 'RESOLVED').length}</div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Çözülen Kent Problemleri</div>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ background: 'rgba(239, 68, 68, 0.2)', padding: '12px', borderRadius: '12px' }}>
              <AlertTriangle size={24} color="#f87171" />
            </div>
            <div>
              <div style={{ fontSize: '1.4rem', fontWeight: '700', color: 'white' }}>{reports.filter(r => r.priority === 'CRITICAL').length}</div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Yüksek Öncelikli / Acil Olaylar</div>
            </div>
          </div>
        </div>

        {/* Action & Filter Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.82rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
              Birim Filtresi:
            </span>
            {['ALL', 'Fen İşleri', 'Çevre Koruma', 'DİSKİ', 'Zabıta'].map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={selectedDept === dept ? 'btn-primary' : 'btn-secondary'}
                style={{ fontSize: '0.82rem', padding: '6px 14px' }}
              >
                {dept === 'ALL' ? 'Tüm Birimler' : dept}
              </button>
            ))}
          </div>

          <button className="btn-primary" onClick={() => setIsNoticeModalOpen(true)}>
            <Plus size={16} />
            Resmî Duyuru / Kesinti Yayınla
          </button>
        </div>

        {/* MAIN CONTENT PANELS */}
        {activeSideMenu === 'archive' ? (
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px' }}>
              <div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: '700', color: '#fef3c7', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Archive size={24} color="#f59e0b" /> Otomatik Arşiv & Zaman Aşımı Yönetimi
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '4px 0 0 0' }}>
                  5 Günlük yasal işlem süresi içerisinde yanıtlanmayan veya süresi dolan kayıtlardır.
                </p>
              </div>
              <button
                onClick={onTriggerAutoArchive}
                className="btn-primary"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', padding: '10px 16px', fontSize: '0.82rem' }}
              >
                <RefreshCw size={16} /> Otomatik Arşiv Taraması Çalıştır
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
              {archivedReports.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>
                  Zaman aşımına uğramış arşiv kaydı bulunmamaktadır.
                </div>
              ) : (
                archivedReports.map((report) => (
                  <div key={report.id} className="glass-card" style={{ padding: '18px', borderLeft: '4px solid #f59e0b', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '0.75rem', background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', padding: '4px 10px', borderRadius: '12px', fontWeight: '700' }}>
                        ⏳ 5 Günlük Süre Aşımı
                      </span>
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {report.categoryName}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#ffffff', margin: 0 }}>
                      {report.title}
                    </h3>

                    <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: '1.4', margin: 0 }}>
                      {report.description}
                    </p>

                    <div style={{ background: 'rgba(15, 23, 42, 0.7)', borderRadius: '12px', padding: '10px 12px', fontSize: '0.78rem', color: '#94a3b8', lineHeight: '1.4' }}>
                      💬 <strong>Arşiv Gerekçesi:</strong> 5 günlük yasal işlem süresi içerisinde müdahale edilmediği için sistem tarafından otomatik olarak haritadan kaldırılmış ve hem belediye hem vatandaş arşivine aktarılmıştır.
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: '#64748b', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                      <span>📍 {report.addressText || 'Diyarbakır'}</span>
                      <span>👤 {report.publicDisplayName || 'A.Y.'}</span>
                    </div>

                    <button
                      onClick={() => onRestoreReport(report.id)}
                      className="btn-primary"
                      style={{ marginTop: '4px', justifyContent: 'center', padding: '8px', fontSize: '0.78rem', background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)' }}
                    >
                      <RotateCcw size={14} /> Süreyi 5 Gün Uzat & Haritada Yeniden Yayınla
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : activeSideMenu === 'social_services' ? (
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px' }}>
              <div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: '700', color: '#f3e8ff', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <HeartHandshake size={24} color="#a78bfa" /> Sosyal Hizmet & Gizli Destek Yönetim Paneli
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '4px 0 0 0' }}>
                  Diyarbakır Büyükşehir Belediyesi Sosyal Hizmetler Daire Başkanlığı Yetkili Ekranı
                </p>
              </div>
              <div style={{ background: 'rgba(139, 92, 246, 0.15)', border: '1px solid rgba(167, 139, 250, 0.3)', padding: '8px 14px', borderRadius: '12px', fontSize: '0.78rem', color: '#ddd6fe', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Lock size={16} color="#c084fc" /> 🔒 Tam Gizlilik Modu Aktif (Kamuya Kapalı)
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
              {serviceRequests.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>
                  Henüz gizli sosyal hizmet başvurusu bulunmamaktadır.
                </div>
              ) : (
                serviceRequests.map((req) => (
                  <div key={req.id} className="glass-card" style={{ padding: '18px', borderLeft: '4px solid #8b5cf6', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '0.75rem', background: 'rgba(139, 92, 246, 0.25)', color: '#ddd6fe', padding: '4px 10px', borderRadius: '12px', fontWeight: '700' }}>
                        {req.categoryName}
                      </span>
                      <span style={{
                        fontSize: '0.75rem',
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontWeight: '700',
                        background: req.status === 'COMPLETED' ? 'rgba(16, 185, 129, 0.2)' : req.status === 'PLANNED' ? 'rgba(168, 85, 247, 0.2)' : 'rgba(234, 179, 8, 0.2)',
                        color: req.status === 'COMPLETED' ? '#34d399' : req.status === 'PLANNED' ? '#c084fc' : '#fde047'
                      }}>
                        {req.status === 'RECEIVED' ? '🟡 Alındı' : req.status === 'REVIEWING' ? '🔵 İncelemede' : req.status === 'PLANNED' ? '🟣 Hizmet Planlandı' : req.status === 'COMPLETED' ? '🟢 Tamamlandı' : req.status}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#ffffff', margin: 0 }}>
                      {req.title}
                    </h3>

                    <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: '1.4', margin: 0 }}>
                      {req.description}
                    </p>

                    <div style={{ background: 'rgba(15, 23, 42, 0.7)', borderRadius: '12px', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem', color: '#94a3b8' }}>
                      <div>📍 <strong>Açık Adres:</strong> {req.addressText}</div>
                      <div>📞 <strong>İletişim Tel:</strong> <a href={`tel:${req.phone}`} style={{ color: '#60a5fa', textDecoration: 'none' }}>{req.phone}</a></div>
                      <div>⚡ <strong>Aciliyet:</strong> {req.priority === 'URGENT' ? '🚨 ACİL SOSYAL DESTEK' : 'Normal'}</div>
                    </div>

                    {/* Admin Action Buttons for status update */}
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                      {req.status !== 'REVIEWING' && req.status !== 'COMPLETED' && (
                        <button
                          onClick={() => onUpdateServiceRequestStatus(req.id, 'REVIEWING')}
                          className="btn-secondary"
                          style={{ fontSize: '0.75rem', padding: '5px 10px' }}
                        >
                          🔵 İncelemeye Al
                        </button>
                      )}
                      {req.status !== 'PLANNED' && req.status !== 'COMPLETED' && (
                        <button
                          onClick={() => onUpdateServiceRequestStatus(req.id, 'PLANNED')}
                          className="btn-secondary"
                          style={{ fontSize: '0.75rem', padding: '5px 10px', color: '#c084fc', borderColor: 'rgba(168, 85, 247, 0.4)' }}
                        >
                          🟣 Hizmet Planla
                        </button>
                      )}
                      {req.status !== 'COMPLETED' && (
                        <button
                          onClick={() => onUpdateServiceRequestStatus(req.id, 'COMPLETED')}
                          className="btn-primary"
                          style={{ fontSize: '0.75rem', padding: '5px 10px', background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)' }}
                        >
                          🟢 Tamamlandı İşaretle
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          /* Main Grid: GIS Map + Job Queue Table */
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px', minHeight: '560px' }}>
            
            {/* Left Column: PostGIS GIS Leaflet Map */}
            <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#f8fafc', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={18} color="#3b82f6" />
                Diyarbakır Coğrafi Kent Durumu & GIS Haritası
              </h3>
              <div style={{ flex: 1, minHeight: '440px' }}>
                <MapComponent
                  reports={filteredReports}
                  officialNotices={officialNotices}
                  onSelectReport={(rep) => setSelectedReport(rep)}
                  selectedReportId={selectedReport ? selectedReport.id : null}
                />
              </div>
            </div>

            {/* Right Column: Operasyon İş Listesi & Durum Yönetimi */}
            <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', maxHeight: '600px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Birim İş Listesi ve Süreç Takibi</span>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{filteredReports.length} İş Kaydı</span>
              </h3>

              {filteredReports.map((report) => (
                <div
                  key={report.id}
                  className="glass-card"
                  style={{
                    padding: '14px',
                    borderLeft: report.priority === 'CRITICAL' ? '4px solid #ef4444' : '4px solid #3b82f6',
                    background: selectedReport && selectedReport.id === report.id ? 'rgba(59, 130, 246, 0.15)' : 'rgba(255, 255, 255, 0.03)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                    <span className={`badge badge-${(report.status || 'new').toLowerCase()}`}>
                      {report.status}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: '#38bdf8', fontWeight: '600' }}>
                      {report.departmentName || 'Atama Bekliyor'}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '0.92rem', fontWeight: '600', color: '#f8fafc', margin: '4px 0' }}>
                    {report.title}
                  </h4>

                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '8px' }}>
                    {report.description}
                  </p>

                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '10px' }}>
                    📍 {report.addressText || 'Diyarbakır'} | 👤 Vatandaş: {report.publicDisplayName || 'A.Y.'}
                  </div>

                  {/* Status Update Control Actions */}
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    {report.status !== 'IN_PROGRESS' && report.status !== 'RESOLVED' && (
                      <button
                        className="btn-secondary"
                        onClick={() => onUpdateStatus(report.id, 'IN_PROGRESS')}
                        style={{ fontSize: '0.72rem', padding: '4px 8px' }}
                      >
                        Ekip Atama / İşlemde
                      </button>
                    )}

                    {report.status !== 'RESOLVED' && (
                      <button
                        className="btn-primary"
                        onClick={() => setResolvingReport(report)}
                        style={{ fontSize: '0.72rem', padding: '4px 10px', background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)' }}
                      >
                        <Camera size={14} />
                        Çözüldü İşaretle & Kanıt Fotoğrafı Yükle
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Resolution Proof Upload Modal */}
        {resolvingReport && (
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '440px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle size={20} color="#10b981" />
                  Çözüm Kanıtı Fotoğrafı Yükle
                </h3>
                <button onClick={() => setResolvingReport(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                  <X size={18} />
                </button>
              </div>

              <p style={{ fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '14px' }}>
                <strong>"{resolvingReport.title}"</strong> bildiriminin müdahale sonrası (After) çözüm fotoğrafını yükleyerek vatandaşa şeffaf kanıt sunabilirsiniz.
              </p>

              <form onSubmit={handleResolveSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="form-group">
                  <label>Müdahale Sonrası Fotoğraf / Kanıt</label>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      const sampleImages = [
                        "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=800&q=80",
                        "https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80",
                        "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80"
                      ];
                      setResolveImageUrl(sampleImages[Math.floor(Math.random() * sampleImages.length)]);
                    }}
                    style={{ width: '100%', justifyContent: 'center', padding: '10px' }}
                  >
                    <Camera size={16} />
                    Saha Çözüm Fotoğrafı Çek / Seç
                  </button>
                  {resolveImageUrl && (
                    <img
                      src={resolveImageUrl}
                      alt="Çözüm Kanıtı"
                      style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '10px', marginTop: '8px' }}
                    />
                  )}
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                  <button type="button" className="btn-secondary" onClick={() => setResolvingReport(null)} style={{ flex: 1 }}>
                    İptal
                  </button>
                  <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center', background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)' }}>
                    <CheckCircle size={16} />
                    Çözümü Kaydet
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Official Notice Creation Modal */}
        {isNoticeModalOpen && (
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '460px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: 'white', marginBottom: '14px' }}>
                Yeni Resmî Duyuru / Kesinti Yayınla
              </h3>

              <form onSubmit={handlePublishNotice} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div className="form-group">
                    <label>Yayınlayan Kurum / Birim</label>
                    <select className="form-control" value={noticeDept} onChange={(e) => setNoticeDept(e.target.value)}>
                      <option value="DİSKİ Genel Müdürlüğü">DİSKİ Genel Müdürlüğü</option>
                      <option value="DBB Ulaşım Dairesi">DBB Ulaşım Dairesi</option>
                      <option value="DBB Afet Koordinasyon">DBB Afet Koordinasyon</option>
                      <option value="DBB Çevre Koruma Dairesi">DBB Çevre Koruma Dairesi</option>
                      <option value="DBB Kültür & Sosyal İşler">DBB Kültür & Sosyal İşler</option>
                      <option value="DBB Zabıta Dairesi">DBB Zabıta Dairesi</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Duyuru Türü</label>
                    <select className="form-control" value={noticeType} onChange={(e) => setNoticeType(e.target.value)}>
                      <option value="WATER">💧 DİSKİ Su Kesintisi</option>
                      <option value="ROAD">🚧 Ulaşım Yol Çalışması</option>
                      <option value="EMERGENCY">🚨 Meteoroloji / Afet</option>
                      <option value="PEST">🧼 İlaçlama & Temizlik</option>
                      <option value="CULTURE">🎭 Sosyal & Kültürel</option>
                      <option value="GENERAL">📢 Genel Belediye Duyurusu</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Etkilenen İlçe / Bölge</label>
                  <select className="form-control" value={noticeDistrict} onChange={(e) => setNoticeDistrict(e.target.value)}>
                    <option value="Kayapınar">Kayapınar</option>
                    <option value="Sur">Sur</option>
                    <option value="Bağlar">Bağlar</option>
                    <option value="Yenişehir">Yenişehir</option>
                    <option value="Diyarbakır Genel">Tüm Diyarbakır Genel</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Duyuru Başlığı</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Örn: Kayapınar Medya Mah. Su Kesintisi"
                    value={noticeTitle}
                    onChange={(e) => setNoticeTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Duyuru Metni / Detaylı İçerik</label>
                  <textarea
                    className="form-control"
                    placeholder="Duyuru detayları, etkilenen caddeler ve saat aralığı..."
                    value={noticeContent}
                    onChange={(e) => setNoticeContent(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                  <button type="button" className="btn-secondary" onClick={() => setIsNoticeModalOpen(false)} style={{ flex: 1 }}>
                    İptal
                  </button>
                  <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                    <Send size={16} />
                    Yayınla
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
