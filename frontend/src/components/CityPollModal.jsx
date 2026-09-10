import React, { useState } from 'react';
import { Vote, X, ThumbsUp, ThumbsDown, Coins, MapPin, Sparkles, CheckCircle2, TrendingUp, Filter } from 'lucide-react';

export default function CityPollModal({ isOpen, onClose, polls = [], onVotePoll }) {
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [votedPolls, setVotedPolls] = useState({});

  if (!isOpen) return null;

  const filteredPolls = polls.filter(p => {
    if (selectedDistrict === 'ALL') return true;
    return (p.districtName || '').toLowerCase().includes(selectedDistrict.toLowerCase());
  });

  const handleVote = async (pollId, choice) => {
    setVotedPolls(prev => ({ ...prev, [pollId]: choice }));
    try {
      await fetch(`http://localhost:8080/api/polls/${pollId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ choice, userId: 'vatandas-web-user' })
      });
    } catch (e) {
      console.warn("Web poll vote error:", e);
    }
    if (onVotePoll) {
      onVotePoll(pollId, choice);
    }
  };

  return (
    <div className="modal-overlay" style={{ background: 'rgba(9, 13, 22, 0.8)', backdropFilter: 'blur(8px)' }}>
      <div
        className="modal-content"
        style={{
          maxWidth: '560px',
          width: '100%',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          padding: 0,
          borderRadius: '24px',
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)'
        }}
      >
        {/* HEADER BAR */}
        <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', padding: '20px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: 'white', display: 'flex', alignItems: 'center', gap: '10px', margin: 0 }}>
              <Vote color="#3b82f6" size={24} />
              Vatandaş Katılımcı Bütçe & Kent Anketleri
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: '4px 0 0 0' }}>
              Diyarbakır'da yapılacak büyük projelere oy verin, bütçe önceliklerini siz belirleyin
            </p>
          </div>

          <button onClick={onClose} style={{ background: 'rgba(255, 255, 255, 0.06)', border: 'none', color: '#94a3b8', padding: '8px', borderRadius: '50%', cursor: 'pointer', display: 'flex' }}>
            <X size={20} />
          </button>
        </div>

        {/* DISTRICT FILTER BAR */}
        <div style={{ padding: '12px 20px', background: 'rgba(15, 23, 42, 0.95)', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', display: 'flex', gap: '6px', overflowX: 'auto' }}>
          {['ALL', 'Sur', 'Bağlar', 'Kayapınar', 'Yenişehir'].map(dist => (
            <button
              key={dist}
              onClick={() => setSelectedDistrict(dist)}
              style={{
                fontSize: '0.78rem',
                fontWeight: '700',
                padding: '6px 12px',
                borderRadius: '10px',
                border: 'none',
                background: selectedDistrict === dist ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)' : 'rgba(255, 255, 255, 0.04)',
                color: selectedDistrict === dist ? 'white' : '#94a3b8',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {dist === 'ALL' ? 'Tüm Şehir Projeleri' : `📍 ${dist}`}
            </button>
          ))}
        </div>

        {/* POLL LIST BODY */}
        <div style={{ flex: 1, padding: '16px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredPolls.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: '#94a3b8', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '18px', borderRadius: '50%', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                <Vote size={48} color="#60a5fa" />
              </div>
              <div style={{ fontSize: '1rem', fontWeight: '700', color: '#f8fafc' }}>
                Henüz Aktif Bir Şehir Anketi Bulunmamaktadır
              </div>
              <div style={{ fontSize: '0.82rem', color: '#64748b', maxWidth: '380px', lineHeight: '1.5' }}>
                Diyarbakır Büyükşehir Belediyesi tarafından henüz yeni bir katılımcı bütçe oylaması veya şehir anketi açılmamıştır. Belediye yetkilileri yeni anket yayımladığında burada görüntülenecektir.
              </div>
            </div>
          ) : (
            filteredPolls.map((poll) => {
              const totalVotes = (poll.yesCount || 0) + (poll.noCount || 0);
              const yesPercent = totalVotes > 0 ? Math.round(((poll.yesCount || 0) / totalVotes) * 100) : 50;
              const userVote = votedPolls[poll.id];

              return (
                <div
                  key={poll.id}
                  style={{
                    background: 'rgba(30, 41, 59, 0.5)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '16px',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}
                >
                  {/* PROJECT IMAGE & BADGES */}
                  {poll.imageUrl && (
                    <div style={{ position: 'relative', height: '140px', borderRadius: '12px', overflow: 'hidden', marginBottom: '4px' }}>
                      <img src={poll.imageUrl} alt={poll.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <div style={{ position: 'absolute', top: '10px', left: '10px', background: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(4px)', padding: '4px 10px', borderRadius: '8px', fontSize: '0.72rem', color: '#60a5fa', fontWeight: '700' }}>
                        📍 {poll.districtName || 'Diyarbakır'}
                      </div>
                      {poll.estimatedBudget && (
                        <div style={{ position: 'absolute', bottom: '10px', right: '10px', background: 'rgba(16, 185, 129, 0.9)', backdropFilter: 'blur(4px)', padding: '4px 10px', borderRadius: '8px', fontSize: '0.72rem', color: 'white', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Coins size={12} /> Bütçe: {poll.estimatedBudget}
                        </div>
                      )}
                    </div>
                  )}

                  {/* TITLE & DESCRIPTION */}
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: '700', color: 'white', margin: '0 0 4px 0' }}>
                      {poll.title}
                    </h4>
                    <p style={{ fontSize: '0.8rem', color: '#cbd5e1', lineHeight: '1.4', margin: 0 }}>
                      {poll.description}
                    </p>
                  </div>

                  {/* LIVE VOTING BAR */}
                  <div style={{ background: 'rgba(15, 23, 42, 0.6)', padding: '10px 12px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: '700' }}>
                      <span style={{ color: '#34d399' }}>👍 %{yesPercent} Destekliyor ({poll.yesCount || 0} Oy)</span>
                      <span style={{ color: '#f87171' }}>👎 %{100 - yesPercent} Kararsız ({poll.noCount || 0} Oy)</span>
                    </div>

                    <div style={{ height: '8px', background: 'rgba(239, 68, 68, 0.3)', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
                      <div style={{ width: `${yesPercent}%`, background: 'linear-gradient(90deg, #10b981, #34d399)', borderRadius: '4px', transition: 'width 0.4s ease' }} />
                    </div>
                  </div>

                  {/* VOTE ACTIONS */}
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button
                      onClick={() => handleVote(poll.id, 'YES')}
                      style={{
                        flex: 1,
                        padding: '10px',
                        borderRadius: '10px',
                        border: 'none',
                        background: userVote === 'YES' ? 'linear-gradient(135deg, #10b981, #047857)' : 'rgba(16, 185, 129, 0.15)',
                        color: userVote === 'YES' ? 'white' : '#34d399',
                        fontWeight: '700',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px'
                      }}
                    >
                      <ThumbsUp size={16} /> {userVote === 'YES' ? 'Desteklediniz ✓' : 'Evet, Projeyi Destekliyorum'}
                    </button>

                    <button
                      onClick={() => handleVote(poll.id, 'NO')}
                      style={{
                        flex: 1,
                        padding: '10px',
                        borderRadius: '10px',
                        border: 'none',
                        background: userVote === 'NO' ? 'linear-gradient(135deg, #ef4444, #b91c1c)' : 'rgba(239, 68, 68, 0.12)',
                        color: userVote === 'NO' ? 'white' : '#f87171',
                        fontWeight: '700',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px'
                      }}
                    >
                      <ThumbsDown size={16} /> {userVote === 'NO' ? 'Oy Verildi' : 'Öncelikli Değil'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* FOOTER */}
        <div style={{ padding: '14px 20px', background: '#0f172a', borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
            🗳️ Oylarınız doğrudan Diyarbakır BB Strateji Dairesine iletilir.
          </span>
          <button className="btn-primary" onClick={onClose} style={{ fontSize: '0.78rem', padding: '8px 18px' }}>
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
}
