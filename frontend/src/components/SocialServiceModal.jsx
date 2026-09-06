import React, { useState } from 'react';
import { HeartHandshake, ShieldCheck, Lock, AlertCircle, X, Send, Phone, MapPin, UserCheck, Sparkles } from 'lucide-react';

export default function SocialServiceModal({ isOpen, onClose, onSubmit, currentUser }) {
  const [categoryCode, setCategoryCode] = useState('ELDERLY_CARE');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [phone, setPhone] = useState(currentUser?.phone || '0532 000 0000');
  const [addressText, setAddressText] = useState('Sur / Diyarbakır');
  const [priority, setPriority] = useState('NORMAL');
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState(false);

  if (!isOpen) return null;

  const categories = [
    { code: 'ELDERLY_CARE', name: '👴 Yaşlı Bakımı & Evde Destek', desc: '65 yaş üstü yalnız yaşayan büyüklerimiz için evde özbakım, ziyaret ve destek.' },
    { code: 'DISABILITY_SUPPORT', name: '♿ Engelli Hizmetleri & Erişilebilirlik', desc: 'Engelli vatandaşlarımız için medikal malzeme, ev düzenlemesi ve erişim desteği.' },
    { code: 'HOME_CARE', name: '🏠 Evde Sağlık & Temizlik Hizmeti', desc: 'Kronik hasta veya hareket kısıtı bulunan vatandaşlarımıza evde sağlık / temizlik yardımı.' },
    { code: 'BASIC_NEEDS', name: '📦 Gıda, Aşevi & Yakacak Yardımı', desc: 'Dar gelirli ve ihtiyaç sahibi aileler için temel gıda, sıcak yemek ve kışlık yakacak desteği.' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !description) return;

    const selectedCat = categories.find(c => c.code === categoryCode);

    const serviceReq = {
      userId: currentUser ? currentUser.id : 'vatandas-demo-user',
      categoryCode,
      categoryName: selectedCat ? selectedCat.name : categoryCode,
      title,
      description,
      phone,
      addressText,
      priority,
      status: 'RECEIVED',
      createdAt: new Date().toISOString()
    };

    onSubmit(serviceReq);
    setIsSubmittedSuccess(true);
    setTimeout(() => {
      setIsSubmittedSuccess(false);
      setTitle('');
      setDescription('');
      onClose();
    }, 2200);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(5, 8, 22, 0.85)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '16px'
    }}>
      <div style={{
        background: 'linear-gradient(145deg, #0f172a, #1e1b4b)',
        border: '1px solid #3b82f640',
        borderRadius: '24px',
        maxWidth: '460px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
        color: '#f8fafc',
        padding: '24px',
        position: 'relative'
      }}>
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: 'rgba(255, 255, 255, 0.1)',
            border: 'none',
            color: '#94a3b8',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <X size={18} />
        </button>

        {isSubmittedSuccess ? (
          <div style={{ textAlign: 'center', padding: '40px 10px' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #10b981, #059669)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px auto',
              boxShadow: '0 0 20px rgba(16, 185, 129, 0.4)'
            }}>
              <ShieldCheck size={36} color="#ffffff" />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#10b981', marginBottom: '8px' }}>
              Başvurunuz Güvenle Alındı
            </h3>
            <p style={{ fontSize: '14px', color: '#cbd5e1', lineHeight: '1.5' }}>
              Gizli Sosyal Hizmet başvurunuz yetkili Sosyal Hizmetler ekibimize ulaştırılmıştır. 
              En kısa sürede tarafınızla iletişime geçilecektir.
            </p>
          </div>
        ) : (
          <>
            {/* Header Title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{
                background: 'linear-gradient(135deg, #8b5cf6, #6366f1)',
                padding: '10px',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <HeartHandshake size={24} color="#ffffff" />
              </div>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, color: '#f3e8ff' }}>
                  Sosyal Hizmet & Destek Başvurusu
                </h3>
                <p style={{ fontSize: '12px', color: '#a78bfa', margin: '2px 0 0 0' }}>
                  Diyarbakır Büyükşehir Belediyesi Sosyal Hizmetler
                </p>
              </div>
            </div>

            {/* Privacy Guarantee Box */}
            <div style={{
              background: 'rgba(99, 102, 241, 0.12)',
              border: '1px solid rgba(139, 92, 246, 0.3)',
              borderRadius: '16px',
              padding: '12px 14px',
              marginBottom: '20px',
              display: 'flex',
              gap: '10px',
              alignItems: 'flex-start'
            }}>
              <Lock size={20} color="#a78bfa" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div style={{ fontSize: '12px', color: '#ddd6fe', lineHeight: '1.4' }}>
                <strong style={{ color: '#c084fc', display: 'block', marginBottom: '2px' }}>🔒 %100 Gizlilik Garantisi</strong>
                Bu başvuru <strong>kesinlikle haritada veya kamuya açık alanlarda yayınlanmaz</strong>. Yalnızca belediyemizin Sosyal Hizmetler uzmanları görebilir.
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Category Select */}
              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                  Başvuru Türü
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {categories.map((cat) => (
                    <div
                      key={cat.code}
                      onClick={() => setCategoryCode(cat.code)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '12px',
                        border: categoryCode === cat.code ? '1.5px solid #a78bfa' : '1px solid #334155',
                        background: categoryCode === cat.code ? 'rgba(139, 92, 246, 0.2)' : 'rgba(30, 41, 59, 0.5)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <div style={{ fontSize: '13px', fontWeight: 'bold', color: categoryCode === cat.code ? '#f3e8ff' : '#cbd5e1' }}>
                        {cat.name}
                      </div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                        {cat.desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Title Input */}
              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                  Başvuru Başlığı / İhtiyaç Özeti *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Evde bakım ve gıda desteği talebi"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    background: '#0f172a',
                    border: '1px solid #334155',
                    color: '#ffffff',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Description Input */}
              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                  Detaylı Açıklama & Özel Durum *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="İhtiyaç durumunu ve varsa bakıma muhtaç birey detaylarını yazabilirsiniz..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    background: '#0f172a',
                    border: '1px solid #334155',
                    color: '#ffffff',
                    fontSize: '13px',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                />
              </div>

              {/* Phone & Address */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                    <Phone size={12} /> İletişim Tel *
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: '10px',
                      background: '#0f172a',
                      border: '1px solid #334155',
                      color: '#ffffff',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                    <MapPin size={12} /> İlçe / Adres *
                  </label>
                  <input
                    type="text"
                    required
                    value={addressText}
                    onChange={(e) => setAddressText(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      borderRadius: '10px',
                      background: '#0f172a',
                      border: '1px solid #334155',
                      color: '#ffffff',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>

              {/* Priority Select */}
              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                  Durum / Aciliyet
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: '10px',
                    background: '#0f172a',
                    border: '1px solid #334155',
                    color: '#ffffff',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                >
                  <option value="NORMAL">Normal İhtiyaç</option>
                  <option value="URGENT">⚡ Acil Sosyal Destek Talebi</option>
                </select>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                style={{
                  marginTop: '8px',
                  padding: '12px',
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, #8b5cf6, #6366f1)',
                  border: 'none',
                  color: '#ffffff',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 14px rgba(139, 92, 246, 0.4)',
                  transition: 'transform 0.1s ease'
                }}
              >
                <Send size={16} /> Gizli Başvuruyu Gönder
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
