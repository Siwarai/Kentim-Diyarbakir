import React, { useState, useRef } from 'react';
import { MapPin, Camera, PlusCircle, ThumbsUp, MessageSquare, AlertTriangle, Send, RefreshCw, Layers, ChevronRight, CheckCircle2, AlertCircle, X, HeartHandshake, Lock, ShieldCheck, Megaphone, Archive, Clock, Bell, Upload, Home, Navigation, Map, UserCheck, Edit, Trash2 } from 'lucide-react';
import MapComponent from '../components/MapComponent';
import LocationPickerModal from '../components/LocationPickerModal';
import Emergency112Modal from '../components/Emergency112Modal';
import PhotoWarningModal from '../components/PhotoWarningModal';
import DuplicateWarningModal from '../components/DuplicateWarningModal';
import SocialServiceModal from '../components/SocialServiceModal';
import OfficialNoticeModal from '../components/OfficialNoticeModal';
import ArchiveViewModal from '../components/ArchiveViewModal';
import NotificationDrawerModal from '../components/NotificationDrawerModal';
import CityPollModal from '../components/CityPollModal';
import AiSuggestBadge from '../components/AiSuggestBadge';
import { analyzeCivicComplaintImage, preloadVisionModel } from '../utils/visionClassifierEngine';
import { Vote, Sparkles, ScanSearch } from 'lucide-react';

import { getUserFullName } from '../utils/userUtils';

const CIVIC_CATEGORIES = [
  { code: 'ROAD_DAMAGE',    icon: '🛣️', name: 'Yol, Asfalt ve Kaldırım Hasarı', dept: 'Fen İşleri / Karayolları' },
  { code: 'WATER',          icon: '💧', name: 'Su Arızası, Boru Patlağı ve Altyapı', dept: 'DİSKİ' },
  { code: 'ELECTRICITY',    icon: '⚡', name: 'Elektrik Kesintisi, Trafo ve Aydınlatma Arızası', dept: 'Fen İşleri / DEDAŞ' },
  { code: 'WASTE',          icon: '🗑️', name: 'Çöp Birikintisi, Atık ve Çevre Temizliği', dept: 'Çevre Koruma' },
  { code: 'ZABITA',         icon: '🏪', name: 'Esnaf Denetimi, Kaldırım İşgali ve Zabıta', dept: 'Zabıta' },
  { code: 'FIRE_STUBBLE',   icon: '🌾', name: 'Anız Yangını ve Arazi Yangın Riskleri', dept: 'İtfaiye / Zabıta' },
  { code: 'SOCIAL_ASSIST',  icon: '🤝', name: 'Sosyal Yardım, Gıda ve Aşevi Desteği', dept: 'Sosyal Hizmetler' },
  { code: 'ELDERLY_CARE',   icon: '👴', name: 'Evde Yaşlı Bakımı ve Engelli Destek Hizmeti', dept: 'Sosyal Hizmetler' },
  { code: 'LIGHTING',       icon: '💡', name: 'Sokak Lambası ve Elektrik Kesintisi', dept: 'Fen İşleri' },
  { code: 'ANIMALS',        icon: '🐾', name: 'Sokak Hayvanları Bakım ve Barınak Talebi', dept: 'Veteriner İşleri' },
  { code: 'PARK_DAMAGE',    icon: '🌳', name: 'Park, Çocuk Oyun Grubu ve Bank Hasarı', dept: 'Park ve Bahçeler' },
  { code: 'TRANSPORT',      icon: '🚌', name: 'Toplu Taşıma, Otobüs ve Durak Şikayeti', dept: 'Ulaşım' },
  { code: 'NOISE',          icon: '📢', name: 'Gürültü Kirliliği ve Çevre Sağlığı', dept: 'Çevre Koruma' },
  { code: 'EMERGENCY',      icon: '🚨', name: 'Acil Durum ve Afet Uyarısı', dept: 'AKOM / İtfaiye' },
  { code: 'OTHER',          icon: '📌', name: 'Diğer (Bireysel Talep, Öneri ve Şikayetler)', dept: 'Çözüm Merkezi' },
];

