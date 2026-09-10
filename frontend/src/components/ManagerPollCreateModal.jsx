import React, { useState } from 'react';
import { Vote, X, Send, AlertTriangle, Sparkles, Building2, Layers } from 'lucide-react';

export default function ManagerPollCreateModal({ isOpen, onClose, onPollCreated }) {
  const [formData, setFormData] = useState({
    title: 'Sur İçi Yürüyüş Yoluna Hangi Ağaçlar Dikilsin?',
    districtName: 'Sur',
    category: 'PARK',
    estimatedBudget: '1.200.000 TL',
    imageUrl: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=600',
    description: 'Tarihi Sur içi Gazi Caddesi ve Ulu Cami çevresindeki yayalaştırılan yürüyüş aksı için peyzaj ve ağaçlandırma projesi kamuoyu görüşüne açılmıştır.'
  });

  const [creatorRole, setCreatorRole] = useState('MANAGER'); // MANAGER (Yönetici) vs ADMIN
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const response = await fetch(`http://localhost:8080/api/polls?role=${creatorRole}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          createdByRole: creatorRole
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Anket oluşturulamadı');
      }

      setSuccessMsg(`✅ Anket başarıyla açıldı ve tüm vatandaşlara bildirim gönderildi! (ID: #${data.id})`);
      if (onPollCreated) {
        onPollCreated(data);
      }
      setTimeout(() => {
        setSuccessMsg(null);
        onClose();
      }, 1800);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" style={{ background: 'rgba(9, 13, 22, 0.85)', backdropFilter: 'blur(8px)', zIndex: 9999 }}>
      <div
        className="modal-content"
        style={{
          maxWidth: '520px',
          width: '100%',
          borderRadius: '24px',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.8)',
          background: '#0f172a'
        }}
      >
        {/* HEADER */}
        <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', padding: '20px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ background: 'rgba(59, 130, 246, 0.2)', padding: '10px', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
              <Vote color="#3b82f6" size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'white', margin: 0 }}>
                🏛️ Yeni Belediye Anketi Aç (Yönetici Özel)
              </h3>
              <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: '2px 0 0 0' }}>
                Yalnızca yetkili Belediye Yöneticisi tarafından kamuoyu oylaması başlatılabilir
              </p>
            </div>
          </div>

          <button onClick={onClose} style={{ background: 'rgba(255, 255, 255, 0.06)', border: 'none', color: '#94a3b8', padding: '8px', borderRadius: '50%', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {/* FORM BODY */}
        <form onSubmit={handleSubmit} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          
          {/* ROLE SELECTOR TESTER (Yönetici vs Admin) */}
          <div style={{ background: 'rgba(30, 41, 59, 0.7)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#cbd5e1', display: 'block', marginBottom: '6px' }}>
              👤 İşlem Yapan Kullanıcı Rolü:
            </label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setCreatorRole('MANAGER')}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '8px',
                  border: creatorRole === 'MANAGER' ? '1px solid #3b82f6' : '1px solid transparent',
                  background: creatorRole === 'MANAGER' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                  color: creatorRole === 'MANAGER' ? '#60a5fa' : '#94a3b8',
                  fontWeight: '700',
                  fontSize: '0.78rem',
                  cursor: 'pointer'
                }}
              >
                🏛️ Belediye Yöneticisi (MANAGER)
              </button>
              <button
                type="button"
                onClick={() => setCreatorRole('ADMIN')}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: '8px',
                  border: creatorRole === 'ADMIN' ? '1px solid #ef4444' : '1px solid transparent',
                  background: creatorRole === 'ADMIN' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                  color: creatorRole === 'ADMIN' ? '#f87171' : '#94a3b8',
                  fontWeight: '700',
                  fontSize: '0.78rem',
                  cursor: 'pointer'
                }}
              >
                ⚙️ Admin (Yetkisiz Deneme)
              </button>
            </div>
          </div>

          {errorMsg && (
            <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#f87171', padding: '10px 14px', borderRadius: '10px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid #10b981', color: '#34d399', padding: '10px 14px', borderRadius: '10px', fontSize: '0.8rem' }}>
              {successMsg}
            </div>
          )}

          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: '700', color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>
              Anket Başlığı
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '10px', background: 'rgba(30, 41, 59, 0.8)', border: '1px solid rgba(255, 255, 255, 0.1)', color: 'white', fontSize: '0.85rem' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: '700', color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>
                İlçe
              </label>
              <select
                value={formData.districtName}
                onChange={(e) => setFormData({ ...formData, districtName: e.target.value })}
                style={{ width: '100%', padding: '10px', borderRadius: '10px', background: 'rgba(30, 41, 59, 0.8)', border: '1px solid rgba(255, 255, 255, 0.1)', color: 'white', fontSize: '0.85rem' }}
              >
                <option value="Sur">📍 Sur</option>
                <option value="Kayapınar">📍 Kayapınar</option>
                <option value="Bağlar">📍 Bağlar</option>
                <option value="Yenişehir">📍 Yenişehir</option>
                <option value="Diyarbakır Genel">📍 Tüm Diyarbakır</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: '700', color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>
                Tahmini Bütçe
              </label>
              <input
                type="text"
                value={formData.estimatedBudget}
                onChange={(e) => setFormData({ ...formData, estimatedBudget: e.target.value })}
                style={{ width: '100%', padding: '10px', borderRadius: '10px', background: 'rgba(30, 41, 59, 0.8)', border: '1px solid rgba(255, 255, 255, 0.1)', color: 'white', fontSize: '0.85rem' }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: '700', color: '#cbd5e1', display: 'block', marginBottom: '4px' }}>
              Anket Açıklaması & Kamuoyu Bilgilendirmesi
            </label>
            <textarea
              rows={3}
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              style={{ width: '100%', padding: '10px', borderRadius: '10px', background: 'rgba(30, 41, 59, 0.8)', border: '1px solid rgba(255, 255, 255, 0.1)', color: 'white', fontSize: '0.85rem', resize: 'vertical' }}
            />
          </div>

          {/* FOOTER ACTIONS */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{ flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.1)', background: 'transparent', color: '#cbd5e1', fontWeight: '700', cursor: 'pointer' }}
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{ flex: 2, padding: '12px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', color: 'white', fontWeight: '800', fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <Send size={16} /> {loading ? 'Yayınlanıyor...' : 'Anketi Yayınla & Vatandaşlara Bildir'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
