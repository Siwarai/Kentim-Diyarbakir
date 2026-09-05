import React, { useState } from 'react';
import { User, Lock, Building2, Smartphone, ShieldCheck, ArrowRight, Check } from 'lucide-react';

export default function LoginModal({ isOpen, onClose, onLoginSuccess }) {
  const [roleTab, setRoleTab] = useState('CITIZEN'); // 'CITIZEN', 'STAFF', 'ADMIN'
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');

  if (!isOpen) return null;

  const handleLoginSubmit = (e) => {
    e.preventDefault();

    let userObj = {
      email: emailOrPhone,
      role: roleTab,
    };

    if (roleTab === 'CITIZEN') {
      userObj.name = 'Alişan Yatmaz';
      userObj.displayName = 'A.Y.';
      userObj.roleName = 'Vatandaş';
    } else if (roleTab === 'STAFF') {
      userObj.name = 'Ahmet Demir (Saha Sorumlusu)';
      userObj.displayName = 'A.D. (Fen İşleri)';
      userObj.department = 'Fen İşleri';
      userObj.roleName = 'Belediye Birim Personeli';
    } else {
      userObj.name = 'Mehmet Kaya (Sistem Yöneticisi)';
      userObj.displayName = 'M.K. (Admin)';
      userObj.roleName = 'Üst Yönetim / Sistem Yöneticisi';
    }

    onLoginSuccess(userObj);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '480px', padding: '28px', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', width: '56px', height: '56px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px auto', boxShadow: '0 8px 20px rgba(59, 130, 246, 0.4)' }}>
            <ShieldCheck size={32} color="white" />
          </div>
          <h3 style={{ fontSize: '1.3rem', fontWeight: '700', color: '#f8fafc' }}>
            KENTİM DİYARBAKIR PORTALI
          </h3>
          <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '4px' }}>
            Lütfen yetkili rolünüze göre giriş yapınız
          </p>
        </div>

        {/* Role Tab Selection */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', background: 'rgba(15, 23, 42, 0.8)', padding: '4px', borderRadius: '12px', marginBottom: '20px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <button
            type="button"
            onClick={() => setRoleTab('CITIZEN')}
            style={{
              background: roleTab === 'CITIZEN' ? '#3b82f6' : 'transparent',
              color: roleTab === 'CITIZEN' ? 'white' : '#94a3b8',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 4px',
              fontSize: '0.78rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Smartphone size={16} /> Vatandaş
          </button>

          <button
            type="button"
            onClick={() => setRoleTab('STAFF')}
            style={{
              background: roleTab === 'STAFF' ? '#3b82f6' : 'transparent',
              color: roleTab === 'STAFF' ? 'white' : '#94a3b8',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 4px',
              fontSize: '0.78rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Building2 size={16} /> Birim Personeli
          </button>

          <button
            type="button"
            onClick={() => setRoleTab('ADMIN')}
            style={{
              background: roleTab === 'ADMIN' ? '#3b82f6' : 'transparent',
              color: roleTab === 'ADMIN' ? 'white' : '#94a3b8',
              border: 'none',
              borderRadius: '8px',
              padding: '8px 4px',
              fontSize: '0.78rem',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <ShieldCheck size={16} /> Üst Yönetim
          </button>
        </div>

        <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="form-group">
            <label>
              {roleTab === 'CITIZEN' ? 'T.C. Kimlik / Telefon veya E-posta' : 'Kurumsal E-posta / Sicil No'}
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="form-control"
                placeholder={roleTab === 'CITIZEN' ? 'Örn: 12345678901' : 'Örn: ahmet.demir@diyarbakir.bel.tr'}
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                required
                style={{ paddingLeft: '38px' }}
              />
              <User size={18} color="#64748b" style={{ position: 'absolute', left: '12px', top: '12px' }} />
            </div>
          </div>

          <div className="form-group">
            <label>Parola</label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingLeft: '38px' }}
              />
              <Lock size={18} color="#64748b" style={{ position: 'absolute', left: '12px', top: '12px' }} />
            </div>
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: '8px' }}>
            Sisteme Giriş Yap
            <ArrowRight size={18} />
          </button>

          <button type="button" className="btn-secondary" onClick={onClose} style={{ width: '100%', justifyContent: 'center' }}>
            İptal
          </button>
        </form>
      </div>
    </div>
  );
}
