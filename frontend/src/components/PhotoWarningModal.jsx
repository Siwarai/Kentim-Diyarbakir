import React from 'react';
import { Camera, ShieldAlert, Upload, Image, X } from 'lucide-react';

export default function PhotoWarningModal({ isOpen, onClose, onCameraConfirm, onFileConfirm, onSelectSample }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ borderColor: 'rgba(245, 158, 11, 0.4)', textAlign: 'center', maxWidth: '440px' }}>
        <div style={{ background: 'rgba(245, 158, 11, 0.15)', width: '56px', height: '56px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px auto', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
          <Camera size={28} color="#f59e0b" />
        </div>

        <h3 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#f8fafc', marginBottom: '8px' }}>
          Fotoğraf Yükleme & Yasal Sorumluluk Uyarısı
        </h3>

        {/* TCK Madde 134 & KVKK Warning Box */}
        <div style={{ background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '12px', padding: '14px', marginBottom: '12px', textAlign: 'left' }}>
          <p style={{ fontSize: '0.85rem', color: '#fca5a5', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
            <ShieldAlert size={18} color="#ef4444" />
            TCK Madde 134 & Kişisel Veri Uyarısı!
          </p>
          <p style={{ fontSize: '0.78rem', color: '#e2e8f0', lineHeight: '1.4', margin: 0 }}>
            Lütfen şahıslara ait özel görselleri, insan yüzlerini veya araç plakalarını <strong>yüklemeyiniz</strong>. 
            Türk Ceza Kanunu <strong>Madde 134 (Özel Hayatın Gizliliğini İhlal Suçu)</strong> uyarınca doğabilecek tüm yasal sorumluluk bildirim yapan kullanıcıya aittir.
          </p>
        </div>

        {/* AI Görüntü İşleme Bilgilendirme Kutusu */}
        <div style={{ background: 'rgba(14, 165, 233, 0.12)', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: '12px', padding: '10px 12px', marginBottom: '14px', textAlign: 'left', fontSize: '0.75rem', color: '#bae6fd', lineHeight: '1.4' }}>
          🤖 <strong>Otonom Görüntü İşleme:</strong> Yüklediğiniz fotoğraf tarayıcıda analiz edilerek sorun türü (çöp, yol hasarı, su patlağı vb.) ve ilgili belediye birimi otomatik olarak seçilecektir.
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Option 1: Open Camera directly */}
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              if (onCameraConfirm) onCameraConfirm();
              else if (onClose) onClose();
            }}
            style={{ width: '100%', justifyContent: 'center', padding: '11px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', fontSize: '0.86rem' }}
          >
            <Camera size={18} />
            📷 Kamera ile Fotoğraf Çek (Anlık Kamera)
          </button>

          {/* Option 2: Open File Manager / Gallery */}
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              if (onFileConfirm) onFileConfirm();
              else if (onClose) onClose();
            }}
            style={{ width: '100%', justifyContent: 'center', padding: '11px', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', fontSize: '0.86rem' }}
          >
            <Upload size={18} />
            📁 Dosyadan / Galeriden Yükle (Dosya Yöneticisi)
          </button>

          {onSelectSample && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onSelectSample}
              style={{ width: '100%', justifyContent: 'center', padding: '9px', fontSize: '0.82rem' }}
            >
              <Image size={16} />
              🖼️ Örnek Şantiye Fotoğrafı Kullan
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '0.8rem', cursor: 'pointer', marginTop: '4px' }}
          >
            İptal
          </button>
        </div>
      </div>
    </div>
  );
}
