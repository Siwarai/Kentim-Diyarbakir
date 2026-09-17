import React, { useState } from 'react';
import { Smartphone, Building2, UserCheck, LogIn, LogOut } from 'lucide-react';
import LoginModal from './LoginModal';

import { getUserFullName } from '../utils/userUtils';

export default function Header({ currentView, setCurrentView, activeReportsCount, officialNoticesCount, currentUser, setCurrentUser }) {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('userObj');
    setCurrentUser(null);
  };

  const isStaff = currentUser && (currentUser.role === 'super_yonetici' || currentUser.role === 'super_admin' || currentUser.role === 'admin' || currentUser.role === 'manager' || currentUser.role === 'area_manager' || currentUser.role === 'personnel');

  const getRoleBadgeTitle = () => {
    if (!currentUser) return 'DBB Vatandaş Portalı';
    const role = (currentUser.role || '').toLowerCase();
    if (role === 'admin') return '🛡️ Genel Sistem Yöneticisi (Admin)';
    if (role === 'super_yonetici' || role === 'super_admin' || role === 'manager') return '👑 Süper Yönetici Portalı (Tek Yetkili)';
    if (role === 'area_manager' || role === 'personnel') return '👷 Alan Yöneticisi Portalı (Saha Amiri)';
    return 'DBB Vatandaş Portalı';
  };

  return (
    <header className="glass-panel" style={{ borderRadius: 0, borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '8px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', background: '#070c18' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#ffffff', border: '2px solid rgba(59,130,246,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2px', overflow: 'hidden', boxShadow: '0 0 10px rgba(59,130,246,0.3)' }}>
          <img src="/logo_surlar.png" alt="DBB Logo" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '50%' }} />
        </div>
        <div>
          <h1 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px', letterSpacing: '-0.01em' }}>
            KENTİM DİYARBAKIR
            <span style={{ fontSize: '0.65rem', background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '2px 8px', borderRadius: '20px', border: '1px solid rgba(59, 130, 246, 0.3)', fontWeight: '700', letterSpacing: '0.04em' }}>
              {getRoleBadgeTitle()}
            </span>
          </h1>
          <p style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Diyarbakır Büyükşehir Belediyesi Vatandaş Katılımlı Akıllı Kent Platformu</p>
        </div>
      </div>

      {/* Center View Switcher (Only visible to Authorized Staff / Admin) */}
      {isStaff && (
        <div style={{ display: 'flex', background: 'rgba(15, 23, 42, 0.9)', padding: '3px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <button
            onClick={() => setCurrentView('citizen')}
            className={currentView === 'citizen' ? 'btn-primary' : 'btn-secondary'}
            style={{ borderRadius: '8px', fontSize: '0.78rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Smartphone size={14} />
            Vatandaş Görünümü
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '1px 5px', borderRadius: '8px', fontSize: '0.68rem' }}>{activeReportsCount}</span>
          </button>

          <button
            onClick={() => setCurrentView('admin')}
            className={currentView === 'admin' ? 'btn-primary' : 'btn-secondary'}
            style={{ borderRadius: '8px', fontSize: '0.78rem', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Building2 size={14} />
            Belediye Yönetim Paneli
            <span style={{ background: 'rgba(239, 68, 68, 0.25)', color: '#f87171', padding: '1px 5px', borderRadius: '8px', fontSize: '0.68rem' }}>{officialNoticesCount} Duyuru</span>
          </button>
        </div>
      )}

      {/* User Login / Auth Controls */}
      <div>
        {currentUser ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.05)', padding: '4px 12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <UserCheck size={16} color="#10b981" />
            <div style={{ fontSize: '0.78rem' }}>
              <div style={{ fontWeight: '700', color: '#f8fafc', lineHeight: '1.2' }}>
                {getUserFullName(currentUser)}
              </div>
              <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>{currentUser.email}</div>
            </div>
            <button
              onClick={handleLogout}
              title="Çıkış Yap"
              style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5', padding: '4px 8px', borderRadius: '6px', cursor: 'pointer', marginLeft: '4px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.72rem', fontWeight: '600' }}
            >
              <LogOut size={13} />
              Çıkış
            </button>
          </div>
        ) : (
          <button className="btn-primary" onClick={() => setIsLoginModalOpen(true)} style={{ padding: '6px 14px', fontSize: '0.78rem' }}>
            <LogIn size={15} />
            Portal Girişi Yap
          </button>
        )}
      </div>

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={(user) => setCurrentUser(user)}
      />
    </header>
  );
}
