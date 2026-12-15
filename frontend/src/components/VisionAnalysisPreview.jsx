import React, { useState } from 'react';
import { ScanSearch, Layers, Eye, AlertTriangle } from 'lucide-react';

/**
 * Yüklenen şikâyet fotoğrafı üzerinde bilgisayarlı görü çıktısını görselleştirir:
 *  - ROI (İlgi Bölgesi) çerçevesi + sınıf/güven etiketi
 *  - Orijinal fotoğraf <-> Sobel Kenar Haritası geçişi
 *  - Laplacian netlik, Sobel kenar yoğunluğu, parlaklık ve işlem süresi telemetrisi
 */
export default function VisionAnalysisPreview({ imageUrl, aiResult }) {
  const [viewMode, setViewMode] = useState('roi'); // 'roi' | 'edges'

  if (!imageUrl || !aiResult?.cvMetrics) return null;

  const { cvMetrics, shortLabel, confidenceScore, isUnrelated, inferenceTimeMs } = aiResult;
  const roi = cvMetrics.roiBox || { x: 0.15, y: 0.15, width: 0.7, height: 0.7 };

  const boxColor = isUnrelated
    ? '#f59e0b'
    : aiResult.priority === 'CRITICAL'
    ? '#ef4444'
    : '#10b981';

  const blurBadgeColor =
    cvMetrics.blurStatus === 'BLURRY'
      ? '#f87171'
      : cvMetrics.blurStatus === 'ACCEPTABLE'
      ? '#fbbf24'
      : '#34d399';

  const blurLabel =
    cvMetrics.blurStatus === 'BLURRY'
      ? 'Bulanık'
      : cvMetrics.blurStatus === 'ACCEPTABLE'
      ? 'Orta'
      : 'Net';

  return (
    <div
      style={{
        background: 'rgba(15, 23, 42, 0.78)',
        border: '1px solid rgba(56, 189, 248, 0.28)',
        borderRadius: '12px',
        padding: '10px',
        marginBottom: '10px'
      }}
    >
      {/* Üst Başlık ve Görünüm Değiştirme */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '8px',
          flexWrap: 'wrap'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.73rem',
            fontWeight: '700',
            color: '#7dd3fc'
          }}
        >
          <ScanSearch size={14} />
          <span>Görüntü İşleme Görsel Çıktısı (ROI & Sobel)</span>
        </div>

        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            type="button"
            onClick={() => setViewMode('roi')}
            style={{
              padding: '3px 8px',
              fontSize: '0.68rem',
              fontWeight: '700',
              borderRadius: '6px',
              border: '1px solid rgba(56, 189, 248, 0.35)',
              background: viewMode === 'roi' ? 'rgba(14, 165, 233, 0.3)' : 'rgba(255,255,255,0.05)',
              color: viewMode === 'roi' ? '#e0f2fe' : '#94a3b8',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <Eye size={11} /> Orijinal + ROI
          </button>

          {cvMetrics.edgeMapDataUrl && (
            <button
              type="button"
              onClick={() => setViewMode('edges')}
              style={{
                padding: '3px 8px',
                fontSize: '0.68rem',
                fontWeight: '700',
                borderRadius: '6px',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                background: viewMode === 'edges' ? 'rgba(16, 185, 129, 0.28)' : 'rgba(255,255,255,0.05)',
                color: viewMode === 'edges' ? '#d1fae5' : '#94a3b8',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Layers size={11} /> Sobel Kenar Haritası
            </button>
          )}
        </div>
      </div>

      {/* Görsel + ROI Bounding Box Katmanı */}
      <div
        style={{
          width: '100%',
          maxHeight: '220px',
          borderRadius: '10px',
          overflow: 'hidden',
          background: '#020617',
          border: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}
      >
        <div style={{ position: 'relative', display: 'inline-block', maxWidth: '100%', maxHeight: '220px', lineHeight: 0 }}>
          <img
            src={viewMode === 'edges' && cvMetrics.edgeMapDataUrl ? cvMetrics.edgeMapDataUrl : imageUrl}
            alt={viewMode === 'edges' ? 'Sobel Kenar Haritası' : 'Analiz Edilen Şikâyet Fotoğrafı'}
            style={{
              maxWidth: '100%',
              maxHeight: '220px',
              width: 'auto',
              height: 'auto',
              display: 'block'
            }}
          />

          {/* Tespit Edilen İlgi Bölgesi (ROI) Kutusu */}
          <div
            style={{
              position: 'absolute',
              left: `${Math.round(roi.x * 100)}%`,
              top: `${Math.round(roi.y * 100)}%`,
              width: `${Math.round(roi.width * 100)}%`,
              height: `${Math.round(roi.height * 100)}%`,
              border: `2px solid ${boxColor}`,
              borderRadius: '8px',
              boxShadow: `0 0 14px ${boxColor}66, inset 0 0 10px ${boxColor}26`,
              pointerEvents: 'none',
              boxSizing: 'border-box'
            }}
          >
            <span
              style={{
                position: 'absolute',
                top: roi.y < 0.16 ? '6px' : '-22px',
                left: '6px',
                background: boxColor,
                color: '#020617',
                fontSize: '0.66rem',
                fontWeight: '800',
                lineHeight: '1.2',
                padding: '2px 7px',
                borderRadius: '5px',
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 6px rgba(0,0,0,0.45)'
              }}
            >
              {shortLabel || aiResult.categoryCode} · %{confidenceScore}
            </span>
          </div>
        </div>
      </div>

      {/* Teknik CV Telemetri Şeridi */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: '6px',
          marginTop: '8px'
        }}
      >
        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '8px', padding: '5px 7px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.62rem', color: '#94a3b8' }}>Netlik (Laplacian)</div>
          <div style={{ fontSize: '0.73rem', fontWeight: '800', color: blurBadgeColor }}>
            %{cvMetrics.sharpnessScore} ({blurLabel})
          </div>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '8px', padding: '5px 7px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.62rem', color: '#94a3b8' }}>Sobel Kenar</div>
          <div style={{ fontSize: '0.73rem', fontWeight: '800', color: '#38bdf8' }}>
            %{cvMetrics.edgeDensity}
          </div>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '8px', padding: '5px 7px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.62rem', color: '#94a3b8' }}>Parlaklık</div>
          <div style={{ fontSize: '0.73rem', fontWeight: '800', color: '#e2e8f0' }}>
            %{cvMetrics.brightnessPercent}
          </div>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '8px', padding: '5px 7px', textAlign: 'center' }}>
          <div style={{ fontSize: '0.62rem', color: '#94a3b8' }}>Analiz Süresi</div>
          <div style={{ fontSize: '0.73rem', fontWeight: '800', color: '#c084fc' }}>
            {inferenceTimeMs ? `${inferenceTimeMs} ms` : `${cvMetrics.preprocessTimeMs} ms`}
          </div>
        </div>
      </div>

      {/* Bulanıklık / Pozlama Kalite Uyarıları */}
      {Array.isArray(cvMetrics.warnings) && cvMetrics.warnings.length > 0 && (
        <div
          style={{
            marginTop: '8px',
            background: 'rgba(245, 158, 11, 0.14)',
            border: '1px solid rgba(245, 158, 11, 0.35)',
            borderRadius: '8px',
            padding: '7px 10px',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px'
          }}
        >
          {cvMetrics.warnings.map((w, idx) => (
            <div key={idx} style={{ fontSize: '0.71rem', color: '#fde68a', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <AlertTriangle size={13} color="#fbbf24" style={{ flexShrink: 0 }} />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
