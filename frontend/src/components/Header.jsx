import React, { useState } from 'react';
import { Smartphone, Building2, MapPin, UserCheck, LogIn, LogOut } from 'lucide-react';
import LoginModal from './LoginModal';

export default function Header({ currentView, setCurrentView, activeReportsCount, officialNoticesCount, currentUser, setCurrentUser }) {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('userObj');
    setCurrentUser(null);
  };

  return (
    <header className="glass-panel" style={{ borderRadius: 0, borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ background: 'linear-gradient(135deg, #ef4444 0%, #3b82f6 100%)', width: '42px', height: '42px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)' }}>
          <MapPin size={24} color="white" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
            KENTİM DİYARBAKIR
            <span style={{ fontSize: '0.7rem', background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '2px 8px', borderRadius: '6px', border: '1px solid rgba(59, 130, 246, 0.3)' }}>DBB Akıllı Kent</span>
          </h1>
          <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Diyarbakır Büyükşehir Belediyesi Vatandaş Katılımlı Kent Bilgi Platformu</p>
        </div>
      </div>

      {/* Center View Switcher */}
      <div style={{ display: 'flex', background: 'rgba(15, 23, 42, 0.8)', padding: '4px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.1)' }}>
        <button
          onClick={() => setCurrentView('citizen')}
          className={currentView === 'citizen' ? 'btn-primary' : 'btn-secondary'}
          style={{ borderRadius: '10px', fontSize: '0.88rem', padding: '8px 16px' }}
        >
          <Smartphone size={16} />
          Vatandaş Mobil Uygulama
          <span style={{ background: 'rgba(255,255,255,0.2)', padding: '1px 6px', borderRadius: '10px', fontSize: '0.75rem' }}>{activeReportsCount}</span>
        </button>

        <button
          onClick={() => setCurrentView('admin')}
          className={currentView === 'admin' ? 'btn-primary' : 'btn-secondary'}
          style={{ borderRadius: '10px', fontSize: '0.88rem', padding: '8px 16px' }}
        >
          <Building2 size={16} />
          Belediye Yönetim Paneli
          <span style={{ background: 'rgba(239, 68, 68, 0.25)', color: '#f87171', padding: '1px 6px', borderRadius: '10px', fontSize: '0.75rem' }}>{officialNoticesCount} Duyuru</span>
        </button>
      </div>

      {/* User Login / Auth Controls */}
      <div>
        {currentUser ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(255,255,255,0.06)', padding: '6px 14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.12)' }}>
            <UserCheck size={18} color="#10b981" />
            <div style={{ fontSize: '0.82rem' }}>
              <div style={{ fontWeight: '600', color: '#f8fafc' }}>{currentUser.publicDisplayName || currentUser.firstName || 'Vatandaş A.Y.'}</div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{currentUser.email}</div>
            </div>
            <button
              onClick={handleLogout}
              title="Çıkış Yap"
              style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', marginLeft: '6px', display: 'flex', alignItems: 'center' }}
            >
              <LogOut size={16} />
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
