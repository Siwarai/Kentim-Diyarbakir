import React, { useState } from 'react';
import { Smartphone, Building2, UserCheck, LogIn, LogOut } from 'lucide-react';
import LoginModal from './LoginModal';

export default function Header({ currentView, setCurrentView, activeReportsCount, officialNoticesCount, currentUser, setCurrentUser }) {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('userObj');
    setCurrentUser(null);
  };

  const isStaff = currentUser && (currentUser.role === 'admin' || currentUser.role === 'manager' || currentUser.role === 'personnel');

  return (
    <header className="glass-panel" style={{ borderRadius: 0, borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '12px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', background: '#070c18' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: '#ffffff', border: '2px solid rgba(59,130,246,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2px', overflow: 'hidden', boxShadow: '0 0 14px rgba(59,130,246,0.4)' }}>
          <img src="/logo_surlar.png" alt="DBB Logo" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '50%' }} />
        </div>
        <div>
          <h1 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '10px', letterSpacing: '-0.01em' }}>
            KENTİM DİYARBAKIR
            <span style={{ fontSize: '0.68rem', background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '3px 10px', borderRadius: '20px', border: '1px solid rgba(59, 130, 246, 0.3)', fontWeight: '700', letterSpacing: '0.04em' }}>
              {isStaff ? 'Kurumsal Portalı' : 'DBB Vatandaş Portalı'}
            </span>
          </h1>
          <p style={{ fontSize: '0.76rem', color: '#94a3b8' }}>Diyarbakır Büyükşehir Belediyesi Vatandaş Katılımlı Akıllı Kent Platformu</p>
        </div>
      </div>

      {/* Center View Switcher (Only visible to Authorized Staff / Admin) */}
      {isStaff && (
        <div style={{ display: 'flex', background: 'rgba(15, 23, 42, 0.9)', padding: '4px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <button
            onClick={() => setCurrentView('citizen')}
            className={currentView === 'citizen' ? 'btn-primary' : 'btn-secondary'}
            style={{ borderRadius: '10px', fontSize: '0.85rem', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Smartphone size={16} />
            Vatandaş Görünümü
            <span style={{ background: 'rgba(255,255,255,0.2)', padding: '1px 6px', borderRadius: '10px', fontSize: '0.72rem' }}>{activeReportsCount}</span>
          </button>

          <button
            onClick={() => setCurrentView('admin')}
            className={currentView === 'admin' ? 'btn-primary' : 'btn-secondary'}
            style={{ borderRadius: '10px', fontSize: '0.85rem', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Building2 size={16} />
            Belediye Yönetim Paneli
            <span style={{ background: 'rgba(239, 68, 68, 0.25)', color: '#f87171', padding: '1px 6px', borderRadius: '10px', fontSize: '0.72rem' }}>{officialNoticesCount} Duyuru</span>
          </button>
        </div>
      )}

      {/* User Login / Auth Controls */}
      <div>
        {currentUser ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.06)', padding: '6px 16px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.12)' }}>
            <UserCheck size={18} color="#10b981" />
            <div style={{ fontSize: '0.82rem' }}>
              <div style={{ fontWeight: '700', color: '#f8fafc' }}>
                {currentUser.firstName && currentUser.lastName
                  ? `${currentUser.firstName} ${currentUser.lastName}`
                  : (currentUser.displayName && !currentUser.displayName.includes('@') && currentUser.displayName !== currentUser.email?.split('@')[0]
                      ? currentUser.displayName
                      : (currentUser.email?.toLowerCase().includes('alisanytmz') ? 'Alişan Yatmaz' : (currentUser.displayName || currentUser.publicDisplayName || 'Vatandaş')))}
              </div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{currentUser.email}</div>
            </div>
            <button
              onClick={handleLogout}
              title="Çıkış Yap"
              style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer', marginLeft: '6px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', fontWeight: '600' }}
            >
              <LogOut size={14} />
              Çıkış
            </button>
          </div>
        ) : (
          <button className="btn-primary" onClick={() => setIsLoginModalOpen(true)}>
            <LogIn size={16} />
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