export default function CitizenMobileView({ reports, officialNotices, serviceRequests = [], archivedReports = [], notifications = [], polls = [], onAddReport, onDeleteReport, onEditReport, onSupportReport, onAddComment, onReopenReport, onAddServiceRequest, onMarkNotificationAsRead, onMarkAllNotificationsAsRead, onSendTestNotification, onVotePoll, currentUser }) {
  const [activeTab, setActiveTab] = useState('feed'); // 'feed', 'my_reports', 'map', 'create', 'social'
  const [selectedReport, setSelectedReport] = useState(null);
  const [newCommentText, setNewCommentText] = useState('');
  const [isPollModalOpen, setIsPollModalOpen] = useState(false);

  // Edit & Delete State
  const [deletingReportId, setDeletingReportId] = useState(null);
  const [editingReport, setEditingReport] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState('ROAD_DAMAGE');
  const [editImageUrls, setEditImageUrls] = useState([]);

  // Filter My Reports
  const myReports = (Array.isArray(reports) ? reports : []).filter(r => {
    if (!currentUser) return true;
    const uId = currentUser.id ? String(currentUser.id) : '';
    const rUserId = r.userId ? String(r.userId) : '';
    const nameMatch = r.publicDisplayName && (
      (currentUser.publicDisplayName && r.publicDisplayName === currentUser.publicDisplayName) ||
      (currentUser.displayName && r.publicDisplayName === currentUser.displayName)
    );
    return (rUserId && uId && rUserId === uId) || nameMatch;
  });

  // Instagram-style Inline Comments & Support state
  const [inlineCommentInputs, setInlineCommentInputs] = useState({});
  const [expandedCommentReports, setExpandedCommentReports] = useState({});

  const toggleComments = (reportId) => {
    setExpandedCommentReports(prev => ({
      ...prev,
      [reportId]: !prev[reportId]
    }));
  };

  // Map to Feed Navigation & Highlight Handler
  const [highlightedReportId, setHighlightedReportId] = useState(null);

  const handleSelectReportFromMap = (report) => {
    if (!report || !report.id) return;

    setActiveTab('feed');
    setHighlightedReportId(report.id);
    setExpandedCommentReports(prev => ({
      ...prev,
      [report.id]: true
    }));

    setTimeout(() => {
      const element = document.getElementById(`report-card-${report.id}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 150);

    setTimeout(() => {
      setHighlightedReportId(null);
    }, 4500);
  };

  // New Report Form State
  const [formCategory, setFormCategory] = useState('ROAD_DAMAGE');
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formAddress, setFormAddress] = useState('⏳ Canlı GPS Konumunuz Alınıyor...');
  const [formLat, setFormLat] = useState(37.9190);
  const [formLng, setFormLng] = useState(40.2320);
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formImageUrls, setFormImageUrls] = useState([]);

  // Görüntü İşleme (Computer Vision / CLIP) Analiz Durumu
  const [visionResult, setVisionResult] = useState(null);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [visionStageText, setVisionStageText] = useState('');
  const [visionDownloadProgress, setVisionDownloadProgress] = useState(null);
  const [analyzedImageUrl, setAnalyzedImageUrl] = useState(null);
  const [categoryAutoSelectedByAi, setCategoryAutoSelectedByAi] = useState(false);
  const [titleAutoFilledByAi, setTitleAutoFilledByAi] = useState(false);
  const [visionError, setVisionError] = useState('');
  const visionRequestSeqRef = useRef(0);

  // Reopen / Objection State
  const [reopeningReport, setReopeningReport] = useState(null);
  const [reopenReason, setReopenReason] = useState('');
  const [reopenPhotoUrl, setReopenPhotoUrl] = useState('');
  
  // Modals
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [isPhotoWarningOpen, setIsPhotoWarningOpen] = useState(false);
  const [isDuplicateWarningOpen, setIsDuplicateWarningOpen] = useState(false);
  const [isSocialModalOpen, setIsSocialModalOpen] = useState(false);
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [currentNoticeIndex, setCurrentNoticeIndex] = useState(0);
  const [nearbyReport, setNearbyReport] = useState(null);
  const [nearbyDistance, setNearbyDistance] = useState(0);
  const [pendingReportObj, setPendingReportObj] = useState(null);
  const [selectedFullImage, setSelectedFullImage] = useState(null);

  // Location Picker & Confirmation State (Getir / Yemeksepeti Style)
  const [isLocationPickerOpen, setIsLocationPickerOpen] = useState(false);
  const [locationConfirmed, setLocationConfirmed] = useState(false);
  const [isAutoLocating, setIsAutoLocating] = useState(false);
  const [gpsErrorMsg, setGpsErrorMsg] = useState('');

  const handleStartEdit = (report) => {
    setEditingReport(report);
    setEditTitle(report.title || '');
    setEditDescription(report.description || '');
    setEditCategory(report.categoryCode || report.categoryName || 'ROAD_DAMAGE');
    
    let photos = [];
    if (Array.isArray(report.imageUrls) && report.imageUrls.length > 0) {
      photos = [...report.imageUrls];
    } else {
      if (report.imageUrl) photos.push(report.imageUrl);
      if (report.beforeAfterImageUrl) photos.push(report.beforeAfterImageUrl);
      if (report.proofImageUrl) photos.push(report.proofImageUrl);
    }
    setEditImageUrls(photos);
  };

  const handleSaveEditSubmit = (e) => {
    e.preventDefault();
    if (!editingReport) return;

    const updated = {
      ...editingReport,
      title: editTitle,
      description: editDescription,
      categoryCode: editCategory,
      categoryName: editCategory,
      imageUrl: editImageUrls[0] || null,
      beforeAfterImageUrl: editImageUrls[1] || null,
      proofImageUrl: editImageUrls[2] || null,
      imageUrls: editImageUrls
    };

    if (onEditReport) {
      onEditReport(updated);
    }
    setEditingReport(null);
  };

  const editFileInputRef = useRef(null);

  const handleEditFileChange = async (e) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0) {
      const promises = files.map(file => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (evt) => resolve(evt.target.result);
          reader.readAsDataURL(file);
        });
      });

      const rawImages = await Promise.all(promises);
      const compressedImages = await Promise.all(rawImages.map(img => compressImage(img)));
      setEditImageUrls(prev => [...prev, ...compressedImages]);
    }
  };

  const handleRemoveEditPhoto = (idx) => {
    setEditImageUrls(prev => prev.filter((_, i) => i !== idx));
  };

  const handleAddEditPhoto = () => {
    const sampleCategoryImages = {
      ZABITA: "/uploads/desktop_img_6_Ekran_goruntusu_2026-09-09_115559.png",
      WATER: "/uploads/desktop_img_3_Ekran_goruntusu_2026-09-08_211316.png",
      WASTE: "/uploads/desktop_img_5_Ekran_goruntusu_2026-09-09_114658.png",
      ROAD_DAMAGE: "/uploads/desktop_img_1_Ekran_goruntusu_2026-09-08_172340.png"
    };
    const newPic = sampleCategoryImages[editCategory] || sampleCategoryImages.ROAD_DAMAGE;
    if (editImageUrls.length < 3) {
      setEditImageUrls(prev => [...prev, newPic]);
    }
  };

  const handleAutoDetectGPS = () => {
    setGpsErrorMsg('');
    setIsAutoLocating(true);
    setFormAddress('⏳ Canlı GPS Konumunuz Alınıyor...');

    if (!navigator.geolocation) {
      setIsAutoLocating(false);
      setGpsErrorMsg('Cihazınızda GPS konum servisi bulunamadı.');
      setFormAddress('Diyarbakır (Lütfen haritadan konumunuzu seçiniz)');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setFormLat(lat);
        setFormLng(lng);

        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`, {
            headers: { 'Accept-Language': 'tr' }
          });
          if (res.ok) {
            const data = await res.json();
            if (data && data.address) {
              const road = data.address.road || data.address.pedestrian || data.address.suburb || data.address.neighbourhood || '';
              const suburb = data.address.suburb || data.address.district || data.address.town || 'Diyarbakır';
              setFormAddress(`${suburb}${road ? ' / ' + road : ''} / Diyarbakır`);
              setIsAutoLocating(false);
              return;
            }
          }
        } catch (e) {}

        let district = 'Diyarbakır';
        if (lat > 37.928) district = 'Kayapınar';
        else if (lng > 40.215) district = 'Sur';
        else if (lat > 37.915 && lng > 40.200) district = 'Yenişehir';
        else district = 'Bağlar';

        setFormAddress(`${district} / Diyarbakır`);
        setIsAutoLocating(false);
      },
      (err) => {
        setIsAutoLocating(false);
        setGpsErrorMsg('Cihaz GPS konum izni verilemedi veya zaman aşımına uğradı.');
        setFormAddress('Diyarbakır (Lütfen haritadan konumunuzu seçiniz)');
      },
      { timeout: 10000, enableHighAccuracy: true, maximumAge: 0 }
    );
  };

  React.useEffect(() => {
    if (activeTab === 'create') {
      if (!locationConfirmed) {
        handleAutoDetectGPS();
      }
      // Bildir sekmesine girildiğinde CLIP görüntü işleme modelini arka planda hazırla
      const unsubscribe = preloadVisionModel((progressInfo) => {
        if (progressInfo.stage === 'MODEL_DOWNLOAD' && typeof progressInfo.progress === 'number') {
          setVisionDownloadProgress(progressInfo.progress);
        } else if (progressInfo.stage === 'MODEL_READY') {
          setVisionDownloadProgress(100);
        }
      });
      return unsubscribe;
    }
  }, [activeTab]);

  const categories = [
    { code: 'ROAD_DAMAGE', name: 'Yol / Kaldırım', icon: '🛣️', dept: 'Fen İşleri / Karayolları' },
    { code: 'WASTE', name: 'Çevre / Çöp', icon: '🗑️', dept: 'Çevre Koruma' },
    { code: 'WATER', name: 'Su / Altyapı', icon: '💧', dept: 'DİSKİ' },
    { code: 'ZABITA', name: 'Zabıta / Kamu Alanı', icon: '👮', dept: 'Zabıta' },
    { code: 'EMERGENCY', name: 'Acil / Afet Uyarısı', icon: '🚨', dept: 'İtfaiye / Afet' }
  ];

  const calculateDistanceMeters = (lat1, lon1, lat2, lon2) => {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  };

  const handleCategoryChange = (catCode, isFromAi = false) => {
    setFormCategory(catCode);
    setCategoryAutoSelectedByAi(isFromAi);
    if (catCode === 'EMERGENCY' && !isFromAi) {
      setIsEmergencyModalOpen(true);
    }
  };

  const runImageVisionAnalysis = async (imageSrc) => {
    if (!imageSrc) return;
    const reqSeq = ++visionRequestSeqRef.current;

    setAnalyzedImageUrl(imageSrc);
    setIsAnalyzingImage(true);
    setVisionResult(null);
    setVisionError('');
    setVisionStageText('Görsel piksel düzeyinde ön işleniyor (Laplacian & Sobel)...');

    try {
      const result = await analyzeCivicComplaintImage(imageSrc, {
        onStageChange: (_stage, msg) => {
          if (visionRequestSeqRef.current === reqSeq) {
            setVisionStageText(msg);
          }
        },
        onProgress: (info) => {
          if (visionRequestSeqRef.current === reqSeq && typeof info.progress === 'number') {
            setVisionDownloadProgress(info.progress);
          }
        }
      });

      if (visionRequestSeqRef.current !== reqSeq) return;

      setVisionResult(result);

      if (result && !result.isUnrelated) {
        const validCategory = CIVIC_CATEGORIES.find((c) => c.code === result.categoryCode);
        if (validCategory) {
          setFormCategory(validCategory.code);
          setCategoryAutoSelectedByAi(true);
        }
        // Kullanıcı elle başlık yazmadıysa (veya önceki başlık da AI önerisiyse) otomatik doldur
        setFormTitle((prevTitle) => {
          if (!prevTitle.trim() || titleAutoFilledByAi) {
            setTitleAutoFilledByAi(true);
            return result.suggestedTitle || prevTitle;
          }
          return prevTitle;
        });
      }
    } catch (err) {
      console.error('Görüntü işleme analiz hatası:', err);
      if (visionRequestSeqRef.current === reqSeq) {
        setVisionError('Fotoğraf okunamadı veya analiz edilemedi. Lütfen farklı bir görsel yükleyin ya da kategoriyi manuel seçin.');
      }
    } finally {
      if (visionRequestSeqRef.current === reqSeq) {
        setIsAnalyzingImage(false);
        setVisionStageText('');
      }
    }
  };

  const handleApplyVisionSuggestion = (catCode, candidateObj) => {
    const validCategory = CIVIC_CATEGORIES.find((c) => c.code === catCode);
    if (!validCategory) return;

    setFormCategory(validCategory.code);
    setCategoryAutoSelectedByAi(true);

    if (visionResult && candidateObj) {
      setVisionResult((prev) =>
        prev
          ? {
              ...prev,
              categoryCode: validCategory.code,
              categoryName: validCategory.name,
              departmentName: validCategory.dept,
              shortLabel: candidateObj.shortLabel || validCategory.name,
              confidenceScore: candidateObj.score || prev.confidenceScore,
              isUnrelated: false
            }
          : prev
      );
    }
  };

  const handleApplyVisionDraftText = (suggestedTitle, suggestedDescription) => {
    if (suggestedTitle) {
      setFormTitle(suggestedTitle);
      setTitleAutoFilledByAi(true);
    }
    if (suggestedDescription) {
      setFormDescription(suggestedDescription);
    }
  };

  const cameraInputRef = useRef(null);
  const fileInputRef = useRef(null);

  const compressImage = (base64Str) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const maxWidth = 800;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.65));
      };
      img.onerror = () => resolve(base64Str);
      img.src = base64Str;
    });
  };

  const handleFileChange = async (e) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length > 0) {
      const promises = files.map(file => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (evt) => resolve(evt.target.result);
          reader.readAsDataURL(file);
        });
      });

      const rawImages = await Promise.all(promises);
      const compressedImages = await Promise.all(rawImages.map(img => compressImage(img)));
      setFormImageUrls(prev => [...prev, ...compressedImages]);
      setIsPhotoWarningOpen(false);
      // Yüklenen son fotoğrafı anında görüntü işleme motorundan geçir
      if (compressedImages.length > 0) {
        runImageVisionAnalysis(compressedImages[compressedImages.length - 1]);
      }
    }
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleSelectSamplePhoto = () => {
    const sampleCategoryImages = {
      ZABITA: "/uploads/desktop_img_6_Ekran_goruntusu_2026-09-09_115559.png",
      WATER: "/uploads/desktop_img_3_Ekran_goruntusu_2026-09-08_211316.png",
      WASTE: "/uploads/desktop_img_5_Ekran_goruntusu_2026-09-09_114658.png",
      ROAD_DAMAGE: "/uploads/desktop_img_1_Ekran_goruntusu_2026-09-08_172340.png"
    };
    const chosenImg = sampleCategoryImages[formCategory] || sampleCategoryImages.ROAD_DAMAGE;
    setFormImageUrls(prev => [...prev, chosenImg]);
    setIsPhotoWarningOpen(false);
    runImageVisionAnalysis(chosenImg);
  };

  const handleRemovePhoto = (index) => {
    setFormImageUrls(prev => {
      const next = prev.filter((_, i) => i !== index);
      if (next.length === 0) {
        visionRequestSeqRef.current++;
        setVisionResult(null);
        setVisionError('');
        setAnalyzedImageUrl(null);
        setIsAnalyzingImage(false);
        setCategoryAutoSelectedByAi(false);
      } else if (prev[index] === analyzedImageUrl) {
        runImageVisionAnalysis(next[next.length - 1]);
      }
      return next;
    });
  };

  const executeSubmitReport = (reportToSubmit) => {
    onAddReport(reportToSubmit);
    setFormTitle('');
    setFormDescription('');
    setFormImageUrl('');
    setFormImageUrls([]);
    setVisionResult(null);
    setVisionError('');
    setAnalyzedImageUrl(null);
    setIsAnalyzingImage(false);
    setCategoryAutoSelectedByAi(false);
    setTitleAutoFilledByAi(false);
    setPendingReportObj(null);
    setIsDuplicateWarningOpen(false);
    setActiveTab('feed');
  };

  const handleSubmitReport = (e) => {
    e.preventDefault();
    if (!formTitle || !formDescription) return;

    const catObj = CIVIC_CATEGORIES.find(c => c.code === formCategory);
    const primaryImg = (formImageUrls && formImageUrls.length > 0) ? formImageUrls[0] : (formImageUrl ? formImageUrl : null);
    const finalImageUrls = (formImageUrls && formImageUrls.length > 0) ? formImageUrls : (primaryImg ? [primaryImg] : []);

    const newReport = {
      id: "report-" + Date.now(),
      userId: currentUser ? currentUser.id : "vatandas-app-user",
      publicDisplayName: currentUser ? (currentUser.publicDisplayName || 'A.Y.') : "A.Y.",
      categoryCode: formCategory,
      categoryName: catObj ? catObj.name : formCategory,
      departmentName: catObj ? catObj.dept : "Fen İşleri / Karayolları",
      title: formTitle,
      description: formDescription,
      latitude: formLat,
      longitude: formLng,
      addressText: formAddress,
      imageUrl: primaryImg,
      imageUrls: finalImageUrls,
      aiVisionMetadata: visionResult
        ? {
            detectedCategoryCode: visionResult.categoryCode,
            detectedDepartment: visionResult.departmentName,
            confidenceScore: visionResult.confidenceScore,
            engineMode: visionResult.engineMode,
            modelLabel: visionResult.modelLabel,
            sharpnessScore: visionResult.cvMetrics?.sharpnessScore,
            edgeDensity: visionResult.cvMetrics?.edgeDensity,
            detectedTags: visionResult.detectedTags || []
          }
        : null,
      visibility: "PUBLIC",
      priority: formCategory === 'EMERGENCY' || formCategory === 'FIRE_STUBBLE' ? 'CRITICAL' : 'NORMAL',
      status: "NEW",
      supportCount: 0,
      supportedUserIds: [],
      comments: [],
      createdAt: new Date().toISOString()
    };

    let foundNearby = null;
    let minDistance = 999999;

    for (let r of reports) {
      if (r.latitude && r.longitude && r.status !== 'RESOLVED' && r.status !== 'ARCHIVED') {
        let dist = calculateDistanceMeters(formLat, formLng, r.latitude, r.longitude);
        if (dist <= 100 && dist < minDistance) {
          minDistance = dist;
          foundNearby = r;
        }
      }
    }

    if (foundNearby) {
      setNearbyReport(foundNearby);
      setNearbyDistance(minDistance);
      setPendingReportObj(newReport);
      setIsDuplicateWarningOpen(true);
    } else {
      executeSubmitReport(newReport);
    }
  };

  const handleSupportNearby = (nearbyId) => {
    onSupportReport(nearbyId);
    setIsDuplicateWarningOpen(false);
    setFormTitle('');
    setFormDescription('');
    setFormImageUrl('');
    setActiveTab('feed');
  };

  const handleReopenSubmit = (e) => {
    e.preventDefault();
    if (!reopeningReport || !reopenReason) return;

    onReopenReport(reopeningReport.id, reopenReason, reopenPhotoUrl);
    setReopeningReport(null);
    setReopenReason('');
    setReopenPhotoUrl('');
  };

  return (
    <div style={{ maxWidth: '1360px', width: '100%', margin: '0 auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '14px', background: '#090d16', minHeight: 'calc(100vh - 70px)', color: '#f8fafc' }}>
      
      {/* Citizen Portal Welcome Hero Banner */}
      <div style={{ background: 'linear-gradient(135deg, rgba(15,23,42,0.95) 0%, rgba(30,58,138,0.35) 100%)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', boxShadow: '0 10px 25px rgba(0,0,0,0.3)' }}>
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: '800', color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '2px' }}>
            DİYARBAKIR BÜYÜKŞEHİR BELEDİYESİ • VATANDAŞ KATILIMLI KENT PORTALI
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            Hoş Geldiniz, {getUserFullName(currentUser)} 👋
          </h2>
          <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '2px', maxWidth: '600px', lineHeight: '1.35' }}>
            Diyarbakır şehrinde karşılaştığınız sorunları fotoğraf ve konum ile bildirin, mahallenizin kararlarına oy verin ve canlı müdahale durumlarını izleyin.
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button 
            className={activeTab === 'feed' ? "btn-primary" : "btn-secondary"} 
            onClick={() => setActiveTab('feed')}
            style={{ padding: '7px 14px', fontSize: '0.8rem', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Home size={15} />
            🏠 Ana Sayfa
          </button>

          <button 
            onClick={() => setIsPollModalOpen(true)}
            style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.2) 0%, rgba(59,130,246,0.2) 100%)', border: '1px solid rgba(16,185,129,0.4)', color: '#34d399', padding: '7px 14px', borderRadius: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '700', fontSize: '0.8rem' }}
          >
            <Vote size={15} />
            🗳️ Şehir Anketleri ({polls.length})
          </button>

          <button 
            onClick={() => setIsNotificationModalOpen(true)}
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: '#f8fafc', padding: '7px 14px', borderRadius: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '600', fontSize: '0.8rem' }}
          >
            <Bell size={15} color="#60a5fa" />
            Bildirimler
            {(Array.isArray(notifications) ? notifications : []).filter(n => !n.isRead).length > 0 && (
              <span style={{ background: '#ef4444', color: 'white', padding: '1px 6px', borderRadius: '8px', fontSize: '0.68rem', fontWeight: '800' }}>
                {(Array.isArray(notifications) ? notifications : []).filter(n => !n.isRead).length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Portal Main Grid Layout (Left Sidebar + Main View Area) */}
      <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
        
        {/* Modern Left Sidebar Panel */}
        <aside style={{ width: '265px', minWidth: '240px', display: 'flex', flexDirection: 'column', gap: '12px', flexShrink: 0 }}>
          
          {/* 1. Portal Gezinme Menüsü */}
          <div style={{ background: 'rgba(15,23,42,0.85)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '6px', backdropFilter: 'blur(12px)', boxShadow: '0 8px 24px rgba(0,0,0,0.25)' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '2px', paddingLeft: '4px' }}>
              📌 GEZİNME MENÜSÜ
            </div>
            {[
              { key: 'feed', icon: Layers, label: 'Canlı Şehir Akışı', count: reports.length },
              { key: 'my_reports', icon: UserCheck, label: 'Paylaşımlarım', count: myReports.length },
              { key: 'map', icon: MapPin, label: 'Sorun / Talep Haritası' },
              { key: 'create', icon: PlusCircle, label: 'Yeni Sorun / Talep İlet' },
              { key: 'social', icon: HeartHandshake, label: 'Sosyal Destek', badge: '%100 Gizli' },
            ].map(t => {
              const IconComponent = t.icon;
              const isActive = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => setActiveTab(t.key)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '10px',
                    border: '1px solid ' + (isActive ? 'rgba(59, 130, 246, 0.4)' : 'transparent'),
                    background: isActive ? 'linear-gradient(135deg, rgba(37,99,235,0.3) 0%, rgba(124,58,237,0.3) 100%)' : 'rgba(255,255,255,0.02)',
                    color: isActive ? '#ffffff' : '#cbd5e1',
                    fontWeight: isActive ? '700' : '600',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <IconComponent size={16} color={isActive ? '#60a5fa' : '#94a3b8'} />
                    <span>{t.label}</span>
                  </div>
                  {t.count !== undefined && (
                    <span style={{ background: isActive ? 'rgba(96,165,250,0.3)' : 'rgba(255,255,255,0.08)', color: isActive ? '#93c5fd' : '#94a3b8', padding: '1px 6px', borderRadius: '8px', fontSize: '0.68rem', fontWeight: '700' }}>
                      {t.count}
                    </span>
                  )}
                  {t.badge && (
                    <span style={{ background: 'rgba(139,92,246,0.3)', color: '#c4b5fd', padding: '1px 5px', borderRadius: '6px', fontSize: '0.65rem', fontWeight: '800' }}>
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* 2. Hızlı Hizmetler & Katılım Kartları */}
          <div style={{ background: 'rgba(15,23,42,0.85)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', backdropFilter: 'blur(12px)', boxShadow: '0 8px 24px rgba(0,0,0,0.25)' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', paddingLeft: '4px' }}>
              ⚡ HIZLI HİZMETLER & KATILIM
            </div>

            {/* Katılımcı Bütçe & Şehir Anketleri Kartı */}
            <div 
              onClick={() => setIsPollModalOpen(true)}
              style={{
                background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.16) 0%, rgba(16, 185, 129, 0.16) 100%)',
                border: '1px solid rgba(59, 130, 246, 0.35)',
                borderRadius: '12px',
                padding: '9px 11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'transform 0.2s ease, border-color 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ background: 'linear-gradient(135deg, #2563eb 0%, #059669 100%)', padding: '7px', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Vote size={16} color="#ffffff" />
                </div>
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#e0f2fe' }}>
                    Katılımcı Bütçe & Anketler
                  </div>
                  <div style={{ fontSize: '0.68rem', color: '#38bdf8', marginTop: '1px' }}>
                    🗳️ Oy Ver ({polls.length > 0 ? `${polls.length} Aktif` : 'Anket Yok'})
                  </div>
                </div>
              </div>
              <ChevronRight size={15} color="#38bdf8" />
            </div>

            {/* Sosyal Hizmet Hızlı Erişim Kartı */}
            <div 
              onClick={() => setIsSocialModalOpen(true)}
              style={{
                background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.16) 0%, rgba(99, 102, 241, 0.16) 100%)',
                border: '1px dashed rgba(167, 139, 250, 0.45)',
                borderRadius: '12px',
                padding: '9px 11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'transform 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)', padding: '7px', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <HeartHandshake size={16} color="#ffffff" />
                </div>
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#f3e8ff' }}>
                    Sosyal Destek Başvurusu
                  </div>
                  <div style={{ fontSize: '0.68rem', color: '#c084fc', marginTop: '1px' }}>
                    🔒 %100 Gizli (Haritada Gizli)
                  </div>
                </div>
              </div>
              <ChevronRight size={15} color="#a78bfa" />
            </div>

            {/* Kent Arşivi & Geçmiş Bildirimler */}
            <div
              onClick={() => setIsArchiveModalOpen(true)}
              style={{
                background: 'rgba(245, 158, 11, 0.08)',
                border: '1px solid rgba(245, 158, 11, 0.25)',
                borderRadius: '12px',
                padding: '9px 11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ background: 'rgba(245, 158, 11, 0.2)', padding: '7px', borderRadius: '9px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Archive size={16} color="#fbbf24" />
                </div>
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#fef3c7' }}>
                    Çözülen Kent Arşivi
                  </div>
                  <div style={{ fontSize: '0.68rem', color: '#fbbf24', marginTop: '1px' }}>
                    📦 {archivedReports.length} Geçmiş Rapor
                  </div>
                </div>
              </div>
              <ChevronRight size={15} color="#fbbf24" />
            </div>

            {/* Acil Durum & Alo DBB / 112 Butonu */}
            <button
              onClick={() => setIsEmergencyModalOpen(true)}
              style={{
                background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(220, 38, 38, 0.3) 100%)',
                border: '1px solid rgba(239, 68, 68, 0.5)',
                color: '#fca5a5',
                borderRadius: '10px',
                padding: '9px 10px',
                cursor: 'pointer',
                fontWeight: '700',
                fontSize: '0.78rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                boxShadow: '0 4px 12px rgba(239,68,68,0.2)'
              }}
            >
              <AlertTriangle size={15} color="#ef4444" />
              🚨 Acil Durum / Alo DBB Hattı
            </button>
          </div>

          {/* 3. Resmî Duyuru & Kesinti Widget'ı */}
          {officialNotices.length > 0 && (
            <div
              onClick={() => setIsNoticeModalOpen(true)}
              style={{
                background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.16) 0%, rgba(59, 130, 246, 0.16) 100%)',
                border: '1px solid rgba(168, 85, 247, 0.35)',
                borderRadius: '16px',
                padding: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                backdropFilter: 'blur(12px)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '0.68rem', fontWeight: '800', color: '#c084fc', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Megaphone size={14} color="#c084fc" /> 🏛️ RESMÎ BELEDİYE ({officialNotices.length})
                </div>
                <span style={{ fontSize: '0.68rem', color: '#38bdf8', fontWeight: '700', textDecoration: 'underline' }}>
                  Tümü
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#f8fafc', marginTop: '1px' }}>
                {officialNotices[currentNoticeIndex % officialNotices.length]?.title}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#cbd5e1', lineHeight: '1.35', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {officialNotices[currentNoticeIndex % officialNotices.length]?.content}
              </div>
            </div>
          )}

        </aside>

        {/* Main Content Area */}
        <main style={{ flex: 1, minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {activeTab === 'feed' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#94a3b8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Aktif Kent Bildirimleri (7 Günlük / 1 Haftalık)</span>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.7rem', color: '#60a5fa', fontWeight: '700' }}>{reports.length} Aktif</span>
                  <button
                    onClick={() => setIsArchiveModalOpen(true)}
                    style={{
                      background: 'rgba(245, 158, 11, 0.15)',
                      border: '1px solid rgba(245, 158, 11, 0.3)',
                      borderRadius: '8px',
                      color: '#fbbf24',
                      padding: '2px 7px',
                      fontSize: '0.68rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Archive size={11} /> Arşiv ({archivedReports.length})
                  </button>
                </div>
              </div>

              {reports.map((report) => {
                const isHighlighted = highlightedReportId === report.id;

                return (
                  <div 
                    id={`report-card-${report.id}`}
                    key={report.id} 
                    className="glass-card" 
                    style={{ 
                      padding: '12px', 
                      display: 'flex', 
                      flexDirection: 'column', 
                      gap: '8px', 
                      borderRadius: '12px',
                      border: isHighlighted ? '2px solid #3b82f6' : undefined,
                      boxShadow: isHighlighted ? '0 0 24px rgba(59, 130, 246, 0.7), 0 0 12px rgba(59, 130, 246, 0.4)' : undefined,
                      transition: 'all 0.4s ease'
                    }}
                  >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span className={`badge badge-${(report.status || 'new').toLowerCase()}`}>
                        {report.status}
                      </span>
                      {report.aiVisionMetadata && (
                        <span
                          style={{
                            fontSize: '0.64rem',
                            fontWeight: '700',
                            padding: '2px 7px',
                            borderRadius: '999px',
                            background: 'rgba(14, 165, 233, 0.16)',
                            color: '#7dd3fc',
                            border: '1px solid rgba(56, 189, 248, 0.35)'
                          }}
                          title={`Model: ${report.aiVisionMetadata.modelLabel || 'CLIP ViT-B/32'} | Netlik: %${report.aiVisionMetadata.sharpnessScore ?? '-'}`}
                        >
                          🤖 AI Görüntü Analizi · %{report.aiVisionMetadata.confidenceScore}
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: '0.88rem', fontWeight: '700', color: '#f8fafc', marginTop: '4px' }}>
                      {report.title}
                    </h3>
                  </div>
                  <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
                    {report.publicDisplayName || 'A.Y.'}
                  </span>
                </div>

                <p style={{ fontSize: '0.78rem', color: '#cbd5e1', lineHeight: '1.35' }}>
                  {report.description}
                </p>

                {/* Multi-Photo Gallery & High-Res Image Display */}
                {(() => {
                  const images = (Array.isArray(report.imageUrls) && report.imageUrls.length > 0) 
                    ? report.imageUrls 
                    : (report.imageUrl ? [report.imageUrl] : []);

                  if (images.length === 0 || report.status === 'RESOLVED') return null;

                  if (images.length === 1) {
                    return (
                      <div 
                        onClick={() => setSelectedFullImage(images[0])}
                        style={{ 
                          position: 'relative', 
                          width: '100%', 
                          borderRadius: '10px', 
                          overflow: 'hidden', 
                          cursor: 'pointer', 
                          border: '1px solid rgba(255,255,255,0.1)',
                          background: '#040814',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center'
                        }}
                      >
                        <img
                          src={images[0]}
                          alt="Bildirim Görseli"
                          style={{ 
                            width: '100%', 
                            maxHeight: '340px', 
                            objectFit: 'cover', 
                            display: 'block', 
                            borderRadius: '10px' 
                          }}
                        />
                        <div style={{ position: 'absolute', bottom: '8px', right: '8px', background: 'rgba(0,0,0,0.65)', color: 'white', padding: '4px 10px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: '600', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          🔍 HD Büyüt
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ fontSize: '0.74rem', color: '#60a5fa', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        📸 {images.length} Adet Yüklenen Kanıt Fotoğrafı (Instagram Tarzı Tam Görünüm)
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: images.length === 2 ? '1fr 1fr' : 'repeat(auto-fill, minmax(160px, 1fr))', gap: '8px' }}>
                        {images.map((imgUrl, imgIdx) => (
                          <div
                            key={imgIdx}
                            onClick={() => setSelectedFullImage(imgUrl)}
                            style={{ 
                              position: 'relative', 
                              width: '100%',
                              borderRadius: '12px', 
                              overflow: 'hidden', 
                              cursor: 'pointer', 
                              border: '1px solid rgba(255,255,255,0.12)',
                              background: '#040814',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            <img
                              src={imgUrl}
                              alt={`Kanıt ${imgIdx + 1}`}
                              style={{ 
                                width: '100%', 
                                maxHeight: '360px', 
                                objectFit: 'contain', 
                                display: 'block',
                                borderRadius: '12px' 
                              }}
                            />
                            <div style={{ position: 'absolute', bottom: '6px', right: '6px', background: 'rgba(0,0,0,0.7)', color: 'white', padding: '3px 8px', borderRadius: '6px', fontSize: '0.68rem', fontWeight: '600' }}>
                              🔍 {imgIdx + 1}/{images.length}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* BEFORE & AFTER PROOF CARD (When Resolved) */}
                {report.status === 'RESOLVED' && (
                  <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '12px', padding: '10px', marginTop: '2px' }}>
                    <div style={{ fontSize: '0.74rem', fontWeight: '700', color: '#34d399', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      📸 ÇÖZÜM KANITI (ÖNCESİ / SONRASI)
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <div>
                        <div style={{ fontSize: '0.68rem', color: '#94a3b8', marginBottom: '2px' }}>Öncesi (Vatandaş)</div>
                        <img src={report.imageUrl} alt="Öncesi Fotoğrafı" style={{ width: '100%', height: '85px', objectFit: 'cover', borderRadius: '8px' }} />
                      </div>
                      <div>
                        <div style={{ fontSize: '0.68rem', color: '#34d399', marginBottom: '2px' }}>Sonrası (Belediye Çözüm)</div>
                        <img src={report.beforeAfterImageUrl || "/uploads/desktop_img_1_Ekran_goruntusu_2026-09-08_172340.png"} alt="Sonrası Fotoğrafı" style={{ width: '100%', height: '85px', objectFit: 'cover', borderRadius: '8px' }} />
                      </div>
                    </div>
                  </div>
                )}

                <div style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={14} color="#3b82f6" />
                  {report.addressText || 'Diyarbakır'}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  {(() => {
                    const uid = currentUser ? (currentUser.id || currentUser.publicDisplayName || 'vatandas-app-user') : 'vatandas-app-user';
                    const isSupported = Array.isArray(report.supportedUserIds) && report.supportedUserIds.includes(uid);
                    const realSupportCount = Array.isArray(report.supportedUserIds) ? report.supportedUserIds.length : (report.supportCount || 0);

                    return (
                      <button
                        className={isSupported ? "btn-primary" : "btn-secondary"}
                        onClick={() => onSupportReport(report.id)}
                        style={{
                          padding: '6px 12px',
                          fontSize: '0.75rem',
                          background: isSupported ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' : undefined,
                          borderColor: isSupported ? '#60a5fa' : undefined,
                          color: isSupported ? 'white' : undefined,
                          fontWeight: isSupported ? '700' : '500'
                        }}
                        title={isSupported ? "Destekten Vazgeç" : "Ben de bu sorunu yaşıyorum"}
                      >
                        👍 Ben de Yaşıyorum ({realSupportCount})
                      </button>
                    );
                  })()}

                  <button
                    className="btn-secondary"
                    onClick={() => toggleComments(report.id)}
                    style={{
                      padding: '6px 12px',
                      fontSize: '0.75rem',
                      background: expandedCommentReports[report.id] ? 'rgba(59, 130, 246, 0.2)' : undefined,
                      borderColor: expandedCommentReports[report.id] ? '#3b82f6' : undefined,
                      color: expandedCommentReports[report.id] ? '#60a5fa' : undefined
                    }}
                  >
                    💬 Yorumlar ({report.comments ? report.comments.length : 0})
                  </button>

                  {report.status === 'RESOLVED' && (
                    <button
                      className="btn-danger"
                      onClick={() => setReopeningReport(report)}
                      style={{ padding: '6px 8px', fontSize: '0.72rem' }}
                    >
                      ⚠️ İtiraz Et (Sorun Devam Ediyor)
                    </button>
                  )}
                  {/* Owner Edit & Delete Actions */}
                  {(() => {
                    const uId = currentUser ? String(currentUser.id || '') : '';
                    const rUserId = report.userId ? String(report.userId) : '';
                    const isOwner = currentUser && (
                      (rUserId && uId && rUserId === uId) ||
                      (report.publicDisplayName && (
                        (currentUser.publicDisplayName && report.publicDisplayName === currentUser.publicDisplayName) ||
                        (currentUser.displayName && report.publicDisplayName === currentUser.displayName)
                      ))
                    );

                    if (!isOwner) return null;

                    return (
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <button
                          className="btn-secondary"
                          onClick={() => {
                            setEditingReport(report);
                            setEditTitle(report.title || '');
                            setEditDescription(report.description || '');
                            setEditCategory(report.categoryCode || 'ROAD_DAMAGE');
                            setEditImageUrls(Array.isArray(report.imageUrls) && report.imageUrls.length > 0 ? [...report.imageUrls] : (report.imageUrl ? [report.imageUrl] : []));
                          }}
                          style={{ padding: '6px 10px', fontSize: '0.72rem', background: 'rgba(59, 130, 246, 0.15)', borderColor: 'rgba(59, 130, 246, 0.4)', color: '#60a5fa' }}
                          title="Bildirimi Düzenle"
                        >
                          ✏️ Düzenle
                        </button>
                        <button
                          className="btn-danger"
                          onClick={() => setDeletingReportId(report.id)}
                          style={{ padding: '6px 10px', fontSize: '0.72rem' }}
                          title="Bildirimi Kalıcı Olarak Sil"
                        >
                          🗑️ Sil
                        </button>
                      </div>
                    );
                  })()}
                </div>

                {/* INSTAGRAM-STYLE INLINE COMMENTS CONTAINER (No popup modal!) */}
                {expandedCommentReports[report.id] && (
                  <div style={{ marginTop: '8px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>💬 Yorumlar ({report.comments ? report.comments.length : 0})</span>
                      <span style={{ fontSize: '0.68rem', color: '#64748b' }}>Instagram Tarzı Yorum Akışı</span>
                    </div>

                    {/* List of Comments */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '240px', overflowY: 'auto', paddingRight: '4px' }}>
                      {Array.isArray(report.comments) && report.comments.length > 0 ? (
                        report.comments.map((c, i) => (
                          <div key={i} style={{ background: 'rgba(255,255,255,0.04)', padding: '8px 12px', borderRadius: '10px', borderLeft: '3px solid #3b82f6' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem' }}>
                              <span style={{ fontWeight: '700', color: '#60a5fa' }}>👤 {c.userDisplayName || 'Vatandaş A.Y.'}</span>
                              {c.createdAt && <span style={{ fontSize: '0.66rem', color: '#64748b' }}>{new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
                            </div>
                            <div style={{ fontSize: '0.82rem', color: '#cbd5e1', marginTop: '3px', lineHeight: '1.4' }}>
                              {c.content}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div style={{ fontSize: '0.78rem', color: '#64748b', fontStyle: 'italic', padding: '6px 0' }}>
                          Henüz yorum yapılmamış. İlk yorumu siz yapın!
                        </div>
                      )}
                    </div>

                    {/* Inline Comment Form */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const text = inlineCommentInputs[report.id];
                        if (text && text.trim()) {
                          onAddComment(report.id, text.trim());
                          setInlineCommentInputs(prev => ({ ...prev, [report.id]: '' }));
                        }
                      }}
                      style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px' }}
                    >
                      <input
                        type="text"
                        className="form-control"
                        placeholder="💬 Yorum ekleyin..."
                        value={inlineCommentInputs[report.id] || ''}
                        onChange={(e) => setInlineCommentInputs(prev => ({ ...prev, [report.id]: e.target.value }))}
                        style={{ flex: 1, padding: '8px 12px', fontSize: '0.82rem', borderRadius: '10px', background: 'rgba(15,23,42,0.8)', border: '1px solid rgba(255,255,255,0.12)', color: 'white' }}
                      />
                      <button
                        type="submit"
                        className="btn-primary"
                        style={{ padding: '8px 16px', fontSize: '0.8rem', borderRadius: '10px', whiteSpace: 'nowrap' }}
                      >
                        Gönder
                      </button>
                    </form>
                  </div>
                )}
              </div>
            );
          })}
          </div>
        )}

        {/* TAB: MY REPORTS (Paylaşımlarım) */}
        {activeTab === 'my_reports' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#60a5fa', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(59,130,246,0.1)', padding: '10px 14px', borderRadius: '12px', border: '1px solid rgba(59,130,246,0.25)' }}>
              <span>📝 Paylaşımlarım ({myReports.length} Adet Bildiriminiz)</span>
              <button onClick={() => setActiveTab('create')} className="btn-primary" style={{ padding: '5px 10px', fontSize: '0.72rem' }}>
                <PlusCircle size={14} /> Yeni Bildirim Ekle
              </button>
            </div>

            {myReports.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📝</div>
                <h4 style={{ fontSize: '0.95rem', color: '#f8fafc', fontWeight: '700' }}>Henüz Bir Bildirim Paylaşmadınız</h4>
                <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '4px', maxWidth: '400px', margin: '4px auto 14px auto' }}>
                  Diyarbakır şehrinde gördüğünüz sorunları ve taleplerinizi paylaşarak anında çözüme ulaştırabilirsiniz.
                </p>
                <button onClick={() => setActiveTab('create')} className="btn-primary">
                  <PlusCircle size={15} /> Hemen İlk Bildirimi Oluştur
                </button>
              </div>
            ) : (
              myReports.map((report) => (
                <div key={report.id} className="glass-card" style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', borderRadius: '12px', borderLeft: '4px solid #3b82f6' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <span className={`badge badge-${(report.status || 'new').toLowerCase()}`}>
                        {report.status}
                      </span>
                      <h3 style={{ fontSize: '0.88rem', fontWeight: '700', color: '#f8fafc', marginTop: '4px' }}>
                        {report.title}
                      </h3>
                    </div>
                    <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
                      {report.publicDisplayName || 'A.Y.'}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.78rem', color: '#cbd5e1', lineHeight: '1.35' }}>
                    {report.description}
                  </p>

                  <div style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={14} color="#3b82f6" />
                    {report.addressText || 'Diyarbakır'}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontSize: '0.72rem', color: '#60a5fa', fontWeight: '600' }}>
                      👍 {Array.isArray(report.supportedUserIds) ? report.supportedUserIds.length : (report.supportCount || 0)} Destek
                    </div>

                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <button
                        className="btn-secondary"
                        onClick={() => {
                          setEditingReport(report);
                          setEditTitle(report.title || '');
                          setEditDescription(report.description || '');
                          setEditCategory(report.categoryCode || 'ROAD_DAMAGE');
                          setEditImageUrls(Array.isArray(report.imageUrls) && report.imageUrls.length > 0 ? [...report.imageUrls] : (report.imageUrl ? [report.imageUrl] : []));
                        }}
                        style={{ padding: '6px 10px', fontSize: '0.72rem', background: 'rgba(59, 130, 246, 0.15)', borderColor: 'rgba(59, 130, 246, 0.4)', color: '#60a5fa' }}
                        title="Bildirimi Düzenle"
                      >
                        ✏️ Düzenle
                      </button>
                      <button
                        className="btn-danger"
                        onClick={() => setDeletingReportId(report.id)}
                        style={{ padding: '6px 10px', fontSize: '0.72rem' }}
                        title="Bildirimi Kalıcı Olarak Sil"
                      >
                        🗑️ Sil
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: MAP (Harita) */}
        {activeTab === 'map' && (
          <div style={{ width: '100%', height: '620px', borderRadius: '20px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 12px 30px rgba(0,0,0,0.5)' }}>
            <MapComponent reports={reports} officialNotices={officialNotices} onSelectReport={handleSelectReportFromMap} />
          </div>
        )}

        {/* TAB 3: CREATE REPORT (Yeni Bildirim Oluştur — Görüntü İşleme Destekli) */}
        {activeTab === 'create' && (
          <form onSubmit={handleSubmitReport} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'white', margin: 0 }}>
                Yeni Sorun / Talep Bildirimi
              </h3>
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: '700',
                  padding: '3px 9px',
                  borderRadius: '999px',
                  background: 'rgba(14, 165, 233, 0.16)',
                  color: '#7dd3fc',
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <ScanSearch size={12} /> AI Görüntü İşleme Aktif
              </span>
            </div>

            {/* ADIM 1: FOTOĞRAF YÜKLEME & OTOMATİK GÖRÜNTÜ İŞLEME */}
            <div
              className="form-group"
              style={{
                background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(14, 116, 144, 0.18) 100%)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                borderRadius: '16px',
                padding: '14px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ margin: 0, color: '#e0f2fe', fontWeight: '700', fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={14} color="#38bdf8" />
                  1. Fotoğraf Yükle — Sistem Sorunu Otomatik Tanısın
                </label>
                {formImageUrls.length > 0 && (
                  <span style={{ fontSize: '0.73rem', color: '#34d399', fontWeight: '700' }}>
                    {formImageUrls.length} Fotoğraf
                  </span>
                )}
              </div>

              <p style={{ fontSize: '0.73rem', color: '#94a3b8', margin: '0 0 10px 0', lineHeight: '1.4' }}>
                Çöp konteyneri, yol çukuru, su patlağı, kırık lamba veya park hasarı fotoğrafı ekleyin; tarayıcı içi derin öğrenme (CLIP) ve piksel analizi (Laplacian / Sobel) ilgili kategoriyi ve belediye birimini otomatik seçsin.
              </p>

              {/* Hidden Inputs */}
              <input
                type="file"
                ref={cameraInputRef}
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                multiple
                style={{ display: 'none' }}
              />
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleFileChange}
                multiple
                style={{ display: 'none' }}
              />

              {/* İki Ayrı Seçenek Butonu */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setIsPhotoWarningOpen(true)}
                  style={{ padding: '10px', fontSize: '0.78rem', justifyContent: 'center', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
                >
                  <Camera size={16} /> Kamera ile Çek
                </button>

                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setIsPhotoWarningOpen(true)}
                  style={{ padding: '10px', fontSize: '0.78rem', justifyContent: 'center', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' }}
                >
                  <Upload size={16} /> Galeriden Yükle
                </button>
              </div>

              {/* TCK 134 Yasal Uyarı Kutusu */}
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: '10px', padding: '8px 10px', fontSize: '0.71rem', color: '#fca5a5', lineHeight: '1.35' }}>
                ⚖️ <strong>Yasal Uyarı (TCK Madde 134):</strong> Şahısların özel fotoğrafları, yüzleri veya araç plakaları yüklenemez.
              </div>

              {/* Yüklenen Fotoğraflar Galerisi / Thumbnails */}
              {formImageUrls.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: '8px', marginTop: '10px' }}>
                  {formImageUrls.map((url, idx) => {
                    const isCurrentlyAnalyzed = url === analyzedImageUrl;
                    return (
                      <div
                        key={idx}
                        onClick={() => runImageVisionAnalysis(url)}
                        title="Bu fotoğrafı görüntü işleme ile analiz etmek için tıklayın"
                        style={{
                          position: 'relative',
                          height: '84px',
                          borderRadius: '10px',
                          overflow: 'hidden',
                          cursor: 'pointer',
                          border: isCurrentlyAnalyzed
                            ? '2px solid #38bdf8'
                            : '2px solid rgba(16, 185, 129, 0.45)',
                          boxShadow: isCurrentlyAnalyzed ? '0 0 10px rgba(56, 189, 248, 0.45)' : 'none'
                        }}
                      >
                        <img src={url} alt={`Yüklenen Kanıt ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        {isCurrentlyAnalyzed && (
                          <span
                            style={{
                              position: 'absolute',
                              bottom: '3px',
                              left: '3px',
                              background: 'rgba(14, 165, 233, 0.9)',
                              color: 'white',
                              fontSize: '0.58rem',
                              fontWeight: '800',
                              padding: '1px 5px',
                              borderRadius: '4px'
                            }}
                          >
                            AI Analiz
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(evt) => {
                            evt.stopPropagation();
                            handleRemovePhoto(idx);
                          }}
                          style={{
                            position: 'absolute',
                            top: '4px',
                            right: '4px',
                            background: 'rgba(239, 68, 68, 0.9)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '50%',
                            width: '22px',
                            height: '22px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.5)'
                          }}
                          title="Fotoğrafı Kaldır"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {visionError && !isAnalyzingImage && (
                <div style={{ marginTop: '10px', background: 'rgba(245, 158, 11, 0.14)', border: '1px solid rgba(245, 158, 11, 0.35)', borderRadius: '10px', padding: '8px 10px', fontSize: '0.73rem', color: '#fde68a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertCircle size={14} color="#fbbf24" style={{ flexShrink: 0 }} />
                  <span>{visionError}</span>
                </div>
              )}

              {/* Görüntü İşleme Canlı Analiz Sonuç Kartı */}
              <AiSuggestBadge
                aiResult={visionResult}
                isAnalyzing={isAnalyzingImage}
                analysisStageText={visionStageText}
                downloadProgress={visionDownloadProgress}
                analyzedImageUrl={analyzedImageUrl}
                autoApplied={categoryAutoSelectedByAi}
                onApplySuggestion={handleApplyVisionSuggestion}
                onApplyDraftText={handleApplyVisionDraftText}
                onReanalyze={analyzedImageUrl ? () => runImageVisionAnalysis(analyzedImageUrl) : null}
                onOpenSocialModal={() => setIsSocialModalOpen(true)}
              />
            </div>

            {/* ADIM 2: KATEGORİ SEÇİMİ (AI OTOMATİK GÜNCELLER, VATANDAŞ DEĞİŞTİREBİLİR) */}
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '4px', flexWrap: 'wrap' }}>
                <label style={{ margin: 0 }}>2. Kategori ve İlgili Belediye Birimi</label>
                {categoryAutoSelectedByAi && (
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: '700',
                      color: '#34d399',
                      background: 'rgba(16, 185, 129, 0.16)',
                      border: '1px solid rgba(16, 185, 129, 0.35)',
                      padding: '2px 8px',
                      borderRadius: '999px'
                    }}
                  >
                    🤖 Görüntü İşleme ile Otomatik Seçildi
                  </span>
                )}
              </div>
              <select
                className="form-control"
                value={formCategory}
                onChange={(e) => handleCategoryChange(e.target.value, false)}
                style={
                  categoryAutoSelectedByAi
                    ? { borderColor: 'rgba(16, 185, 129, 0.65)', boxShadow: '0 0 0 2px rgba(16, 185, 129, 0.18)' }
                    : undefined
                }
              >
                {CIVIC_CATEGORIES.map(c => (
                  <option key={c.code} value={c.code}>{c.icon} {c.name} ({c.dept})</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                <label style={{ margin: 0 }}>3. Sorun Başlığı</label>
                {titleAutoFilledByAi && (
                  <span style={{ fontSize: '0.67rem', color: '#7dd3fc', fontWeight: '700' }}>
                    ✨ AI Önerisi (düzenleyebilirsiniz)
                  </span>
                )}
              </div>
              <input
                type="text"
                className="form-control"
                placeholder="Örn: Abdulkadir Aksu Caddesi yol yapım çalışması yarım bırakılmış"
                value={formTitle}
                onChange={(e) => {
                  setFormTitle(e.target.value);
                  setTitleAutoFilledByAi(false);
                }}
                required
              />
            </div>

            <div className="form-group">
              <label>4. Detaylı Açıklama</label>
              <textarea
                className="form-control"
                placeholder="Sorun veya talebinizi detaylı olarak açıklayınız"
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ margin: 0 }}>📍 Sorun / Talep Konumu (Diyarbakır)</label>
                <button
                  type="button"
                  onClick={handleAutoDetectGPS}
                  disabled={isAutoLocating}
                  style={{ background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', color: '#60a5fa', padding: '4px 10px', borderRadius: '8px', fontSize: '0.74rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '700' }}
                >
                  <Navigation size={12} />
                  {isAutoLocating ? 'GPS Alınıyor...' : '🎯 Otomatik Konum Bul'}
                </button>
              </div>

              {/* Getir / Yemeksepeti Style Location Confirmation Card */}
              <div style={{ background: 'linear-gradient(135deg, rgba(15,23,42,0.95) 0%, rgba(30,58,138,0.4) 100%)', border: '1px solid rgba(59,130,246,0.35)', borderRadius: '16px', padding: '16px', marginBottom: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#60a5fa', fontWeight: '800', fontSize: '0.86rem' }}>
                    <MapPin size={18} color="#3b82f6" />
                    <span>{locationConfirmed ? '📍 Onaylanmış Konum' : '📍 Otomatik Tespit Edilen Konum'}</span>
                  </div>
                  <span style={{ fontSize: '0.72rem', background: locationConfirmed ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)', color: locationConfirmed ? '#34d399' : '#fbbf24', padding: '3px 8px', borderRadius: '10px', fontWeight: '700' }}>
                    {locationConfirmed ? '✅ Konum Onaylandı' : '⏳ Onay Bekliyor'}
                  </span>
                </div>

                <div style={{ fontSize: '0.94rem', fontWeight: '700', color: '#ffffff', marginBottom: '4px' }}>
                  {formAddress}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '14px' }}>
                  🎯 Koordinat: Enlem {formLat.toFixed(4)}, Boylam {formLng.toFixed(4)}
                </div>

                {/* Confirmation Prompt */}
                {gpsErrorMsg && (
                  <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5', padding: '8px 12px', borderRadius: '10px', fontSize: '0.76rem', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertCircle size={16} />
                    <span>{gpsErrorMsg} <strong>Lütfen 'Haritada Değiştir' butonuna tıklayıp konumunuzu seçiniz.</strong></span>
                  </div>
                )}

                {!locationConfirmed ? (
                  <div>
                    <div style={{ fontSize: '0.78rem', color: '#e2e8f0', fontWeight: '600', marginBottom: '10px', background: 'rgba(255,255,255,0.05)', padding: '8px 12px', borderRadius: '8px', borderLeft: '3px solid #3b82f6' }}>
                      ❓ Bu konumu onaylıyor musunuz?
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => setLocationConfirmed(true)}
                        style={{ padding: '10px', fontSize: '0.82rem', justifyContent: 'center', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
                      >
                        <CheckCircle2 size={16} /> Evet, Konumu Onayla
                      </button>

                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => setIsLocationPickerOpen(true)}
                        style={{ padding: '10px', fontSize: '0.82rem', justifyContent: 'center', background: 'rgba(239, 68, 68, 0.15)', borderColor: 'rgba(239, 68, 68, 0.3)', color: '#fca5a5' }}
                      >
                        <Map size={16} /> Hayır, Haritada Değiştir
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.76rem', color: '#34d399', fontWeight: '600' }}>
                      ✨ Sorun/talep bu adrese haritada işlenecek.
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsLocationPickerOpen(true)}
                      style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: '#60a5fa', padding: '6px 12px', borderRadius: '8px', fontSize: '0.76rem', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Map size={14} /> Haritada Yeniden Seç
                    </button>
                  </div>
                )}
              </div>

              <input
                type="text"
                className="form-control"
                value={formAddress}
                onChange={(e) => { setFormAddress(e.target.value); setLocationConfirmed(true); }}
                placeholder="Adres girmek veya düzeltmek için tıklayın..."
              />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: '10px' }}>
              <Send size={18} />
              Bildirimi Gönder
            </button>
          </form>
        )}

        {/* TAB 4: SOCIAL SERVICES (Gizli Sosyal Hizmet Başvurularım) */}
        {activeTab === 'social' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ background: 'rgba(139, 92, 246, 0.15)', border: '1px solid rgba(139, 92, 246, 0.3)', borderRadius: '16px', padding: '14px' }}>
              <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#f3e8ff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Lock size={16} color="#c084fc" /> Gizli Sosyal Hizmet Başvuruları
              </div>
              <p style={{ fontSize: '0.76rem', color: '#cbd5e1', marginTop: '6px', lineHeight: '1.4' }}>
                Yaşlı bakımı, engelli desteği, evde temizlik veya gıda/aşevi talepleriniz kamuya kapalıdır. 
                Burada yalnızca sizin gönderdiğiniz özel başvuruların takibi yer alır.
              </p>
              <button
                onClick={() => setIsSocialModalOpen(true)}
                className="btn-primary"
                style={{ marginTop: '10px', width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg, #8b5cf6, #6366f1)' }}
              >
                <HeartHandshake size={16} /> Yeni Gizli Başvuru Yap
              </button>
            </div>

            <div style={{ fontSize: '0.85rem', fontWeight: '600', color: '#94a3b8', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Başvurularım ({(Array.isArray(serviceRequests) ? serviceRequests : []).length})</span>
            </div>

            {(Array.isArray(serviceRequests) ? serviceRequests : []).length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px 10px', color: '#64748b', fontSize: '0.82rem' }}>
                Henüz gizli sosyal hizmet başvurunuz bulunmamaktadır.
              </div>
            ) : (
              (Array.isArray(serviceRequests) ? serviceRequests : []).map((req) => (
                <div key={req.id} className="glass-card" style={{ padding: '14px', borderLeft: '4px solid #8b5cf6', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem', background: 'rgba(139, 92, 246, 0.25)', color: '#ddd6fe', padding: '3px 8px', borderRadius: '12px', fontWeight: '600' }}>
                      {req.categoryName}
                    </span>
                    <span style={{
                      fontSize: '0.7rem',
                      padding: '2px 8px',
                      borderRadius: '10px',
                      fontWeight: '700',
                      background: req.status === 'COMPLETED' ? 'rgba(16, 185, 129, 0.2)' : req.status === 'PLANNED' ? 'rgba(168, 85, 247, 0.2)' : 'rgba(234, 179, 8, 0.2)',
                      color: req.status === 'COMPLETED' ? '#34d399' : req.status === 'PLANNED' ? '#c084fc' : '#fde047'
                    }}>
                      {req.status === 'RECEIVED' ? '🟡 Alındı' : req.status === 'REVIEWING' ? '🔵 İncelemede' : req.status === 'PLANNED' ? '🟣 Hizmet Planlandı' : req.status === 'COMPLETED' ? '🟢 Tamamlandı' : req.status}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '0.9rem', fontWeight: '600', color: '#f8fafc', margin: 0 }}>
                    {req.title}
                  </h4>
                  <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: 0, lineHeight: '1.3' }}>
                    {req.description}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: '#94a3b8', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <span>📍 {req.addressText}</span>
                    <span>🔒 Gizli Başvuru</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>

      {/* Social Service Modal */}
      <SocialServiceModal
        isOpen={isSocialModalOpen}
        onClose={() => setIsSocialModalOpen(false)}
        onSubmit={onAddServiceRequest}
        currentUser={currentUser}
      />

      {/* Official Notice Modal */}
      <OfficialNoticeModal
        isOpen={isNoticeModalOpen}
        onClose={() => setIsNoticeModalOpen(false)}
        notices={officialNotices}
      />

      {/* Archive View Modal */}
      <ArchiveViewModal
        isOpen={isArchiveModalOpen}
        onClose={() => setIsArchiveModalOpen(false)}
        archivedReports={archivedReports}
        isAdmin={false}
      />

      {/* Reopen / Objection Modal */}
      {reopeningReport && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '420px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertCircle size={18} />
                Çözüme İtiraz Et (Sorun Devam Ediyor)
              </h3>
              <button onClick={() => setReopeningReport(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: '0.78rem', color: '#cbd5e1', marginBottom: '12px' }}>
              Belediye bu bildirimi çözüldü olarak işaretledi ancak sorun devam ediyorsa gerekçenizi ve kanıt fotoğrafınızı ekleyerek tekrar incelemeye aldırabilirsiniz.
            </p>

            <form onSubmit={handleReopenSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group">
                <label>İtiraz Nedeni / Açıklamanız</label>
                <textarea
                  className="form-control"
                  placeholder="Örn: Yolun sadece yarısı yamanmış, çukur duruyor."
                  value={reopenReason}
                  onChange={(e) => setReopenReason(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Güncel Fotoğraf Kanıtı (Opsiyonel)</label>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    const sampleImages = [
                      "/uploads/desktop_img_1_Ekran_goruntusu_2026-09-08_172340.png",
                      "/uploads/desktop_img_3_Ekran_goruntusu_2026-09-08_211316.png"
                    ];
                    setReopenPhotoUrl(sampleImages[Math.floor(Math.random() * sampleImages.length)]);
                  }}
                  style={{ width: '100%', justifyContent: 'center', padding: '10px' }}
                >
                  <Camera size={16} />
                  Yeni Fotoğraf Çek / Ekle
                </button>
                {reopenPhotoUrl && (
                  <div style={{ fontSize: '0.72rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                    <CheckCircle2 size={14} /> Güncel kanıt eklendi
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                <button type="button" className="btn-secondary" onClick={() => setReopeningReport(null)} style={{ flex: 1 }}>
                  İptal
                </button>
                <button type="submit" className="btn-danger" style={{ flex: 1, justifyContent: 'center' }}>
                  İtirazı Gönder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Emergency & Photo Warning Modals */}
      <Emergency112Modal
        isOpen={isEmergencyModalOpen}
        onConfirm={() => setIsEmergencyModalOpen(false)}
        onCancel={() => { setIsEmergencyModalOpen(false); setFormCategory('ROAD_DAMAGE'); }}
      />

      <PhotoWarningModal
        isOpen={isPhotoWarningOpen}
        onClose={() => setIsPhotoWarningOpen(false)}
        onCameraConfirm={() => {
          setIsPhotoWarningOpen(false);
          if (cameraInputRef.current) cameraInputRef.current.click();
        }}
        onFileConfirm={() => {
          setIsPhotoWarningOpen(false);
          if (fileInputRef.current) fileInputRef.current.click();
        }}
        onSelectSample={handleSelectSamplePhoto}
      />

      <DuplicateWarningModal
        isOpen={isDuplicateWarningOpen}
        nearbyReport={nearbyReport}
        distanceMeters={nearbyDistance}
        onSupportNearby={handleSupportNearby}
        onForceSubmit={() => pendingReportObj && executeSubmitReport(pendingReportObj)}
        onClose={() => setIsDuplicateWarningOpen(false)}
      />

      {/* CITY POLLS & PARTICIPATORY BUDGET MODAL */}
      <CityPollModal
        isOpen={isPollModalOpen}
        onClose={() => setIsPollModalOpen(false)}
        polls={polls}
        onVotePoll={onVotePoll}
      />

      {/* NOTIFICATION HUB DRAWER MODAL */}
      <NotificationDrawerModal
        isOpen={isNotificationModalOpen}
        onClose={() => setIsNotificationModalOpen(false)}
        notifications={notifications}
        onMarkAsRead={onMarkNotificationAsRead}
        onMarkAllAsRead={onMarkAllNotificationsAsRead}
        onSendTestNotification={onSendTestNotification}
      />

      {/* LOCATION PICKER & MAP MODAL (Getir / Yemeksepeti Style) */}
      <LocationPickerModal
        isOpen={isLocationPickerOpen}
        onClose={() => setIsLocationPickerOpen(false)}
        initialLat={formLat}
        initialLng={formLng}
        initialAddress={formAddress}
        onConfirmLocation={(selectedData) => {
          setFormLat(selectedData.latitude);
          setFormLng(selectedData.longitude);
          setFormAddress(selectedData.addressText);
          setLocationConfirmed(true);
        }}
      />

      {/* FULL-SCREEN HIGH-RESOLUTION LIGHTBOX MODAL */}
      {selectedFullImage && (
        <div 
          className="modal-overlay" 
          style={{ zIndex: 10000, background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(8px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '16px' }}
          onClick={() => setSelectedFullImage(null)}
        >
          <div style={{ position: 'relative', maxWidth: '95vw', maxHeight: '90vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setSelectedFullImage(null)}
              style={{ position: 'absolute', top: '-18px', right: '-18px', background: 'rgba(239,68,68,0.9)', color: 'white', border: 'none', borderRadius: '50%', width: '36px', height: '36px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.5)', zIndex: 10 }}
            >
              <X size={20} />
            </button>
            <img
              src={selectedFullImage}
              alt="Büyütülmüş Fotoğraf"
              style={{ maxWidth: '92vw', maxHeight: '82vh', objectFit: 'contain', borderRadius: '16px', border: '2px solid rgba(255,255,255,0.2)', boxShadow: '0 20px 50px rgba(0,0,0,0.9)' }}
            />
            <div style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '12px', textAlign: 'center', background: 'rgba(15,23,42,0.8)', padding: '6px 14px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)' }}>
              🔍 Orijinal Çözünürlüklü Fotoğraf • Kapatmak için dışarıya tıklayın
            </div>
          </div>
        </div>
      )}
      {/* DELETE CONFIRMATION MODAL */}
      {deletingReportId && (
        <div className="modal-overlay" style={{ zIndex: 10000 }}>
          <div className="modal-content" style={{ maxWidth: '420px', background: '#0f172a', border: '1px solid rgba(239, 68, 68, 0.4)', borderRadius: '16px', padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                <Trash2 size={20} color="#ef4444" /> Paylaşımı Sil
              </h3>
              <button onClick={() => setDeletingReportId(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: '1.5', marginBottom: '16px' }}>
              Bu bildirimi silmek istediğinizden emin misiniz? Bu işlem <strong>geri alınamaz</strong>. Bildirim ana akıştan, haritadan ve sistem veritabanından kalıcı olarak kaldırılacaktır.
            </p>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDeletingReportId(null)}
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              >
                Vazgeç
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={() => {
                  if (onDeleteReport) onDeleteReport(deletingReportId);
                  setDeletingReportId(null);
                }}
                style={{ padding: '8px 18px', fontSize: '0.85rem', fontWeight: '700', justifyContent: 'center' }}
              >
                Evet, Kalıcı Olarak Sil
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT REPORT MODAL */}
      {editingReport && (
        <div className="modal-overlay" style={{ zIndex: 10000 }}>
          <div className="modal-content" style={{ maxWidth: '520px', background: '#0f172a', border: '1px solid rgba(59, 130, 246, 0.4)', borderRadius: '16px', padding: '20px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#60a5fa', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                <Edit size={20} color="#60a5fa" /> Paylaşımı Düzenle
              </h3>
              <button onClick={() => setEditingReport(null)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label>Kategori</label>
                <select
                  className="form-control"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                >
                  {CIVIC_CATEGORIES.map(c => (
                    <option key={c.code} value={c.code}>{c.icon} {c.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Sorun / Talep Başlığı</label>
                <input
                  type="text"
                  className="form-control"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Açıklama</label>
                <textarea
                  className="form-control"
                  rows={4}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ margin: 0 }}>Görseller / Fotoğraflar</label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      type="file"
                      ref={editFileInputRef}
                      accept="image/*"
                      onChange={handleEditFileChange}
                      multiple
                      style={{ display: 'none' }}
                    />
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => editFileInputRef.current && editFileInputRef.current.click()}
                      style={{ fontSize: '0.75rem', padding: '4px 10px', display: 'flex', alignItems: 'center', gap: '4px', background: 'linear-gradient(135deg, #3b82f6, #2563eb)' }}
                    >
                      <Upload size={14} /> Galeriden Fotoğraf Seç
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={handleAddEditPhoto}
                      style={{ fontSize: '0.75rem', padding: '4px 10px', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Camera size={14} /> Örnek Ekle
                    </button>
                  </div>
                </div>

                {editImageUrls.length === 0 ? (
                  <div style={{ fontSize: '0.78rem', color: '#64748b', fontStyle: 'italic', padding: '8px' }}>
                    Henüz görsel eklenmedi.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '10px', marginTop: '6px' }}>
                    {editImageUrls.map((url, idx) => (
                      <div key={idx} style={{ position: 'relative', height: '90px', borderRadius: '10px', overflow: 'hidden', border: '2px solid rgba(59, 130, 246, 0.4)' }}>
                        <img src={url} alt={`Görsel ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <button
                          type="button"
                          onClick={() => handleRemoveEditPhoto(idx)}
                          style={{
                            position: 'absolute',
                            top: '4px',
                            right: '4px',
                            background: 'rgba(239, 68, 68, 0.9)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '50%',
                            width: '22px',
                            height: '22px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 2px 6px rgba(0,0,0,0.5)'
                          }}
                          title="Fotoğrafı Kaldır"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditingReport(null)}
                  style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ padding: '8px 20px', fontSize: '0.85rem', fontWeight: '700', justifyContent: 'center' }}
                >
                  Kaydet ve Güncelle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
