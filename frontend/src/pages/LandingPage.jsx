import React, { useState, useRef, useCallback, useEffect } from 'react';
import { MapContainer, TileLayer, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

/* ── Diyarbakır map center & points ── */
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
    desc: "Diyarbakır'ın tüm ilçelerinde aktif şikayetleri, saha ekiplerini ve resmi bildirimleri gerçek zamanlı harita üzerinden takip edin.",
    color: '#3b82f6',
    grad: 'linear-gradient(135deg, rgba(30,58,138,0.4) 0%, rgba(15,23,42,0.8) 100%)',
    border: 'rgba(59,130,246,0.3)',
    stat: '847 Aktif Nokta',
    badge: 'HARİTA',
  },
  {
    icon: '📸',
    title: 'Fotoğraflı Şikayet Bildir',
    desc: 'Yol çökmesi, çöp birikintisi, su sızıntısı gibi sorunları anında fotoğraflayıp iletin. Yapay zeka ilgili birime otomatik iletir.',
    color: '#10b981',
    grad: 'linear-gradient(135deg, rgba(6,78,59,0.4) 0%, rgba(15,23,42,0.8) 100%)',
    border: 'rgba(16,185,129,0.3)',
    stat: 'Ortalama 2.3 Gün Çözüm',
    badge: 'YAPAY ZEKA',
  },
  {
    icon: '⏳',
    title: 'Anlık Süreç Takibi',
    desc: 'Şikayetinizin inceleme, ekibe sevk ve çözüm aşamalarını adım adım izleyin. Ekip müdahale edince anında SMS/Push bildirimi alın.',
    color: '#f59e0b',
    grad: 'linear-gradient(135deg, rgba(120,53,15,0.4) 0%, rgba(15,23,42,0.8) 100%)',
    border: 'rgba(245,158,11,0.3)',
    stat: '%94 Memnuniyet',
    badge: 'CANLI BİLDİRİM',
  },
  {
    icon: '🗳️',
    title: 'Katılımcı Bütçe & Anketler',
    desc: "Şehrinizin geleceğinde söz sahibi olun. Mahallenize yapılacak park, kütüphane ve yol projelerine oylama ile yön verin.",
    color: '#a855f7',
    grad: 'linear-gradient(135deg, rgba(88,28,135,0.4) 0%, rgba(15,23,42,0.8) 100%)',
    border: 'rgba(168,85,247,0.3)',
    stat: '94.000+ Seçmen Vatandaş',
    badge: 'DEMOKRASİ',
  },
  {
    icon: '🤍',
    title: 'Sosyal Yardım Hizmetleri',
    desc: 'Gıda yardımı, evde yaşlı bakımı ve medikal destek taleplerinizi kişisel verileriniz tam koruma altındayken kolayca iletin.',
    color: '#ec4899',
    grad: 'linear-gradient(135deg, rgba(131,24,67,0.4) 0%, rgba(15,23,42,0.8) 100%)',
    border: 'rgba(236,72,153,0.3)',
    stat: '1.200+ Aktif Bakım',
    badge: 'SOSYAL DESTEK',
  },
  {
    icon: '📢',
    title: 'Resmi Duyuru & Afet Uyarıları',
    desc: 'DİSKİ planlı su kesintileri, ulaşım güncellemeleri ve AKOM anlık afet uyarılarını doğrudan telefonunuza alın.',
    color: '#06b6d4',
    grad: 'linear-gradient(135deg, rgba(22,78,99,0.4) 0%, rgba(15,23,42,0.8) 100%)',
    border: 'rgba(6,182,212,0.3)',
    stat: '7/24 Kesintisiz',
    badge: 'RESMİ BİLDİRİM',
  },
];

/* ── Artuklu Çift Başlı Kartal & Diyarbakır Surları SVG Amblemi ── */
function DiyarbakirEmblemSVG({ size = 46 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="artukluGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="35%" stopColor="#f59e0b" />
          <stop offset="75%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>

        <linearGradient id="surBlue" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>

        <linearGradient id="ringGlow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="50%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#f472b6" />
        </linearGradient>

        <filter id="dropGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000000" floodOpacity="0.6"/>
        </filter>
      </defs>

      {/* Dış Çerçeve & Çember */}
      <circle cx="50" cy="50" r="47" stroke="url(#ringGlow)" strokeWidth="2" fill="#0b1329" opacity="0.95" />
      <circle cx="50" cy="50" r="43" stroke="url(#artukluGold)" strokeWidth="1" strokeDasharray="4 2" fill="none" opacity="0.6" />

      {/* 🏰 Diyarbakır Surları Base */}
      <path
        d="M 18 78 L 18 65 L 23 65 L 23 69 L 28 69 L 28 65 L 33 65 L 33 69 L 38 69 L 38 65 L 43 65 L 43 69 L 48 69 L 48 65 L 52 65 L 52 69 L 57 69 L 57 65 L 62 65 L 62 69 L 67 69 L 67 65 L 72 65 L 72 69 L 77 69 L 77 65 L 82 65 L 82 78 Z"
        fill="url(#surBlue)"
        stroke="url(#artukluGold)"
        strokeWidth="0.8"
        filter="url(#dropGlow)"
      />
      {/* Surların Tarihi Kemerli Giriş Kapısı */}
      <path
        d="M 44 78 A 6 6 0 0 1 56 78 Z"
        fill="#030712"
        stroke="url(#artukluGold)"
        strokeWidth="1"
      />

      {/* 🦅 ÇİFT BAŞLI KARTAL (Artuklu Diyarbakır Sembolü) */}
      
      {/* Sol Kanat */}
      <path
        d="M 48 46 C 36 30 22 28 14 34 C 18 44 26 50 34 54 C 40 57 46 58 48 56 Z"
        fill="url(#artukluGold)"
        filter="url(#dropGlow)"
      />
      <path d="M 17 37 Q 28 44 38 50" stroke="#78350f" strokeWidth="1" fill="none" opacity="0.6"/>
      <path d="M 23 33 Q 32 40 42 46" stroke="#78350f" strokeWidth="1" fill="none" opacity="0.6"/>

      {/* Sağ Kanat */}
      <path
        d="M 52 46 C 64 30 78 28 86 34 C 82 44 74 50 66 54 C 60 57 54 58 52 56 Z"
        fill="url(#artukluGold)"
        filter="url(#dropGlow)"
      />
      <path d="M 83 37 Q 72 44 62 50" stroke="#78350f" strokeWidth="1" fill="none" opacity="0.6"/>
      <path d="M 77 33 Q 68 40 58 46" stroke="#78350f" strokeWidth="1" fill="none" opacity="0.6"/>

      {/* Gövde & Kuyruk */}
      <path
        d="M 46 45 C 44 52 44 60 50 64 C 56 60 56 52 54 45 Z"
        fill="url(#artukluGold)"
      />
      <path
        d="M 44 62 L 36 72 L 44 70 L 50 76 L 56 70 L 64 72 L 56 62 Z"
        fill="url(#artukluGold)"
        stroke="#78350f"
        strokeWidth="0.5"
      />

      {/* Sol Baş */}
      <path
        d="M 47 43 C 44 40 42 34 38 30 C 35 27 31 27 29 29 C 30 31 33 32 35 34 C 38 37 42 42 44 45 Z"
        fill="url(#artukluGold)"
      />
      <path d="M 29 29 Q 24 31 28 34 Z" fill="#fef08a"/>
      <path d="M 37 29 L 34 23 L 39 26 L 42 22 L 42 28 Z" fill="url(#artukluGold)"/>

      {/* Sağ Baş */}
      <path
        d="M 53 43 C 56 40 58 34 62 30 C 65 27 69 27 71 29 C 70 31 67 32 65 34 C 62 37 58 42 56 45 Z"
        fill="url(#artukluGold)"
      />
      <path d="M 71 29 Q 76 31 72 34 Z" fill="#fef08a"/>
      <path d="M 63 29 L 66 23 L 61 26 L 58 22 L 58 28 Z" fill="url(#artukluGold)"/>

      {/* Tac / Yıldız Motif */}
      <path
        d="M 50 14 L 52 19 L 57 19 L 53 22 L 55 27 L 50 24 L 45 27 L 47 22 L 43 19 L 48 19 Z"
        fill="url(#artukluGold)"
        filter="url(#dropGlow)"
      />
    </svg>
  );
}

