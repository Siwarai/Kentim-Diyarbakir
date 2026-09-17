import React, { useState } from 'react';
import { Settings, Shield, User, Lock, Bell, Server, FileText, CheckCircle, AlertTriangle, RefreshCw, Key, ToggleLeft, ToggleRight, Eye, EyeOff } from 'lucide-react';

export default function SystemSettingsView({ currentUser }) {
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'roles' | 'parameters' | 'logs' | 'notifications'
  
  // Profile Form State
  const [profileName, setProfileName] = useState(currentUser?.publicDisplayName || currentUser?.firstName || 'Alişan Yatmaz');
  const [profileEmail, setProfileEmail] = useState(currentUser?.email || 'alisan@diyarbakir.bel.tr');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [twoFactorAuth, setTwoFactorAuth] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);

  // Platform Parameters State
  const [mapExpiryDays, setMapExpiryDays] = useState(8);
  const [duplicateDistanceMeters, setDuplicateDistanceMeters] = useState(100);
  const [aiConfidenceThreshold, setAiConfidenceThreshold] = useState(90);
  const [autoArchiveInterval, setAutoArchiveInterval] = useState('HOURLY');
  const [paramSaveSuccess, setParamSaveSuccess] = useState(false);

  // Role Permissions Matrix State
  const [rolePermissions, setRolePermissions] = useState({
    super_admin: { massDispatch: true, deleteReports: true, restoreArchive: true, publishNotice: true, openPolls: true, manageRoles: true },
    area_manager: { massDispatch: true, deleteReports: false, restoreArchive: true, publishNotice: true, openPolls: false, manageRoles: false },
    personnel: { massDispatch: false, deleteReports: false, restoreArchive: false, publishNotice: false, openPolls: false, manageRoles: false },
    citizen: { massDispatch: false, deleteReports: false, restoreArchive: false, publishNotice: false, openPolls: false, manageRoles: false }
  });

  // Simulated System Audit Logs
  const [auditLogs, setAuditLogs] = useState([
    { id: 'log-1', timestamp: '2026-09-17 16:04:12', user: 'alisan@diyarbakir.bel.tr', role: 'Süper Yönetici', action: 'SYSTEM_CONFIG_UPDATE', details: 'Harita yayın zaman aşımı süresi 8 güne güncellendi.', ip: '195.175.21.4' },
    { id: 'log-2', timestamp: '2026-09-17 15:45:00', user: 'hasan@diyarbakir.bel.tr', role: 'Alan Yöneticisi (Fen İşleri)', action: 'STATUS_RESOLVE', details: 'REPORT-104 (Sur Asfalt Hasarı) çözüldü olarak işaretlendi.', ip: '195.175.21.12' },
    { id: 'log-3', timestamp: '2026-09-17 14:30:22', user: 'elif@diski.gov.tr', role: 'Alan Yöneticisi (DİSKİ)', action: 'TEAM_ASSIGNMENT', details: 'DISKI-EKIP-04 su şebeke ekibi Sur İçi bildirimine atandı.', ip: '195.175.28.9' },
    { id: 'log-4', timestamp: '2026-09-17 12:10:05', user: 'SYSTEM_SCHEDULER', role: 'SYSTEM', action: 'AUTO_ARCHIVE_RUN', details: 'Otomatik zaman aşımı taraması çalıştırıldı. 2 bildirim arşive devredildi.', ip: '127.0.0.1' },
    { id: 'log-5', timestamp: '2026-09-17 10:00:00', user: 'alisan@diyarbakir.bel.tr', role: 'Süper Yönetici', action: 'SUPER_ADMIN_LOGIN', details: 'Süper Yönetici başarılı giriş yaptı.', ip: '195.175.21.4' }
  ]);

  const handleProfileSave = (e) => {
    e.preventDefault();
    setProfileSaveSuccess(true);
    setTimeout(() => setProfileSaveSuccess(false), 4000);
  };

  const handleParamSave = (e) => {
    e.preventDefault();
    setParamSaveSuccess(true);
    setTimeout(() => setParamSaveSuccess(false), 4000);
  };

  const togglePermission = (role, key) => {
    setRolePermissions(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [key]: !prev[role][key]
      }
    }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* HEADER BANNER */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        border: '1px solid rgba(59, 130, 246, 0.3)',
        borderRadius: '18px',
        padding: '22px 26px',
        display: 'flex',
        justify: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '14px',
        boxShadow: '0 12px 32px rgba(0, 0, 0, 0.4)'
      }}>
        <div>
          <div style={{ fontSize: '0.78rem', fontWeight: '800', color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Settings size={16} /> DİYARBAKIR BB • SİSTEM VE ROL AYARLARI MERKEZİ
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: '800', color: 'white', margin: '4px 0 2px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
            ⚙️ Sistem Yapılandırma, Profil ve Yetki Yönetimi
          </h2>
          <p style={{ fontSize: '0.82rem', color: '#cbd5e1', margin: 0 }}>
            Süper Yönetici profil bilgilerinizi güncelleyin, rol bazlı yetki matrisini yönetin, 8 günlük zaman aşımı ve AI parametrelerini ayarlayın.
          </p>
        </div>

        {/* TABS SELECTOR BUTTONS */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', background: 'rgba(15, 23, 42, 0.8)', padding: '6px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
          {[
            { id: 'profile', label: '👤 Profil & Şifre', icon: User },
            { id: 'roles', label: '🛡️ Rol & Yetki Matrisi', icon: Shield },
            { id: 'parameters', label: '⚙️ Platform Parametreleri', icon: Settings },
            { id: 'logs', label: '📜 Sistem Logları', icon: FileText },
            { id: 'notifications', label: '🔔 Bildirim Ayarları', icon: Bell }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  border: 'none',
                  cursor: 'pointer',
                  background: isActive ? '#3b82f6' : 'transparent',
                  color: isActive ? 'white' : '#94a3b8',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.2s ease'
                }}
              >
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: PROFİL VE ŞİFRE GÜNCELLEME */}
      {activeTab === 'profile' && (
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <User color="#3b82f6" size={20} /> Süper Yönetici Profil ve Şifre Güncelleme
          </h3>

          {profileSaveSuccess && (
            <div style={{ background: 'rgba(16, 185, 129, 0.2)', border: '1px solid #10b981', color: '#34d399', padding: '12px 16px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle size={18} /> Profil ve güvenlik tercihleri başarıyla güncellendi!
            </div>
          )}

          <form onSubmit={handleProfileSave} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            <div className="glass-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: '700', color: '#60a5fa', margin: 0 }}>👤 Kimlik & Profil Bilgileri</h4>
              
              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Kamuoyunda Görünen Unvan / Ad Soyad:</label>
                <input
                  type="text"
                  className="form-control"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Yönetici E-Posta Adresi:</label>
                <input
                  type="email"
                  className="form-control"
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                />
              </div>

              <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(59, 130, 246, 0.2)', fontSize: '0.78rem', color: '#93c5fd' }}>
                👑 <strong>Mevcut Rol:</strong> Süper Yönetici (Tek ve En Üst Yetkili - Diyarbakır BB)
              </div>
            </div>

            <div className="glass-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: '700', color: '#60a5fa', margin: 0 }}>🔑 Güvenlik & Şifre İşlemleri</h4>
              
              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Mevcut Şifre:</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Yeni Şifre:</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-control"
                    placeholder="En az 8 karakter, harf ve rakam"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white', paddingRight: '40px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: '700', color: 'white' }}>İki Faktörlü Doğrulama (2FA)</div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Girişte SMS / Authenticator doğrulaması iste</div>
                </div>
                <button
                  type="button"
                  onClick={() => setTwoFactorAuth(!twoFactorAuth)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: twoFactorAuth ? '#10b981' : '#64748b' }}
                >
                  {twoFactorAuth ? <ToggleRight size={32} /> : <ToggleLeft size={32} />}
                </button>
              </div>

              <button className="btn-primary" type="submit" style={{ marginTop: 'auto', justifyContent: 'center', padding: '10px' }}>
                <Key size={16} /> Profil ve Güvenlik Değişikliklerini Kaydet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 2: ROL BAZLI YETKİLENDİRME MATRİSİ */}
      {activeTab === 'roles' && (
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Shield color="#3b82f6" size={20} /> Rol Bazlı Yetkilendirme Matrisi (RBAC Control)
              </h3>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '4px 0 0 0' }}>
                Sistemdeki rollere ait kritik operasyonel yetkileri açıp kapatabilirsiniz.
              </p>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ background: 'rgba(15, 23, 42, 0.9)', color: '#60a5fa', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <th style={{ padding: '12px 16px' }}>Yetki / Operasyon Adı</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>👑 Süper Yönetici</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>👷 Alan Yöneticisi</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>👷 Birim Personeli</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center' }}>👥 Vatandaş</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { key: 'massDispatch', label: 'Toplu AI Sevk & Otomatik Atama', desc: 'Gelen havuzdaki bildirimleri yapay zekâ ile birimlere yönlendirme' },
                  { key: 'deleteReports', label: 'Sorun / Talep Kaydı Silme', desc: 'Vatandaş bildirimlerini kalıcı olarak sistemden kaldırma' },
                  { key: 'restoreArchive', label: 'Arşivden Geri Yükleme & 8 Gün Uzatma', desc: 'Süresi dolan arşiv kayıtlarını haritada yeniden yayınlama' },
                  { key: 'publishNotice', label: 'Resmî Duyuru / Kesinti Yayınlama', desc: 'Şehir geneline duyuru veya yol/su uyarısı ilanı açma' },
                  { key: 'openPolls', label: 'Belediye Katılımcı Anketi Başlatma', desc: 'Halka açık proje bütçesi veya karar anketi yayınlama' },
                  { key: 'manageRoles', label: 'Kullanıcı Rolü & Yetki Değiştirme', desc: 'Kullanıcılara Alan Yöneticisi veya Personel rolü atama' }
                ].map((item, idx) => (
                  <tr key={item.key} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: idx % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ fontWeight: '700', color: 'white' }}>{item.label}</div>
                      <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>{item.desc}</div>
                    </td>

                    {/* Süper Yönetici */}
                    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={rolePermissions.super_admin[item.key]}
                        onChange={() => togglePermission('super_admin', item.key)}
                        style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#3b82f6' }}
                      />
                    </td>

                    {/* Alan Yöneticisi */}
                    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={rolePermissions.area_manager[item.key]}
                        onChange={() => togglePermission('area_manager', item.key)}
                        style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#3b82f6' }}
                      />
                    </td>

                    {/* Birim Personeli */}
                    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={rolePermissions.personnel[item.key]}
                        onChange={() => togglePermission('personnel', item.key)}
                        style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#3b82f6' }}
                      />
                    </td>

                    {/* Vatandaş */}
                    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={rolePermissions.citizen[item.key]}
                        onChange={() => togglePermission('citizen', item.key)}
                        style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#3b82f6' }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: PLATFORM PARAMETRELERİ */}
      {activeTab === 'parameters' && (
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Settings color="#3b82f6" size={20} /> Genel Platform Parametreleri & Algoritma Ayarları
          </h3>

          {paramSaveSuccess && (
            <div style={{ background: 'rgba(16, 185, 129, 0.2)', border: '1px solid #10b981', color: '#34d399', padding: '12px 16px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle size={18} /> Platform parametreleri başarıyla güncellendi!
            </div>
          )}

          <form onSubmit={handleParamSave} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            <div className="glass-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: '700', color: '#60a5fa', margin: 0 }}>⏳ Yayın & Zaman Aşımı Kuralları</h4>
              
              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Harita Canlı Yayın Süresi (Gün):</label>
                <input
                  type="number"
                  className="form-control"
                  value={mapExpiryDays}
                  onChange={(e) => setMapExpiryDays(Number(e.target.value))}
                  min={1}
                  max={30}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                />
                <span style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '4px', display: 'block' }}>Varsayılan: 8 gün (8 gün sonunda bildirim otomatik arşive devredilir).</span>
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Mükerrer Bildirim Yakınlık Toleransı (Metre):</label>
                <input
                  type="number"
                  className="form-control"
                  value={duplicateDistanceMeters}
                  onChange={(e) => setDuplicateDistanceMeters(Number(e.target.value))}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                />
                <span style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '4px', display: 'block' }}>Aynı konumda 100m yarıçapında yeni bildirim girilince vatandaş uyarılır.</span>
              </div>
            </div>

            <div className="glass-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h4 style={{ fontSize: '0.92rem', fontWeight: '700', color: '#60a5fa', margin: 0 }}>🤖 AI Veri Madenciliği & Arşiv Periyodu</h4>

              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Yapay Zekâ Otomatik Sevk Eşik Güven Skoru (%):</label>
                <input
                  type="number"
                  className="form-control"
                  value={aiConfidenceThreshold}
                  onChange={(e) => setAiConfidenceThreshold(Number(e.target.value))}
                  min={50}
                  max={100}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', color: '#cbd5e1', fontWeight: '600', marginBottom: '6px', display: 'block' }}>Otomatik Arşivleme Scheduler Taraması:</label>
                <select
                  className="form-control"
                  value={autoArchiveInterval}
                  onChange={(e) => setAutoArchiveInterval(e.target.value)}
                  style={{ width: '100%', background: 'rgba(15, 23, 42, 0.9)', color: 'white' }}
                >
                  <option value="HOURLY">Saatlik (Her Saat Başı)</option>
                  <option value="DAILY">Günlük (Gece 00:00)</option>
                  <option value="REALTIME">Anlık (Zaman Aşımında Anında)</option>
                </select>
              </div>

              <button className="btn-primary" type="submit" style={{ marginTop: 'auto', justifyContent: 'center', padding: '10px' }}>
                <RefreshCw size={16} /> Platform Ayarlarını Güncelle
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 4: SİSTEM VE GÜVENLİK LOGLARI */}
      {activeTab === 'logs' && (
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText color="#3b82f6" size={20} /> Canlı Sistem Denetim Logları (Audit Log Viewer)
              </h3>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '4px 0 0 0' }}>
                Sistemde yapılan tüm kritikler, girişler, durum güncellemeleri ve arşiv işlemleri kayıt altındadır.
              </p>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'rgba(15, 23, 42, 0.9)', color: '#60a5fa', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <th style={{ padding: '10px 14px' }}>Zaman</th>
                  <th style={{ padding: '10px 14px' }}>Kullanıcı</th>
                  <th style={{ padding: '10px 14px' }}>Rol</th>
                  <th style={{ padding: '10px 14px' }}>İşlem Tipi</th>
                  <th style={{ padding: '10px 14px' }}>Detay Açıklama</th>
                  <th style={{ padding: '10px 14px' }}>IP Adresi</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map(log => (
                  <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <td style={{ padding: '10px 14px', color: '#cbd5e1', fontFamily: 'monospace' }}>{log.timestamp}</td>
                    <td style={{ padding: '10px 14px', fontWeight: '700', color: 'white' }}>{log.user}</td>
                    <td style={{ padding: '10px 14px', color: '#38bdf8' }}>{log.role}</td>
                    <td style={{ padding: '10px 14px' }}>
                      <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '6px', fontWeight: '800', background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa' }}>
                        {log.action}
                      </span>
                    </td>
                    <td style={{ padding: '10px 14px', color: '#cbd5e1' }}>{log.details}</td>
                    <td style={{ padding: '10px 14px', color: '#94a3b8', fontFamily: 'monospace' }}>{log.ip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: BİLDİRİM VE İLETİŞİM TERCİHLERİ */}
      {activeTab === 'notifications' && (
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bell color="#3b82f6" size={20} /> Bildirim Ağ Geçitleri & İletişim Tercihleri
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            <div className="glass-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', borderLeft: '4px solid #10b981' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: '700', color: 'white' }}>📲 SMS SMS Gateway</span>
                <span style={{ fontSize: '0.7rem', background: 'rgba(16, 185, 129, 0.2)', color: '#34d399', padding: '2px 8px', borderRadius: '6px', fontWeight: '800' }}>AKTİF</span>
              </div>
              <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: 0 }}>Vatandaşa durum güncellemelerinde otomatik onay SMS'i gönderir.</p>
            </div>

            <div className="glass-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', borderLeft: '4px solid #3b82f6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: '700', color: 'white' }}>📧 SMTP E-Posta Sunucusu</span>
                <span style={{ fontSize: '0.7rem', background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '2px 8px', borderRadius: '6px', fontWeight: '800' }}>BAĞLI</span>
              </div>
              <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: 0 }}>Resmî duyuruları ve birim raporlarını e-posta ile iletir.</p>
            </div>

            <div className="glass-card" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px', borderLeft: '4px solid #a855f7' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: '700', color: 'white' }}>🔔 Mobil Push Gateway</span>
                <span style={{ fontSize: '0.7rem', background: 'rgba(168, 85, 247, 0.2)', color: '#c084fc', padding: '2px 8px', borderRadius: '6px', fontWeight: '800' }}>FCM BAĞLI</span>
              </div>
              <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: 0 }}>Mobil uygulamayı kullanan vatandaşlara anlık push bildirimi düşer.</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
