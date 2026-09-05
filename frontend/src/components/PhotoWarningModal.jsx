import React from 'react';
import { Camera, ShieldAlert, Check } from 'lucide-react';

export default function PhotoWarningModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ borderColor: 'rgba(245, 158, 11, 0.4)', textAlign: 'center' }}>
        <div style={{ background: 'rgba(245, 158, 11, 0.15)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
          <Camera size={32} color="#f59e0b" />
        </div>

        <h3 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#f8fafc', marginBottom: '8px' }}>
          Fotoğraf Yükleme Kuralları & KVKK
        </h3>

        <div style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: '12px', padding: '14px', marginBottom: '20px', textAlign: 'left' }}>
          <p style={{ fontSize: '0.85rem', color: '#fde68a', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
            <ShieldAlert size={18} />
            Kişisel Fotoğraf Yüklenmesi Yasaktır!
          </p>
          <ul style={{ fontSize: '0.8rem', color: '#cbd5e1', paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <li>Yalnızca kamusal kentsel sorunları (çukur, çöp, arıza vb.) fotoğraflayınız.</li>
            <li>İnsan yüzleri veya kişisel araç plakalarını çekmeyiniz.</li>
            <li>Fotoğraf yüklemesinde konum/cihaz EXIF verileri güvenlik için otomatik temizlenmektedir.</li>
          </ul>
        </div>

        <button className="btn-primary" onClick={onClose} style={{ width: '100%', justifyContent: 'center' }}>
          <Check size={18} />
          Kuralları Okudum ve Anladım
        </button>
      </div>
    </div>
  );
}
