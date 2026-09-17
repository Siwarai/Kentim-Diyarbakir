import React, { useState, useEffect } from 'react';
import { ShieldCheck, Check, X, UserCheck, RefreshCw, Mail, Phone, Calendar, AlertCircle } from 'lucide-react';

export default function SuperAdminApprovalQueue() {
  const [pendingApplicants, setPendingApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState('');

  const fetchPendingApplicants = async () => {
    setLoading(true);
    let combined = [];

    // 1. Fetch from Backend API
    try {
      const res = await fetch('/api/auth/pending-super-admins');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          combined = [...data];
        }
      }
    } catch (e) {
      console.warn("Fetch backend pending super admins error:", e);
    }

    // 2. Fetch from LocalStorage fallback
    try {
      const localPending = JSON.parse(localStorage.getItem('dbb_pending_super_admins') || '[]');
      localPending.forEach(localItem => {
        if (localItem.status === 'PENDING_APPROVAL') {
          const exists = combined.some(c => c.email && c.email.toLowerCase() === localItem.email.toLowerCase());
          if (!exists) {
            combined.push(localItem);
          }
        }
      });
    } catch (e) {
      console.warn("Local storage pending check error:", e);
    }

    setPendingApplicants(combined);
    setLoading(false);
  };

  useEffect(() => {
    fetchPendingApplicants();
  }, []);

  const handleApprove = async (applicant) => {
    setProcessingId(applicant.id);
    setActionSuccessMsg('');

    try {
      if (applicant.id && !applicant.id.toString().startsWith('super-admin-req-')) {
        await fetch(`/api/auth/approve-super-admin/${applicant.id}`, { method: 'POST' });
      }
    } catch (e) {
      console.warn("Backend approve call warning:", e);
    }

    try {
      const localPending = JSON.parse(localStorage.getItem('dbb_pending_super_admins') || '[]');
      const updatedPending = localPending.map(item => {
        if (item.email.toLowerCase() === applicant.email.toLowerCase()) {
          return { ...item, status: 'APPROVED' };
        }
        return item;
      });
      localStorage.setItem('dbb_pending_super_admins', JSON.stringify(updatedPending));

      const registeredUsers = JSON.parse(localStorage.getItem('dbb_registered_users') || '{}');
      registeredUsers[applicant.email.toLowerCase()] = {
        ...(registeredUsers[applicant.email.toLowerCase()] || {}),
        email: applicant.email,
        firstName: applicant.firstName || 'Süper',
        lastName: applicant.lastName || 'Yönetici',
        fullName: applicant.fullName || `${applicant.firstName} ${applicant.lastName}`,
        publicDisplayName: applicant.publicDisplayName || 'S.Y.',
        role: 'super_yonetici',
        status: 'ACTIVE'
      };
      localStorage.setItem('dbb_registered_users', JSON.stringify(registeredUsers));
    } catch (e) {
      console.warn("LocalStorage approve update error:", e);
    }

    setPendingApplicants(prev => prev.filter(a => a.email.toLowerCase() !== applicant.email.toLowerCase()));
    setActionSuccessMsg(`✅ ${applicant.fullName || applicant.email} için Süper Yönetici hesabı başarıyla ONAYLANDI ve aktifleştirildi!`);
    setProcessingId(null);
    setTimeout(() => setActionSuccessMsg(''), 6000);
  };

  const handleReject = async (applicant) => {
    setProcessingId(applicant.id);
    setActionSuccessMsg('');

    try {
      if (applicant.id && !applicant.id.toString().startsWith('super-admin-req-')) {
        await fetch(`/api/auth/reject-super-admin/${applicant.id}`, { method: 'POST' });
      }
    } catch (e) {
      console.warn("Backend reject call warning:", e);
    }

    try {
      const localPending = JSON.parse(localStorage.getItem('dbb_pending_super_admins') || '[]');
      const updatedPending = localPending.map(item => {
        if (item.email.toLowerCase() === applicant.email.toLowerCase()) {
          return { ...item, status: 'REJECTED' };
        }
        return item;
      });
      localStorage.setItem('dbb_pending_super_admins', JSON.stringify(updatedPending));
    } catch (e) {
      console.warn("LocalStorage reject update error:", e);
    }

    setPendingApplicants(prev => prev.filter(a => a.email.toLowerCase() !== applicant.email.toLowerCase()));
    setActionSuccessMsg(`❌ ${applicant.fullName || applicant.email} Süper Yönetici başvurusu REDDEDİLDİ.`);
    setProcessingId(null);
    setTimeout(() => setActionSuccessMsg(''), 6000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', color: 'white' }}>
      
      {/* HEADER BANNER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)', padding: '22px 26px', borderRadius: '18px', border: '1px solid rgba(129, 140, 248, 0.3)', boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
        <div>
          <h2 style={{ fontSize: '1.45rem', fontWeight: '800', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck color="#a5b4fc" size={30} />
            👑 Süper Yönetici Üyelik Onay Paneli (Admin Gatekeeper)
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#c7d2fe', margin: '6px 0 0 0' }}>
            Sisteme Süper Yönetici olarak kayıt başvurusu yapan kişilerin Genel Sistem Yöneticisi (Admin) denetim ve aktivasyon ekranı.
          </p>
        </div>

        <button
          onClick={fetchPendingApplicants}
          style={{ padding: '10px 18px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)', color: 'white', fontWeight: '700', fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <RefreshCw size={16} /> Listeyi Yenile
        </button>
      </div>

      {/* ACTION SUCCESS ALERT */}
      {actionSuccessMsg && (
        <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', color: '#6ee7b7', padding: '14px 20px', borderRadius: '14px', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Check size={20} />
          {actionSuccessMsg}
        </div>
      )}

      {/* APPLICANTS LIST */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px', color: '#94a3b8' }}>
          Süper Yönetici başvuruları sorgulanıyor...
        </div>
      ) : pendingApplicants.length === 0 ? (
        <div style={{ background: 'rgba(30, 41, 59, 0.4)', padding: '50px 20px', borderRadius: '18px', textAlign: 'center', border: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.15)', padding: '18px', borderRadius: '50%', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
            <UserCheck size={38} color="#818cf8" />
          </div>
          <div style={{ fontSize: '1.15rem', fontWeight: '800', color: 'white' }}>Onay Bekleyen Süper Yönetici Başvurusu Yok</div>
          <div style={{ fontSize: '0.84rem', color: '#94a3b8', maxWidth: '440px' }}>
            Tüm Süper Yönetici kayıt başvuruları incelendi ve sonuçlandırıldı. Yeni bir yetkili başvurduğunda otomatik bu ekranda görüntülenecektir.
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '18px' }}>
          {pendingApplicants.map((applicant, idx) => (
            <div
              key={applicant.id || idx}
              style={{
                background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(15, 23, 42, 0.9) 100%)',
                borderRadius: '16px',
                border: '1px solid rgba(129, 140, 248, 0.3)',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
              }}
            >
              {/* CARD BADGE */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: '800', color: '#fbbf24', background: 'rgba(251, 191, 36, 0.15)', padding: '4px 12px', borderRadius: '8px', border: '1px solid rgba(251, 191, 36, 0.3)' }}>
                  ⏳ ADMİN ONAYI BEKLİYOR
                </span>
                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                  Talep: Süper Yönetici
                </span>
              </div>

              {/* USER INFO */}
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: 'white', margin: '0 0 4px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>👑</span>
                  {applicant.fullName || `${applicant.firstName || ''} ${applicant.lastName || ''}`}
                </h3>
                <p style={{ fontSize: '0.78rem', color: '#818cf8', margin: 0, fontWeight: '600' }}>
                  Tek ve Üst Yetkili Operasyon Yöneticisi Adayı
                </p>
              </div>

              {/* DETAILS */}
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.06)', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8rem', color: '#cbd5e1' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Mail size={15} color="#94a3b8" />
                  <span><b>E-posta:</b> {applicant.email}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Phone size={15} color="#94a3b8" />
                  <span><b>Telefon:</b> {applicant.phone || 'Girilmedi'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Calendar size={15} color="#94a3b8" />
                  <span><b>Başvuru Tarihi:</b> {applicant.createdAt ? new Date(applicant.createdAt).toLocaleString('tr-TR') : 'Şimdi'}</span>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                <button
                  onClick={() => handleReject(applicant)}
                  disabled={processingId === applicant.id}
                  style={{
                    flex: 1,
                    padding: '11px',
                    borderRadius: '10px',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    background: 'rgba(239, 68, 68, 0.15)',
                    color: '#f87171',
                    fontWeight: '700',
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <X size={16} /> Reddet
                </button>

                <button
                  onClick={() => handleApprove(applicant)}
                  disabled={processingId === applicant.id}
                  style={{
                    flex: 2,
                    padding: '11px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #4f46e5, #4338ca)',
                    color: 'white',
                    fontWeight: '800',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    boxShadow: '0 4px 14px rgba(79, 70, 229, 0.4)'
                  }}
                >
                  <Check size={16} /> ✅ Onayla ve Yetkilendir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
