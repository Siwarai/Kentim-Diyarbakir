import React, { useState, useEffect } from 'react';
import { ShieldCheck, Check, X, AlertCircle, RefreshCw, Cpu, MapPin, Calendar, Clock, UserCheck } from 'lucide-react';

export default function ModerationApprovalQueue({ onReportStatusChanged }) {
  const [pendingReports, setPendingReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const fetchPending = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8080/api/reports/pending');
      if (res.ok) {
        const data = await res.json();
        setPendingReports(data);
      }
    } catch (e) {
      console.warn("Fetch pending reports error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleApprove = async (reportId) => {
    setProcessingId(reportId);
    try {
      const res = await fetch(`http://localhost:8080/api/reports/${reportId}/approve`, { method: 'POST' });
      if (res.ok) {
        setPendingReports(prev => prev.filter(r => r.id !== reportId));
        if (onReportStatusChanged) onReportStatusChanged();
      }
    } catch (e) {
      console.warn("Approve report error:", e);
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (reportId) => {
    setProcessingId(reportId);
    try {
      const res = await fetch(`http://localhost:8080/api/reports/${reportId}/reject`, { method: 'POST' });
      if (res.ok) {
        setPendingReports(prev => prev.filter(r => r.id !== reportId));
        if (onReportStatusChanged) onReportStatusChanged();
      }
    } catch (e) {
      console.warn("Reject report error:", e);
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', color: 'white' }}>
      
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', padding: '20px', borderRadius: '18px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '800', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck color="#3b82f6" size={28} />
            Moderasyon Onay Kuyruğu (Pending Approval Pipeline)
          </h2>
          <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: '4px 0 0 0' }}>
            Vatandaşlar tarafından bildirilen sorunların kamuoyuna açılmadan önceki admin denetim ve onay paneli
          </p>
        </div>

        <button
          onClick={fetchPending}
          style={{ padding: '10px 16px', borderRadius: '10px', background: 'rgba(59, 130, 246, 0.15)', border: '1px solid rgba(59, 130, 246, 0.3)', color: '#60a5fa', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <RefreshCw size={16} /> Kuyruğu Yenile
        </button>
      </div>

      {/* QUEUE LIST */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
          Onay bekleyen bildirimler yükleniyor...
        </div>
      ) : pendingReports.length === 0 ? (
        <div style={{ background: 'rgba(30, 41, 59, 0.4)', padding: '50px 20px', borderRadius: '18px', textAlign: 'center', border: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: '16px', borderRadius: '50%', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
            <UserCheck size={36} color="#34d399" />
          </div>
          <div style={{ fontSize: '1.1rem', fontWeight: '800', color: 'white' }}>Onay Bekleyen Bildirim Yok</div>
          <div style={{ fontSize: '0.82rem', color: '#94a3b8', maxWidth: '400px' }}>
            Harika! Şu anda moderasyon onay kuyruğunda inceleme bekleyen yeni vatandaş bildirimi bulunmamaktadır. Tüm gelen talepler denetlendi.
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '16px' }}>
          {pendingReports.map(report => (
            <div
              key={report.id}
              style={{
                background: 'rgba(30, 41, 59, 0.7)',
                borderRadius: '16px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                position: 'relative'
              }}
            >
              {/* STATUS BADGE */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: '800', color: '#fbbf24', background: 'rgba(251, 191, 36, 0.15)', padding: '4px 10px', borderRadius: '8px', border: '1px solid rgba(251, 191, 36, 0.3)' }}>
                  ⏳ MODERASYON ONAYI BEKLİYOR
                </span>
                <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
                  ID: #{report.id.substring(0, 8)}
                </span>
              </div>

              {/* IMAGE PREVIEW IF ANY */}
              {report.imageUrl && (
                <div style={{ height: '140px', borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                  <img src={report.imageUrl} alt={report.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              )}

              {/* CONTENT */}
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: '700', color: 'white', margin: '0 0 6px 0' }}>
                  {report.title}
                </h4>
                <p style={{ fontSize: '0.8rem', color: '#cbd5e1', lineHeight: '1.4', margin: 0 }}>
                  {report.description}
                </p>
              </div>

              {/* ADDRESS & USER */}
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div>📍 <b>Konum:</b> {report.addressText || 'Diyarbakır Merkez'}</div>
                <div>👤 <b>Bildiren Vatandaş:</b> {report.publicDisplayName || 'Vatandaş A.Y.'}</div>
              </div>

              {/* AI SUGGESTION BOX */}
              <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '8px 12px', borderRadius: '10px', border: '1px solid rgba(59, 130, 246, 0.2)', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: '#60a5fa' }}>
                <Cpu size={16} />
                <span><b>AI Akıllı Yönlendirme:</b> {report.departmentName || 'Fen İşleri Dairesi'} (%96 Güven)</span>
              </div>

              {/* ACTIONS */}
              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <button
                  onClick={() => handleReject(report.id)}
                  disabled={processingId === report.id}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: '10px',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    background: 'rgba(239, 68, 68, 0.15)',
                    color: '#f87171',
                    fontWeight: '700',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <X size={16} /> Reddet
                </button>

                <button
                  onClick={() => handleApprove(report.id)}
                  disabled={processingId === report.id}
                  style={{
                    flex: 2,
                    padding: '10px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #10b981, #047857)',
                    color: 'white',
                    fontWeight: '800',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Check size={16} /> Onayla & Yayınla
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
