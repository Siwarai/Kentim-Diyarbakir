import React, { useState, useRef, useCallback, useEffect } from 'react';
import { MapContainer, TileLayer, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

/* ── Diyarbakır center ── */
const DIYARBAKIR = [37.9150, 40.2100];

const DEMO_CIRCLES = [
  { pos: [37.9152, 40.2014], r: 350, color: '#ef4444', label: 'Bağlar Yol Hasarı' },
  { pos: [37.9135, 40.2378], r: 280, color: '#f97316', label: 'Sur Çevre' },
  { pos: [37.9360, 40.1780], r: 300, color: '#3b82f6', label: 'Kayapınar Su' },
  { pos: [37.9189, 40.2185], r: 250, color: '#a855f7', label: 'Yenişehir Altyapı' },
  { pos: [37.9080, 40.2250], r: 200, color: '#10b981', label: 'Sur Park' },
  { pos: [37.9420, 40.1900], r: 320, color: '#f59e0b', label: 'Kayapınar Zabıta' },
];

const FEATURES = [
  {
    icon: '🗺️',
    title: 'Canlı Şehir Haritası',
    desc: 'Diyarbakır\'ın tüm ilçelerinde aktif şikayetleri, saha ekiplerini ve resmi bildirimleri gerçek zamanlı takip edin.',
    color: '#3b82f6',
    grad: 'linear-gradient(135deg, #1e3a5f 0%, #0f2240 100%)',
    stat: '847 Aktif Nokta',
    img: '🏙️',
  },
  {
    icon: '📸',
    title: 'Fotoğraflı Şikayet Bildir',
    desc: 'Yol hasarı, çöp birikintisi, su sızıntısı gibi sorunları fotoğraf ve konum ile bildirin. Yapay zeka otomatik kategorilendirir.',
    color: '#10b981',
    grad: 'linear-gradient(135deg, #064e3b 0%, #022c22 100%)',
    stat: 'Ortalama 2.3 gün çözüm',
    img: '📷',
  },
  {
    icon: '⏳',
    title: 'Süreç & Durum Takibi',
    desc: 'Şikayetinizin adım adım ilerleyişini takip edin. Ekip müdahale ettiğinde anında SMS & push bildirimi alın.',
    color: '#f59e0b',
    grad: 'linear-gradient(135deg, #451a03 0%, #2c1000 100%)',
    stat: '%94 Memnuniyet Oranı',
    img: '✅',
  },
  {
    icon: '🗳️',
    title: 'Katılımcı Bütçe & Anketler',
    desc: 'Şehrinizin geleceğine oy verin. Hangi projenin hayata geçeceğini siz belirleyin.',
    color: '#a855f7',
    grad: 'linear-gradient(135deg, #3b0764 0%, #200040 100%)',
    stat: '94.000 Kayıtlı Vatandaş',
    img: '🏛️',
  },
  {
    icon: '🤍',
    title: 'Sosyal Yardım Başvurusu',
    desc: 'Gıda, yaşlı bakımı, engelli desteği gibi hassas başvuruları gizlilik içinde yapın. Bilgileriniz korunur.',
    color: '#f43f5e',
    grad: 'linear-gradient(135deg, #4c0519 0%, #2d000e 100%)',
    stat: '1.200+ Aktif Başvuru',
    img: '🫶',
  },
  {
    icon: '🔔',
    title: 'Resmi Duyurular',
    desc: 'DİSKİ su kesintileri, AKOM afet uyarıları ve belediye duyurularını SMS & push ile anında alın.',
    color: '#0ea5e9',
    grad: 'linear-gradient(135deg, #0c4a6e 0%, #052942 100%)',
    stat: '7/24 Anlık Bildirim',
    img: '📢',
  },
];

/* ─────────────────────────────────────────────────────────── */

export default function LandingPage({ onLogin, onEnterAdmin }) {
  /* ── Secret tap ── */
  const [tapCount, setTapCount]       = useState(0);
  const [secretMode, setSecretMode]   = useState('citizen'); // 'citizen' | 'staff' | 'adminPrompt'
  const tapTimer                       = useRef(null);
  const [ripple, setRipple]           = useState(false);

  /* ── Admin hidden login ── */
  const [adminEmail, setAdminEmail]       = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError]       = useState('');
  const [adminLoading, setAdminLoading]   = useState(false);

  /* ── Panel ── */
  const [panelMode, setPanelMode]     = useState('login'); // 'login' | 'register'
  const [loginEmail, setLoginEmail]   = useState('');
  const [loginPass, setLoginPass]     = useState('');
  const [loginRole, setLoginRole]     = useState('citizen');

  /* ── Register ── */
  const [regName, setRegName]         = useState('');
  const [regEmail, setRegEmail]       = useState('');
  const [regPass, setRegPass]         = useState('');
  const [regPhone, setRegPhone]       = useState('');
  const [regRole, setRegRole]         = useState('citizen');
  const [regDistrict, setRegDistrict] = useState('Bağlar');

  /* ── UI ── */
  const [loading, setLoading]         = useState(false);
  const [tapMsg, setTapMsg]           = useState(null);
  const [regSuccess, setRegSuccess]   = useState(null);

  /* ── Parallax hover on feature cards ── */
  const [hoveredCard, setHoveredCard] = useState(null);

  const DISTRICTS = ['Sur','Bağlar','Kayapınar','Yenişehir','Bismil','Çınar','Çermik','Dicle','Ergani','Hani','Hazro','Kulp','Lice','Silvan'];
  const STAFF_ROLES = [
    { key: 'personnel', icon: '👷', label: 'Personel', desc: 'Yönetici onayı gerekli', color: '#10b981' },
    { key: 'manager',   icon: '🏛️', label: 'Yönetici', desc: 'Admin onayı gerekli',   color: '#f59e0b' },
  ];

  /* ────────── Secret tap ────────── */
  const handleTitleTap = useCallback(() => {
    setRipple(true);
    setTimeout(() => setRipple(false), 600);

    const next = tapCount + 1;
    setTapCount(next);
    if (tapTimer.current) clearTimeout(tapTimer.current);

    if (next >= 5) {
      setTapCount(0);
      setSecretMode('adminPrompt');
      setTapMsg({ ok: true, text: '🔐 Sistem yöneticisi girişi aktif edildi.' });
      return;
    }
    if (next >= 3) {
      setSecretMode('staff');
      setTapMsg({ ok: true, text: `🔓 Yetkili giriş modu aktif (${next}/5 tıklama)` });
    } else {
      setTapMsg({ ok: true, text: `KENTİM DİYARBAKIR (${next}/5)` });
    }
    tapTimer.current = setTimeout(() => {
      setTapCount(0);
      setTapMsg(null);
    }, 5000);
  }, [tapCount]);

  /* ────────── Admin hidden login ────────── */
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAdminError('');
    setAdminLoading(true);
    await new Promise(r => setTimeout(r, 700));
    setAdminLoading(false);

    if (adminEmail === 'admin@gmail.com' && adminPassword === '123456') {
      const adminUser = {
        id: 'admin-superuser-1',
        email: 'admin@gmail.com',
        role: 'admin',
        displayName: 'Sistem Yöneticisi',
        publicDisplayName: 'Admin',
      };
      // Save to localStorage (simulates DB session)
      localStorage.setItem('userObj', JSON.stringify(adminUser));
      onEnterAdmin(adminUser);
    } else {
      setAdminError('❌ E-posta veya şifre hatalı.');
    }
  };

  /* ────────── Normal login ────────── */
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 700));
    setLoading(false);
    const user = {
      id: 'user-' + Date.now(),
      email: loginEmail,
      role: secretMode === 'staff' ? loginRole : 'citizen',
      displayName: loginEmail.split('@')[0],
      publicDisplayName: loginEmail.slice(0,1).toUpperCase() + '.',
    };
    onLogin(user);
  };

  /* ────────── Register ────────── */
  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 900));
    setLoading(false);
    if (regRole === 'citizen') {
      const user = {
        id: 'user-' + Date.now(),
        email: regEmail,
        role: 'citizen',
        displayName: regName,
        publicDisplayName: regName.slice(0,1).toUpperCase() + '.',
        district: regDistrict,
      };
      onLogin(user);
    } else if (regRole === 'personnel') {
      setRegSuccess('⏳ Personel kaydınız alındı. Yönetici onayı sonrası e-posta ile bildirileceksiniz.');
    } else {
      setRegSuccess('🏛️ Yönetici kaydınız alındı. Admin onayı sonrası e-posta ile bildirileceksiniz.');
    }
  };

  return (
    <div style={s.page}>
      {/* ══════════════════ HERO SECTION ══════════════════ */}
      <section style={s.hero}>
        {/* Full-screen real map */}
        <div style={s.mapWrap}>
          <MapContainer
            center={DIYARBAKIR}
            zoom={13}
            zoomControl={false}
            scrollWheelZoom={false}
            dragging={false}
            doubleClickZoom={false}
            attributionControl={false}
            style={{ width: '100%', height: '100%' }}
          >
            {/* OpenStreetMap — ücretsiz, API key yok */}
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {DEMO_CIRCLES.map((c, i) => (
              <Circle
                key={i}
                center={c.pos}
                radius={c.r}
                pathOptions={{ color: c.color, fillColor: c.color, fillOpacity: 0.3, weight: 2 }}
              />
            ))}
          </MapContainer>
          {/* Dark cinematic overlay */}
          <div style={s.mapOverlay} />
        </div>

        {/* ── Centered content ── */}
        <div style={s.heroContent}>
          {/* Logo + Title (secret tap) */}
          <div style={s.logoRow} id="landing-title" onClick={handleTitleTap}>
            <div style={{ ...s.logoRing, ...(ripple ? s.logoRingPulse : {}) }} />
            <div style={s.logoCircle}>
              <img
                src="https://upload.wikimedia.org/wikipedia/tr/thumb/7/71/Diyarbak%C4%B1r_B%C3%BCy%C3%BCk%C5%9Fehir_Belediyesi_armas%C4%B1.svg/200px-Diyarbak%C4%B1r_B%C3%BCy%C3%BCk%C5%9Fehir_Belediyesi_armas%C4%B1.svg.png"
                alt="DBB"
                style={s.logoImg}
                onError={e => { e.target.style.display='none'; }}
              />
            </div>
            <div>
              <div style={s.titleMain}>KENTİM DİYARBAKIR</div>
              <div style={s.titleSub}>Akıllı Kent Vatandaş Platformu</div>
            </div>
          </div>

          {/* Tap message */}
          {tapMsg && (
            <div style={s.tapMsg}>
              {tapMsg.text}
            </div>
          )}

          {/* ── Glass Card ── */}
          <div style={s.card}>

            {/* ── ADMIN HIDDEN LOGIN ── */}
            {secretMode === 'adminPrompt' ? (
              <form onSubmit={handleAdminLogin} style={s.form}>
                <div style={s.adminBadge}>🔐 Sistem Yöneticisi Girişi</div>
                <p style={s.formDesc}>Bu alan yetkisiz kişilerce kullanılamaz.</p>

                <div style={s.fg}>
                  <label style={s.label}>Admin E-posta</label>
                  <input
                    id="admin-email"
                    type="email"
                    value={adminEmail}
                    onChange={e => setAdminEmail(e.target.value)}
                    placeholder="admin@gmail.com"
                    required
                    style={s.input}
                  />
                </div>
                <div style={s.fg}>
                  <label style={s.label}>Şifre</label>
                  <input
                    id="admin-password"
                    type="password"
                    value={adminPassword}
                    onChange={e => setAdminPassword(e.target.value)}
                    placeholder="••••••"
                    required
                    style={s.input}
                  />
                </div>

                {adminError && <div style={s.errorBox}>{adminError}</div>}

                <button id="btn-admin-login" type="submit" disabled={adminLoading} style={{ ...s.btn, background: 'linear-gradient(135deg,#7c3aed,#4c1d95)' }}>
                  {adminLoading ? <span style={s.spinner}/> : '🔐 Admin Girişi'}
                </button>
                <p style={s.back} onClick={() => { setSecretMode('citizen'); setTapMsg(null); setTapCount(0); }}>
                  ← Vatandaş girişine dön
                </p>
              </form>
            ) : (
              <>
                {/* ── Tabs ── */}
                <div style={s.tabs}>
                  <button id="tab-login" style={{ ...s.tab, ...(panelMode==='login' ? s.tabA : {}) }} onClick={() => { setPanelMode('login'); setRegSuccess(null); }}>Giriş Yap</button>
                  <button id="tab-register" style={{ ...s.tab, ...(panelMode==='register' ? s.tabA : {}) }} onClick={() => { setPanelMode('register'); setRegSuccess(null); }}>Üye Ol</button>
                </div>

                {/* ── Staff role selector (3-tap mode) ── */}
                {secretMode === 'staff' && (
                  <div style={s.staffBanner}>
                    🔓 Yetkili personel girişi aktif. Rol seçin:
                    <div style={{ display:'flex', gap:'8px', marginTop:'8px' }}>
                      {STAFF_ROLES.map(r => (
                        <button
                          key={r.key}
                          type="button"
                          id={`staff-role-${r.key}`}
                          style={{ ...s.roleBtn, ...(loginRole===r.key ? { borderColor: r.color, background:`${r.color}22` } : {}) }}
                          onClick={() => { setLoginRole(r.key); setRegRole(r.key); }}
                        >
                          <span>{r.icon}</span>
                          <span style={s.roleLbl}>{r.label}</span>
                          <span style={s.roleDesc}>{r.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── LOGIN ── */}
                {panelMode === 'login' && (
                  <form onSubmit={handleLogin} style={s.form}>
                    <p style={s.formDesc}>Diyarbakır şehrine hoş geldiniz.</p>
                    <div style={s.fg}>
                      <label style={s.label}>E-posta Adresi</label>
                      <input id="login-email" type="email" value={loginEmail} onChange={e=>setLoginEmail(e.target.value)} placeholder="ornek@email.com" required style={s.input}/>
                    </div>
                    <div style={s.fg}>
                      <label style={s.label}>Şifre</label>
                      <input id="login-password" type="password" value={loginPass} onChange={e=>setLoginPass(e.target.value)} placeholder="••••••••" required style={s.input}/>
                    </div>
                    <button id="btn-login" type="submit" disabled={loading} style={s.btn}>
                      {loading ? <span style={s.spinner}/> : '🏙️ Giriş Yap'}
                    </button>
                    <p style={s.switchHint}>Hesabın yok mu? <span style={s.link} onClick={()=>setPanelMode('register')}>Üye Ol</span></p>
                  </form>
                )}

                {/* ── REGISTER ── */}
                {panelMode === 'register' && (
                  <form onSubmit={handleRegister} style={s.form}>
                    {regSuccess ? (
                      <div style={s.successBox}>{regSuccess}</div>
                    ) : (
                      <>
                        <div style={s.regRoleGrid}>
                          <button type="button" id="reg-role-citizen" style={{ ...s.regRoleBtn, ...(regRole==='citizen' ? { borderColor:'#3b82f6', background:'#3b82f622' } : {}) }} onClick={()=>setRegRole('citizen')}>
                            <span>👤</span><span style={s.roleLbl}>Vatandaş</span><span style={s.roleDesc}>Anlık kayıt</span>
                          </button>
                          {secretMode === 'staff' && STAFF_ROLES.map(r => (
                            <button key={r.key} type="button" id={`reg-role-${r.key}`} style={{ ...s.regRoleBtn, ...(regRole===r.key ? { borderColor:r.color, background:`${r.color}22` } : {}) }} onClick={()=>setRegRole(r.key)}>
                              <span>{r.icon}</span><span style={s.roleLbl}>{r.label}</span><span style={s.roleDesc}>{r.desc}</span>
                            </button>
                          ))}
                        </div>

                        <div style={s.fg}>
                          <label style={s.label}>Ad Soyad</label>
                          <input id="reg-name" type="text" value={regName} onChange={e=>setRegName(e.target.value)} placeholder="Ahmet Yılmaz" required style={s.input}/>
                        </div>
                        <div style={s.fg}>
                          <label style={s.label}>E-posta</label>
                          <input id="reg-email" type="email" value={regEmail} onChange={e=>setRegEmail(e.target.value)} placeholder="ornek@email.com" required style={s.input}/>
                        </div>
                        <div style={s.row}>
                          <div style={{ ...s.fg, flex:1 }}>
                            <label style={s.label}>Telefon</label>
                            <input id="reg-phone" type="tel" value={regPhone} onChange={e=>setRegPhone(e.target.value)} placeholder="05xx xxx xx xx" style={s.input}/>
                          </div>
                          <div style={{ ...s.fg, flex:1 }}>
                            <label style={s.label}>İlçe</label>
                            <select id="reg-district" value={regDistrict} onChange={e=>setRegDistrict(e.target.value)} style={s.select}>
                              {DISTRICTS.map(d=><option key={d}>{d}</option>)}
                            </select>
                          </div>
                        </div>
                        <div style={s.fg}>
                          <label style={s.label}>Şifre</label>
                          <input id="reg-pass" type="password" value={regPass} onChange={e=>setRegPass(e.target.value)} placeholder="En az 8 karakter" required minLength={8} style={s.input}/>
                        </div>

                        {regRole !== 'citizen' && (
                          <div style={s.approvalNote}>
                            {regRole==='personnel' ? '⏳ Personel kaydınız yönetici onayına gönderilecektir.' : '🏛️ Yönetici kaydınız admin onayına gönderilecektir.'}
                          </div>
                        )}

                        <button id="btn-register" type="submit" disabled={loading} style={{ ...s.btn, background:'linear-gradient(135deg,#059669,#065f46)' }}>
                          {loading ? <span style={s.spinner}/> : '✨ Üye Ol'}
                        </button>
                        <p style={s.switchHint}>Zaten üyesin? <span style={s.link} onClick={()=>setPanelMode('login')}>Giriş Yap</span></p>
                      </>
                    )}
                  </form>
                )}
              </>
            )}
          </div>

          {/* Stats strip */}
          <div style={s.stats}>
            {[['📍','847','Aktif Şikayet'],['✅','12.4K','Çözülen'],['👥','94K','Vatandaş'],['⚡','2.3 gün','Ort. Çözüm']].map(([ic,v,l],i)=>(
              <div key={i} style={s.statItem}>
                <span style={{fontSize:'18px'}}>{ic}</span>
                <span style={s.statVal}>{v}</span>
                <span style={s.statLbl}>{l}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={s.scrollHint}>
          <span>Daha fazlası için kaydırın</span>
          <div style={s.scrollArrow}>↓</div>
        </div>
      </section>

      {/* ══════════════════ FEATURES SECTION ══════════════════ */}
      <section style={s.features}>
        <div style={s.featureHeader}>
          <span style={s.featurePill}>🏙️ Özellikler</span>
          <h2 style={s.featureTitle}>Diyarbakır'ı Birlikte Yönetelim</h2>
          <p style={s.featureSubtitle}>Kentim Diyarbakır ile şehrin her köşesinde sesini duyur, problemleri çözdür, geleceği birlikte şekillendir.</p>
        </div>

        <div style={s.featureGrid}>
          {FEATURES.map((f, i) => (
            <div
              key={i}
              id={`feature-card-${i}`}
              style={{
                ...s.featureCard,
                background: f.grad,
                transform: hoveredCard === i ? 'translateY(-8px) scale(1.02)' : 'translateY(0) scale(1)',
                boxShadow: hoveredCard === i
                  ? `0 24px 48px rgba(0,0,0,0.5), 0 0 0 1px ${f.color}40`
                  : '0 8px 24px rgba(0,0,0,0.4)',
              }}
              onMouseEnter={() => setHoveredCard(i)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div style={s.fcTop}>
                <div style={{ ...s.fcIconWrap, background: `${f.color}22`, border: `1px solid ${f.color}40` }}>
                  <span style={s.fcIcon}>{f.icon}</span>
                </div>
                <div style={{ ...s.fcStat, color: f.color }}>{f.stat}</div>
              </div>
              <div style={s.fcEmoji}>{f.img}</div>
              <h3 style={s.fcTitle}>{f.title}</h3>
              <p style={s.fcDesc}>{f.desc}</p>
              <div style={{ ...s.fcDot, background: f.color }} />
            </div>
          ))}
        </div>

        {/* CTA */}
        <div style={s.cta}>
          <div style={s.ctaCard}>
            <h3 style={s.ctaTitle}>Hemen Başla</h3>
            <p style={s.ctaDesc}>Kayıt ol, şikayetini bildir ve Diyarbakır'ın geleceğine ortak ol.</p>
            <button
              id="cta-btn"
              style={s.ctaBtn}
              onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            >
              🚀 Üye Ol & Başla
            </button>
          </div>
        </div>
      </section>

      {/* ══════════════════ FOOTER ══════════════════ */}
      <footer style={s.footer}>
        <div style={s.footerInner}>
          <div style={s.footerBrand}>
            <span style={s.footerLogo}>KENTİM DİYARBAKIR</span>
            <span style={s.footerSub}>Diyarbakır Büyükşehir Belediyesi — Akıllı Kent Platformu</span>
          </div>
          <div style={s.footerLinks}>
            {['Gizlilik Politikası','Kullanım Şartları','İletişim','KVKK'].map(l => (
              <span key={l} style={s.footerLink}>{l}</span>
            ))}
          </div>
          <div style={s.footerCopy}>© 2026 Diyarbakır Büyükşehir Belediyesi. Tüm hakları saklıdır.</div>
        </div>
      </footer>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Inter', sans-serif; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse { 0% { transform:scale(1); opacity:0.8; } 100% { transform:scale(1.7); opacity:0; } }
        @keyframes spin { to { transform:rotate(360deg); } }
        @keyframes bounce { 0%,100% { transform:translateY(0); } 50% { transform:translateY(8px); } }
        @keyframes shimmer { 0% { background-position:-200% 0; } 100% { background-position:200% 0; } }
        input::placeholder { color: rgba(148,163,184,0.5); }
        input:focus, select:focus { outline:none; border-color:#3b82f6 !important; box-shadow:0 0 0 3px rgba(59,130,246,0.18) !important; }
        button { cursor:pointer; font-family:inherit; }
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-track { background:#090d16; }
        ::-webkit-scrollbar-thumb { background:rgba(255,255,255,0.12); border-radius:3px; }
        .leaflet-container { filter: brightness(0.7) saturate(0.8); }
      `}</style>
    </div>
  );
}

/* ──────────────────────── STYLES ──────────────────────── */
const s = {
  page: {
    fontFamily: "'Inter', sans-serif",
    background: '#050a12',
    color: '#f1f5f9',
    overflowX: 'hidden',
  },

  /* Hero */
  hero: {
    position: 'relative',
    width: '100vw',
    height: '100vh',
    minHeight: '600px',
    overflow: 'hidden',
  },
  mapWrap: {
    position: 'absolute',
    inset: 0,
    zIndex: 0,
  },
  mapOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(135deg, rgba(5,10,18,0.78) 0%, rgba(8,18,38,0.65) 50%, rgba(5,10,18,0.80) 100%)',
    zIndex: 1,
  },
  heroContent: {
    position: 'absolute',
    inset: 0,
    zIndex: 10,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px 16px 60px',
    gap: '14px',
    overflowY: 'auto',
    animation: 'fadeUp 0.7s ease',
  },

  /* Logo */
  logoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    cursor: 'pointer',
    position: 'relative',
    padding: '10px 20px',
    borderRadius: '16px',
    userSelect: 'none',
  },
  logoRing: {
    position: 'absolute',
    inset: 0,
    borderRadius: '16px',
    border: '2px solid transparent',
    pointerEvents: 'none',
  },
  logoRingPulse: {
    animation: 'pulse 0.6s ease-out forwards',
    border: '2px solid rgba(96,165,250,0.9)',
  },
  logoCircle: {
    width: '56px', height: '56px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg,#1e3a5f,#0f2440)',
    border: '2px solid rgba(59,130,246,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden', flexShrink: 0,
    boxShadow: '0 0 24px rgba(59,130,246,0.35)',
  },
  logoImg: { width: '40px', height: '40px', objectFit: 'contain' },
  titleMain: {
    fontSize: '28px', fontWeight: '900', letterSpacing: '0.05em',
    background: 'linear-gradient(90deg, #60a5fa 0%, #a78bfa 50%, #f472b6 100%)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
    lineHeight: 1.1,
  },
  titleSub: {
    fontSize: '11px', fontWeight: '500', color: 'rgba(148,163,184,0.75)',
    letterSpacing: '0.14em', textTransform: 'uppercase',
  },
  tapMsg: {
    padding: '7px 18px', borderRadius: '20px',
    background: 'rgba(59,130,246,0.18)', border: '1px solid rgba(59,130,246,0.35)',
    color: '#93c5fd', fontSize: '13px', fontWeight: '600',
    backdropFilter: 'blur(10px)',
  },

  /* Glass card */
  card: {
    width: '100%', maxWidth: '430px',
    background: 'rgba(13,20,38,0.80)',
    backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '24px', overflow: 'hidden',
    boxShadow: '0 32px 80px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.04) inset',
  },
  tabs: { display:'flex', borderBottom:'1px solid rgba(255,255,255,0.06)' },
  tab: {
    flex:1, padding:'15px', background:'transparent', border:'none',
    color:'rgba(148,163,184,0.6)', fontSize:'14px', fontWeight:'600',
    transition:'all 0.2s', letterSpacing:'0.02em',
  },
  tabA: { color:'#60a5fa', borderBottom:'2px solid #3b82f6', background:'rgba(59,130,246,0.06)' },

  staffBanner: {
    margin: '14px 20px 0', padding: '12px 14px',
    borderRadius: '12px',
    background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)',
    color: '#6ee7b7', fontSize: '12px', fontWeight: '600',
  },
  roleBtn: {
    flex:1, padding:'8px 6px', borderRadius:'10px', border:'1px solid rgba(255,255,255,0.1)',
    background:'rgba(255,255,255,0.03)', display:'flex', flexDirection:'column',
    alignItems:'center', gap:'3px', color:'white', transition:'all 0.2s', fontSize:'18px',
  },
  roleLbl: { fontSize:'11px', fontWeight:'600', color:'#e2e8f0' },
  roleDesc: { fontSize:'9px', color:'rgba(148,163,184,0.5)', textAlign:'center', lineHeight:1.2 },

  regRoleGrid: { display:'flex', gap:'8px' },
  regRoleBtn: {
    flex:1, padding:'10px 6px', borderRadius:'12px', border:'1px solid rgba(255,255,255,0.08)',
    background:'rgba(255,255,255,0.03)', display:'flex', flexDirection:'column',
    alignItems:'center', gap:'3px', color:'white', cursor:'pointer', transition:'all 0.2s', fontSize:'20px',
  },

  form: { padding:'20px 24px', display:'flex', flexDirection:'column', gap:'12px' },
  formDesc: { color:'rgba(148,163,184,0.75)', fontSize:'13px', textAlign:'center' },
  adminBadge: {
    padding:'8px 16px', borderRadius:'20px', textAlign:'center',
    background:'linear-gradient(135deg,#7c3aed22,#4c1d9522)',
    border:'1px solid rgba(124,58,237,0.4)', color:'#c4b5fd',
    fontSize:'13px', fontWeight:'700',
  },
  fg: { display:'flex', flexDirection:'column', gap:'5px' },
  row: { display:'flex', gap:'10px' },
  label: { fontSize:'11px', fontWeight:'700', color:'rgba(148,163,184,0.75)', letterSpacing:'0.05em', textTransform:'uppercase' },
  input: {
    padding:'11px 13px', borderRadius:'10px',
    background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.09)',
    color:'#f1f5f9', fontSize:'14px', transition:'all 0.2s', fontFamily:'inherit', width:'100%',
  },
  select: {
    padding:'11px 13px', borderRadius:'10px',
    background:'rgba(25,35,55,0.95)', border:'1px solid rgba(255,255,255,0.09)',
    color:'#f1f5f9', fontSize:'14px', fontFamily:'inherit', width:'100%', cursor:'pointer',
  },
  approvalNote: {
    padding:'10px 14px', borderRadius:'10px',
    background:'rgba(245,158,11,0.1)', border:'1px solid rgba(245,158,11,0.25)',
    color:'#fcd34d', fontSize:'12px', fontWeight:'500', lineHeight:1.4,
  },
  errorBox: {
    padding:'10px 14px', borderRadius:'10px',
    background:'rgba(239,68,68,0.12)', border:'1px solid rgba(239,68,68,0.3)',
    color:'#fca5a5', fontSize:'13px', fontWeight:'500',
  },
  successBox: {
    padding:'16px', borderRadius:'12px',
    background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.3)',
    color:'#6ee7b7', fontSize:'13px', fontWeight:'500', lineHeight:1.5,
  },
  btn: {
    padding:'13px', borderRadius:'12px',
    background:'linear-gradient(135deg,#2563eb,#7c3aed)',
    border:'none', color:'white', fontSize:'15px', fontWeight:'700',
    display:'flex', alignItems:'center', justifyContent:'center', gap:'8px',
    transition:'all 0.2s', boxShadow:'0 4px 20px rgba(37,99,235,0.35)', marginTop:'2px',
  },
  spinner: {
    width:'18px', height:'18px',
    border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'white',
    borderRadius:'50%', animation:'spin 0.7s linear infinite', display:'inline-block',
  },
  switchHint: { textAlign:'center', color:'rgba(148,163,184,0.55)', fontSize:'13px' },
  link: { color:'#60a5fa', cursor:'pointer', fontWeight:'600', textDecoration:'underline', textUnderlineOffset:'2px' },
  back: { textAlign:'center', color:'rgba(148,163,184,0.5)', fontSize:'12px', cursor:'pointer', marginTop:'-4px' },

  /* Stats */
  stats: {
    display:'flex', gap:'16px', padding:'12px 24px',
    background:'rgba(13,20,38,0.72)', backdropFilter:'blur(14px)',
    borderRadius:'16px', border:'1px solid rgba(255,255,255,0.07)',
    flexWrap:'wrap', justifyContent:'center',
  },
  statItem: { display:'flex', flexDirection:'column', alignItems:'center', gap:'2px', minWidth:'60px' },
  statVal: { fontSize:'18px', fontWeight:'800', color:'#f1f5f9', lineHeight:1 },
  statLbl: { fontSize:'10px', color:'rgba(148,163,184,0.6)', letterSpacing:'0.05em', textTransform:'uppercase', textAlign:'center' },

  /* Scroll hint */
  scrollHint: {
    position:'absolute', bottom:'20px', left:'50%', transform:'translateX(-50%)',
    zIndex:10, display:'flex', flexDirection:'column', alignItems:'center', gap:'4px',
    color:'rgba(148,163,184,0.6)', fontSize:'11px', letterSpacing:'0.08em', textTransform:'uppercase',
  },
  scrollArrow: { fontSize:'20px', animation:'bounce 1.8s ease-in-out infinite', color:'#60a5fa' },

  /* Features */
  features: {
    background: 'linear-gradient(180deg, #050a12 0%, #080f20 60%, #050a12 100%)',
    padding: '80px 24px 60px',
  },
  featureHeader: {
    textAlign: 'center', marginBottom: '48px',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px',
  },
  featurePill: {
    padding: '6px 18px', borderRadius: '20px',
    background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.3)',
    color: '#60a5fa', fontSize: '13px', fontWeight: '600',
  },
  featureTitle: {
    fontSize: '36px', fontWeight: '900',
    background: 'linear-gradient(90deg,#f1f5f9,#94a3b8)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
    maxWidth: '500px',
  },
  featureSubtitle: {
    color: 'rgba(148,163,184,0.7)', fontSize: '15px', lineHeight: 1.6,
    maxWidth: '500px',
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
    gap: '20px',
    maxWidth: '1100px',
    margin: '0 auto 60px',
  },
  featureCard: {
    borderRadius: '20px',
    padding: '28px',
    border: '1px solid rgba(255,255,255,0.06)',
    transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s ease',
    cursor: 'default',
    position: 'relative',
    overflow: 'hidden',
  },
  fcTop: { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'16px' },
  fcIconWrap: {
    width:'44px', height:'44px', borderRadius:'12px',
    display:'flex', alignItems:'center', justifyContent:'center',
  },
  fcIcon: { fontSize:'22px' },
  fcStat: { fontSize:'11px', fontWeight:'700', letterSpacing:'0.04em', textTransform:'uppercase' },
  fcEmoji: { fontSize:'40px', marginBottom:'12px', display:'block' },
  fcTitle: { fontSize:'18px', fontWeight:'800', color:'#f1f5f9', marginBottom:'8px' },
  fcDesc: { fontSize:'13px', color:'rgba(148,163,184,0.8)', lineHeight:1.6 },
  fcDot: {
    position:'absolute', bottom:'-30px', right:'-30px',
    width:'80px', height:'80px', borderRadius:'50%',
    opacity: 0.12,
  },

  /* CTA */
  cta: { maxWidth:'1100px', margin:'0 auto' },
  ctaCard: {
    borderRadius:'24px',
    background:'linear-gradient(135deg,rgba(37,99,235,0.15) 0%,rgba(124,58,237,0.15) 100%)',
    border:'1px solid rgba(59,130,246,0.2)',
    padding:'48px 36px', textAlign:'center',
    backdropFilter:'blur(10px)',
  },
  ctaTitle: { fontSize:'28px', fontWeight:'900', color:'#f1f5f9', marginBottom:'12px' },
  ctaDesc: { color:'rgba(148,163,184,0.7)', fontSize:'15px', lineHeight:1.5, marginBottom:'28px' },
  ctaBtn: {
    padding:'14px 36px', borderRadius:'14px',
    background:'linear-gradient(135deg,#2563eb,#7c3aed)',
    border:'none', color:'white', fontSize:'16px', fontWeight:'700',
    boxShadow:'0 8px 30px rgba(37,99,235,0.4)', transition:'all 0.2s',
    letterSpacing:'0.02em',
  },

  /* Footer */
  footer: {
    background:'#030609',
    borderTop:'1px solid rgba(255,255,255,0.06)',
    padding:'32px 24px',
  },
  footerInner: {
    maxWidth:'1100px', margin:'0 auto',
    display:'flex', flexDirection:'column', alignItems:'center', gap:'16px',
  },
  footerBrand: { display:'flex', flexDirection:'column', alignItems:'center', gap:'6px' },
  footerLogo: {
    fontSize:'18px', fontWeight:'900', letterSpacing:'0.08em',
    background:'linear-gradient(90deg,#60a5fa,#a78bfa)',
    WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text',
  },
  footerSub: { color:'rgba(148,163,184,0.5)', fontSize:'12px' },
  footerLinks: { display:'flex', gap:'20px', flexWrap:'wrap', justifyContent:'center' },
  footerLink: { color:'rgba(148,163,184,0.5)', fontSize:'12px', cursor:'pointer', transition:'color 0.2s' },
  footerCopy: { color:'rgba(100,116,139,0.5)', fontSize:'11px', letterSpacing:'0.04em' },
};
