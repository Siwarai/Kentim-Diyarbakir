import React, { useState } from 'react';
import { Megaphone, Droplets, Construction, AlertTriangle, Bug, Sparkles, Shield, X, MapPin, Calendar, Clock, ChevronRight } from 'lucide-react';

export default function OfficialNoticeModal({ isOpen, onClose, notices = [] }) {
  const [selectedFilter, setSelectedFilter] = useState('ALL');

  if (!isOpen) return null;

  const categories = [
    { code: 'ALL', label: 'Tüm Duyurular', icon: Megaphone, color: '#3b82f6' },
    { code: 'WATER', label: '💧 DİSKİ Su Kesintisi', icon: Droplets, color: '#0284c7' },
    { code: 'ROAD', label: '🚧 Yol Kapanması', icon: Construction, color: '#f59e0b' },
    { code: 'EMERGENCY', label: '🚨 Meteoroloji / Afet', icon: AlertTriangle, color: '#ef4444' },
    { code: 'PEST', label: '🧼 İlaçlama & Temizlik', icon: Bug, color: '#10b981' },
    { code: 'CULTURE', label: '🎭 Sosyal & Kültür', icon: Sparkles, color: '#a855f7' }
  ];

  const filteredNotices = selectedFilter === 'ALL'
    ? notices
    : notices.filter(n => (n.noticeType || '').toUpperCase() === selectedFilter);

  const getNoticeBadge = (type) => {
    switch ((type || '').toUpperCase()) {
      case 'WATER':
        return { label: '💧 DİSKİ Su Kesintisi', bg: 'rgba(2, 132, 199, 0.2)', color: '#38bdf8' };
      case 'ROAD':
        return { label: '🚧 Ulaşım Yol Çalışması', bg: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24' };
      case 'EMERGENCY':
        return { label: '🚨 Afet & Meteoroloji Uyarısı', bg: 'rgba(239, 68, 68, 0.2)', color: '#f87171' };
      case 'PEST':
        return { label: '🧼 Vektör İlaçlama Programı', bg: 'rgba(16, 185, 129, 0.2)', color: '#34d399' };
      case 'CULTURE':
        return { label: '🎭 Kültür & Şehir Tiyatrosu', bg: 'rgba(168, 85, 247, 0.2)', color: '#c084fc' };
      default:
        return { label: '📢 Genel Belediye Duyurusu', bg: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa' };
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(5, 8, 22, 0.85)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '16px'
    }}>
      <div style={{
        background: 'linear-gradient(145deg, #0f172a, #1e293b)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '24px',
        maxWidth: '520px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
        color: '#f8fafc',
        padding: '24px',
        position: 'relative'
      }}>
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'rgba(255, 255, 255, 0.1)',
            border: 'none',
            color: '#94a3b8',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <X size={18} />
        </button>

        {/* Header Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
            padding: '10px',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Megaphone size={24} color="#ffffff" />
          </div>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, color: '#ffffff' }}>
              Resmî Duyurular & Kesintiler
            </h3>
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: '2px 0 0 0' }}>
              Diyarbakır Büyükşehir Belediyesi & DİSKİ Bilgilendirme Servisi
            </p>
          </div>
        </div>

        {/* Category Filters Pills */}
        <div style={{
          display: 'flex',
          gap: '6px',
          overflowX: 'auto',
          paddingBottom: '10px',
          marginBottom: '16px',
          scrollbarWidth: 'thin'
        }}>
          {categories.map((cat) => (
            <button
              key={cat.code}
              onClick={() => setSelectedFilter(cat.code)}
              style={{
                padding: '6px 12px',
                borderRadius: '20px',
                border: selectedFilter === cat.code ? `1px solid ${cat.color}` : '1px solid #334155',
                background: selectedFilter === cat.code ? `${cat.color}25` : 'rgba(30, 41, 59, 0.5)',
                color: selectedFilter === cat.code ? '#ffffff' : '#94a3b8',
                fontSize: '12px',
                fontWeight: selectedFilter === cat.code ? 'bold' : 'normal',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Notices List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredNotices.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 10px', color: '#64748b', fontSize: '13px' }}>
              Seçilen kategoride aktif duyuru veya kesinti bulunmamaktadır.
            </div>
          ) : (
            filteredNotices.map((notice) => {
              const badge = getNoticeBadge(notice.noticeType);
              return (
                <div
                  key={notice.id}
                  style={{
                    background: 'rgba(30, 41, 59, 0.6)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '16px',
                    padding: '14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{
                      fontSize: '11px',
                      padding: '3px 8px',
                      borderRadius: '10px',
                      fontWeight: 'bold',
                      background: badge.bg,
                      color: badge.color
                    }}>
                      {badge.label}
                    </span>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                      🏛️ {notice.departmentName}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                    {notice.title}
                  </h4>

                  <p style={{ fontSize: '12px', color: '#cbd5e1', lineHeight: '1.4', margin: 0 }}>
                    {notice.content}
                  </p>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '11px',
                    color: '#94a3b8',
                    paddingTop: '8px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.05)'
                  }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={12} color="#3b82f6" /> {notice.districtName || 'Diyarbakır'}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} color="#10b981" /> 08:00 - 16:00
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
