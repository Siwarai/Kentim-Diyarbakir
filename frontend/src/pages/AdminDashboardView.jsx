import React, { useState } from 'react';
import { Building2, MapPin, CheckCircle, Clock, AlertTriangle, ShieldCheck, Plus, RefreshCw, Send, LayoutDashboard, Layers, FileText, BarChart3, Settings, Camera, Image, X, HeartHandshake, Lock, Phone, Archive, RotateCcw, Vote, Flame, FileSpreadsheet } from 'lucide-react';
import MapComponent from '../components/MapComponent';
import AnalyticsView from '../components/AnalyticsView';
import DepartmentManagementView from '../components/DepartmentManagementView';
import ModerationApprovalQueue from '../components/ModerationApprovalQueue';
import SuperAdminApprovalQueue from '../components/SuperAdminApprovalQueue';
import HeatmapView from '../components/HeatmapView';
import MunicipalPdfReport from '../components/MunicipalPdfReport';
import ManagerPollCreateModal from '../components/ManagerPollCreateModal';

export default function AdminDashboardView({ reports, officialNotices, serviceRequests = [], archivedReports = [], onUpdateStatus, onAssignDepartment, onAddNotice, onUpdateServiceRequestStatus, onRestoreReport, onTriggerAutoArchive, onDeleteReport, currentUser }) {
  const [activeSideMenu, setActiveSideMenu] = useState('dashboard'); // 'dashboard', 'map', 'reports', 'social_services', 'archive', 'notices', 'analytics', 'settings'
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedReport, setSelectedReport] = useState(null);

  const getAiClassification = (report) => {
    const combined = ((report.title || '') + ' ' + (report.description || '')).toLowerCase();
    
    if (combined.includes('su') || combined.includes('patlak') || combined.includes('kesinti') || combined.includes('diski') || combined.includes('mazgal') || combined.includes('boru')) {
      return {
        departmentName: 'DİSKİ Genel Müdürlüğü',
        categoryName: 'Su / Altyapı',
        confidenceScore: 97,
        reason: 'Soru/Talep metninde su şebekesi, boru arızası ve altyapı semantiği tespit edildi.'
      };
    }
    if (combined.includes('çöp') || combined.includes('atık') || combined.includes('konteyner') || combined.includes('moloz') || combined.includes('temizlik') || combined.includes('kirlilik')) {
      return {
        departmentName: 'Çevre Koruma Dairesi',
        categoryName: 'Çevre / Temizlik',
        confidenceScore: 96,
        reason: 'Konteyner birikintisi, katı atık ve çevre temizlik talebi algılandı.'
      };
    }
    if (combined.includes('işgal') || combined.includes('tezgah') || combined.includes('zabıta') || combined.includes('esnaf') || combined.includes('kaldırım işgali') || combined.includes('fiyat')) {
      return {
        departmentName: 'Zabıta Dairesi Başkanlığı',
        categoryName: 'Zabıta / Esnaf Denetimi',
        confidenceScore: 95,
        reason: 'Kamu alanı / kaldırım işgali ve ticari denetim kalıbı saptandı.'
      };
    }
    if (combined.includes('yangın') || combined.includes('anız') || combined.includes('duman') || combined.includes('itfaiye')) {
      return {
        departmentName: 'İtfaiye Dairesi Başkanlığı',
        categoryName: 'İtfaiye / Afet',
        confidenceScore: 98,
        reason: 'Yangın ve can/mal güvenliği riski tespit edildi.'
      };
    }
    if (combined.includes('park') || combined.includes('oyun') || combined.includes('bank') || combined.includes('ağaç') || combined.includes('çim')) {
      return {
        departmentName: 'Park ve Bahçeler Dairesi',
        categoryName: 'Park ve Yeşil Alan',
        confidenceScore: 94,
        reason: 'Park ve kent mobilyaları hasarı tespit edildi.'
      };
    }
    if (combined.includes('köpek') || combined.includes('kedi') || combined.includes('hayvan') || combined.includes('barınak')) {
      return {
        departmentName: 'Veteriner İşleri Dairesi',
        categoryName: 'Sokak Hayvanları',
        confidenceScore: 95,
        reason: 'Sokak hayvanları bakım ve veteriner müdahale talebi saptandı.'
      };
    }
    if (combined.includes('otobüs') || combined.includes('durak') || combined.includes('ulaşım') || combined.includes('sefer')) {
      return {
        departmentName: 'Ulaşım Dairesi Başkanlığı',
        categoryName: 'Toplu Taşıma / Ulaşım',
        confidenceScore: 96,
        reason: 'Toplu taşıma ve durak erişim talebi algılandı.'
      };
    }
    if (combined.includes('hasta') || combined.includes('engelli') || combined.includes('yaşlı') || combined.includes('aşevi') || combined.includes('yardım') || combined.includes('sosyal')) {
      return {
        departmentName: 'Sosyal Hizmetler Dairesi',
        categoryName: 'Sosyal Destek',
        confidenceScore: 98,
        reason: 'Evde yaşlı bakımı veya sosyal destek niyet kalıbı saptandı.'
      };
    }
    
    return {
      departmentName: 'Fen İşleri Dairesi',
      categoryName: 'Yol / Asfalt Hasarı',
      confidenceScore: 92,
      reason: 'Yol, asfalt ve altyapı yapım çalışması tespiti.'
    };
  };

  const [dispatchSuccessMsg, setDispatchSuccessMsg] = useState('');

  const handleMassDispatchClick = () => {
    if (!reports || reports.length === 0) return;
    let count = 0;
    reports.forEach(r => {
      const classification = getAiClassification(r);
      const targetDept = r.departmentName || classification.departmentName;
      if (onAssignDepartment) {
        onAssignDepartment(r.id, targetDept, 'IN_PROGRESS');
        count++;
      }
    });
    setDispatchSuccessMsg(`⚡ Toplu Sevk Başarılı: ${count} adet sorun/talep Veri Madenciliği ile sınıflandırılıp Alan Yöneticilerine aktarıldı!`);
    setTimeout(() => setDispatchSuccessMsg(''), 6000);
  };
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
      "/uploads/desktop_img_1_Ekran_goruntusu_2026-09-08_172340.png",
      "/uploads/desktop_img_3_Ekran_goruntusu_2026-09-08_211316.png",
      "/uploads/desktop_img_5_Ekran_goruntusu_2026-09-09_114658.png"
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

  const [isManagerPollModalOpen, setIsManagerPollModalOpen] = useState(false);

  const navMenuItems = [
    { id: 'dashboard', label: 'Operasyon Paneli', icon: LayoutDashboard },
    { id: 'super_admin_approval', label: '👑 Süper Yönetici Onay Paneli', icon: ShieldCheck },
    { id: 'approval_queue', label: '🛡️ Moderasyon Onay Kuyruğu', icon: ShieldCheck },
    { id: 'heatmap', label: '🔥 Şehir Isı Haritası (Heatmap)', icon: Flame },
    { id: 'manager_polls', label: '🗳️ Anket Yönetimi (Yönetici)', icon: Vote },
    { id: 'departments', label: '🏛️ Belediye Birimleri (15 Daire)', icon: Building2 },
    { id: 'map', label: 'GIS Kent Haritası', icon: Layers },
    { id: 'reports', label: 'Birim İş Dağıtımı', icon: FileText },
    { id: 'social_services', label: 'Sosyal Hizmetler (Gizli)', icon: HeartHandshake },
    { id: 'archive', label: '📁 Arşiv (Zaman Aşımı)', icon: Archive },
    { id: 'notices', label: 'Resmî Duyurular', icon: Plus },
    { id: 'analytics', label: '📊 Kent Analitiği', icon: BarChart3 },
    { id: 'settings', label: 'Sistem & Rol Ayarları', icon: Settings }
  ];

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 70px)', background: '#090d16' }}>
      
      {/* SOL PANEL (Left Navigation Sidebar) */}
      <aside style={{ width: '260px', background: '#0f172a', borderRight: '1px solid rgba(255, 255, 255, 0.08)', padding: '20px 14px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Department Info Box */}
        <div style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.25)', padding: '14px', borderRadius: '14px' }}>
          <div style={{ fontSize: '0.72rem', color: '#60a5fa', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {currentUser?.role === 'admin' ? '🛡️ GENEL SİSTEM YÖNETİCİSİ' : (currentUser?.role === 'super_yonetici' || currentUser?.role === 'super_admin' ? '👑 SÜPER YÖNETİCİ' : '👷 ALAN YÖNETİCİSİ')}
          </div>
          <div style={{ fontSize: '0.92rem', fontWeight: '700', color: 'white', marginTop: '4px' }}>
            {currentUser ? (currentUser.publicDisplayName || currentUser.firstName) : 'Diyarbakır BB Yönetim'}
          </div>
          <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px' }}>
            Diyarbakır Büyükşehir Belediyesi
          </div>
        </div>

        {/* Navigation Links */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {navMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSideMenu === item.id;
            return (
              <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <button
                  onClick={() => setActiveSideMenu(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    border: 'none',
                    background: isActive ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(37, 99, 235, 0.1) 100%)' : 'transparent',
                    color: isActive ? '#60a5fa' : '#94a3b8',
                    fontWeight: isActive ? '700' : '500',
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.2s ease',
                    borderLeft: isActive ? '3px solid #3b82f6' : '3px solid transparent'
                  }}
                >
                  <Icon size={18} color={isActive ? '#60a5fa' : '#64748b'} />
                  {item.label}
                </button>

                {/* Sub-actions for Anket Yönetimi and Resmî Duyurular */}
                {item.id === 'manager_polls' && (
                  <button
                    onClick={() => { setActiveSideMenu('manager_polls'); setIsManagerPollModalOpen(true); }}
                    style={{
                      marginLeft: '24px',
                      padding: '6px 10px',
                      borderRadius: '8px',
                      background: 'rgba(59, 130, 246, 0.15)',
                      border: '1px solid rgba(59, 130, 246, 0.3)',
                      color: '#60a5fa',
                      fontSize: '0.74rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    <Plus size={13} /> + Yeni Anket Aç (Yönetici Özel)
                  </button>
                )}

                {item.id === 'notices' && (
                  <button
                    onClick={() => { setActiveSideMenu('notices'); setIsNoticeModalOpen(true); }}
                    style={{
                      marginLeft: '24px',
                      padding: '6px 10px',
                      borderRadius: '8px',
                      background: 'rgba(59, 130, 246, 0.15)',
                      border: '1px solid rgba(59, 130, 246, 0.3)',
                      color: '#60a5fa',
                      fontSize: '0.74rem',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    <Plus size={13} /> + Resmî Duyuru / Kesinti Yayınla
                  </button>
                )}
              </div>
            );
          })}
        </nav>

        {/* Quick Emergency Notice Button */}
        <div style={{ marginTop: 'auto', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '14px', borderRadius: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444', fontSize: '0.78rem', fontWeight: '700' }}>
            <AlertTriangle size={16} /> AFET & KESİNTİ UYARISI
          </div>
          <p style={{ fontSize: '0.75rem', color: '#cbd5e1', margin: '6px 0 10px 0', lineHeight: '1.3' }}>
            Sur veya Kayapınar gibi bölgeler için resmi duyuru ve yol/su uyarısı yayınlayın.
          </p>
          <button
            onClick={() => setIsNoticeModalOpen(true)}
            className="btn-primary"
            style={{ width: '100%', fontSize: '0.78rem', padding: '8px', justifyContent: 'center', background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' }}
          >
            <Plus size={14} /> Duyuru Yayınla
          </button>
        </div>

      </aside>

      {/* SAĞ İÇERİK ALANI (Main Workspace) */}
      <main style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto' }}>
        
        {/* 1. ADMIN (Genel Sistem Yöneticisi) DEDICATED GATEKEEPER & APPROVAL BANNER */}
        {currentUser?.role === 'admin' && (
          <div style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
            border: '1px solid rgba(129, 140, 248, 0.4)',
            borderRadius: '18px',
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.4)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: '800', color: '#a5b4fc', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>🛡️</span> GENEL SİSTEM YÖNETİCİSİ (ADMIN) KONTROL VE ONAY MERKEZİ
                </div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'white', margin: '4px 0 2px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  🔐 Yetkilendirme, Üyelik Onay & Sistem Denetim Paneli
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#c7d2fe', margin: 0 }}>
                  Genel Sistem Yöneticisi olarak Süper Yönetici başvurularını inceleyebilir, içerik moderasyon kuyruğunu onaylayabilir ve sistem ayarlarını yönetebilirsiniz.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  className="btn-primary"
                  onClick={() => setActiveSideMenu('super_admin_approval')}
                  style={{
                    background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)',
                    padding: '12px 18px',
                    fontSize: '0.82rem',
                    fontWeight: '800',
                    boxShadow: '0 4px 16px rgba(79, 70, 229, 0.4)'
                  }}
                >
                  👑 Süper Yönetici Onay Paneli
                </button>

                <button
                  className="btn-secondary"
                  onClick={() => setActiveSideMenu('approval_queue')}
                  style={{
                    padding: '12px 18px',
                    fontSize: '0.82rem',
                    fontWeight: '700'
                  }}
                >
                  🛡️ Moderasyon Onay Kuyruğu
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. SÜPER YÖNETİCİ (Tek ve Üst Yetkili Operasyon Lideri) BANNER'I */}
        {(currentUser?.role === 'super_yonetici' || currentUser?.role === 'super_admin' || currentUser?.role === 'manager' || !currentUser?.role) && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
            border: '1px solid rgba(59, 130, 246, 0.35)',
            borderRadius: '18px',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.4)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: '800', color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>👑</span> SÜPER YÖNETİCİ KONTROL MERKEZİ (TEK VE EN ÜST YETKİLİ)
                </div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'white', margin: '4px 0 2px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  📥 Ana Havuz & Veri Madenciliği Sınıflandırma Ekranı
                  <span style={{ fontSize: '0.75rem', background: 'rgba(59, 130, 246, 0.25)', color: '#38bdf8', padding: '3px 10px', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.4)' }}>
                    {reports.length} Karşılanan Talep
                  </span>
                </h2>
                <p style={{ fontSize: '0.8rem', color: '#cbd5e1', margin: 0 }}>
                  Vatandaşlardan gelen tüm sorun ve talepler ilk olarak Süper Yöneticinin bu ana havuzuna düşer. Veri madenciliği ve AI ile sınıflandırıldıktan sonra Alan Yöneticilerine sevk edilir.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  className="btn-primary"
                  onClick={handleMassDispatchClick}
                  style={{
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    padding: '12px 20px',
                    fontSize: '0.85rem',
                    fontWeight: '800',
                    boxShadow: '0 4px 16px rgba(16, 185, 129, 0.4)'
                  }}
                >
                  ⚡ Tüm Sorunları Sınıflandır ve Alan Yöneticilerine Sevk Et (Gönder)
                </button>
              </div>
            </div>

            {dispatchSuccessMsg && (
              <div style={{
                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(5, 150, 105, 0.25) 100%)',
                border: '1px solid #10b981',
                padding: '12px 16px',
                borderRadius: '12px',
                color: '#34d399',
                fontSize: '0.88rem',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 0 18px rgba(16, 185, 129, 0.3)'
              }}>
                🎉 {dispatchSuccessMsg}
              </div>
            )}

            {/* VERİ MADENCİLİĞİ İLE OPERASYONAL ALAN KUTUCUKLARI (Data Mining Category Boxes) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginTop: '4px' }}>
              {[
                { name: 'DİSKİ Kutusu', icon: '💧', dept: 'DİSKİ Genel Müdürlüğü', color: '#0284c7', count: reports.filter(r => (r.departmentName || getAiClassification(r).departmentName).includes('DİSKİ')).length },
                { name: 'Fen İşleri Kutusu', icon: '🛣️', dept: 'Fen İşleri Dairesi', color: '#ef4444', count: reports.filter(r => (r.departmentName || getAiClassification(r).departmentName).includes('Fen')).length },
                { name: 'Elektrik / Aydınlatma', icon: '⚡', dept: 'Elektrik & Aydınlatma', color: '#f59e0b', count: reports.filter(r => (r.categoryCode === 'ELECTRICITY' || r.categoryCode === 'LIGHTING' || (r.title || '').toLowerCase().includes('elektrik'))).length },
                { name: 'Zabıta & Denetim', icon: '👮', dept: 'Zabıta Dairesi Başkanlığı', color: '#f97316', count: reports.filter(r => (r.departmentName || getAiClassification(r).departmentName).includes('Zabıta')).length },
                { name: 'Çevre & Temizlik', icon: '🗑️', dept: 'Çevre Koruma Dairesi', color: '#10b981', count: reports.filter(r => (r.departmentName || getAiClassification(r).departmentName).includes('Çevre')).length },
                { name: 'Sosyal Destek', icon: '🤝', dept: 'Sosyal Hizmetler Dairesi', color: '#a855f7', count: reports.filter(r => (r.departmentName || getAiClassification(r).departmentName).includes('Sosyal')).length }
              ].map((box, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedDept(box.dept.includes('Fen') ? 'Fen İşleri' : (box.dept.includes('DİSKİ') ? 'DİSKİ' : (box.dept.includes('Zabıta') ? 'Zabıta' : (box.dept.includes('Çevre') ? 'Çevre Koruma' : 'ALL'))))}
                  style={{
                    background: 'rgba(15, 23, 42, 0.7)',
                    border: `1px solid ${box.color}40`,
                    borderRadius: '12px',
                    padding: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '18px' }}>{box.icon}</span>
                    <span style={{ fontSize: '0.72rem', fontWeight: '800', color: box.color, background: `${box.color}20`, padding: '2px 8px', borderRadius: '10px' }}>
                      {box.count} Talep
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'white', marginTop: '4px' }}>
                    {box.name}
                  </div>
                  <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>
                    AI Veri Madenciliği Maden Kutusu
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 👷 ALAN YÖNETİCİSİ (SAHA AMİRİ) OPERASYONEL YÖNETİM BANNER'I */}
        {(currentUser?.role === 'area_manager' || currentUser?.role === 'personnel') && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(5, 150, 105, 0.25) 100%)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            borderRadius: '16px',
            padding: '16px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '14px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)'
          }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>👷</span> ALAN YÖNETİCİSİ (SAHA AMİRİ) PORTALI
              </div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'white', margin: '4px 0 2px 0' }}>
                {currentUser?.publicDisplayName || currentUser?.displayName || 'Alan Yöneticisi'} - Saha İntikal & Çözüm Ekranı
              </h2>
              <p style={{ fontSize: '0.8rem', color: '#cbd5e1', margin: 0 }}>
                Süper Yönetici tarafından alanınıza sevk edilen sorun ve talepler aşağıda listelenmiştir. Saha ekibinizi yönlendirin ve çözüm kanıtını yükleyin.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', background: 'rgba(16, 185, 129, 0.3)', color: '#6ee7b7', padding: '6px 14px', borderRadius: '12px', fontWeight: '800', border: '1px solid rgba(16, 185, 129, 0.5)' }}>
                📥 {filteredReports.length} Sevk Edilen Sorun/Talep
              </span>
            </div>
          </div>
        )}

        {/* TOP FILTER & SEARCH BAR */}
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

          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn-primary" onClick={() => setIsManagerPollModalOpen(true)} style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}>
              <Vote size={16} />
              + Yeni Anket Aç (Yönetici Özel)
            </button>

            <button className="btn-primary" onClick={() => setIsNoticeModalOpen(true)}>
              <Plus size={16} />
              Resmî Duyuru / Kesinti Yayınla
            </button>
          </div>
        </div>

        {/* MAIN CONTENT PANELS */}
        {activeSideMenu === 'super_admin_approval' ? (
          <SuperAdminApprovalQueue />
        ) : activeSideMenu === 'approval_queue' ? (
          <ModerationApprovalQueue />
        ) : activeSideMenu === 'heatmap' ? (
          <HeatmapView />
        ) : activeSideMenu === 'pdf_report' ? (
          <MunicipalPdfReport reports={reports} archivedReports={archivedReports} />
        ) : activeSideMenu === 'manager_polls' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', padding: '20px', borderRadius: '18px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: '800', color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Vote color="#3b82f6" size={26} />
                  Belediye Katılımcı Anket Yönetimi (Yönetici Özel)
                </h2>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '4px 0 0 0' }}>
                  Diyarbakır halkı için yeni kamuoyu anketi başlatın, oy oranlarını canlı takip edin.
                </p>
              </div>
              <button className="btn-primary" onClick={() => setIsManagerPollModalOpen(true)} style={{ padding: '12px 20px' }}>
                <Vote size={18} /> + Yeni Kamuoyu Anketi Başlat
              </button>
            </div>
          </div>
        ) : activeSideMenu === 'departments' ? (
          <DepartmentManagementView />
        ) : activeSideMenu === 'analytics' ? (
          <AnalyticsView reports={reports} officialNotices={officialNotices} />
        ) : activeSideMenu === 'archive' ? (
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px' }}>
              <div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: '700', color: '#fef3c7', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Archive size={24} color="#f59e0b" /> Otomatik Arşiv & 8 Günlük Zaman Aşımı Yönetimi
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '4px 0 0 0' }}>
                  Haritada 8 günlük yayın süresi dolduktan sonra hem vatandaşa hem de Süper Yöneticiye özel arşive devredilen kayıtlardır.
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

            {archivedReports.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
                Zaman aşımına uğramış arşivlenmiş bildirim bulunmamaktadır.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
                {archivedReports.map((rep) => (
                  <div key={rep.id} className="glass-card" style={{ padding: '16px', borderLeft: '4px solid #f59e0b', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span style={{ fontSize: '0.72rem', background: 'rgba(245, 158, 11, 0.2)', color: '#fde047', padding: '3px 8px', borderRadius: '6px', fontWeight: '700' }}>
                        ⏳ 8 GÜN SÜRE DOLDU
                      </span>
                      <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                        {rep.archivedAt ? new Date(rep.archivedAt).toLocaleDateString('tr-TR') : 'Arşivlendi'}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '0.95rem', fontWeight: '700', color: 'white', margin: 0 }}>
                      {rep.title}
                    </h4>

                    <p style={{ fontSize: '0.82rem', color: '#cbd5e1', margin: 0, lineHeight: '1.3' }}>
                      {rep.description}
                    </p>

                    <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '8px 10px', borderRadius: '8px', fontSize: '0.75rem', color: '#94a3b8' }}>
                      <div>📍 <strong>Adres:</strong> {rep.addressText || 'Diyarbakır'}</div>
                      <div style={{ color: '#f87171', marginTop: '2px' }}>⚠️ <strong>Arşiv Nedeni:</strong> 8 Günlük Harita Süresi Doldu (Otomatik Arşivlendi)</div>
                    </div>

                    <button
                      onClick={() => onRestoreReport && onRestoreReport(rep.id)}
                      className="btn-primary"
                      style={{ fontSize: '0.78rem', padding: '8px', justifyContent: 'center', background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', marginTop: '4px' }}
                    >
                      <RotateCcw size={14} /> Süreyi 8 Gün Uzat & Haritada Yeniden Yayınla
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeSideMenu === 'reports' ? (
          /* 📋 BİRİM İŞ DAĞITIMI (ANA HAVUZ + VERİ MADENCİLİĞİ + BİRİM İŞ LİSTESİ) */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* 👑 SÜPER YÖNETİCİ ANA HAVUZ & VERİ MADENCİLİĞİ BANNER'I */}
            {(currentUser?.role === 'super_yonetici' || currentUser?.role === 'super_admin' || currentUser?.role === 'manager' || !currentUser?.role) && (
              <div style={{
                background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)',
                border: '1px solid rgba(59, 130, 246, 0.35)',
                borderRadius: '18px',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                boxShadow: '0 12px 32px rgba(0, 0, 0, 0.4)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: '800', color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>👑</span> SÜPER YÖNETİCİ KONTROL MERKEZİ (TEK VE EN ÜST YETKİLİ)
                    </div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'white', margin: '4px 0 2px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      📥 Birim İş Dağıtımı: Ana Havuz & Veri Madenciliği Sınıflandırma Ekranı
                      <span style={{ fontSize: '0.75rem', background: 'rgba(59, 130, 246, 0.25)', color: '#38bdf8', padding: '3px 10px', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.4)' }}>
                        {reports.length} Karşılanan Talep
                      </span>
                    </h2>
                    <p style={{ fontSize: '0.8rem', color: '#cbd5e1', margin: 0 }}>
                      Vatandaşlardan gelen tüm sorun ve talepler ilk olarak Süper Yöneticinin bu ana havuzuna düşer. Veri madenciliği ve AI ile sınıflandırıldıktan sonra Alan Yöneticilerine sevk edilir.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      className="btn-primary"
                      onClick={handleMassDispatchClick}
                      style={{
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        padding: '12px 20px',
                        fontSize: '0.85rem',
                        fontWeight: '800',
                        boxShadow: '0 4px 16px rgba(16, 185, 129, 0.4)'
                      }}
                    >
                      ⚡ Tüm Sorunları Sınıflandır ve Alan Yöneticilerine Sevk Et (Gönder)
                    </button>
                  </div>
                </div>

                {dispatchSuccessMsg && (
                  <div style={{
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.25) 0%, rgba(5, 150, 105, 0.25) 100%)',
                    border: '1px solid #10b981',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    color: '#34d399',
                    fontSize: '0.88rem',
                    fontWeight: '700',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 0 18px rgba(16, 185, 129, 0.3)'
                  }}>
                    🎉 {dispatchSuccessMsg}
                  </div>
                )}

                {/* VERİ MADENCİLİĞİ İLE OPERASYONAL ALAN KUTUCUKLARI (Data Mining Category Boxes) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginTop: '4px' }}>
                  {[
                    { name: 'DİSKİ Kutusu', icon: '💧', dept: 'DİSKİ Genel Müdürlüğü', color: '#0284c7', count: reports.filter(r => (r.departmentName || getAiClassification(r).departmentName).includes('DİSKİ')).length },
                    { name: 'Fen İşleri Kutusu', icon: '🛣️', dept: 'Fen İşleri Dairesi', color: '#ef4444', count: reports.filter(r => (r.departmentName || getAiClassification(r).departmentName).includes('Fen')).length },
                    { name: 'Elektrik / Aydınlatma', icon: '⚡', dept: 'Elektrik & Aydınlatma', color: '#f59e0b', count: reports.filter(r => (r.categoryCode === 'ELECTRICITY' || r.categoryCode === 'LIGHTING' || (r.title || '').toLowerCase().includes('elektrik'))).length },
                    { name: 'Zabıta & Denetim', icon: '👮', dept: 'Zabıta Dairesi Başkanlığı', color: '#f97316', count: reports.filter(r => (r.departmentName || getAiClassification(r).departmentName).includes('Zabıta')).length },
                    { name: 'Çevre & Temizlik', icon: '🗑️', dept: 'Çevre Koruma Dairesi', color: '#10b981', count: reports.filter(r => (r.departmentName || getAiClassification(r).departmentName).includes('Çevre')).length },
                    { name: 'Sosyal Destek', icon: '🤝', dept: 'Sosyal Hizmetler Dairesi', color: '#a855f7', count: reports.filter(r => (r.departmentName || getAiClassification(r).departmentName).includes('Sosyal')).length }
                  ].map((box, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedDept(box.dept.includes('Fen') ? 'Fen İşleri' : (box.dept.includes('DİSKİ') ? 'DİSKİ' : (box.dept.includes('Zabıta') ? 'Zabıta' : (box.dept.includes('Çevre') ? 'Çevre Koruma' : 'ALL'))))}
                      style={{
                        background: 'rgba(15, 23, 42, 0.7)',
                        border: `1px solid ${box.color}40`,
                        borderRadius: '12px',
                        padding: '12px',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '18px' }}>{box.icon}</span>
                        <span style={{ fontSize: '0.72rem', fontWeight: '800', color: box.color, background: `${box.color}20`, padding: '2px 8px', borderRadius: '10px' }}>
                          {box.count} Talep
                        </span>
                      </div>
                      <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'white', marginTop: '4px' }}>
                        {box.name}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>
                        AI Veri Madenciliği Maden Kutusu
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* BIRIM FILTRESI BAR */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Birim Filtresi:</span>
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

            {/* BIRIM İŞ LİSTESİ VE SÜREÇ TAKİBİ TABLE / CARDS */}
            <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#f8fafc', margin: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Birim İş Listesi ve Süreç Takibi</span>
                <span style={{ fontSize: '0.8rem', color: '#38bdf8', background: 'rgba(59, 130, 246, 0.2)', padding: '4px 12px', borderRadius: '12px' }}>
                  {filteredReports.length} İş Kaydı
                </span>
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '16px' }}>
                {filteredReports.map((report) => {
                  const aiSuggestion = getAiClassification(report);
                  return (
                    <div
                      key={report.id}
                      className="glass-card"
                      style={{
                        padding: '16px',
                        borderLeft: report.priority === 'CRITICAL' ? '4px solid #ef4444' : '4px solid #3b82f6',
                        background: selectedReport && selectedReport.id === report.id ? 'rgba(59, 130, 246, 0.15)' : 'rgba(255, 255, 255, 0.03)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                        <span className={`badge badge-${(report.status || 'new').toLowerCase()}`}>
                          {report.status}
                        </span>
                        <span style={{ fontSize: '0.72rem', color: '#38bdf8', fontWeight: '600' }}>
                          🏢 {report.departmentName || 'Atama Bekliyor'}
                        </span>
                      </div>

                      <h4 style={{ fontSize: '0.96rem', fontWeight: '700', color: '#f8fafc', margin: '4px 0' }}>
                        {report.title}
                      </h4>

                      <p style={{ fontSize: '0.82rem', color: '#cbd5e1', marginBottom: '8px', lineHeight: '1.4' }}>
                        {report.description}
                      </p>

                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '10px' }}>
                        📍 {report.addressText || 'Diyarbakır'} | 👤 Vatandaş: {report.publicDisplayName || 'A.Y.'}
                      </div>

                      {/* YAPAY ZEKÂ OTONOM SINIFLANDIRMA & BİRİM SEVK KARTI */}
                      <div style={{
                        background: 'linear-gradient(135deg, rgba(30, 58, 138, 0.35), rgba(49, 46, 129, 0.35))',
                        border: '1px solid rgba(99, 102, 241, 0.4)',
                        borderRadius: '12px',
                        padding: '12px',
                        marginBottom: '10px'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <span style={{ fontSize: '0.76rem', fontWeight: '700', color: '#a5b4fc', display: 'flex', alignItems: 'center', gap: '5px' }}>
                            🤖 Yapay Zekâ Otonom Sınıflandırma
                          </span>
                          <span style={{ fontSize: '0.72rem', background: 'rgba(16, 185, 129, 0.25)', color: '#34d399', padding: '2px 8px', borderRadius: '10px', fontWeight: '700' }}>
                            %{aiSuggestion.confidenceScore} Güven Skoru
                          </span>
                        </div>
                        
                        <div style={{ fontSize: '0.78rem', color: '#e2e8f0', marginBottom: '2px' }}>
                          Önerilen Birim: <strong style={{ color: '#60a5fa' }}>{aiSuggestion.departmentName}</strong> ({aiSuggestion.categoryName})
                        </div>

                        <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontStyle: 'italic', marginBottom: '8px' }}>
                          "{aiSuggestion.reason}"
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          <button
                            className="btn-primary"
                            onClick={() => onAssignDepartment && onAssignDepartment(report.id, aiSuggestion.departmentName, 'IN_PROGRESS')}
                            style={{ fontSize: '0.72rem', padding: '6px 10px', background: 'linear-gradient(135deg, #3b82f6 0%, #4f46e5 100%)', justifyContent: 'center', width: '100%' }}
                          >
                            ⚡ AI Önerisine Göre ({aiSuggestion.departmentName}) Otomatik Yönlendir / Atama Yap
                          </button>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                            <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Manuel Atama:</span>
                            <select
                              className="form-control"
                              value={report.departmentName || aiSuggestion.departmentName}
                              onChange={(e) => onAssignDepartment && onAssignDepartment(report.id, e.target.value, report.status || 'IN_PROGRESS')}
                              style={{ fontSize: '0.72rem', padding: '4px 8px', flex: 1, background: 'rgba(15, 23, 42, 0.9)', color: '#60a5fa', borderColor: 'rgba(255,255,255,0.1)' }}
                            >
                              <option value="Fen İşleri Dairesi">Fen İşleri Dairesi</option>
                              <option value="DİSKİ Genel Müdürlüğü">DİSKİ Genel Müdürlüğü</option>
                              <option value="Çevre Koruma Dairesi">Çevre Koruma Dairesi</option>
                              <option value="Zabıta Dairesi Başkanlığı">Zabıta Dairesi Başkanlığı</option>
                              <option value="İtfaiye Dairesi Başkanlığı">İtfaiye Dairesi Başkanlığı</option>
                              <option value="Sosyal Hizmetler Dairesi">Sosyal Hizmetler Dairesi</option>
                              <option value="Park ve Bahçeler Dairesi">Park ve Bahçeler Dairesi</option>
                              <option value="Veteriner İşleri Dairesi">Veteriner İşleri Dairesi</option>
                              <option value="Ulaşım Dairesi Başkanlığı">Ulaşım Dairesi Başkanlığı</option>
                              <option value="Kültür ve Sosyal İşler">Kültür ve Sosyal İşler</option>
                            </select>
                          </div>

                          {/* SAHA EKİBİ GÖREVLENDİRME (Birim Yöneticisi Özel) */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px', background: 'rgba(16, 185, 129, 0.08)', padding: '6px 10px', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                            <span style={{ fontSize: '0.72rem', color: '#34d399', fontWeight: '700', whiteSpace: 'nowrap' }}>👷 Saha Ekibi Görevlendir:</span>
                            <select
                              className="form-control"
                              value={report.assignedTeamCode || ''}
                              onChange={(e) => onAssignDepartment && onAssignDepartment(report.id, report.departmentName || aiSuggestion.departmentName, 'IN_PROGRESS', e.target.value)}
                              style={{ fontSize: '0.72rem', padding: '4px 8px', flex: 1, background: 'rgba(15, 23, 42, 0.9)', color: '#34d399', borderColor: 'rgba(16, 185, 129, 0.4)', borderRadius: '6px', fontWeight: '600' }}
                            >
                              <option value="">-- Saha Ekibi Seçin --</option>
                              <option value="FEN-EKIP-01">🚜 FEN-EKIP-01 (Kayapınar Asfalt Yanal Ekibi)</option>
                              <option value="DISKI-EKIP-04">💧 DISKI-EKIP-04 (Sur İçi Su Şebeke Ekibi)</option>
                              <option value="ZABITA-EKIP-02">👮 ZABITA-EKIP-02 (Bağlar Esnaf Devriyesi)</option>
                              <option value="YASLI-EKIP-01">🚑 YASLI-EKIP-01 (Yenişehir Mobil Evde Bakım)</option>
                              <option value="PARK-EKIP-03">🌳 PARK-EKIP-03 (75 Parkı Peyzaj Ekibi)</option>
                            </select>
                          </div>
                        </div>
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

                        {onDeleteReport && (
                          <button
                            onClick={() => onDeleteReport(report.id)}
                            style={{ fontSize: '0.72rem', padding: '4px 8px', background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '6px', cursor: 'pointer' }}
                          >
                            🗑️ Sil
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* 🗺️ ANA EKRAN DEDICATED FULL-WIDTH GIS HARİTASI (activeSideMenu === 'dashboard' || activeSideMenu === 'map') */
          <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', minHeight: '680px', flex: 1 }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#f8fafc', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={20} color="#3b82f6" />
              Diyarbakır Coğrafi Kent Durumu & Tam Ekran GIS Haritası
            </h3>
            <div style={{ flex: 1, minHeight: '620px', width: '100%' }}>
              <MapComponent
                reports={filteredReports}
                officialNotices={officialNotices}
                onSelectReport={(rep) => setSelectedReport(rep)}
                selectedReportId={selectedReport ? selectedReport.id : null}
                onDeleteReport={onDeleteReport}
                onUpdateStatus={onUpdateStatus}
                currentUser={currentUser}
              />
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
                        "/uploads/desktop_img_1_Ekran_goruntusu_2026-09-08_172340.png",
                        "/uploads/desktop_img_3_Ekran_goruntusu_2026-09-08_211316.png",
                        "/uploads/desktop_img_5_Ekran_goruntusu_2026-09-09_114658.png"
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

        {/* MANAGER POLL CREATION MODAL */}
        <ManagerPollCreateModal
          isOpen={isManagerPollModalOpen}
          onClose={() => setIsManagerPollModalOpen(false)}
        />
      </main>
    </div>
  );
}
