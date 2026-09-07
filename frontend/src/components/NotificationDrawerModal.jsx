import React, { useState } from 'react';
import { Bell, X, CheckCheck, Smartphone, AlertTriangle, Droplet, Wrench, Clock, CheckCircle, ShieldAlert, Sparkles, Send } from 'lucide-react';

export default function NotificationDrawerModal({ isOpen, onClose, notifications = [], onMarkAsRead, onMarkAllAsRead, onSendTestNotification }) {
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL', 'SMS', 'PUSH'

  if (!isOpen) return null;

  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'SMS') return n.channel === 'SMS';
    if (activeTab === 'PUSH') return n.channel === 'PUSH';
    return true;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getIconForType = (type, title) => {
    if (type === 'RESOLVED_PROOF') return <CheckCircle size={18} color="#10b981" />;
    if (type === 'OFFICIAL_NOTICE' || (title || '').includes('DİSKİ')) return <Droplet size={18} color="#06b6d4" />;
    if (type === 'EXPIRED_ARCHIVE') return <Clock size={18} color="#f59e0b" />;
    if ((title || '').includes('Saha') || (title || '').includes('Ekip')) return <Wrench size={18} color="#3b82f6" />;
    return <Bell size={18} color="#a855f7" />;
  };

  return (
    <div className="modal-overlay" style={{ background: 'rgba(9, 13, 22, 0.75)', backdropFilter: 'blur(8px)' }}>
      <div
        className="modal-content"
        style={{
          maxWidth: '520px',
          width: '100%',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          padding: '0',
          borderRadius: '20px',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)'
        }}
      >
        {/* HEADER BAR */}
        <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', padding: '18px 20px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: 'white', display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
              <Bell color="#3b82f6" size={22} />
              Diyarbakır BB Bildirim & SMS Hub
              {unreadCount > 0 && (
                <span style={{ fontSize: '0.7rem', background: '#ef4444', color: 'white', padding: '2px 8px', borderRadius: '10px', fontWeight: '700' }}>
                  {unreadCount} Yeni
                </span>
              )}
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: '4px 0 0 0' }}>
              Şikayet durum güncellemeleri, DİSKİ kesintileri & resmî uyarılar
            </p>
          </div>

          <button onClick={onClose} style={{ background: 'rgba(255, 255, 255, 0.05)', border: 'none', color: '#94a3b8', padding: '6px', borderRadius: '50%', cursor: 'pointer', display: 'flex' }}>
            <X size={20} />
          </button>
        </div>

        {/* CONTROLS BAR: TABS & MARK ALL READ */}
        <div style={{ padding: '12px 20px', background: 'rgba(15, 23, 42, 0.9)', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              onClick={() => setActiveTab('ALL')}
              style={{
                fontSize: '0.78rem',
                fontWeight: '700',
                padding: '6px 12px',
                borderRadius: '8px',
                border: 'none',
                background: activeTab === 'ALL' ? '#3b82f6' : 'transparent',
                color: activeTab === 'ALL' ? 'white' : '#94a3b8',
                cursor: 'pointer'
              }}
            >
              Tümü ({notifications.length})
            </button>
            <button
              onClick={() => setActiveTab('SMS')}
              style={{
                fontSize: '0.78rem',
                fontWeight: '700',
                padding: '6px 12px',
                borderRadius: '8px',
                border: 'none',
                background: activeTab === 'SMS' ? '#10b981' : 'transparent',
                color: activeTab === 'SMS' ? 'white' : '#94a3b8',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Smartphone size={14} /> SMS ({notifications.filter(n => n.channel === 'SMS').length})
            </button>
            <button
              onClick={() => setActiveTab('PUSH')}
              style={{
                fontSize: '0.78rem',
                fontWeight: '700',
                padding: '6px 12px',
                borderRadius: '8px',
                border: 'none',
                background: activeTab === 'PUSH' ? '#8b5cf6' : 'transparent',
                color: activeTab === 'PUSH' ? 'white' : '#94a3b8',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Bell size={14} /> Push ({notifications.filter(n => n.channel === 'PUSH').length})
            </button>
          </div>

          <button
            onClick={onMarkAllAsRead}
            style={{
              background: 'none',
              border: 'none',
              color: '#60a5fa',
              fontSize: '0.75rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <CheckCheck size={16} /> Tümünü Okundu Say
          </button>
        </div>

        {/* NOTIFICATION LIST BODY */}
        <div style={{ flex: 1, padding: '16px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filteredNotifications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
              <Bell size={36} color="#334155" style={{ marginBottom: '8px' }} />
              <div style={{ fontSize: '0.9rem', fontWeight: '600' }}>Henüz bildirim bulunmuyor</div>
              <div style={{ fontSize: '0.78rem', marginTop: '4px' }}>Belediyemizden gelen SMS ve anlık bildirimler burada listelenecektir.</div>
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => !notif.isRead && onMarkAsRead && onMarkAsRead(notif.id)}
                style={{
                  padding: '14px',
                  borderRadius: '14px',
                  background: notif.isRead ? 'rgba(255, 255, 255, 0.02)' : 'rgba(59, 130, 246, 0.08)',
                  border: notif.isRead ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(59, 130, 246, 0.3)',
                  display: 'flex',
                  gap: '12px',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'all 0.2s'
                }}
              >
                {/* ICON BADGE */}
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: 'rgba(15, 23, 42, 0.8)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(255,255,255,0.08)',
                  flexShrink: 0
                }}>
                  {getIconForType(notif.notificationType, notif.title)}
                </div>

                {/* CONTENT */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                    <h4 style={{ fontSize: '0.88rem', fontWeight: '700', color: notif.isRead ? '#cbd5e1' : 'white', margin: 0 }}>
                      {notif.title}
                    </h4>

                    <span style={{
                      fontSize: '0.65rem',
                      fontWeight: '700',
                      padding: '2px 6px',
                      borderRadius: '6px',
                      background: notif.channel === 'SMS' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(139, 92, 246, 0.2)',
                      color: notif.channel === 'SMS' ? '#34d399' : '#c084fc'
                    }}>
                      {notif.channel === 'SMS' ? '📱 SMS' : '🔔 PUSH'}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '0 0 6px 0', lineHeight: '1.4' }}>
                    {notif.message}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: '#64748b' }}>
                    <span>📍 Diyarbakır BB İletişim Merkezi</span>
                    <span>{notif.createdAt ? new Date(notif.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : 'Şimdi'}</span>
                  </div>
                </div>

                {/* UNREAD BLUE DOT */}
                {!notif.isRead && (
                  <span style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#3b82f6',
                    boxShadow: '0 0 8px #3b82f6'
                  }} />
                )}
              </div>
            ))
          )}
        </div>

        {/* FOOTER ACTION: TRIGGER TEST SMS */}
        <div style={{ padding: '14px 20px', background: '#0f172a', borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            type="button"
            className="btn-secondary"
            onClick={onSendTestNotification}
            style={{ fontSize: '0.75rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Send size={14} color="#10b981" />
            Örnek DİSKİ SMS & Push Bildirimi Gönder (Test)
          </button>

          <button
            type="button"
            className="btn-primary"
            onClick={onClose}
            style={{ fontSize: '0.78rem', padding: '6px 16px' }}
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}