const DISTRICTS = [
  'Sur', 'Bağlar', 'Kayapınar', 'Yenişehir', 'Bismil', 'Çınar',
  'Çermik', 'Dicle', 'Ergani', 'Hani', 'Hazro', 'Kulp', 'Lice', 'Silvan'
];

export default function LandingPage({ onLogin, onEnterAdmin }) {
  /* ── Secret modes ──
     'citizen'     : Default citizen login/register
     'staff'       : Personnel / Manager mode (unlocked via Logo tap)
     'adminPrompt' : Admin hidden login form (unlocked via Footer Secret tap)
  */
  const [secretMode, setSecretMode] = useState('citizen');

  /* ── Secret Tap Zone 1: Logo/Title (5 taps in 5s -> Staff mode) ── */
  const logoTapCount = useRef(0);
  const logoTapTimer = useRef(null);

  /* ── Secret Tap Zone 2: Footer Secret (5 taps in 5s -> Admin mode) ── */
  const adminTapCount = useRef(0);
  const adminTapTimer = useRef(null);

  /* ── Silent Logo Tap Handler (Zero visual feedback) ── */
  const handleLogoTap = useCallback(() => {
    logoTapCount.current += 1;
    if (logoTapTimer.current) clearTimeout(logoTapTimer.current);

    if (logoTapCount.current >= 5) {
      logoTapCount.current = 0;
      setSecretMode('staff');
      return;
    }

    logoTapTimer.current = setTimeout(() => {
      logoTapCount.current = 0;
    }, 5000);
  }, []);

  /* ── Silent Footer Secret Tap Handler (Zero visual feedback) ── */
  const handleFooterSecretTap = useCallback(() => {
    adminTapCount.current += 1;
    if (adminTapTimer.current) clearTimeout(adminTapTimer.current);

    if (adminTapCount.current >= 5) {
      adminTapCount.current = 0;
      setSecretMode('adminPrompt');
      return;
    }

    adminTapTimer.current = setTimeout(() => {
      adminTapCount.current = 0;
    }, 5000);
  }, []);

  /* ── Form States ── */
  const [panelMode, setPanelMode] = useState('login'); // 'login' | 'register'
  
  // Login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginRole, setLoginRole] = useState('citizen');
  const [loginError, setLoginError] = useState('');

  // Register
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regRole, setRegRole] = useState('citizen');
  const [regDistrict, setRegDistrict] = useState('Bağlar');

  // Admin Hidden Login
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  // UI state
  const [loading, setLoading] = useState(false);
  const [regSuccess, setRegSuccess] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);

  /* ────────── Handlers ────────── */

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setAdminError('');
    setAdminLoading(true);
    await new Promise(r => setTimeout(r, 600));
    setAdminLoading(false);

    if (adminEmail.trim() === 'admin@gmail.com' && adminPassword === '123456') {
      const adminUser = {
        id: 'admin-superuser-1',
        email: 'admin@gmail.com',
        role: 'admin',
        displayName: 'Sistem Yöneticisi',
        publicDisplayName: 'Admin',
      };
      localStorage.setItem('userObj', JSON.stringify(adminUser));
      onEnterAdmin(adminUser);
    } else {
      setAdminError('❌ Yetkisiz giriş! E-posta veya şifre hatalı.');
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    setLoading(false);

    const emailLower = loginEmail.trim().toLowerCase();

    // Check if email belongs to an administrative / super admin / staff account
    const isKnownAdminEmail = (
      emailLower === 'superyonetici21@gmail.com' ||
      emailLower === 'admin@gmail.com' ||
      emailLower === 'alisan@diyarbakir.bel.tr' ||
      emailLower === 'hasan@diyarbakir.bel.tr' ||
      emailLower === 'elif@diski.gov.tr'
    );

    const registeredUsers = JSON.parse(localStorage.getItem('dbb_registered_users') || '{}');
    const saved = registeredUsers[emailLower] || {};

    const isStaffAccount = isKnownAdminEmail || (
      saved.role === 'super_yonetici' ||
      saved.role === 'super_admin' ||
      saved.role === 'manager' ||
      saved.role === 'admin' ||
      saved.role === 'area_manager' ||
      saved.role === 'personnel'
    );

    // ⛔ GATEKEEPING RULE 1: If user is on Citizen Login Door (secretMode !== 'staff'), BLOCK staff accounts!
    if (secretMode !== 'staff' && isStaffAccount) {
      setLoginError(`⛔ Yetkisiz Giriş Kapısı! '${loginEmail}' bir Süper Yönetici veya Belediye Personeli hesabıdır. Vatandaş Giriş Paneli'nden giriş yapamazsınız. Lütfen aşağıdaki "🏛️ Belediye Yönetim Girişi" kapısını kullanınız.`);
      return;
    }

    // ⛔ GATEKEEPING RULE 2: If user is on Staff Login Door (secretMode === 'staff'), BLOCK regular citizen accounts!
    if (secretMode === 'staff' && !isStaffAccount) {
      setLoginError(`⛔ Yetkisiz Giriş Kapısı! '${loginEmail}' bir Vatandaş hesabıdır. Belediye Yönetim Paneli Girişi'nden giriş yapamazsınız. Lütfen "👥 Vatandaş Giriş Kapısı"nı kullanınız.`);
      return;
    }

    // ⏳ Approval Check for Super Admin registration
    const pendingList = JSON.parse(localStorage.getItem('dbb_pending_super_admins') || '[]');
    const isPending = pendingList.find(p => p.email.toLowerCase() === emailLower && p.status === 'PENDING_APPROVAL');
    if (isPending) {
      setLoginError('⏳ Süper Yönetici hesabınız henüz Genel Sistem Yöneticisi (Admin) tarafından onaylanmamıştır. Admin onayladıktan sonra giriş yapabilirsiniz.');
      return;
    }

    let fName = saved.firstName || '';
    let lName = saved.lastName || '';
    let fullName = saved.fullName || (fName ? `${fName} ${lName}` : '');

    if (!fullName) {
      if (emailLower.includes('superyonetici') || emailLower.includes('alisan')) {
        fName = 'Alişan';
        lName = 'Yatmaz';
        fullName = 'Alişan Yatmaz';
      } else {
        fullName = loginEmail.split('@')[0];
        fName = fullName;
      }
    }

    // Determine actual role
    let roleToSet = 'citizen';
    if (isStaffAccount) {
      if (emailLower === 'admin@gmail.com') roleToSet = 'admin';
      else if (emailLower === 'hasan@diyarbakir.bel.tr') roleToSet = 'area_manager';
      else if (saved.role) roleToSet = saved.role;
      else roleToSet = 'super_yonetici';
    }

    const user = {
      id: 'user-' + Date.now(),
      email: loginEmail,
      role: roleToSet,
      firstName: fName,
      lastName: lName,
      displayName: fullName,
      publicDisplayName: saved.publicDisplayName || (fName ? `${fName.charAt(0)}.${lName ? lName.charAt(0) + '.' : ''}` : 'A.Y.'),
    };

    localStorage.setItem('userObj', JSON.stringify(user));
    onLogin(user);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 600));
    setLoading(false);

    const parts = regName.trim().split(' ');
    const fName = parts[0] || 'Vatandaş';
    const lName = parts.slice(1).join(' ') || '';
    const fullName = regName.trim();
    const pubDisplay = (fName.charAt(0) + '.' + (lName ? lName.charAt(0) + '.' : '')).toUpperCase();

    const isSuperAdminReq = regRole === 'super_yonetici' || regRole === 'super_admin' || regRole === 'manager';

    // Call Backend API
    try {
      await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: fName,
          lastName: lName,
          email: regEmail,
          phone: regPhone,
          password: regPass,
          requestedRole: isSuperAdminReq ? 'super_yonetici' : 'citizen'
        })
      });
    } catch (e) {
      console.warn("Backend API register notice:", e);
    }

    // Persist registration in dbb_registered_users
    const registeredUsers = JSON.parse(localStorage.getItem('dbb_registered_users') || '{}');
    registeredUsers[regEmail.toLowerCase()] = {
      email: regEmail,
      firstName: fName,
      lastName: lName,
      fullName: fullName,
      publicDisplayName: pubDisplay,
      district: regDistrict,
      role: isSuperAdminReq ? 'super_yonetici' : regRole,
      status: isSuperAdminReq ? 'PENDING_APPROVAL' : 'ACTIVE'
    };
    localStorage.setItem('dbb_registered_users', JSON.stringify(registeredUsers));

    if (isSuperAdminReq) {
      const pendingList = JSON.parse(localStorage.getItem('dbb_pending_super_admins') || '[]');
      const applicant = {
        id: 'super-admin-req-' + Date.now(),
        email: regEmail.toLowerCase(),
        firstName: fName,
        lastName: lName,
        fullName: fullName,
        publicDisplayName: pubDisplay,
        phone: regPhone,
        requestedRole: 'super_yonetici',
        createdAt: new Date().toISOString(),
        status: 'PENDING_APPROVAL'
      };
      pendingList.push(applicant);
      localStorage.setItem('dbb_pending_super_admins', JSON.stringify(pendingList));

      setRegSuccess('⏳ Süper Yönetici kaydınız başarıyla oluşturuldu! Genel Sistem Yöneticisi (Admin) onayladıktan sonra hesabınıza giriş yapabilirsiniz.');
      return;
    }

    if (regRole === 'citizen') {
      const user = {
        id: 'user-' + Date.now(),
        email: regEmail,
        role: 'citizen',
        firstName: fName,
        lastName: lName,
        displayName: fullName,
        publicDisplayName: pubDisplay,
        district: regDistrict,
      };
      onLogin(user);
    } else if (regRole === 'personnel' || regRole === 'area_manager') {
      setRegSuccess('⏳ Alan Yöneticisi kaydınız oluşturuldu. Yönetici onayının ardından hesabınız aktifleştirilecektir.');
    } else {
      setRegSuccess('🏛️ Süper Yönetici kaydınız oluşturuldu. Genel Sistem Yöneticisi (Admin) onayının ardından erişim verilecektir.');
    }
  };

  return (
    <div style={styles.pageContainer}>

      {/* ════════════════════ HERO SECTION ════════════════════ */}
      <section style={styles.heroSection}>
        
        {/* Real Live Diyarbakır Map Background */}
        <div style={styles.mapContainer}>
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
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {DEMO_CIRCLES.map((c, i) => (
              <Circle
                key={i}
                center={c.pos}
                radius={c.r}
                pathOptions={{ color: c.color, fillColor: c.color, fillOpacity: 0.35, weight: 2.5 }}
              />
            ))}
          </MapContainer>

          {/* Dynamic dark gradient glass overlay */}
          <div style={styles.mapGlassOverlay} />
        </div>

        {/* Ambient lighting glows */}
        <div style={styles.glowOrbTopLeft} />
        <div style={styles.glowOrbBottomRight} />

        {/* Hero Interactive Content */}
        <div style={styles.heroContent}>
          
          {/* Logo & Title Zone (Zone 1: Silent 5 Taps for Staff mode) */}
          <div
            id="logo-title-zone"
            style={styles.logoHeader}
            onClick={handleLogoTap}
            title=""
          >
            <div style={styles.logoBadgeContainer}>
              <div style={styles.logoGlowRing} />
              <div style={styles.logoCircle}>
                <img src="/logo_surlar.jpg" alt="Diyarbakır Surları" style={styles.logoImage} />
              </div>
            </div>

            <div style={styles.headerTextGroup}>
              <div style={styles.mainTitle}>KENTİM DİYARBAKIR</div>
              <div style={styles.subTitle}>Diyarbakır Büyükşehir Belediyesi • Akıllı Kent Platformu</div>
            </div>
          </div>

          {/* Glass Login/Register Card */}
          <div style={styles.authCard}>

            {/* ── ADMIN HIDDEN LOGIN FORM ── */}
            {secretMode === 'adminPrompt' ? (
              <form onSubmit={handleAdminSubmit} style={styles.formContainer}>
                <div style={styles.adminHeaderBanner}>
                  <span style={{ fontSize: '20px' }}>🔐</span>
                  <div>
                    <div style={styles.adminBannerTitle}>Sistem Yöneticisi Paneli</div>
                    <div style={styles.adminBannerSub}>Yalnızca yetkili yönetici erişimi</div>
                  </div>
                </div>

                <div style={styles.fieldGroup}>
                  <label style={styles.inputLabel}>Admin E-posta</label>
                  <input
                    id="admin-email"
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="admin@gmail.com"
                    required
                    style={styles.inputField}
                  />
                </div>

                <div style={styles.fieldGroup}>
                  <label style={styles.inputLabel}>Şifre</label>
                  <input
                    id="admin-password"
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    style={styles.inputField}
                  />
                </div>

                {adminError && <div style={styles.errorAlert}>{adminError}</div>}

                <button
                  id="btn-admin-login"
                  type="submit"
                  disabled={adminLoading}
                  style={styles.adminSubmitBtn}
                >
                  {adminLoading ? <span style={styles.spinnerIcon} /> : '🔐 Yönetici Girişi Yap'}
                </button>

                <p
                  style={styles.backLink}
                  onClick={() => { setSecretMode('citizen'); setAdminError(''); }}
                >
                  ← Vatandaş moduna geri dön
                </p>
              </form>
            ) : (
              <>
                {/* ── Tabs (Giriş Yap / Üye Ol) ── */}
                <div style={styles.tabHeader}>
                  <button
                    id="tab-login"
                    style={{
                      ...styles.tabButton,
                      ...(panelMode === 'login' ? styles.tabButtonActive : {})
                    }}
                    onClick={() => { setPanelMode('login'); setRegSuccess(null); }}
                  >
                    Giriş Yap
                  </button>
                  <button
                    id="tab-register"
                    style={{
                      ...styles.tabButton,
                      ...(panelMode === 'register' ? styles.tabButtonActive : {})
                    }}
                    onClick={() => { setPanelMode('register'); setRegSuccess(null); }}
                  >
                    Üye Ol
                  </button>
                </div>

                {/* ── Unlocked Staff Role Indicator (if secretMode === 'staff') ── */}
                {secretMode === 'staff' && (
                  <div style={styles.staffUnlockedNotice}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '700', marginBottom: '8px' }}>
                      <span>🔓</span> Yetkili Kurumsal Giriş Modu
                    </div>
                    <div style={styles.roleSelectorGrid}>
                      <button
                        type="button"
                        id="role-personnel"
                        style={{
                          ...styles.roleChip,
                          ...(loginRole === 'area_manager' || loginRole === 'personnel' ? styles.roleChipActive : {})
                        }}
                        onClick={() => { setLoginRole('area_manager'); setRegRole('area_manager'); }}
                      >
                        <span>👷</span>
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontSize: '12px', fontWeight: '700' }}>Alan Yöneticisi</div>
                          <div style={{ fontSize: '10px', opacity: 0.7 }}>Saha Amiri</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        id="role-manager"
                        style={{
                          ...styles.roleChip,
                          ...(loginRole === 'super_yonetici' || loginRole === 'super_admin' || loginRole === 'manager' ? styles.roleChipActive : {})
                        }}
                        onClick={() => { setLoginRole('super_yonetici'); setRegRole('super_yonetici'); }}
                      >
                        <span>👑</span>
                        <div style={{ textAlign: 'left' }}>
                          <div style={{ fontSize: '12px', fontWeight: '700' }}>Süper Yönetici</div>
                          <div style={{ fontSize: '10px', opacity: 0.7 }}>Tek ve Üst Yetkili</div>
                        </div>
                      </button>
                    </div>
                  </div>
                )}

                {/* ── LOGIN FORM ── */}
                {panelMode === 'login' && (
                  <form onSubmit={handleLoginSubmit} style={styles.formContainer}>
                    <div style={styles.formGreeting}>
                      {secretMode === 'staff'
                        ? '👑 Süper Yönetici & Kurumsal Yönetim Girişi'
                        : "Diyarbakır'ın dijital hizmetlerine hızlıca erişin."}
                    </div>

                    {loginError && (
                      <div style={{
                        background: 'rgba(239, 68, 68, 0.18)',
                        border: '1px solid #ef4444',
                        color: '#f87171',
                        padding: '12px 14px',
                        borderRadius: '10px',
                        fontSize: '0.82rem',
                        fontWeight: '700',
                        lineHeight: '1.4',
                        marginBottom: '10px',
                        boxShadow: '0 4px 14px rgba(239, 68, 68, 0.3)'
                      }}>
                        {loginError}
                      </div>
                    )}

                    <div style={styles.fieldGroup}>
                      <label style={styles.inputLabel}>E-posta Adresi</label>
                      <input
                        id="login-email"
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="ornek@email.com"
                        required
                        style={styles.inputField}
                      />
                    </div>

                    <div style={styles.fieldGroup}>
                      <label style={styles.inputLabel}>Şifre</label>
                      <input
                        id="login-password"
                        type="password"
                        value={loginPass}
                        onChange={(e) => setLoginPass(e.target.value)}
                        placeholder="••••••••"
                        required
                        style={styles.inputField}
                      />
                    </div>

                    <button
                      id="btn-login"
                      type="submit"
                      disabled={loading}
                      style={{
                        ...styles.primarySubmitBtn,
                        background: secretMode === 'staff' ? 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)' : styles.primarySubmitBtn.background
                      }}
                    >
                      {loading ? <span style={styles.spinnerIcon} /> : (secretMode === 'staff' ? '🏛️ Yönetim Paneline Giriş Yap' : '🏙️ Uygulamaya Giriş Yap')}
                    </button>

                    {/* Door Switcher Option */}
                    <div style={{ margin: '10px 0 4px 0', textAlign: 'center' }}>
                      {secretMode !== 'staff' ? (
                        <button
                          type="button"
                          onClick={() => { setSecretMode('staff'); setLoginRole('super_yonetici'); setLoginError(''); }}
                          style={{
                            background: 'rgba(59, 130, 246, 0.12)',
                            border: '1px solid rgba(59, 130, 246, 0.35)',
                            color: '#60a5fa',
                            padding: '8px 14px',
                            borderRadius: '8px',
                            fontSize: '0.78rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          🏛️ Belediye Yönetim & Süper Yönetici Girişi'ne Geç →
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => { setSecretMode('citizen'); setLoginRole('citizen'); setLoginError(''); }}
                          style={{
                            background: 'rgba(16, 185, 129, 0.12)',
                            border: '1px solid rgba(16, 185, 129, 0.35)',
                            color: '#34d399',
                            padding: '8px 14px',
                            borderRadius: '8px',
                            fontSize: '0.78rem',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}
                        >
                          👥 Vatandaş Giriş Kapısı'na Geç →
                        </button>
                      )}
                    </div>

                    <p style={styles.switchPrompt}>
                      Hesabınız yok mu?{' '}
                      <span
                        style={styles.switchLink}
                        onClick={() => setPanelMode('register')}
                      >
                        Hemen Üye Olun
                      </span>
                    </p>
                  </form>
                )}

                {/* ── REGISTER FORM ── */}
                {panelMode === 'register' && (
                  <form onSubmit={handleRegisterSubmit} style={styles.formContainer}>
                    {regSuccess ? (
                      <div style={styles.successAlert}>{regSuccess}</div>
                    ) : (
                      <>
                        <div style={styles.fieldGroup}>
                          <label style={styles.inputLabel}>Ad Soyad</label>
                          <input
                            id="reg-name"
                            type="text"
                            value={regName}
                            onChange={(e) => setRegName(e.target.value)}
                            placeholder="Ahmet Yılmaz"
                            required
                            style={styles.inputField}
                          />
                        </div>

                        <div style={styles.fieldGroup}>
                          <label style={styles.inputLabel}>E-posta</label>
                          <input
                            id="reg-email"
                            type="email"
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            placeholder="ahmet@gmail.com"
                            required
                            style={styles.inputField}
                          />
                        </div>

                        <div style={styles.multiRow}>
                          <div style={{ ...styles.fieldGroup, flex: 1 }}>
                            <label style={styles.inputLabel}>Telefon</label>
                            <input
                              id="reg-phone"
                              type="tel"
                              value={regPhone}
                              onChange={(e) => setRegPhone(e.target.value)}
                              placeholder="05xx xxx xx xx"
                              style={styles.inputField}
                            />
                          </div>
                          <div style={{ ...styles.fieldGroup, flex: 1 }}>
                            <label style={styles.inputLabel}>İlçe</label>
                            <select
                              id="reg-district"
                              value={regDistrict}
                              onChange={(e) => setRegDistrict(e.target.value)}
                              style={styles.selectField}
                            >
                              {DISTRICTS.map((d) => (
                                <option key={d} value={d}>{d}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div style={styles.fieldGroup}>
                          <label style={styles.inputLabel}>Şifre</label>
                          <input
                            id="reg-pass"
                            type="password"
                            value={regPass}
                            onChange={(e) => setRegPass(e.target.value)}
                            placeholder="En az 8 karakter"
                            required
                            minLength={8}
                            style={styles.inputField}
                          />
                        </div>

                        {regRole !== 'citizen' && (
                          <div style={styles.approvalInfoBadge}>
                            {regRole === 'personnel'
                              ? '⏳ Kaydınız kurum yöneticisinin onayına sunulacaktır.'
                              : '🏛️ Kaydınız sistem yöneticisinin onayına sunulacaktır.'}
                          </div>
                        )}

                        <button
                          id="btn-register"
                          type="submit"
                          disabled={loading}
                          style={styles.secondarySubmitBtn}
                        >
                          {loading ? <span style={styles.spinnerIcon} /> : '✨ Kaydımı Tamamla'}
                        </button>

                        <p style={styles.switchPrompt}>
                          Zaten hesabınız var mı?{' '}
                          <span
                            style={styles.switchLink}
                            onClick={() => setPanelMode('login')}
                          >
                            Giriş Yapın
                          </span>
                        </p>
                      </>
                    )}
                  </form>
                )}
              </>
            )}
          </div>

          {/* Quick Metrics Bar */}
          <div style={styles.metricsBar}>
            {[
              { icon: '📍', val: '847', label: 'Aktif Bildirim' },
              { icon: '✅', val: '12.4K', label: 'Çözülen Şikayet' },
              { icon: '👥', val: '94K+', label: 'Kayıtlı Hemşehri' },
              { icon: '⚡', val: '2.3 gün', label: 'Ort. Çözüm Süresi' }
            ].map((m, idx) => (
              <div key={idx} style={styles.metricCard}>
                <span style={{ fontSize: '20px' }}>{m.icon}</span>
                <span style={styles.metricValue}>{m.val}</span>
                <span style={styles.metricLabel}>{m.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Floating Scroll Down Indicator */}
        <div
          style={styles.scrollDownIndicator}
          onClick={() => {
            const el = document.getElementById('features-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          <span>Keşfetmek İçin Kaydırın</span>
          <div style={styles.bounceArrow}>↓</div>
        </div>
      </section>

      {/* ════════════════════ FEATURES SECTION ════════════════════ */}
      <section id="features-section" style={styles.featuresSection}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionBadge}>🏛️ ŞEHİR HİZMETLERİ</span>
          <h2 style={styles.sectionTitle}>
            {"Diyarbakır'ı Birlikte Geleceğe Taşıyoruz"}
          </h2>
          <p style={styles.sectionSub}>
            {"Kentim Diyarbakır platformu ile şikayetlerinizi iletin, mahallenizin kararlarına katılın ve belediye hizmetlerinden anında faydalanın."}
          </p>
        </div>

        <div style={styles.featureGridContainer}>
          {FEATURES.map((item, idx) => (
            <div
              key={idx}
              id={`feature-card-${idx}`}
              style={{
                ...styles.featureCard,
                background: item.grad,
                borderColor: item.border,
                transform: hoveredCard === idx ? 'translateY(-10px) scale(1.02)' : 'translateY(0) scale(1)',
                boxShadow: hoveredCard === idx
                  ? `0 20px 40px rgba(0,0,0,0.6), 0 0 25px ${item.border}`
                  : '0 8px 24px rgba(0,0,0,0.4)',
              }}
              onMouseEnter={() => setHoveredCard(idx)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div style={styles.cardHeaderRow}>
                <div style={{ ...styles.cardIconBox, background: `${item.color}22`, border: `1px solid ${item.color}40` }}>
                  <span style={{ fontSize: '24px' }}>{item.icon}</span>
                </div>
                <span style={{ ...styles.cardTag, color: item.color, borderColor: `${item.color}40` }}>
                  {item.badge}
                </span>
              </div>

              <h3 style={styles.cardTitleText}>{item.title}</h3>
              <p style={styles.cardDescText}>{item.desc}</p>

              <div style={styles.cardFooterRow}>
                <span style={{ ...styles.cardStatText, color: item.color }}>{item.stat}</span>
                <span style={styles.cardArrowBtn}>→</span>
              </div>
            </div>
          ))}
        </div>

        {/* Dynamic CTA Banner */}
        <div style={styles.ctaBannerContainer}>
          <div style={styles.ctaBannerContent}>
            <h3 style={styles.ctaTitleText}>{"Şehriniz İçin Bir Adım Atın"}</h3>
            <p style={styles.ctaSubText}>
              {"Birkaç saniye içinde üye olun, çevrenizdeki aksaklıkları fotoğraflayıp iletin."}
            </p>
            <button
              id="cta-join-btn"
              style={styles.ctaActionButton}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              🚀 Hemen Kaydolun & Katılın
            </button>
          </div>
        </div>
      </section>

      {/* ════════════════════ FOOTER ════════════════════ */}
      <footer style={styles.footerContainer}>
        <div style={styles.footerInner}>
          <div style={styles.footerBrandGroup}>
            <span style={styles.footerBrandName}>KENTİM DİYARBAKIR</span>
            <span style={styles.footerBrandDesc}>
              Diyarbakır Büyükşehir Belediyesi Dijital Dönüşüm Portal
            </span>
          </div>

          <div style={styles.footerLinksGroup}>
            <span style={styles.footerLinkItem}>Gizlilik ve Güvenlik</span>
            <span style={styles.footerLinkItem}>Kullanım Koşulları</span>
            <span style={styles.footerLinkItem}>KVKK Aydınlatma Metni</span>
            <span style={styles.footerLinkItem}>İletişim & Destek</span>
          </div>

          {/* Zone 2: Silent Footer Secret Tap (5 taps in 5s -> Admin mode) */}
          <div
            id="footer-secret-zone"
            style={styles.footerCopyrightZone}
            onClick={handleFooterSecretTap}
            title=""
          >
            © 2026 Diyarbakır Büyükşehir Belediyesi. Tüm hakları saklıdır.
          </div>
        </div>
      </footer>

      {/* Embedded CSS Animations */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        body {
          font-family: 'Plus Jakarta Sans', sans-serif;
          background-color: #030712;
          color: #f3f4f6;
        }

        @keyframes pulseGlow {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 0.8; transform: scale(1.08); }
        }

        @keyframes bounceSoft {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(6px); }
        }

        @keyframes spinFast {
          to { transform: rotate(360deg); }
        }

        input::placeholder {
          color: rgba(156,163,175,0.5);
        }

        input:focus, select:focus {
          outline: none;
          border-color: #3b82f6 !important;
          box-shadow: 0 0 0 3px rgba(59,130,246,0.25) !important;
        }

        button {
          font-family: inherit;
          cursor: pointer;
        }

        .leaflet-container {
          filter: brightness(0.65) saturate(0.85) contrast(1.1);
        }

        ::-webkit-scrollbar {
          width: 6px;
        }
        ::-webkit-scrollbar-track {
          background: #030712;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(255,255,255,0.15);
          border-radius: 3px;
        }
      `}</style>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   STYLING SPECIFICATION (GLASSMORPHISM & MODERN DARK AESTHETIC)
   ───────────────────────────────────────────────────────────── */

const styles = {
  pageContainer: {
    width: '100%',
    minHeight: '100vh',
    backgroundColor: '#030712',
    color: '#f3f4f6',
    overflowX: 'hidden',
    position: 'relative',
  },

  /* Hero Section */
  heroSection: {
    position: 'relative',
    width: '100vw',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  mapContainer: {
    position: 'absolute',
    inset: 0,
    zIndex: 0,
  },
  mapGlassOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'radial-gradient(circle at 50% 50%, rgba(3,7,18,0.65) 0%, rgba(3,7,18,0.92) 80%)',
    backdropFilter: 'blur(3px)',
    zIndex: 1,
  },

  /* Glow Orbs */
  glowOrbTopLeft: {
    position: 'absolute',
    top: '-150px',
    left: '-150px',
    width: '500px',
    height: '500px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(59,130,246,0.25) 0%, transparent 70%)',
    zIndex: 2,
    pointerEvents: 'none',
    animation: 'pulseGlow 8s infinite ease-in-out',
  },
  glowOrbBottomRight: {
    position: 'absolute',
    bottom: '-150px',
    right: '-150px',
    width: '600px',
    height: '600px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(139,92,246,0.22) 0%, transparent 70%)',
    zIndex: 2,
    pointerEvents: 'none',
    animation: 'pulseGlow 10s infinite ease-in-out',
  },

  /* Hero Content */
  heroContent: {
    position: 'relative',
    zIndex: 10,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '20px',
    padding: '30px 16px 80px',
    maxWidth: '520px',
    width: '100%',
  },

  /* Zone 1: Silent Logo Header */
  logoHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    cursor: 'pointer',
    userSelect: 'none',
    padding: '8px 16px',
    borderRadius: '20px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.06)',
    backdropFilter: 'blur(10px)',
  },
  logoBadgeContainer: {
    position: 'relative',
    width: '64px',
    height: '64px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  logoGlowRing: {
    position: 'absolute',
    inset: -3,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #10b981, #3b82f6, #ef4444)',
    opacity: 0.8,
    filter: 'blur(5px)',
  },
  logoCircle: {
    position: 'relative',
    width: '100%',
    height: '100%',
    borderRadius: '50%',
    backgroundColor: '#ffffff',
    border: '2px solid rgba(255,255,255,0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    boxShadow: '0 0 20px rgba(16,185,129,0.5)',
    padding: '3px',
  },
  logoImage: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    borderRadius: '50%',
  },
  headerTextGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  mainTitle: {
    fontSize: '26px',
    fontWeight: '800',
    letterSpacing: '-0.02em',
    background: 'linear-gradient(90deg, #60a5fa 0%, #c084fc 50%, #f472b6 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    lineHeight: 1.1,
  },
  subTitle: {
    fontSize: '11px',
    fontWeight: '600',
    color: '#9ca3af',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    marginTop: '3px',
  },

  /* Auth Card */
  authCard: {
    width: '100%',
    background: 'rgba(15,23,42,0.78)',
    backdropFilter: 'blur(30px)',
    WebkitBackdropFilter: 'blur(30px)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '24px',
    overflow: 'hidden',
    boxShadow: '0 30px 60px rgba(0,0,0,0.6), 0 0 1px rgba(255,255,255,0.15) inset',
  },
  tabHeader: {
    display: 'flex',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
  },
  tabButton: {
    flex: 1,
    padding: '16px',
    background: 'transparent',
    border: 'none',
    color: '#9ca3af',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.2s ease',
  },
  tabButtonActive: {
    color: '#60a5fa',
    borderBottom: '2px solid #3b82f6',
    background: 'rgba(59,130,246,0.08)',
  },

  /* Staff Unlocked Banner */
  staffUnlockedNotice: {
    margin: '16px 20px 0',
    padding: '12px 14px',
    borderRadius: '14px',
    background: 'rgba(16,185,129,0.12)',
    border: '1px solid rgba(16,185,129,0.3)',
    color: '#34d399',
    fontSize: '12px',
  },
  roleSelectorGrid: {
    display: 'flex',
    gap: '10px',
    marginTop: '8px',
  },
  roleChip: {
    flex: 1,
    padding: '8px 10px',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.1)',
    background: 'rgba(255,255,255,0.04)',
    color: '#e5e7eb',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.2s',
  },
  roleChipActive: {
    borderColor: '#10b981',
    background: 'rgba(16,185,129,0.2)',
    color: '#ffffff',
  },

  /* Form Elements */
  formContainer: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  formGreeting: {
    fontSize: '13px',
    color: '#9ca3af',
    textAlign: 'center',
    marginBottom: '2px',
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
  },
  multiRow: {
    display: 'flex',
    gap: '12px',
  },
  inputLabel: {
    fontSize: '11px',
    fontWeight: '700',
    color: '#9ca3af',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
  inputField: {
    padding: '12px 14px',
    borderRadius: '12px',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.12)',
    color: '#ffffff',
    fontSize: '14px',
    transition: 'all 0.2s ease',
    width: '100%',
  },
  selectField: {
    padding: '12px 14px',
    borderRadius: '12px',
    background: '#0f172a',
    border: '1px solid rgba(255,255,255,0.12)',
    color: '#ffffff',
    fontSize: '14px',
    width: '100%',
    cursor: 'pointer',
  },

  /* Submit Buttons */
  primarySubmitBtn: {
    marginTop: '6px',
    padding: '14px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
    border: 'none',
    color: '#ffffff',
    fontSize: '15px',
    fontWeight: '700',
    boxShadow: '0 8px 25px rgba(37,99,235,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'transform 0.2s ease',
  },
  secondarySubmitBtn: {
    marginTop: '6px',
    padding: '14px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
    border: 'none',
    color: '#ffffff',
    fontSize: '15px',
    fontWeight: '700',
    boxShadow: '0 8px 25px rgba(5,150,105,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  adminSubmitBtn: {
    marginTop: '6px',
    padding: '14px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%)',
    border: 'none',
    color: '#ffffff',
    fontSize: '15px',
    fontWeight: '700',
    boxShadow: '0 8px 25px rgba(124,58,237,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },

  /* Alerts & Links */
  errorAlert: {
    padding: '10px 14px',
    borderRadius: '10px',
    background: 'rgba(239,68,68,0.15)',
    border: '1px solid rgba(239,68,68,0.3)',
    color: '#fca5a5',
    fontSize: '13px',
    fontWeight: '600',
  },
  successAlert: {
    padding: '16px',
    borderRadius: '12px',
    background: 'rgba(16,185,129,0.15)',
    border: '1px solid rgba(16,185,129,0.3)',
    color: '#6ee7b7',
    fontSize: '13px',
    fontWeight: '600',
    lineHeight: 1.5,
  },
  approvalInfoBadge: {
    padding: '10px 12px',
    borderRadius: '10px',
    background: 'rgba(245,158,11,0.12)',
    border: '1px solid rgba(245,158,11,0.25)',
    color: '#fcd34d',
    fontSize: '12px',
  },
  switchPrompt: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: '13px',
  },
  switchLink: {
    color: '#60a5fa',
    fontWeight: '700',
    cursor: 'pointer',
    textDecoration: 'underline',
    textUnderlineOffset: '2px',
  },
  backLink: {
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: '12px',
    cursor: 'pointer',
    marginTop: '2px',
  },
  spinnerIcon: {
    width: '18px',
    height: '18px',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#ffffff',
    borderRadius: '50%',
    animation: 'spinFast 0.7s linear infinite',
    display: 'inline-block',
  },

  /* Admin Header */
  adminHeaderBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    borderRadius: '14px',
    background: 'linear-gradient(135deg, rgba(124,58,237,0.2) 0%, rgba(76,29,149,0.2) 100%)',
    border: '1px solid rgba(124,58,237,0.4)',
  },
  adminBannerTitle: {
    fontSize: '14px',
    fontWeight: '800',
    color: '#c4b5fd',
  },
  adminBannerSub: {
    fontSize: '11px',
    color: '#a78bfa',
  },

  /* Metrics Bar */
  metricsBar: {
    width: '100%',
    display: 'flex',
    justifyContent: 'space-around',
    padding: '14px 16px',
    background: 'rgba(15,23,42,0.65)',
    backdropFilter: 'blur(16px)',
    borderRadius: '18px',
    border: '1px solid rgba(255,255,255,0.08)',
  },
  metricCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px',
  },
  metricValue: {
    fontSize: '16px',
    fontWeight: '800',
    color: '#f9fafb',
  },
  metricLabel: {
    fontSize: '10px',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },

  /* Scroll Down Indicator */
  scrollDownIndicator: {
    position: 'absolute',
    bottom: '24px',
    left: '50%',
    transform: 'translateX(-50%)',
    zIndex: 10,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    color: '#9ca3af',
    fontSize: '11px',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    cursor: 'pointer',
  },
  bounceArrow: {
    fontSize: '18px',
    color: '#60a5fa',
    animation: 'bounceSoft 1.8s infinite ease-in-out',
  },

  /* Features Section */
  featuresSection: {
    background: 'linear-gradient(180deg, #030712 0%, #0b1329 50%, #030712 100%)',
    padding: '100px 24px 80px',
    position: 'relative',
  },
  sectionHeader: {
    textAlign: 'center',
    maxWidth: '600px',
    margin: '0 auto 60px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
  },
  sectionBadge: {
    padding: '6px 16px',
    borderRadius: '20px',
    background: 'rgba(59,130,246,0.12)',
    border: '1px solid rgba(59,130,246,0.3)',
    color: '#60a5fa',
    fontSize: '12px',
    fontWeight: '700',
    letterSpacing: '0.05em',
  },
  sectionTitle: {
    fontSize: '34px',
    fontWeight: '800',
    background: 'linear-gradient(90deg, #ffffff 0%, #9ca3af 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    lineHeight: 1.2,
  },
  sectionSub: {
    fontSize: '15px',
    color: '#9ca3af',
    lineHeight: 1.6,
  },

  /* Feature Grid */
  featureGridContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '24px',
    maxWidth: '1140px',
    margin: '0 auto 70px',
  },
  featureCard: {
    borderRadius: '22px',
    padding: '30px',
    border: '1px solid rgba(255,255,255,0.08)',
    backdropFilter: 'blur(20px)',
    transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    minHeight: '260px',
  },
  cardHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '18px',
  },
  cardIconBox: {
    width: '48px',
    height: '48px',
    borderRadius: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTag: {
    fontSize: '10px',
    fontWeight: '700',
    padding: '4px 10px',
    borderRadius: '12px',
    border: '1px solid',
    letterSpacing: '0.05em',
  },
  cardTitleText: {
    fontSize: '20px',
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: '10px',
  },
  cardDescText: {
    fontSize: '14px',
    color: '#9ca3af',
    lineHeight: 1.6,
    marginBottom: '20px',
  },
  cardFooterRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px solid rgba(255,255,255,0.06)',
    paddingTop: '14px',
  },
  cardStatText: {
    fontSize: '12px',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  cardArrowBtn: {
    color: '#ffffff',
    fontSize: '18px',
    fontWeight: '700',
  },

  /* CTA Banner */
  ctaBannerContainer: {
    maxWidth: '1140px',
    margin: '0 auto',
  },
  ctaBannerContent: {
    borderRadius: '28px',
    background: 'linear-gradient(135deg, rgba(37,99,235,0.2) 0%, rgba(124,58,237,0.2) 100%)',
    border: '1px solid rgba(59,130,246,0.3)',
    padding: '50px 30px',
    textAlign: 'center',
    backdropFilter: 'blur(20px)',
  },
  ctaTitleText: {
    fontSize: '30px',
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: '12px',
  },
  ctaSubText: {
    fontSize: '15px',
    color: '#9ca3af',
    marginBottom: '28px',
  },
  ctaActionButton: {
    padding: '16px 36px',
    borderRadius: '16px',
    background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
    border: 'none',
    color: '#ffffff',
    fontSize: '16px',
    fontWeight: '700',
    boxShadow: '0 10px 30px rgba(37,99,235,0.5)',
    transition: 'transform 0.2s',
  },

  /* Footer */
  footerContainer: {
    borderTop: '1px solid rgba(255,255,255,0.08)',
    backgroundColor: '#030712',
    padding: '40px 24px',
  },
  footerInner: {
    maxWidth: '1140px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '20px',
    textAlign: 'center',
  },
  footerBrandGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  footerBrandName: {
    fontSize: '18px',
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: '0.05em',
  },
  footerBrandDesc: {
    fontSize: '12px',
    color: '#9ca3af',
  },
  footerLinksGroup: {
    display: 'flex',
    gap: '20px',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  footerLinkItem: {
    fontSize: '13px',
    color: '#9ca3af',
    cursor: 'pointer',
  },
  footerCopyrightZone: {
    fontSize: '12px',
    color: '#6b7280',
    cursor: 'pointer',
    userSelect: 'none',
    padding: '6px 12px',
    borderRadius: '8px',
    transition: 'color 0.2s',
  },
};
