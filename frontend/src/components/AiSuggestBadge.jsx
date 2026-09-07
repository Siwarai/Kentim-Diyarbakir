import React from 'react';
import { Sparkles, Bot, Check, ShieldAlert, AlertTriangle, ArrowRight, Lock } from 'lucide-react';

export default function AiSuggestBadge({ aiResult, onApplySuggestion, onOpenSocialModal }) {
  if (!aiResult) return null;

  const { categoryCode, categoryName, departmentName, confidenceScore, analysisSummary, isSocialService, priority } = aiResult;

  return (
    <div
      style={{
        background: isSocialService
          ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.25) 0%, rgba(109, 40, 217, 0.15) 100%)'
          : priority === 'CRITICAL'
          ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.25) 0%, rgba(185, 28, 28, 0.15) 100%)'
          : 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(37, 99, 235, 0.1) 100%)',
        border: isSocialService
          ? '1px solid rgba(167, 139, 250, 0.4)'
          : priority === 'CRITICAL'
          ? '1px solid rgba(239, 68, 68, 0.4)'
          : '1px solid rgba(59, 130, 246, 0.35)',
        padding: '14px 16px',
        borderRadius: '16px',
        marginTop: '10px',
        marginBottom: '10px',
        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.3)',
        animation: 'fadeIn 0.3s ease-in-out'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '28px',
            height: '28px',
            borderRadius: '8px',
            background: isSocialService ? '#8b5cf6' : priority === 'CRITICAL' ? '#ef4444' : '#3b82f6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 12px rgba(59, 130, 246, 0.5)'
          }}>
            <Bot size={18} color="white" />
          </div>

          <span style={{ fontSize: '0.85rem', fontWeight: '800', color: 'white', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Yapay Zekâ Otonom Sınıflandırma
            <Sparkles size={14} color="#fef08a" />
          </span>
        </div>

        <span style={{
          fontSize: '0.72rem',
          fontWeight: '800',
          padding: '3px 10px',
          borderRadius: '12px',
          background: 'rgba(16, 185, 129, 0.2)',
          color: '#34d399',
          border: '1px solid rgba(16, 185, 129, 0.3)'
        }}>
          %{confidenceScore} Güven Skoru
        </span>
      </div>

      {/* RESULT DETAILS */}
      <div style={{ fontSize: '0.85rem', color: '#e2e8f0', marginBottom: '8px' }}>
        Önerilen Birim: <strong style={{ color: '#60a5fa' }}>{departmentName}</strong> ({categoryName})
      </div>

      <p style={{ fontSize: '0.78rem', color: '#cbd5e1', lineHeight: '1.4', margin: '0 0 10px 0', background: 'rgba(15, 23, 42, 0.5)', padding: '8px 12px', borderRadius: '10px' }}>
        {analysisSummary}
      </p>

      {/* SENSITIVE SOCIAL SERVICE ALERT */}
      {isSocialService ? (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', background: 'rgba(139, 92, 246, 0.2)', padding: '10px 12px', borderRadius: '12px', border: '1px solid rgba(167, 139, 250, 0.3)' }}>
          <div style={{ fontSize: '0.75rem', color: '#ddd6fe', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Lock size={14} color="#c084fc" /> 🔒 Bu şikâyet hasta bakımı/sosyal yardım içeriyor. Kamuya kapalıdır.
          </div>
          {onOpenSocialModal && (
            <button
              type="button"
              className="btn-primary"
              onClick={onOpenSocialModal}
              style={{ fontSize: '0.72rem', padding: '5px 10px', background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', whiteSpace: 'nowrap' }}
            >
              Gizli Forma Geç <ArrowRight size={12} />
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          className="btn-primary"
          onClick={() => onApplySuggestion && onApplySuggestion(categoryCode)}
          style={{ width: '100%', fontSize: '0.78rem', padding: '8px', justifyContent: 'center', background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' }}
        >
          <Check size={16} />
          Önerilen Kategoriyi ({categoryName}) Otomatik Seç & Uygula
        </button>
      )}
    </div>
  );
}
