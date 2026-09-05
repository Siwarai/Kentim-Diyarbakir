import React from 'react';
import { AlertTriangle, PhoneCall, CheckCircle2 } from 'lucide-react';

export default function Emergency112Modal({ isOpen, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ borderColor: 'rgba(239, 68, 68, 0.4)', textAlign: 'center' }}>
        <div style={{ background: 'rgba(239, 68, 68, 0.15)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
          <AlertTriangle size={36} color="#ef4444" />
        </div>

        <h3 style={{ fontSize: '1.3rem', fontWeight: '700', color: '#f8fafc', marginBottom: '8px' }}>
          ACİL DURUM UYARISI
        </h3>

        <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '12px', padding: '14px', marginBottom: '20px', textAlign: 'left' }}>
          <p style={{ fontSize: '0.9rem', color: '#fca5a5', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <PhoneCall size={18} />
            Hayati tehlike veya yangın/kaza durumlarında:
          </p>
          <p style={{ fontSize: '0.84rem', color: '#cbd5e1', lineHeight: '1.4' }}>
            Bu uygulama 112 Acil Çağrı Merkezinin yerine geçmez! Can veya mal güvenliğini tehlikeye atan durumlarda lütfen derhal <strong>112 Acil Çağrı Merkezini</strong> arayınız.
          </p>
        </div>

        <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: '24px' }}>
          Belediyeye yüksek öncelikli acil bildirim kaydı oluşturmaya devam etmek istiyor musunuz?
        </p>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button className="btn-secondary" onClick={onCancel} style={{ flex: 1 }}>
            Vazgeç
          </button>
          <button className="btn-danger" onClick={onConfirm} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <CheckCircle2 size={18} />
            Anladım, Bildirime Devam Et
          </button>
        </div>
      </div>
    </div>
  );
}
