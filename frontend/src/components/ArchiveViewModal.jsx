import React from 'react';
import { Archive, Clock, RefreshCw, AlertCircle, CheckCircle2, MapPin, X, ShieldAlert, RotateCcw } from 'lucide-react';

export default function ArchiveViewModal({ isOpen, onClose, archivedReports = [], onRestoreReport, onTriggerAutoArchive, isAdmin = false }) {
  if (!isOpen) return null;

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
        maxWidth: '540px',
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            padding: '10px',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Archive size={24} color="#ffffff" />
          </div>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, color: '#ffffff' }}>
              Otomatik Arşiv & Zaman Aşımı Kayıtları
            </h3>
            <p style={{ fontSize: '12px', color: '#fbbf24', margin: '2px 0 0 0' }}>
              7 Günlük Yasal Harita Süresi Dolmuş Bildirimler
            </p>
          </div>
        </div>

        {/* Info Banner */}
        <div style={{
          background: 'rgba(245, 158, 11, 0.12)',
          border: '1px solid rgba(245, 158, 11, 0.3)',
          borderRadius: '16px',
          padding: '12px 14px',
          marginBottom: '18px',
          display: 'flex',
          gap: '10px',
          alignItems: 'flex-start'
        }}>
          <Clock size={20} color="#fbbf24" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '12px', color: '#fef3c7', lineHeight: '1.4' }}>
            <strong style={{ color: '#f59e0b', display: 'block', marginBottom: '2px' }}>⏳ 7 Günlük (1 Haftalık) Otomatik Arşivleme Kuralı</strong>
            Haritada 7 gün boyunca müdahale edilmeyen bildirimler otomatik olarak canlı haritadan kaldırılır ve bu arşive aktarılır.
          </div>
        </div>

        {isAdmin && (
          <button
            onClick={onTriggerAutoArchive}
            style={{
              marginBottom: '16px',
              width: '100%',
              padding: '10px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
              border: 'none',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 'bold',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <RefreshCw size={16} /> Otomatik Arşiv Taraması Çalıştır (Test & Tetikleme)
          </button>
        )}

        {/* Archived Reports List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {archivedReports.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 10px', color: '#64748b', fontSize: '13px' }}>
              Zaman aşımına uğramış arşiv kaydı bulunmamaktadır.
            </div>
          ) : (
            archivedReports.map((report) => (
              <div
                key={report.id}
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
                    background: 'rgba(239, 68, 68, 0.2)',
                    color: '#f87171'
                  }}>
                    ⏳ 7 Günlük Süre Aşımı (Arşivlendi)
                  </span>
                  <span style={{ fontSize: '11px', color: '#64748b' }}>
                    {report.categoryName}
                  </span>
                </div>

                <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#ffffff', margin: 0 }}>
                  {report.title}
                </h4>

                <p style={{ fontSize: '12px', color: '#cbd5e1', lineHeight: '1.4', margin: 0 }}>
                  {report.description}
                </p>

                <div style={{
                  background: 'rgba(15, 23, 42, 0.7)',
                  borderRadius: '10px',
                  padding: '8px 10px',
                  fontSize: '11px',
                  color: '#94a3b8',
                  lineHeight: '1.3'
                }}>
                  💬 <strong>Arşiv Nedeni:</strong> 7 günlük yasal işlem süresi içerisinde müdahale edilmediği için sistem tarafından otomatik olarak haritadan kaldırılmış ve arşive aktarılmıştır.
                </div>

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '11px',
                  color: '#64748b',
                  paddingTop: '6px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.05)'
                }}>
                  <span>📍 {report.addressText || 'Diyarbakır'}</span>
                  <span>👤 Vatandaş: {report.publicDisplayName || 'A.Y.'}</span>
                </div>

                {isAdmin && (
                  <button
                    onClick={() => onRestoreReport(report.id)}
                    style={{
                      marginTop: '6px',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      background: 'rgba(16, 185, 129, 0.15)',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      color: '#34d399',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    <RotateCcw size={14} /> Süreyi 7 Gün Uzat & Haritada Yeniden Yayınla
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
