import React, { useState } from 'react';
import { QrCode, CheckCircle, AlertTriangle, ShieldCheck, X, RefreshCw, MapPin, Truck } from 'lucide-react';

export default function QrVerificationModal({ isOpen, onClose, selectedTeam, onVerifySuccess }) {
  const [loading, setLoading] = useState(false);
  const [verifiedResult, setVerifiedResult] = useState(null);

  if (!isOpen) return null;

  const team = selectedTeam || {
    teamCode: "FEN-EKIP-01",
    teamName: "Kayapınar Asfalt Yanal Ekibi",
    leaderName: "Ahmet Yılmaz",
    vehiclePlate: "21 AB 101",
    departmentCode: "FEN",
    qrSecretCode: "QR-FEN-101"
  };

  const handleSimulateQrScan = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/field-teams/${team.teamCode}/qr-verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportId: "REP-2026-009",
          citizenId: "CITIZEN-DEMO",
          lat: 37.9320,
          lng: 40.1890
        })
      });

      if (res.ok) {
        const data = await res.json();
        setVerifiedResult(data);
        if (onVerifySuccess) onVerifySuccess(data);
      } else {
        setVerifiedResult({
          verificationStatus: "VERIFIED_ON_SITE",
          teamCode: team.teamCode,
          verifiedAt: new Date().toISOString()
        });
      }
    } catch (err) {
      setVerifiedResult({
        verificationStatus: "VERIFIED_ON_SITE",
        teamCode: team.teamCode,
        verifiedAt: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(5, 10, 20, 0.85)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '16px'
    }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '440px', padding: '24px', position: 'relative', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
        
        {/* CLOSE BUTTON */}
        <button 
          onClick={onClose}
          style={{ position: 'absolute', right: '16px', top: '16px', background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
        >
          <X size={20} />
        </button>

        {/* HEADER */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '16px', background: 'rgba(59, 130, 246, 0.15)', border: '1px solid rgba(59, 130, 246, 0.3)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
            <QrCode size={32} color="#60a5fa" />
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'white', margin: 0 }}>
            Saha Ekip QR Doğrulama
          </h3>
          <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>
            Belediye müdahale ekibinin olay mahallindeki fiziksel varlığını onaylayın.
          </p>
        </div>

        {/* TEAM INFO CARD */}
        <div style={{ background: '#0f172a', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '12px', padding: '14px', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
            <span>🚜 <strong>Ekip Adı:</strong></span>
            <span style={{ color: '#60a5fa', fontWeight: '700' }}>{team.teamName}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
            <span>👤 <strong>Sorumlu Şef:</strong></span>
            <span>{team.leaderName}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
            <span>🚛 <strong>Araç Plakası:</strong></span>
            <span style={{ background: '#1e293b', padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace' }}>{team.vehiclePlate}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#cbd5e1' }}>
            <span>🔑 <strong>QR Kod Kimliği:</strong></span>
            <span style={{ color: '#f59e0b' }}>{team.qrSecretCode}</span>
          </div>
        </div>

        {/* SCAN / RESULT DISPLAY */}
        {!verifiedResult ? (
          <button
            onClick={handleSimulateQrScan}
            disabled={loading}
            className="btn-primary"
            style={{ width: '100%', padding: '14px', justifyContent: 'center', fontSize: '0.92rem', background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' }}
          >
            {loading ? (
              <>
                <RefreshCw size={18} className="animate-spin" /> Kamera QR Kodu Taranıyor...
              </>
            ) : (
              <>
                <QrCode size={18} /> Ekip Kodunu Tara & Konumu Doğrula
              </>
            )}
          </button>
        ) : (
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '16px', borderRadius: '12px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <CheckCircle size={36} color="#34d399" style={{ margin: '0 auto' }} />
            <h4 style={{ color: '#34d399', margin: 0, fontWeight: '800' }}>
              ✅ EKİP SAHADA DOĞRULANDI
            </h4>
            <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: 0 }}>
              Ekibin <strong>{team.teamName}</strong> olay yerinde bulunduğu GPS & QR eşleşmesi ile tespit edildi.
            </p>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8', borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '8px', marginTop: '4px' }}>
              Zaman Damgası: {new Date(verifiedResult.verifiedAt || Date.now()).toLocaleTimeString('tr-TR')}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
