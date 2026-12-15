import React from 'react';
import { Sparkles, Bot, Check, AlertTriangle, ArrowRight, Lock, Cpu, RefreshCw, Wand2 } from 'lucide-react';
import VisionAnalysisPreview from './VisionAnalysisPreview';

export default function AiSuggestBadge({
  aiResult,
  isAnalyzing = false,
  analysisStageText = '',
  downloadProgress = null,
  analyzedImageUrl = null,
  autoApplied = false,
  onApplySuggestion,
  onApplyDraftText,
  onReanalyze,
  onOpenSocialModal
}) {
  // Analiz / Model İndirme Yükleniyor Durumu
  if (isAnalyzing) {
    return (
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.18) 0%, rgba(59, 130, 246, 0.12) 100%)',
          border: '1px solid rgba(56, 189, 248, 0.4)',
          padding: '14px 16px',
          borderRadius: '16px',
          marginTop: '10px',
          marginBottom: '10px',
          boxShadow: '0 8px 20px rgba(0, 0, 0, 0.3)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #0ea5e9, #2563eb)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Cpu size={16} color="white" />
            </div>
            <span style={{ fontSize: '0.84rem', fontWeight: '800', color: '#e0f2fe' }}>
              Görüntü İşleme Motoru Çalışıyor...
            </span>
          </div>

          {typeof downloadProgress === 'number' && downloadProgress > 0 && downloadProgress < 100 && (
            <span style={{ fontSize: '0.72rem', fontWeight: '800', color: '#38bdf8' }}>
              Model İndiriliyor %{downloadProgress}
            </span>
          )}
        </div>

        <p style={{ fontSize: '0.75rem', color: '#bae6fd', margin: '0 0 8px 0', lineHeight: '1.4' }}>
          {analysisStageText || 'Fotoğraf piksel ve derin öğrenme katmanlarından geçiriliyor...'}
        </p>

        {/* İlerleme Çubuğu */}
        <div style={{ width: '100%', height: '6px', background: 'rgba(15, 23, 42, 0.7)', borderRadius: '999px', overflow: 'hidden' }}>
          <div
            style={{
              width: typeof downloadProgress === 'number' && downloadProgress > 0 ? `${Math.min(100, downloadProgress)}%` : '68%',
              height: '100%',
              background: 'linear-gradient(90deg, #38bdf8, #3b82f6, #10b981)',
              borderRadius: '999px',
              transition: 'width 0.3s ease'
            }}
          />
        </div>
      </div>
    );
  }

  if (!aiResult) return null;

  const {
    categoryCode,
    categoryName,
    departmentName,
    confidenceScore,
    analysisSummary,
    isSocialService,
    isUnrelated,
    priority,
    topCandidates,
    modelLabel,
    suggestedTitle,
    suggestedDescription
  } = aiResult;

  const cardBackground = isSocialService
    ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.25) 0%, rgba(109, 40, 217, 0.15) 100%)'
    : isUnrelated
    ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.22) 0%, rgba(180, 83, 9, 0.14) 100%)'
    : priority === 'CRITICAL'
    ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.25) 0%, rgba(185, 28, 28, 0.15) 100%)'
    : 'linear-gradient(135deg, rgba(16, 185, 129, 0.18) 0%, rgba(37, 99, 235, 0.15) 100%)';

  const cardBorder = isSocialService
    ? '1px solid rgba(167, 139, 250, 0.4)'
    : isUnrelated
    ? '1px solid rgba(245, 158, 11, 0.45)'
    : priority === 'CRITICAL'
    ? '1px solid rgba(239, 68, 68, 0.45)'
    : '1px solid rgba(56, 189, 248, 0.4)';

  return (
    <div
      style={{
        background: cardBackground,
        border: cardBorder,
        padding: '14px 16px',
        borderRadius: '16px',
        marginTop: '10px',
        marginBottom: '10px',
        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.3)',
        animation: 'fadeIn 0.3s ease-in-out'
      }}
    >
      {/* Üst Başlık & Güven Skoru */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              background: isSocialService ? '#8b5cf6' : isUnrelated ? '#f59e0b' : priority === 'CRITICAL' ? '#ef4444' : '#0ea5e9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 12px rgba(59, 130, 246, 0.45)'
            }}
          >
            {isUnrelated ? <AlertTriangle size={16} color="white" /> : <Bot size={17} color="white" />}
          </div>

          <div>
            <div style={{ fontSize: '0.84rem', fontWeight: '800', color: 'white', display: 'flex', alignItems: 'center', gap: '5px' }}>
              Görüntü İşleme Otonom Sınıflandırma
              <Sparkles size={13} color="#fef08a" />
            </div>
            {modelLabel && (
              <div style={{ fontSize: '0.66rem', color: '#94a3b8' }}>
                Motor: {modelLabel}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: '800',
              padding: '3px 10px',
              borderRadius: '12px',
              background: isUnrelated ? 'rgba(245, 158, 11, 0.2)' : 'rgba(16, 185, 129, 0.2)',
              color: isUnrelated ? '#fcd34d' : '#34d399',
              border: isUnrelated ? '1px solid rgba(245, 158, 11, 0.35)' : '1px solid rgba(16, 185, 129, 0.35)'
            }}
          >
            %{confidenceScore} Güven
          </span>

          {onReanalyze && (
            <button
              type="button"
              onClick={onReanalyze}
              title="Fotoğrafı Yeniden Analiz Et"
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.16)',
                color: '#cbd5e1',
                borderRadius: '8px',
                padding: '4px 6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <RefreshCw size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Görsel Önizleme + ROI Bounding Box + Sobel Kenar Haritası */}
      {analyzedImageUrl && aiResult.cvMetrics && (
        <VisionAnalysisPreview imageUrl={analyzedImageUrl} aiResult={aiResult} />
      )}

      {/* Tespit Edilen Birim & Otomatik Uygulama Rozeti */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
        <div style={{ fontSize: '0.84rem', color: '#e2e8f0' }}>
          Tespit Edilen Birim:{' '}
          <strong style={{ color: isUnrelated ? '#fbbf24' : '#60a5fa' }}>{departmentName}</strong>{' '}
          <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>({categoryName})</span>
        </div>

        {autoApplied && !isUnrelated && (
          <span
            style={{
              fontSize: '0.69rem',
              fontWeight: '700',
              background: 'rgba(16, 185, 129, 0.2)',
              color: '#6ee7b7',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              padding: '2px 8px',
              borderRadius: '8px'
            }}
          >
            ✅ Kategori Otomatik Seçildi
          </span>
        )}
      </div>

      <p
        style={{
          fontSize: '0.77rem',
          color: '#cbd5e1',
          lineHeight: '1.45',
          margin: '0 0 10px 0',
          background: 'rgba(15, 23, 42, 0.55)',
          padding: '8px 12px',
          borderRadius: '10px'
        }}
      >
        {analysisSummary}
      </p>

      {/* En Yüksek 3 Aday Sınıf Olasılık Dağılımı (Tıklanabilir Hızlı Seçim) */}
      {Array.isArray(topCandidates) && topCandidates.length > 0 && (
        <div style={{ marginBottom: '10px' }}>
          <div style={{ fontSize: '0.69rem', fontWeight: '700', color: '#94a3b8', marginBottom: '6px' }}>
            🎯 Sınıf Olasılık Dağılımı (Değiştirmek için tıklayın):
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {topCandidates.map((cand) => {
              const isSelected = cand.categoryCode === categoryCode && !isUnrelated;
              return (
                <button
                  key={cand.categoryCode}
                  type="button"
                  onClick={() => onApplySuggestion && onApplySuggestion(cand.categoryCode, cand)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    background: isSelected ? 'rgba(59, 130, 246, 0.22)' : 'rgba(15, 23, 42, 0.48)',
                    border: isSelected ? '1px solid rgba(96, 165, 250, 0.5)' : '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '8px',
                    padding: '6px 9px',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.73rem', marginBottom: '4px' }}>
                    <span style={{ color: '#f1f5f9', fontWeight: isSelected ? '700' : '600' }}>
                      {cand.shortLabel} <span style={{ color: '#94a3b8', fontWeight: '500' }}>• {cand.departmentName}</span>
                    </span>
                    <span style={{ color: isSelected ? '#60a5fa' : '#94a3b8', fontWeight: '800' }}>%{cand.score}</span>
                  </div>
                  <div style={{ width: '100%', height: '4px', background: 'rgba(255,255,255,0.08)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${Math.min(100, Math.max(4, cand.score))}%`,
                        height: '100%',
                        background: isSelected ? 'linear-gradient(90deg, #38bdf8, #3b82f6)' : 'rgba(148, 163, 184, 0.55)',
                        borderRadius: '999px'
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Aksiyon Butonları */}
      {isSocialService ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(139, 92, 246, 0.2)',
            padding: '10px 12px',
            borderRadius: '12px',
            border: '1px solid rgba(167, 139, 250, 0.3)'
          }}
        >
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {!isUnrelated && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => onApplySuggestion && onApplySuggestion(categoryCode)}
              style={{ width: '100%', fontSize: '0.78rem', padding: '8px', justifyContent: 'center', background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' }}
            >
              <Check size={15} />
              Kategoriyi ({categoryName}) Uygula
            </button>
          )}

          {!isUnrelated && onApplyDraftText && (suggestedTitle || suggestedDescription) && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onApplyDraftText(suggestedTitle, suggestedDescription)}
              style={{
                width: '100%',
                fontSize: '0.76rem',
                padding: '7px 10px',
                justifyContent: 'center',
                background: 'rgba(16, 185, 129, 0.14)',
                borderColor: 'rgba(16, 185, 129, 0.35)',
                color: '#a7f3d0'
              }}
            >
              <Wand2 size={14} />
              Önerilen Başlık ve Açıklamayı Otomatik Doldur
            </button>
          )}
        </div>
      )}
    </div>
  );
}
