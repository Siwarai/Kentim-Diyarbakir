import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Diyarbakır center
const DIYARBAKIR_CENTER = [37.9150, 40.2100];

// Demo points on the map
const DEMO_MARKERS = [
  { pos: [37.9152, 40.2014], label: 'Bağlar - Yol Hasarı', color: '#ef4444' },
  { pos: [37.9135, 40.2378], label: 'Sur İçi - Çevre', color: '#f97316' },
  { pos: [37.9360, 40.1780], label: 'Kayapınar - Su', color: '#3b82f6' },
  { pos: [37.9189, 40.2185], label: 'Yenişehir - Aydınlatma', color: '#a855f7' },
];

// ─────────────────────────────── Form States ────────────────────────────────
const ROLES = {
  citizen: { label: 'Vatandaş', icon: '👤', color: '#3b82f6', desc: 'Anlık kayıt, hemen giriş' },
  personnel: { label: 'Personel', icon: '👷', color: '#10b981', desc: 'Yönetici onayı gerekli' },
  manager: { label: 'Yönetici', icon: '🏛️', color: '#f59e0b', desc: 'Admin onayı gerekli' },
};

export default function LandingPage({ onLogin, onEnterAdmin }) {
  // ── Secret Tap ──
  const [tapCount, setTapCount] = useState(0);
  const [secretMode, setSecretMode] = useState('citizen'); // 'citizen' | 'staff' | 'admin'
  const tapTimerRef = useRef(null);

  // ── Panel Mode ──
  const [panelMode, setPanelMode] = useState('login'); // 'login' | 'register'
  const [selectedRole, setSelectedRole] = useState('citizen');
  const [showRoleSelect, setShowRoleSelect] = useState(false);

  // ── Login Form ──
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginRole, setLoginRole] = useState('citizen');

  // ── Register Form ──
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState('citizen');
  const [regDistrict, setRegDistrict] = useState('Bağlar');

  // ── UI State ──
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'success'|'error', text: '' }
  const [rippleActive, setRippleActive] = useState(false);

  const DISTRICTS = ['Sur', 'Bağlar', 'Kayapınar', 'Yenişehir', 'Bismil', 'Çınar', 'Çermik', 'Dicle', 'Ergani', 'Hani', 'Hazro', 'Kulp', 'Lice', 'Silvan'];

  // ── Secret tap handler ──
  const handleTitleTap = useCallback(() => {
    setRippleActive(true);
    setTimeout(() => setRippleActive(false), 600);

    const newCount = tapCount + 1;
    setTapCount(newCount);

    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);

    if (newCount >= 5) {
      setTapCount(0);
      setSecretMode('admin');
      setMessage({ type: 'success', text: '🔐 Gizli Admin Paneli Açılıyor...' });
      setTimeout(() => {
        onEnterAdmin();
      }, 1200);
      return;
    }

    if (newCount >= 3) {
      setSecretMode('staff');
      setLoginRole('personnel');
      setRegRole('personnel');
      setShowRoleSelect(true);
      setMessage({ type: 'success', text: `🔓 Yetkili Giriş Modu Aktif (${newCount}/5)` });
    } else {
      setMessage({ type: 'success', text: `Kentim Diyarbakır (${newCount}/5)` });
    }

    tapTimerRef.current = setTimeout(() => {
      setTapCount(0);
      if (newCount < 3) {
        setMessage(null);
      }
    }, 5000);
  }, [tapCount, onEnterAdmin]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    // Simulate API call
    await new Promise(r => setTimeout(r, 800));

    // Demo login
    const user = {
      id: 'user-' + Date.now(),
      email: loginEmail,
      role: loginRole,
      displayName: loginEmail.split('@')[0] || 'Vatandaş',
      publicDisplayName: loginEmail.slice(0, 1).toUpperCase() + '.' + (loginEmail.split('@')[0].slice(-1)).toUpperCase() + '.',
    };

    setLoading(false);
    onLogin(user);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    await new Promise(r => setTimeout(r, 1000));
    setLoading(false);

    if (regRole === 'citizen') {
      const user = {
        id: 'user-' + Date.now(),
        email: regEmail,
        role: 'citizen',
        displayName: regName,
        publicDisplayName: regName.slice(0, 1).toUpperCase() + '.',
        district: regDistrict,
      };
      setMessage({ type: 'success', text: '✅ Kayıt başarılı! Giriş yapılıyor...' });
      setTimeout(() => onLogin(user), 800);
    } else if (regRole === 'personnel') {
      setMessage({ type: 'success', text: '⏳ Kayıt alındı. Yönetici onayı bekleniyor, e-posta ile bildirileceksiniz.' });
    } else {
      setMessage({ type: 'success', text: '⏳ Kayıt alındı. Admin onayı bekleniyor, e-posta ile bildirileceksiniz.' });
    }
  };

  const availableLoginRoles = secretMode === 'staff' || secretMode === 'admin'
    ? [{ key: 'personnel', ...ROLES.personnel }, { key: 'manager', ...ROLES.manager }]
    : [{ key: 'citizen', ...ROLES.citizen }];

  const availableRegRoles = secretMode === 'staff' || secretMode === 'admin'
    ? [{ key: 'citizen', ...ROLES.citizen }, { key: 'personnel', ...ROLES.personnel }, { key: 'manager', ...ROLES.manager }]
    : [{ key: 'citizen', ...ROLES.citizen }];

  return (
    <div style={styles.root}>
      {/* ── Full-Screen Map Background ── */}
      <div style={styles.mapWrapper}>
        <MapContainer
          center={DIYARBAKIR_CENTER}
          zoom={13}
          zoomControl={false}
          scrollWheelZoom={false}
          dragging={false}
          doubleClickZoom={false}
          style={{ width: '100%', height: '100%' }}
          attributionControl={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution=""
          />
          {DEMO_MARKERS.map((m, i) => (
            <Circle
              key={i}
              center={m.pos}
              radius={300}
              pathOptions={{ color: m.color, fillColor: m.color, fillOpacity: 0.25, weight: 2 }}
            />
          ))}
        </MapContainer>
        {/* Dark overlay */}
        <div style={styles.mapOverlay} />
      </div>

      {/* ── Center Panel ── */}
      <div style={styles.centerWrapper}>

        {/* ── Logo / Title ── */}
        <div style={styles.logoArea} onClick={handleTitleTap} id="landing-logo-title">
          {/* Animated pulse ring */}
          <div style={{ ...styles.pulseRing, ...(rippleActive ? styles.pulseRingActive : {}) }} />
          <div style={styles.emblemCircle}>
            <img
              src="https://upload.wikimedia.org/wikipedia/tr/thumb/7/71/Diyarbak%C4%B1r_B%C3%BCy%C3%BCk%C5%9Fehir_Belediyesi_armas%C4%B1.svg/200px-Diyarbak%C4%B1r_B%C3%BCy%C3%BCk%C5%9Fehir_Belediyesi_armas%C4%B1.svg.png"
              alt="Diyarbakır Belediyesi"
              style={styles.emblemImg}
              onError={e => { e.target.style.display = 'none'; }}
            />
          </div>
          <div style={styles.titleGroup}>
            <span style={styles.titleMain}>KENTİM DİYARBAKIR</span>
            <span style={styles.titleSub}>Akıllı Kent Vatandaş Platformu</span>
          </div>
        </div>

        {/* Tap feedback message */}
        {message && (
          <div style={{ ...styles.tapMessage, ...(message.type === 'error' ? styles.tapMessageError : {}) }}>
            {message.text}
          </div>
        )}

        {/* ── Glass Card ── */}
        <div style={styles.card}>
          {/* Tab Switch */}
          <div style={styles.tabBar}>
            <button
              id="tab-login"
              style={{ ...styles.tab, ...(panelMode === 'login' ? styles.tabActive : {}) }}
              onClick={() => { setPanelMode('login'); setMessage(null); }}
            >
              Giriş Yap
            </button>
            <button
              id="tab-register"
              style={{ ...styles.tab, ...(panelMode === 'register' ? styles.tabActive : {}) }}
              onClick={() => { setPanelMode('register'); setMessage(null); }}
            >
              Üye Ol
            </button>
          </div>

          {/* ─── LOGIN FORM ─── */}
          {panelMode === 'login' && (
            <form onSubmit={handleLogin} style={styles.form}>
              <p style={styles.formDesc}>
                {secretMode === 'citizen'
                  ? "Kentim Diyarbakır'a hoş geldiniz."
                  : '🔐 Yetkili personel girişi aktif.'}
              </p>

              {/* Role selector - only shown in staff mode */}
              {secretMode !== 'citizen' && (
                <div style={styles.roleGrid}>
                  {availableLoginRoles.map(r => (
                    <button
                      key={r.key}
                      type="button"
                      id={`login-role-${r.key}`}
                      style={{ ...styles.roleBtn, ...(loginRole === r.key ? { ...styles.roleBtnActive, borderColor: r.color, boxShadow: `0 0 0 2px ${r.color}40` } : {}) }}
                      onClick={() => setLoginRole(r.key)}
                    >
                      <span style={styles.roleBtnIcon}>{r.icon}</span>
                      <span style={styles.roleBtnLabel}>{r.label}</span>
                    </button>
                  ))}
                </div>
              )}

              <div style={styles.fieldGroup}>
                <label style={styles.label}>E-posta Adresi</label>
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)}
                  placeholder="ornek@diyarbakir.bel.tr"
                  required
                  style={styles.input}
                  autoComplete="email"
                />
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Şifre</label>
                <input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={styles.input}
                  autoComplete="current-password"
                />
              </div>

              <button id="btn-login-submit" type="submit" style={styles.primaryBtn} disabled={loading}>
                {loading ? (
                  <span style={styles.spinner} />
                ) : (
                  <>{secretMode === 'citizen' ? '🏙️' : '🔐'} Giriş Yap</>
                )}
              </button>

              <p style={styles.switchHint}>
                Hesabın yok mu?{' '}
                <span style={styles.switchLink} onClick={() => setPanelMode('register')}>
                  Üye Ol
                </span>
              </p>
            </form>
          )}

          {/* ─── REGISTER FORM ─── */}
          {panelMode === 'register' && (
            <form onSubmit={handleRegister} style={styles.form}>
              <p style={styles.formDesc}>Yeni hesap oluşturun.</p>

              {/* Role selector */}
              <div style={styles.roleGrid}>
                {availableRegRoles.map(r => (
                  <button
                    key={r.key}
                    type="button"
                    id={`reg-role-${r.key}`}
                    style={{ ...styles.roleBtn, ...(regRole === r.key ? { ...styles.roleBtnActive, borderColor: r.color, boxShadow: `0 0 0 2px ${r.color}40` } : {}) }}
                    onClick={() => setRegRole(r.key)}
                  >
                    <span style={styles.roleBtnIcon}>{r.icon}</span>
                    <span style={styles.roleBtnLabel}>{r.label}</span>
                    <span style={styles.roleBtnDesc}>{r.desc}</span>
                  </button>
                ))}
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Ad Soyad</label>
                <input
                  id="reg-name"
                  type="text"
                  value={regName}
                  onChange={e => setRegName(e.target.value)}
                  placeholder="Ahmet Yılmaz"
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>E-posta</label>
                <input
                  id="reg-email"
                  type="email"
                  value={regEmail}
                  onChange={e => setRegEmail(e.target.value)}
                  placeholder="ornek@email.com"
                  required
                  style={styles.input}
                />
              </div>

              <div style={styles.fieldRow}>
                <div style={{ ...styles.fieldGroup, flex: 1 }}>
                  <label style={styles.label}>Telefon</label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={regPhone}
                    onChange={e => setRegPhone(e.target.value)}
                    placeholder="05xx xxx xx xx"
                    style={styles.input}
                  />
                </div>
                <div style={{ ...styles.fieldGroup, flex: 1 }}>
                  <label style={styles.label}>İlçe</label>
                  <select
                    id="reg-district"
                    value={regDistrict}
                    onChange={e => setRegDistrict(e.target.value)}
                    style={styles.select}
                  >
                    {DISTRICTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>

              <div style={styles.fieldGroup}>
                <label style={styles.label}>Şifre</label>
                <input
                  id="reg-password"
                  type="password"
                  value={regPassword}
                  onChange={e => setRegPassword(e.target.value)}
                  placeholder="En az 8 karakter"
                  required
                  minLength={8}
                  style={styles.input}
                />
              </div>

              {/* Approval notice */}
              {regRole !== 'citizen' && (
                <div style={styles.approvalNotice}>
                  {regRole === 'personnel'
                    ? '⏳ Personel kayıtları yönetici onayı gerektirmektedir.'
                    : '🏛️ Yönetici kayıtları admin onayı gerektirmektedir.'}
                </div>
              )}

              <button id="btn-register-submit" type="submit" style={styles.primaryBtn} disabled={loading}>
                {loading ? <span style={styles.spinner} /> : '✨ Üye Ol'}
              </button>

              <p style={styles.switchHint}>
                Zaten üye misin?{' '}
                <span style={styles.switchLink} onClick={() => setPanelMode('login')}>
                  Giriş Yap
                </span>
              </p>
            </form>
          )}
        </div>

        {/* Stats strip */}
        <div style={styles.statsStrip}>
          {[
            { label: 'Aktif Şikayet', value: '847', icon: '📍' },
            { label: 'Çözülen', value: '12.4K', icon: '✅' },
            { label: 'Kayıtlı Vatandaş', value: '94K', icon: '👥' },
          ].map((s, i) => (
            <div key={i} style={styles.statItem}>
              <span style={styles.statIcon}>{s.icon}</span>
              <span style={styles.statValue}>{s.value}</span>
              <span style={styles.statLabel}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulseRing {
          0%   { transform: scale(1);   opacity: 0.8; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes shimmer {
          0%   { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        input::placeholder { color: rgba(148,163,184,0.6); }
        input:focus, select:focus { outline: none; border-color: #3b82f6 !important; box-shadow: 0 0 0 3px rgba(59,130,246,0.15) !important; }
        button { cursor: pointer; font-family: inherit; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 2px; }
      `}</style>
    </div>
  );
}

// ─────────────────────────────── Styles ─────────────────────────────────────
const styles = {
  root: {
    position: 'relative',
    width: '100vw',
    height: '100vh',
    overflow: 'hidden',
    fontFamily: "'Inter', sans-serif",
    background: '#050a12',
  },
  mapWrapper: {
    position: 'absolute',
    inset: 0,
    zIndex: 0,
  },
  mapOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(135deg, rgba(5,10,18,0.72) 0%, rgba(10,20,40,0.60) 50%, rgba(5,10,18,0.75) 100%)',
    zIndex: 1,
  },
  centerWrapper: {
    position: 'absolute',
    inset: 0,
    zIndex: 10,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '16px',
    gap: '12px',
    animation: 'fadeSlideUp 0.7s ease',
    overflowY: 'auto',
  },
  logoArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    cursor: 'pointer',
    position: 'relative',
    padding: '10px 20px',
    borderRadius: '16px',
    transition: 'transform 0.15s ease',
    userSelect: 'none',
  },
  pulseRing: {
    position: 'absolute',
    inset: 0,
    borderRadius: '16px',
    border: '2px solid rgba(59,130,246,0)',
    pointerEvents: 'none',
    transition: 'all 0.1s',
  },
  pulseRingActive: {
    animation: 'pulseRing 0.6s ease-out forwards',
    border: '2px solid rgba(59,130,246,0.8)',
  },
  emblemCircle: {
    width: '52px',
    height: '52px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #1e3a5f 0%, #0f2440 100%)',
    border: '2px solid rgba(59,130,246,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
    boxShadow: '0 0 20px rgba(59,130,246,0.3)',
  },
  emblemImg: {
    width: '38px',
    height: '38px',
    objectFit: 'contain',
  },
  titleGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  titleMain: {
    fontSize: '26px',
    fontWeight: '900',
    letterSpacing: '0.05em',
    background: 'linear-gradient(90deg, #60a5fa 0%, #a78bfa 50%, #f472b6 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    lineHeight: 1.1,
    textShadow: 'none',
  },
  titleSub: {
    fontSize: '11px',
    fontWeight: '500',
    color: 'rgba(148,163,184,0.8)',
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
  },
  tapMessage: {
    padding: '8px 20px',
    borderRadius: '20px',
    background: 'rgba(59,130,246,0.15)',
    border: '1px solid rgba(59,130,246,0.3)',
    color: '#93c5fd',
    fontSize: '13px',
    fontWeight: '500',
    backdropFilter: 'blur(10px)',
    animation: 'fadeSlideUp 0.3s ease',
  },
  tapMessageError: {
    background: 'rgba(239,68,68,0.15)',
    border: '1px solid rgba(239,68,68,0.3)',
    color: '#fca5a5',
  },
  card: {
    width: '100%',
    maxWidth: '440px',
    background: 'rgba(15, 23, 42, 0.75)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '24px',
    padding: '0',
    overflow: 'hidden',
    boxShadow: '0 32px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05) inset',
  },
  tabBar: {
    display: 'flex',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
  },
  tab: {
    flex: 1,
    padding: '16px',
    background: 'transparent',
    border: 'none',
    color: 'rgba(148,163,184,0.7)',
    fontSize: '14px',
    fontWeight: '600',
    letterSpacing: '0.02em',
    transition: 'all 0.2s',
  },
  tabActive: {
    color: '#60a5fa',
    borderBottom: '2px solid #3b82f6',
    background: 'rgba(59,130,246,0.05)',
  },
  form: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  formDesc: {
    color: 'rgba(148,163,184,0.8)',
    fontSize: '13px',
    margin: 0,
    textAlign: 'center',
  },
  roleGrid: {
    display: 'flex',
    gap: '8px',
  },
  roleBtn: {
    flex: 1,
    padding: '10px 6px',
    borderRadius: '12px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '3px',
    transition: 'all 0.2s',
    color: 'white',
  },
  roleBtnActive: {
    background: 'rgba(59,130,246,0.08)',
  },
  roleBtnIcon: {
    fontSize: '20px',
  },
  roleBtnLabel: {
    fontSize: '11px',
    fontWeight: '600',
    color: 'rgba(226,232,240,0.9)',
  },
  roleBtnDesc: {
    fontSize: '9px',
    color: 'rgba(148,163,184,0.5)',
    textAlign: 'center',
    lineHeight: 1.2,
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  fieldRow: {
    display: 'flex',
    gap: '10px',
  },
  label: {
    fontSize: '12px',
    fontWeight: '600',
    color: 'rgba(148,163,184,0.8)',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
  },
  input: {
    padding: '11px 14px',
    borderRadius: '10px',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.08)',
    color: '#f1f5f9',
    fontSize: '14px',
    transition: 'all 0.2s',
    fontFamily: 'inherit',
    width: '100%',
  },
  select: {
    padding: '11px 14px',
    borderRadius: '10px',
    background: 'rgba(30,40,60,0.9)',
    border: '1px solid rgba(255,255,255,0.08)',
    color: '#f1f5f9',
    fontSize: '14px',
    fontFamily: 'inherit',
    width: '100%',
    cursor: 'pointer',
  },
  approvalNotice: {
    padding: '10px 14px',
    borderRadius: '10px',
    background: 'rgba(245,158,11,0.1)',
    border: '1px solid rgba(245,158,11,0.25)',
    color: '#fcd34d',
    fontSize: '12px',
    fontWeight: '500',
    lineHeight: 1.4,
  },
  primaryBtn: {
    padding: '13px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
    border: 'none',
    color: 'white',
    fontSize: '15px',
    fontWeight: '700',
    letterSpacing: '0.02em',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'all 0.2s',
    boxShadow: '0 4px 20px rgba(37,99,235,0.35)',
    marginTop: '4px',
  },
  spinner: {
    width: '18px',
    height: '18px',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: 'white',
    borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
    display: 'inline-block',
  },
  switchHint: {
    textAlign: 'center',
    color: 'rgba(148,163,184,0.6)',
    fontSize: '13px',
    margin: 0,
  },
  switchLink: {
    color: '#60a5fa',
    cursor: 'pointer',
    fontWeight: '600',
    textDecoration: 'underline',
    textUnderlineOffset: '2px',
  },
  statsStrip: {
    display: 'flex',
    gap: '24px',
    padding: '14px 28px',
    background: 'rgba(15,23,42,0.6)',
    backdropFilter: 'blur(12px)',
    borderRadius: '16px',
    border: '1px solid rgba(255,255,255,0.06)',
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px',
  },
  statIcon: {
    fontSize: '16px',
  },
  statValue: {
    fontSize: '18px',
    fontWeight: '800',
    color: '#f1f5f9',
    lineHeight: 1,
  },
  statLabel: {
    fontSize: '10px',
    color: 'rgba(148,163,184,0.6)',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
};
