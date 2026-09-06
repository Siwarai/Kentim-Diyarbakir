import React from 'react';
import { AlertCircle, ThumbsUp, Send, MapPin, X } from 'lucide-react';

export default function DuplicateWarningModal({ isOpen, nearbyReport, distanceMeters, onSupportNearby, onForceSubmit, onClose }) {
  if (!isOpen || !nearbyReport) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '460px', padding: '24px', border: '1px solid rgba(245, 158, 11, 0.4)' }}>
        
        {/* Top Close Button */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f59e0b', fontWeight: '700', fontSize: '1rem' }}>
            <AlertCircle size={22} />
            Yakın Konumda Aktif Bildirim Var
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <p style={{ fontSize: '0.84rem', color: '#cbd5e1', lineHeight: '1.5', marginBottom: '14px' }}>
          İşaretlediğiniz konumun yaklaşık <strong style={{ color: '#f59e0b' }}>{distanceMeters} metre</strong> yakınında aktif bir kent bildirimi bulunuyor.
        </p>

        {/* Existing Nearby Report Preview Card */}
        <div className="glass-card" style={{ padding: '14px', marginBottom: '18px', borderLeft: '4px solid #f59e0b', background: 'rgba(245, 158, 11, 0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ fontSize: '0.7rem', fontWeight: '700', color: '#f59e0b', textTransform: 'uppercase' }}>
              {nearbyReport.categoryName || nearbyReport.categoryCode}
            </span>
            <span style={{ fontSize: '0.68rem', background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px', color: '#f8fafc' }}>
              {nearbyReport.status}
            </span>
          </div>

          <h4 style={{ fontSize: '0.92rem', fontWeight: '600', color: '#f8fafc', margin: '4px 0' }}>
            {nearbyReport.title}
          </h4>

          <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '8px' }}>
            {nearbyReport.description}
          </p>

          <div style={{ fontSize: '0.74rem', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <MapPin size={12} color="#3b82f6" /> {nearbyReport.addressText || 'Diyarbakır'}
            </span>
            <span style={{ color: '#10b981', fontWeight: '600' }}>
              👍 {nearbyReport.supportCount || 0} Destek
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Action 1: Support Existing */}
          <button
            className="btn-primary"
            onClick={() => onSupportNearby(nearbyReport.id)}
            style={{ width: '100%', justifyContent: 'center', padding: '12px', background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)' }}
          >
            <ThumbsUp size={18} />
            Mevcut Bildirimi Destekle (+1 Destek Ver)
          </button>

          {/* Action 2: Submit New Report Anyway (Unblocked User Directive) */}
          <button
            className="btn-secondary"
            onClick={onForceSubmit}
            style={{ width: '100%', justifyContent: 'center', padding: '10px', fontSize: '0.82rem' }}
          >
            <Send size={16} />
            Yine de Yeni Bildirim Gönder
          </button>
        </div>

      </div>
    </div>
  );
}
