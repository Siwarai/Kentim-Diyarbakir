import React, { useState } from 'react';
import { MapPin, Camera, PlusCircle, ThumbsUp, MessageSquare, AlertTriangle, Send, RefreshCw, Layers, ChevronRight, CheckCircle2, AlertCircle, X, HeartHandshake, Lock, ShieldCheck, Megaphone, Archive, Clock, Bell } from 'lucide-react';
import MapComponent from '../components/MapComponent';
import Emergency112Modal from '../components/Emergency112Modal';
import PhotoWarningModal from '../components/PhotoWarningModal';
import DuplicateWarningModal from '../components/DuplicateWarningModal';
import SocialServiceModal from '../components/SocialServiceModal';
import OfficialNoticeModal from '../components/OfficialNoticeModal';
import ArchiveViewModal from '../components/ArchiveViewModal';
import NotificationDrawerModal from '../components/NotificationDrawerModal';
import AiSuggestBadge from '../components/AiSuggestBadge';
import CityPollModal from '../components/CityPollModal';
import { Vote } from 'lucide-react';

export default function CitizenMobileView({ reports, officialNotices, serviceRequests = [], archivedReports = [], notifications = [], polls = [], onAddReport, onSupportReport, onAddComment, onReopenReport, onAddServiceRequest, onMarkNotificationAsRead, onMarkAllNotificationsAsRead, onSendTestNotification, onVotePoll, currentUser }) {
  const [activeTab, setActiveTab] = useState('feed'); // 'feed', 'map', 'create', 'social'
  const [selectedReport, setSelectedReport] = useState(null);
  const [newCommentText, setNewCommentText] = useState('');
  const [isPollModalOpen, setIsPollModalOpen] = useState(false);

  // New Report Form State
  const [formCategory, setFormCategory] = useState('ROAD_DAMAGE');
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formAddress, setFormAddress] = useState('Bağlar / Diyarbakır');
  const [formLat, setFormLat] = useState(37.9152);
  const [formLng, setFormLng] = useState(40.2014);
  const [formImageUrl, setFormImageUrl] = useState('');
  const [aiResult, setAiResult] = useState(null);

  const runAiClassification = (title, desc, img) => {
    const t = title !== undefined ? title : formTitle;
    const d = desc !== undefined ? desc : formDescription;
    const i = img !== undefined ? img : formImageUrl;

    if (!t && !d && !i) {
      setAiResult(null);
      return;
    }

    fetch('/api/ai/classify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: t, description: d, imageUrl: i })
    })
      .then((res) => res.json())
      .then((data) => {
        setAiResult(data);
        if (data && data.categoryCode && !data.isSocialService) {
          setFormCategory(data.categoryCode);
        }
      })
      .catch(() => {
        // Fallback local AI engine
        const combined = (t + ' ' + d).toLowerCase();
        if (combined.includes('hasta') || combined.includes('bakım') || combined.includes('engelli') || combined.includes('yaşlı') || combined.includes('aşevi') || combined.includes('yardım')) {
          setAiResult({
            categoryCode: 'SOCIAL_SERVICES',
            categoryName: 'Sosyal Hizmetler & Sağlık',
            departmentName: 'Sosyal Hizmetler Dairesi',
            confidenceScore: 98,
            analysisSummary: "🤖 AI Anlamsal Analizi: Metinde 'hasta bakımı / engelli desteği' niyet kalıbı tespit edildi. Şikâyet doğrudan Gizli Sosyal Hizmetler akışına yönlendirildi.",
            isSocialService: true,
            priority: 'HIGH'
          });
        } else if (combined.includes('su') || combined.includes('patlak') || combined.includes('kesinti') || combined.includes('diski') || combined.includes('mazgal')) {
          setAiResult({
            categoryCode: 'WATER',
            categoryName: 'Su / Altyapı (DİSKİ)',
            departmentName: 'DİSKİ Genel Müdürlüğü',
            confidenceScore: 96,
            analysisSummary: '🤖 AI Görsel & Metin Analizi: Su şebekesi arızası tespit edildi. DİSKİ Genel Müdürlüğü birimine atandı.',
            isSocialService: false,
            priority: 'HIGH'
          });
          setFormCategory('WATER');
        } else if (combined.includes('çöp') || combined.includes('atık') || combined.includes('konteyner') || combined.includes('moloz')) {
          setAiResult({
            categoryCode: 'WASTE',
            categoryName: 'Çevre / Çöp Temizlik',
            departmentName: 'Çevre Koruma Dairesi',
            confidenceScore: 95,
            analysisSummary: '🤖 AI Görsel & Metin Analizi: Konteyner birikintisi tespit edildi. Çevre Koruma Dairesine atandı.',
            isSocialService: false,
            priority: 'NORMAL'
          });
          setFormCategory('WASTE');
        } else if (combined.includes('işgal') || combined.includes('gürültü') || combined.includes('tezgah') || combined.includes('zabıta')) {
          setAiResult({
            categoryCode: 'ZABITA',
            categoryName: 'Zabıta / Kamu Alanı',
            departmentName: 'Zabıta Dairesi Başkanlığı',
            confidenceScore: 94,
            analysisSummary: '🤖 AI Anlamsal Analizi: Kamu alanı / kaldırım işgali taptandı. Zabıta Dairesine sevk edildi.',
            isSocialService: false,
            priority: 'NORMAL'
          });
          setFormCategory('ZABITA');
        } else {
          setAiResult({
            categoryCode: 'ROAD_DAMAGE',
            categoryName: 'Yol / Kaldırım Hasarı',
            departmentName: 'Fen İşleri Dairesi',
            confidenceScore: 92,
            analysisSummary: '🤖 AI Görsel & Metin Analizi: Asfalt veya yol arızası saptandı. Fen İşleri Dairesi birimine atandı.',
            isSocialService: false,
            priority: 'NORMAL'
          });
          setFormCategory('ROAD_DAMAGE');
        }
      });
  };

  // Reopen / Objection State
  const [reopeningReport, setReopeningReport] = useState(null);
  const [reopenReason, setReopenReason] = useState('');
  const [reopenPhotoUrl, setReopenPhotoUrl] = useState('');
  
  // Modals
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [isPhotoWarningOpen, setIsPhotoWarningOpen] = useState(false);
  const [isDuplicateWarningOpen, setIsDuplicateWarningOpen] = useState(false);
  const [isSocialModalOpen, setIsSocialModalOpen] = useState(false);
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [currentNoticeIndex, setCurrentNoticeIndex] = useState(0);
  const [nearbyReport, setNearbyReport] = useState(null);
  const [nearbyDistance, setNearbyDistance] = useState(0);
  const [pendingReportObj, setPendingReportObj] = useState(null);

  const categories = [
    { code: 'ROAD_DAMAGE', name: 'Yol / Kaldırım', icon: '🛣️', dept: 'Fen İşleri' },
    { code: 'WASTE', name: 'Çevre / Çöp', icon: '🗑️', dept: 'Çevre Koruma' },
    { code: 'WATER', name: 'Su / Altyapı', icon: '💧', dept: 'DİSKİ' },
    { code: 'ZABITA', name: 'Zabıta / Kamu Alanı', icon: '👮', dept: 'Zabıta' },
    { code: 'EMERGENCY', name: 'Acil / Afet Uyarısı', icon: '🚨', dept: 'İtfaiye / Afet' }
  ];

  const calculateDistanceMeters = (lat1, lon1, lat2, lon2) => {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  };

  const handleCategoryChange = (catCode) => {
    setFormCategory(catCode);
    if (catCode === 'EMERGENCY') {
      setIsEmergencyModalOpen(true);
    }
  };

  const handlePhotoSelect = (e) => {
    setIsPhotoWarningOpen(true);
    const demoImages = [
      "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80"
    ];
    const chosenImg = demoImages[Math.floor(Math.random() * demoImages.length)];
    setFormImageUrl(chosenImg);
    runAiClassification(formTitle, formDescription, chosenImg);
  };

  const executeSubmitReport = (reportToSubmit) => {
    onAddReport(reportToSubmit);
    setFormTitle('');
    setFormDescription('');
    setFormImageUrl('');
    setPendingReportObj(null);
    setIsDuplicateWarningOpen(false);
    setActiveTab('feed');
  };

  const handleSubmitReport = (e) => {
    e.preventDefault();
    if (!formTitle || !formDescription) return;

    const catObj = categories.find(c => c.code === formCategory);

    const newReport = {
      id: "report-" + Date.now(),
      userId: currentUser ? currentUser.id : "vatandas-app-user",
      publicDisplayName: currentUser ? (currentUser.publicDisplayName || 'A.Y.') : "A.Y.",
      categoryCode: formCategory,
      categoryName: catObj ? catObj.name : formCategory,
      departmentName: catObj ? catObj.dept : "Fen İşleri",
      title: formTitle,
      description: formDescription,
      latitude: formLat,
      longitude: formLng,
      addressText: formAddress,
      imageUrl: formImageUrl || "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80",
      visibility: "PUBLIC",
      priority: formCategory === 'EMERGENCY' ? 'CRITICAL' : 'NORMAL',
      status: "NEW",
      supportCount: 1,
      createdAt: new Date().toISOString()
    };

    let foundNearby = null;
    let minDistance = 999999;

    for (let r of reports) {
      if (r.latitude && r.longitude && r.status !== 'RESOLVED' && r.status !== 'ARCHIVED') {
        let dist = calculateDistanceMeters(formLat, formLng, r.latitude, r.longitude);
        if (dist <= 100 && dist < minDistance) {
          minDistance = dist;
          foundNearby = r;
        }
      }
    }

    if (foundNearby) {
      setNearbyReport(foundNearby);
      setNearbyDistance(minDistance);
      setPendingReportObj(newReport);
      setIsDuplicateWarningOpen(true);
    } else {
      executeSubmitReport(newReport);
    }
  };

  const handleSupportNearby = (nearbyId) => {
    onSupportReport(nearbyId);
    setIsDuplicateWarningOpen(false);
    setFormTitle('');
    setFormDescription('');
    setFormImageUrl('');
    setActiveTab('feed');
  };

  const handleReopenSubmit = (e) => {
    e.preventDefault();
    if (!reopeningReport || !reopenReason) return;

    onReopenReport(reopeningReport.id, reopenReason, reopenPhotoUrl);
    setReopeningReport(null);
    setReopenReason('');
    setReopenPhotoUrl('');
  };

  return (
    <div style={{ maxWidth: '440px', margin: '20px auto', height: 'calc(100vh - 120px)', minHeight: '680px', display: 'flex', flexDirection: 'column', background: '#090d16', borderRadius: '32px', border: '8px solid #1e293b', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)', overflow: 'hidden', position: 'relative' }}>
      
      {/* Mobile Top Bar */}
      <div style={{ background: '#0f172a', padding: '12px 18px', borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.2rem' }}>🏰</span>
          <div>
            <div style={{ fontSize: '0.88rem', fontWeight: '700', color: 'white' }}>Kentim Diyarbakır</div>
            <div style={{ fontSize: '0.7rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }}></span> Canlı Kent Arayüzü
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button 
            onClick={() => setIsNotificationModalOpen(true)}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#3b82f6',
              padding: '6px 10px',
              borderRadius: '20px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              position: 'relative'
            }}
          >
            <Bell size={16} color="#60a5fa" />
            {(Array.isArray(notifications) ? notifications : []).filter(n => !n.isRead).length > 0 && (
              <span style={{
                fontSize: '0.68rem',
                background: '#ef4444',
                color: 'white',
                padding: '1px 6px',
                borderRadius: '10px',
                fontWeight: '700'
              }}>
                {(Array.isArray(notifications) ? notifications : []).filter(n => !n.isRead).length}
              </span>
            )}
          </button>

          <button 
            className="btn-primary" 
            onClick={() => setActiveTab('create')}
            style={{ padding: '6px 12px', fontSize: '0.78rem', borderRadius: '20px' }}
          >
            <PlusCircle size={14} />
            Bildir
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: activeTab === 'map' ? '0' : '14px' }}>
        
        {/* TAB 1: FEED (Akış) */}
        {activeTab === 'feed' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            
            {/* Katılımcı Bütçe & Kent Anketleri Hızlı Erişim Kartı */}
            <div 
              onClick={() => setIsPollModalOpen(true)}
              style={{
                background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(16, 185, 129, 0.2) 100%)',
                border: '1px solid rgba(59, 130, 246, 0.4)',
                borderRadius: '16px',
                padding: '12px 14px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ background: '#3b82f6', padding: '8px', borderRadius: '12px' }}>
                  <Vote size={20} color="#ffffff" />
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#e0f2fe' }}>
                    Katılımcı Bütçe & Şehir Anketleri
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#38bdf8' }}>
                    🗳️ Diyarbakır Projelerine Oy Ver ({polls.length} Aktif Proje)
                  </div>
                </div>
              </div>
              <ChevronRight size={18} color="#38bdf8" />
            </div>

            {/* Sosyal Hizmet Hızlı Erişim Kartı */}
            <div 
              onClick={() => setIsSocialModalOpen(true)}
              style={{
                background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(99, 102, 241, 0.2) 100%)',
                border: '1px dashed rgba(167, 139, 250, 0.5)',
                borderRadius: '16px',
                padding: '12px 14px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ background: '#8b5cf6', padding: '8px', borderRadius: '12px' }}>
                  <HeartHandshake size={20} color="#ffffff" />
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#f3e8ff' }}>
                    Sosyal Hizmet & Destek Başvurusu
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#c084fc' }}>
                    🔒 %100 Gizli (Haritada Yayınlanmaz)
                  </div>
                </div>
              </div>
              <ChevronRight size={18} color="#a78bfa" />
            </div>

            {/* Resmî Duyurular & Kesintiler Şeridi (Canlı Carousel) */}
            {officialNotices.length > 0 && (
              <div
                onClick={() => setIsNoticeModalOpen(true)}
                style={{
                  background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.18) 0%, rgba(59, 130, 246, 0.18) 100%)',
                  border: '1px solid rgba(168, 85, 247, 0.35)',
                  borderRadius: '16px',
                  padding: '12px 14px',
                  cursor: 'pointer',
                  transition: 'transform 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#c084fc', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Megaphone size={14} color="#c084fc" /> 🏛️ RESMÎ BELEDİYE / DİSKİ DUYURULARI ({officialNotices.length})
                  </div>
                  <span style={{ fontSize: '0.7rem', color: '#38bdf8', fontWeight: '600', textDecoration: 'underline' }}>
                    Tümünü Gör
                  </span>
                </div>
                <div style={{ fontSize: '0.86rem', fontWeight: '600', color: '#f8fafc' }}>
                  {officialNotices[currentNoticeIndex % officialNotices.length]?.title}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#cbd5e1', marginTop: '2px', lineHeight: '1.3' }}>
                  {officialNotices[currentNoticeIndex % officialNotices.length]?.content}
                </div>
              </div>
            )}

            <div style={{ fontSize: '0.85rem', fontWeight: '600', color: '#94a3b8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Aktif Kent Bildirimleri (5 Günlük)</span>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: '#60a5fa' }}>{reports.length} Aktif</span>
                <button
                  onClick={() => setIsArchiveModalOpen(true)}
                  style={{
                    background: 'rgba(245, 158, 11, 0.15)',
                    border: '1px solid rgba(245, 158, 11, 0.3)',
                    borderRadius: '12px',
                    color: '#fbbf24',
                    padding: '3px 8px',
                    fontSize: '0.72rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Archive size={12} /> Arşiv ({archivedReports.length})
                </button>
              </div>
            </div>

            {reports.map((report) => (
              <div key={report.id} className="glass-card" style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span className={`badge badge-${(report.status || 'new').toLowerCase()}`}>
                      {report.status}
                    </span>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: '600', color: '#f8fafc', marginTop: '6px' }}>
                      {report.title}
                    </h3>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                    {report.publicDisplayName || 'A.Y.'}
                  </span>
                </div>

                <p style={{ fontSize: '0.82rem', color: '#cbd5e1', lineHeight: '1.4' }}>
                  {report.description}
                </p>

                {/* Single Image / Before Image */}
                {report.imageUrl && report.status !== 'RESOLVED' && (
                  <img
                    src={report.imageUrl}
                    alt="Bildirim Görseli"
                    style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '12px' }}
                  />
                )}

                {/* BEFORE & AFTER PROOF CARD (When Resolved) */}
                {report.status === 'RESOLVED' && (
                  <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '12px', padding: '10px', marginTop: '2px' }}>
                    <div style={{ fontSize: '0.74rem', fontWeight: '700', color: '#34d399', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      📸 ÇÖZÜM KANITI (ÖNCESİ / SONRASI)
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <div>
                        <div style={{ fontSize: '0.68rem', color: '#94a3b8', marginBottom: '2px' }}>Öncesi (Vatandaş)</div>
                        <img src={report.imageUrl} alt="Öncesi Fotoğrafı" style={{ width: '100%', height: '85px', objectFit: 'cover', borderRadius: '8px' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: '0.68rem', color: '#34d399', marginBottom: '2px' }}>Sonrası (Belediye Çözüm)</div>
                        <img src={report.beforeAfterImageUrl || "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=800&q=80"} alt="Sonrası Fotoğrafı" style={{ width: '100%', height: '85px', objectFit: 'cover', borderRadius: '8px' }} />
                      </div>
                    </div>
                  </div>
                )}

                <div style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={14} color="#3b82f6" />
                  {report.addressText || 'Diyarbakır'}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <button
                    className="btn-secondary"
                    onClick={() => onSupportReport(report.id)}
                    style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                  >
                    👍 Ben de Yaşıyorum ({report.supportCount || 0})
                  </button>

                  <button
                    className="btn-secondary"
                    onClick={() => setSelectedReport(report)}
                    style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                  >
                    💬 Yorumlar ({report.comments ? report.comments.length : 0})
                  </button>

                  {report.status === 'RESOLVED' && (
                    <button
                      className="btn-danger"
                      onClick={() => setReopeningReport(report)}
                      style={{ padding: '6px 8px', fontSize: '0.72rem' }}
                    >
                      ⚠️ İtiraz Et (Sorun Devam Ediyor)
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: MAP (Harita) */}
        {activeTab === 'map' && (
          <div style={{ width: '100%', height: '100%' }}>
            <MapComponent reports={reports} officialNotices={officialNotices} />
          </div>
        )}

        {/* TAB 3: CREATE REPORT (Yeni Bildirim Oluştur) */}
        {activeTab === 'create' && (
          <form onSubmit={handleSubmitReport} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white' }}>Yeni Kent Bildirimi</h3>

            <div className="form-group">
              <label>Kategori Seçimi</label>
              <select
                className="form-control"
                value={formCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
              >
                {categories.map(c => (
                  <option key={c.code} value={c.code}>{c.icon} {c.name} ({c.dept})</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Sorun Başlığı</label>
              <input
                type="text"
                className="form-control"
                placeholder="Örn: Yol ortasında çukur var / Hasta bakımı talebi"
                value={formTitle}
                onChange={(e) => {
                  setFormTitle(e.target.value);
                  runAiClassification(e.target.value, formDescription, formImageUrl);
                }}
                required
              />
            </div>

            <div className="form-group">
              <label>Detaylı Açıklama</label>
              <textarea
                className="form-control"
                placeholder="Sorunu veya talebinizi kısaca açıklayınız (AI otomatik birim tespiti yapar)"
                value={formDescription}
                onChange={(e) => {
                  setFormDescription(e.target.value);
                  runAiClassification(formTitle, e.target.value, formImageUrl);
                }}
                required
              />
            </div>

            {/* AI AUTO CLASSIFICATION BADGE */}
            <AiSuggestBadge
              aiResult={aiResult}
              onApplySuggestion={(code) => setFormCategory(code)}
              onOpenSocialModal={() => setIsSocialModalOpen(true)}
            />

            <div className="form-group">
              <label>Konum (Diyarbakır)</label>
              <input
                type="text"
                className="form-control"
                value={formAddress}
                onChange={(e) => setFormAddress(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Fotoğraf / Kanıt Yükle</label>
              <button
                type="button"
                className="btn-secondary"
                onClick={handlePhotoSelect}
                style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
              >
                <Camera size={18} />
                Fotoğraf Seç / Çek (EXIF & AI Nesne Tespiti)
              </button>
              {formImageUrl && (
                <div style={{ fontSize: '0.75rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                  <CheckCircle2 size={14} /> Fotoğraf eklendi & AI Tespiti Tamamlandı
                </div>
              )}
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: '10px' }}>
              <Send size={18} />
              Bildirimi Gönder
            </button>
          </form>
        )}

        {/* TAB 4: SOCIAL SERVICES (Gizli Sosyal Hizmet Başvurularım) */}
        {activeTab === 'social' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: 'rgba(139, 92, 246, 0.15)', border: '1px solid rgba(139, 92, 246, 0.3)', borderRadius: '16px', padding: '14px' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#f3e8ff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Lock size={16} color="#c084fc" /> Gizli Sosyal Hizmet Başvuruları
              </div>
              <p style={{ fontSize: '0.76rem', color: '#cbd5e1', marginTop: '6px', lineHeight: '1.4' }}>
                Yaşlı bakımı, engelli desteği, evde temizlik veya gıda/aşevi talepleriniz kamuya kapalıdır. 
                Burada yalnızca sizin gönderdiğiniz özel başvuruların takibi yer alır.
              </p>
              <button
                onClick={() => setIsSocialModalOpen(true)}
                className="btn-primary"
                style={{ marginTop: '10px', width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg, #8b5cf6, #6366f1)' }}
              >
                <HeartHandshake size={16} /> Yeni Gizli Başvuru Yap
              </button>
            </div>

            <div style={{ fontSize: '0.85rem', fontWeight: '600', color: '#94a3b8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Başvurularım ({serviceRequests.length})</span>
            </div>

            {serviceRequests.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px 10px', color: '#64748b', fontSize: '0.82rem' }}>
                Henüz gizli sosyal hizmet başvurunuz bulunmamaktadır.
              </div>
            ) : (
              serviceRequests.map((req) => (
                <div key={req.id} className="glass-card" style={{ padding: '14px', borderLeft: '4px solid #8b5cf6', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem', background: 'rgba(139, 92, 246, 0.25)', color: '#ddd6fe', padding: '3px 8px', borderRadius: '12px', fontWeight: '600' }}>
                      {req.categoryName}
                    </span>
                    <span style={{
                      fontSize: '0.7rem',
                      padding: '2px 8px',
                      borderRadius: '10px',
                      fontWeight: '700',
                      background: req.status === 'COMPLETED' ? 'rgba(16, 185, 129, 0.2)' : req.status === 'PLANNED' ? 'rgba(168, 85, 247, 0.2)' : 'rgba(234, 179, 8, 0.2)',
                      color: req.status === 'COMPLETED' ? '#34d399' : req.status === 'PLANNED' ? '#c084fc' : '#fde047'
                    }}>
                      {req.status === 'RECEIVED' ? '🟡 Alındı' : req.status === 'REVIEWING' ? '🔵 İncelemede' : req.status === 'PLANNED' ? '🟣 Hizmet Planlandı' : req.status === 'COMPLETED' ? '🟢 Tamamlandı' : req.status}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '0.9rem', fontWeight: '600', color: '#f8fafc', margin: 0 }}>
                    {req.title}
                  </h4>
                  <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: 0, lineHeight: '1.3' }}>
                    {req.description}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: '#94a3b8', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <span>📍 {req.addressText}</span>
                    <span>🔒 Gizli Başvuru</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Bottom Navigation Bar */}
      <div style={{ background: '#0f172a', borderTop: '1px solid rgba(255,255,255,0.08)', padding: '8px 16px', display: 'flex', justifyContent: 'space-around' }}>
        <button
          onClick={() => setActiveTab('feed')}
          style={{ background: 'none', border: 'none', color: activeTab === 'feed' ? '#3b82f6' : '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', cursor: 'pointer', fontSize: '0.7rem' }}
        >
          <Layers size={20} /> Akış
        </button>
        <button
          onClick={() => setActiveTab('map')}
          style={{ background: 'none', border: 'none', color: activeTab === 'map' ? '#3b82f6' : '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', cursor: 'pointer', fontSize: '0.7rem' }}
        >
          <MapPin size={20} /> Harita
        </button>
        <button
          onClick={() => setActiveTab('create')}
          style={{ background: 'none', border: 'none', color: activeTab === 'create' ? '#3b82f6' : '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', cursor: 'pointer', fontSize: '0.7rem' }}
        >
          <PlusCircle size={20} /> Ekle
        </button>
        <button
          onClick={() => setActiveTab('social')}
          style={{ background: 'none', border: 'none', color: activeTab === 'social' ? '#8b5cf6' : '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', cursor: 'pointer', fontSize: '0.7rem' }}
        >
          <HeartHandshake size={20} /> Sosyal
        </button>
      </div>

      {/* Social Service Modal */}
      <SocialServiceModal
        isOpen={isSocialModalOpen}
        onClose={() => setIsSocialModalOpen(false)}
        onSubmit={onAddServiceRequest}
        currentUser={currentUser}
      />

      {/* Official Notice Modal */}
      <OfficialNoticeModal
        isOpen={isNoticeModalOpen}
        onClose={() => setIsNoticeModalOpen(false)}
        notices={officialNotices}
      />

      {/* Archive View Modal */}
      <ArchiveViewModal
        isOpen={isArchiveModalOpen}
        onClose={() => setIsArchiveModalOpen(false)}
        archivedReports={archivedReports}
        isAdmin={false}
      />

      {/* Reopen / Objection Modal */}
      {reopeningReport && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '420px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertCircle size={18} />
                Çözüme İtiraz Et (Sorun Devam Ediyor)
              </h3>
              <button onClick={() => setReopeningReport(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: '0.78rem', color: '#cbd5e1', marginBottom: '12px' }}>
              Belediye bu bildirimi çözüldü olarak işaretledi ancak sorun devam ediyorsa gerekçenizi ve kanıt fotoğrafınızı ekleyerek tekrar incelemeye aldırabilirsiniz.
            </p>

            <form onSubmit={handleReopenSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group">
                <label>İtiraz Nedeni / Açıklamanız</label>
                <textarea
                  className="form-control"
                  placeholder="Örn: Yolun sadece yarısı yamanmış, çukur duruyor."
                  value={reopenReason}
                  onChange={(e) => setReopenReason(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Güncel Fotoğraf Kanıtı (Opsiyonel)</label>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    const sampleImages = [
                      "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80",
                      "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80"
                    ];
                    setReopenPhotoUrl(sampleImages[Math.floor(Math.random() * sampleImages.length)]);
                  }}
                  style={{ width: '100%', justifyContent: 'center', padding: '10px' }}
                >
                  <Camera size={16} />
                  Yeni Fotoğraf Çek / Ekle
                </button>
                {reopenPhotoUrl && (
                  <div style={{ fontSize: '0.72rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                    <CheckCircle2 size={14} /> Güncel kanıt eklendi
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                <button type="button" className="btn-secondary" onClick={() => setReopeningReport(null)} style={{ flex: 1 }}>
                  İptal
                </button>
                <button type="submit" className="btn-danger" style={{ flex: 1, justifyContent: 'center' }}>
                  İtirazı Gönder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Emergency & Photo Warning Modals */}
      <Emergency112Modal
        isOpen={isEmergencyModalOpen}
        onConfirm={() => setIsEmergencyModalOpen(false)}
        onCancel={() => { setIsEmergencyModalOpen(false); setFormCategory('ROAD_DAMAGE'); }}
      />

      <PhotoWarningModal
        isOpen={isPhotoWarningOpen}
        onClose={() => setIsPhotoWarningOpen(false)}
      />

      <DuplicateWarningModal
        isOpen={isDuplicateWarningOpen}
        nearbyReport={nearbyReport}
        distanceMeters={nearbyDistance}
        onSupportNearby={handleSupportNearby}
        onForceSubmit={() => pendingReportObj && executeSubmitReport(pendingReportObj)}
        onClose={() => setIsDuplicateWarningOpen(false)}
      />

      {/* Comments Drawer Modal */}
      {selectedReport && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '8px', color: 'white' }}>
              Yorumlar: {selectedReport.title}
            </h3>
            
            <div style={{ maxHeight: '240px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
              {selectedReport.comments && selectedReport.comments.length > 0 ? (
                selectedReport.comments.map((c, i) => (
                  <div key={i} style={{ background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '10px' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: '600', color: '#60a5fa' }}>{c.userDisplayName || 'Vatandaş A.Y.'}</div>
                    <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginTop: '2px' }}>{c.content}</div>
                  </div>
                ))
              ) : (
                <div style={{ fontSize: '0.8rem', color: '#64748b', textAlign: 'center', padding: '20px' }}>Henüz yorum yapılmamış. İlk yorumu siz yazın.</div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Yorumunuzu yazın (Sansür filtresi aktiftir)..."
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                style={{ flex: 1 }}
              />
              <button
                className="btn-primary"
                onClick={() => {
                  if (newCommentText) {
                    onAddComment(selectedReport.id, newCommentText);
                    setNewCommentText('');
                  }
                }}
              >
                Gönder
              </button>
            </div>

            <button className="btn-secondary" onClick={() => setSelectedReport(null)} style={{ width: '100%', marginTop: '12px', justifyContent: 'center' }}>
              Kapat
            </button>
          </div>
        </div>
      )}

      {/* CITY POLLS & PARTICIPATORY BUDGET MODAL */}
      <CityPollModal
        isOpen={isPollModalOpen}
        onClose={() => setIsPollModalOpen(false)}
        polls={polls}
        onVotePoll={onVotePoll}
      />

      {/* NOTIFICATION HUB DRAWER MODAL */}
      <NotificationDrawerModal
        isOpen={isNotificationModalOpen}
        onClose={() => setIsNotificationModalOpen(false)}
        notifications={notifications}
        onMarkAsRead={onMarkNotificationAsRead}
        onMarkAllAsRead={onMarkAllNotificationsAsRead}
        onSendTestNotification={onSendTestNotification}
      />
    </div>
  );
}
