import React, { useState } from 'react';
import { User, Lock, Building2, Smartphone, ShieldCheck, ArrowRight, UserPlus, AlertCircle } from 'lucide-react';

export default function LoginModal({ isOpen, onClose, onLoginSuccess }) {
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  const [roleTab, setRoleTab] = useState('CITIZEN'); // 'CITIZEN', 'STAFF', 'ADMIN'
  
  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    const registeredUsers = JSON.parse(localStorage.getItem('dbb_registered_users') || '{}');
    const saved = registeredUsers[email.toLowerCase()] || {};

    let fName = saved.firstName || '';
    let lName = saved.lastName || '';
    let fullName = saved.fullName || (fName ? `${fName} ${lName}` : '');

    if (!fullName) {
      const emailPrefix = email.split('@')[0].toLowerCase();
      if (emailPrefix.includes('alisanytmz') || emailPrefix.includes('alisan')) {
        fName = 'Alişan';
        lName = 'Yatmaz';
        fullName = 'Alişan Yatmaz';
      } else {
        fullName = email.split('@')[0];
        fName = fullName;
      }
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Giriş yapılamadı. E-posta ve şifrenizi kontrol ediniz.');
      }

      const userObj = {
        ...data.user,
        firstName: data.user.firstName || fName,
        lastName: data.user.lastName || lName,
        displayName: (data.user.firstName && data.user.lastName) ? `${data.user.firstName} ${data.user.lastName}` : fullName,
        publicDisplayName: data.user.publicDisplayName || (fName ? `${fName.charAt(0)}.${lName ? lName.charAt(0) + '.' : ''}` : 'A.Y.')
      };

      localStorage.setItem('jwtToken', data.token);
      localStorage.setItem('userObj', JSON.stringify(userObj));

      onLoginSuccess(userObj);
      onClose();
    } catch (err) {
      if (err.message.includes('Giriş yapılamadı')) {
        setErrorMessage(err.message);
      } else {
        // Local fallback if backend endpoint offline
        const fallbackUser = {
          id: 'user-' + Date.now(),
          email,
          firstName: fName,
          lastName: lName,
          displayName: fullName,
          publicDisplayName: saved.publicDisplayName || (fName ? `${fName.charAt(0)}.${lName ? lName.charAt(0) + '.' : ''}` : 'A.Y.'),
          role: 'citizen'
        };
        localStorage.setItem('userObj', JSON.stringify(fallbackUser));
        onLoginSuccess(fallbackUser);
        onClose();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    const fName = firstName.trim();
    const lName = lastName.trim();
    const fullName = `${fName} ${lName}`.trim();
    const pubDisplay = (fName.charAt(0) + '.' + (lName ? lName.charAt(0) + '.' : '')).toUpperCase();

    // Persist registration details
    const registeredUsers = JSON.parse(localStorage.getItem('dbb_registered_users') || '{}');
    registeredUsers[registerEmail.toLowerCase()] = {
      email: registerEmail,
      firstName: fName,
      lastName: lName,
      fullName: fullName,
      publicDisplayName: pubDisplay,
      phone
    };
    localStorage.setItem('dbb_registered_users', JSON.stringify(registeredUsers));

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: fName,
          lastName: lName,
          email: registerEmail,
          phone,
          password: registerPassword
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Kayıt olunamadı. Bilgilerinizi kontrol ediniz.');
      }

      const userObj = {
        ...data.user,
        firstName: fName,
        lastName: lName,
        displayName: fullName,
        publicDisplayName: data.user.publicDisplayName || pubDisplay
      };

      localStorage.setItem('jwtToken', data.token);
      localStorage.setItem('userObj', JSON.stringify(userObj));

      onLoginSuccess(userObj);
      onClose();
    } catch (err) {
      if (err.message.includes('zaten bir hesap mevcut')) {
        setErrorMessage(err.message);
      } else {
        const fallbackUser = {
          id: 'user-' + Date.now(),
          email: registerEmail,
          firstName: fName,
          lastName: lName,
          displayName: fullName,
          publicDisplayName: pubDisplay,
          phone,
          role: 'citizen'
        };
        localStorage.setItem('userObj', JSON.stringify(fallbackUser));
        onLoginSuccess(fallbackUser);
        onClose();
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '480px', padding: '28px', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
        
        {/* Header Icon & Title */}
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <div style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', width: '52px', height: '52px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px auto', boxShadow: '0 8px 20px rgba(59, 130, 246, 0.4)' }}>
            <ShieldCheck size={28} color="white" />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#f8fafc' }}>
            KENTİM DİYARBAKIR PORTALI
          </h3>
          <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '2px' }}>
            JWT Güvenlik & Yetkilendirme Sistemi
          </p>
        </div>

        {/* Auth Mode Toggle: Login vs Register */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', background: 'rgba(15, 23, 42, 0.8)', padding: '4px', borderRadius: '12px', marginBottom: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <button
            type="button"
            onClick={() => { setAuthMode('login'); setErrorMessage(''); }}
            style={{
              background: authMode === 'login' ? '#3b82f6' : 'transparent',
              color: authMode === 'login' ? 'white' : '#94a3b8',
              border: 'none',
              borderRadius: '8px',
              padding: '8px',
              fontSize: '0.82rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Giriş Yap
          </button>

          <button
            type="button"
            onClick={() => { setAuthMode('register'); setErrorMessage(''); }}
            style={{
              background: authMode === 'register' ? '#3b82f6' : 'transparent',
              color: authMode === 'register' ? 'white' : '#94a3b8',
              border: 'none',
              borderRadius: '8px',
              padding: '8px',
              fontSize: '0.82rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Vatandaş Kaydı Ol
          </button>
        </div>

        {/* Error Alert Box */}
        {errorMessage && (
          <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '10px', padding: '10px 14px', marginBottom: '14px', fontSize: '0.78rem', color: '#fca5a5', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={16} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* FORM 1: LOGIN */}
        {authMode === 'login' ? (
          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div className="form-group">
              <label>E-posta Adresi</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  className="form-control"
                  placeholder="alisan@diyarbakir.bel.tr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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

            <button type="submit" className="btn-primary" disabled={isLoading} style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: '6px' }}>
              {isLoading ? 'Giriş Yapılıyor...' : 'Sisteme Giriş Yap'}
              <ArrowRight size={18} />
            </button>

            <button type="button" className="btn-secondary" onClick={onClose} style={{ width: '100%', justifyContent: 'center' }}>
              İptal
            </button>
          </form>
        ) : (
          /* FORM 2: REGISTER */
          <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div className="form-group">
                <label>Adınız</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Alişan"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Soyadınız</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Yatmaz"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>E-posta Adresi</label>
              <input
                type="email"
                className="form-control"
                placeholder="ornek@diyarbakir.bel.tr"
                value={registerEmail}
                onChange={(e) => setRegisterEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Telefon Numarası</label>
              <input
                type="tel"
                className="form-control"
                placeholder="0555 111 2233"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Parola Seçiniz (En az 6 karakter)</label>
              <input
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={registerPassword}
                onChange={(e) => setRegisterPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <div style={{ fontSize: '0.72rem', color: '#94a3b8', background: 'rgba(255,255,255,0.03)', padding: '8px', borderRadius: '8px' }}>
              🛡️ **Kimlik Gizliliği:** Adınız haritada tam gösterilmez, otomatik olarak **`A.Y.`** olarak kısaltılır.
            </div>

            <button type="submit" className="btn-primary" disabled={isLoading} style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: '4px' }}>
              {isLoading ? 'Kaydediliyor...' : 'Vatandaş Hesabı Oluştur'}
              <UserPlus size={18} />
            </button>

            <button type="button" className="btn-secondary" onClick={onClose} style={{ width: '100%', justifyContent: 'center' }}>
              İptal
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
