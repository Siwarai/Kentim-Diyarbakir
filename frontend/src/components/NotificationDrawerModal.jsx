import React, { useState } from 'react';
import { Bell, X, CheckCheck, Droplet, Wrench, Clock, CheckCircle, Megaphone, ShieldAlert, Sparkles } from 'lucide-react';

export default function NotificationDrawerModal({ isOpen, onClose, notifications = [], onMarkAsRead, onMarkAllAsRead, onSendTestNotification }) {
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL', 'NOTICES', 'REPORTS'

  if (!isOpen) return null;

  const cleanTitle = (rawTitle) => {
    if (!rawTitle) return { tag: 'DBB', title: 'Belediye Bildirimi' };
    let tag = 'Diyarbakır BB';
    let title = rawTitle;

    if (rawTitle.includes('[DİSKİ Genel Müdürlüğü]') || rawTitle.includes('DİSKİ')) {
      tag = 'DİSKİ Su İşleri';
      title = rawTitle.replace(/\[.*?\]/g, '').trim();
    } else if (rawTitle.includes('[DBB Saha Ekibi]') || rawTitle.includes('Saha Ekibi')) {
      tag = 'Fen İşleri Saha Ekibi';
      title = rawTitle.replace(/\[.*?\]/g, '').trim();
    } else if (rawTitle.includes('[DBB Şikayet Çözüldü]') || rawTitle.includes('Çözüldü')) {
      tag = 'Sorun/Talep Çözüm Merkezi';
      title = rawTitle.replace(/\[.*?\]/g, '').trim();
    } else if (rawTitle.includes('[')) {
      tag = rawTitle.substring(rawTitle.indexOf('[') + 1, rawTitle.indexOf(']'));
      title = rawTitle.replace(/\[.*?\]/g, '').trim();
    }

    return { tag: tag || 'Diyarbakır BB', title: title || rawTitle };
  };

  const getIconForType = (type, title) => {
    if (type === 'RESOLVED_PROOF' || (title || '').includes('Çözüldü')) {
      return { icon: <CheckCircle size={18} color="#10b981" />, bg: 'rgba(16, 185, 129, 0.15)', border: '#10b981' };
    }
    if (type === 'OFFICIAL_NOTICE' || (title || '').includes('DİSKİ') || (title || '').includes('Su')) {
      return { icon: <Droplet size={18} color="#06b6d4" />, bg: 'rgba(6, 182, 212, 0.15)', border: '#06b6d4' };
    }
    if (type === 'EXPIRED_ARCHIVE') {
      return { icon: <Clock size={18} color="#f59e0b" />, bg: 'rgba(245, 158, 11, 0.15)', border: '#f59e0b' };
    }
    if ((title || '').includes('Saha') || (title || '').includes('Ekip') || (title || '').includes('Müdahale')) {
      return { icon: <Wrench size={18} color="#3b82f6" />, bg: 'rgba(59, 130, 246, 0.15)', border: '#3b82f6' };
    }
    return { icon: <Megaphone size={18} color="#a855f7" />, bg: 'rgba(168, 85, 247, 0.15)', border: '#a855f7' };
  };

  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'NOTICES') return n.notificationType === 'OFFICIAL_NOTICE' || (n.title || '').includes('DİSKİ') || (n.title || '').includes('Kesinti');
    if (activeTab === 'REPORTS') return n.notificationType === 'STATUS_CHANGE' || n.notificationType === 'RESOLVED_PROOF' || (n.title || '').includes('Saha') || (n.title || '').includes('Şikayet');
    return true;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="modal-overlay" style={{ background: 'rgba(9, 13, 22, 0.8)', backdropFilter: 'blur(10px)', zIndex: 9999 }}>
      <div
        className="modal-content animate-fade-in"
        style={{
          maxWidth: '540px',
          width: '100%',
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          padding: '0',
          borderRadius: '22px',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 24px 48px rgba(0, 0, 0, 0.7)',
          background: '#0f172a'
        }}
      >
        {/* HEADER BAR */}
        <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', padding: '20px 22px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ background: 'rgba(59, 130, 246, 0.15)', padding: '8px', borderRadius: '12px', display: 'flex' }}>
                <Bell color="#60a5fa" size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  Bildirim & Duyuru Merkezi
                  {unreadCount > 0 && (
                    <span style={{ fontSize: '0.7rem', background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', color: 'white', padding: '2px 9px', borderRadius: '12px', fontWeight: '800', boxShadow: '0 0 10px rgba(239,68,68,0.5)' }}>
                      {unreadCount} Yeni
                    </span>
                  )}
                </h3>
                <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: '3px 0 0 0' }}>
                  Diyarbakır Büyükşehir Belediyesi resmî uyarıları ve şikayet takipleri
                </p>
              </div>
            </div>
          </div>

          <button onClick={onClose} style={{ background: 'rgba(255, 255, 255, 0.06)', border: 'none', color: '#94a3b8', padding: '8px', borderRadius: '50%', cursor: 'pointer', display: 'flex', transition: 'all 0.2s' }}>
            <X size={18} />
          </button>
        </div>

        {/* TAB CONTROLS & MARK ALL READ */}
        <div style={{ padding: '12px 22px', background: 'rgba(15, 23, 42, 0.95)', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              onClick={() => setActiveTab('ALL')}
              style={{
                fontSize: '0.78rem',
                fontWeight: '700',
                padding: '6px 14px',
                borderRadius: '10px',
                border: 'none',
                background: activeTab === 'ALL' ? '#3b82f6' : 'rgba(255,255,255,0.05)',
                color: activeTab === 'ALL' ? 'white' : '#94a3b8',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              Tümü ({notifications.length})
            </button>
            <button
              onClick={() => setActiveTab('NOTICES')}
              style={{
                fontSize: '0.78rem',
                fontWeight: '700',
                padding: '6px 14px',
                borderRadius: '10px',
                border: 'none',
                background: activeTab === 'NOTICES' ? '#a855f7' : 'rgba(255,255,255,0.05)',
                color: activeTab === 'NOTICES' ? 'white' : '#94a3b8',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              📢 Duyurular
            </button>
            <button
              onClick={() => setActiveTab('REPORTS')}
              style={{
                fontSize: '0.78rem',
                fontWeight: '700',
                padding: '6px 14px',
                borderRadius: '10px',
                border: 'none',
                background: activeTab === 'REPORTS' ? '#10b981' : 'rgba(255,255,255,0.05)',
                color: activeTab === 'REPORTS' ? 'white' : '#94a3b8',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              👷 Sorun / Talep Takibi
            </button>
          </div>

          <button
            onClick={onMarkAllAsRead}
            style={{
              background: 'none',
              border: 'none',
              color: '#60a5fa',
              fontSize: '0.76rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px'
            }}
          >
            <CheckCheck size={16} /> Tümünü Okundu Say
          </button>
        </div>

        {/* NOTIFICATION CARDS LIST */}
        <div style={{ flex: 1, padding: '16px 22px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredNotifications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
              <Bell size={42} color="#334155" style={{ marginBottom: '10px' }} />
              <div style={{ fontSize: '0.95rem', fontWeight: '700', color: '#cbd5e1' }}>Henüz bildirim bulunmuyor</div>
              <div style={{ fontSize: '0.8rem', marginTop: '4px', color: '#64748b' }}>Belediyemizden gelen duyurular ve durum güncellemeleri burada görüntülenecektir.</div>
            </div>
          ) : (
            filteredNotifications.map((notif) => {
              const { tag, title } = cleanTitle(notif.title);
              const iconStyle = getIconForType(notif.notificationType, notif.title);

              return (
                <div
                  key={notif.id}
                  onClick={() => !notif.isRead && onMarkAsRead && onMarkAsRead(notif.id)}
                  style={{
                    padding: '14px 16px',
                    borderRadius: '16px',
                    background: notif.isRead ? 'rgba(255, 255, 255, 0.02)' : 'rgba(30, 41, 59, 0.8)',
                    border: notif.isRead ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(59, 130, 246, 0.35)',
                    display: 'flex',
                    gap: '14px',
                    cursor: 'pointer',
                    position: 'relative',
                    boxShadow: notif.isRead ? 'none' : '0 4px 16px rgba(0, 0, 0, 0.3)',
                    transition: 'all 0.2s'
                  }}
                >
                  {/* ICON BADGE */}
                  <div style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    background: iconStyle.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: `1px solid ${iconStyle.border}40`,
                    flexShrink: 0
                  }}>
                    {iconStyle.icon}
                  </div>

                  {/* CONTENT BODY */}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ fontSize: '0.68rem', fontWeight: '800', color: iconStyle.border, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {tag}
                      </span>
                      <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
                        {notif.createdAt ? new Date(notif.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : 'Şimdi'}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '0.9rem', fontWeight: '700', color: notif.isRead ? '#cbd5e1' : 'white', margin: '0 0 6px 0', lineHeight: '1.3' }}>
                      {title}
                    </h4>

                    <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0, lineHeight: '1.45' }}>
                      {notif.message}
                    </p>
                  </div>

                  {/* UNREAD GLOW DOT */}
                  {!notif.isRead && (
                    <span style={{
                      position: 'absolute',
                      top: '14px',
                      right: '14px',
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: '#3b82f6',
                      boxShadow: '0 0 10px #3b82f6'
                    }} />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* FOOTER ACTION BAR */}
        <div style={{ padding: '14px 22px', background: '#0f172a', borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '0.72rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
            Resmî Bildirim Servisi Aktif
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={onClose}
            style={{ fontSize: '0.8rem', padding: '8px 22px', borderRadius: '10px' }}
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}
