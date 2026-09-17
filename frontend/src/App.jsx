import React, { useState, useEffect } from 'react';
import LandingPage from './pages/LandingPage';
import CitizenMobileView from './pages/CitizenMobileView';
import AdminDashboardView from './pages/AdminDashboardView';
import Header from './components/Header';
import { parseEmailToName } from './utils/userUtils';
import { saveReportIndexedDB, saveAllReportsIndexedDB, getAllReportsIndexedDB, deleteReportIndexedDB } from './utils/indexedDBStorage';

const isFakeReport = (r) => {
  if (!r) return true;
  const id = String(r.id || '');
  const userId = String(r.userId || '');
  const title = String(r.title || '');

  // Filter ONLY exact synthetic seed records (never filter user-created reports)
  if (id === 'report-arch-1' || id === 'srv-101' || id === 'r1' || id === 'r2' || id === 'r3' || id === 'r4') return true;
  if (userId.startsWith('u1111111') || userId.startsWith('u2222222') || userId.startsWith('u3333333')) return true;
  if (title === 'Şeyh Şamil Mah. Derin Asfalt Çökmesi' && id.startsWith('report-10')) return true;
  
  return false;
};

const getReportImageGallery = (categoryCode, title = '') => {
  const code = String(categoryCode || '').toUpperCase();
  const t = String(title || '').toLowerCase();

  if (t.includes('market') || t.includes('son kullanma') || t.includes('tarihi geçmiş') || t.includes('ürün') || code === 'ZABITA') {
    return [
      "/uploads/desktop_img_6_Ekran_goruntusu_2026-09-09_115559.png",
      "/uploads/desktop_img_7_Ekran_goruntusu_2026-09-09_115620.png"
    ];
  }
  if (code === 'WASTE' || t.includes('çöp') || t.includes('atık') || t.includes('konteyner') || t.includes('temizlik')) {
    return ["/uploads/desktop_img_5_Ekran_goruntusu_2026-09-09_114658.png"];
  }
  if (code === 'ELECTRICITY' || code === 'LIGHTING' || t.includes('elektrik') || t.includes('lamba') || t.includes('aydınlatma') || t.includes('trafo')) {
    return [
      "/uploads/desktop_img_3_Ekran_goruntusu_2026-09-08_211316.png",
      "/uploads/desktop_img_4_Ekran_goruntusu_2026-09-08_211426.png"
    ];
  }
  if (t.includes('yol') || t.includes('asfalt') || t.includes('çukur') || code === 'ROADS' || code === 'ROAD_DAMAGE') {
    return [
      "/uploads/desktop_img_1_Ekran_goruntusu_2026-09-08_172340.png",
      "/uploads/desktop_img_2_Ekran_goruntusu_2026-09-08_172428.png"
    ];
  }
  return ["/uploads/desktop_img_1_Ekran_goruntusu_2026-09-08_172340.png"];
};

const getCategoryImageFallback = (categoryCode, title = '') => {
  return getReportImageGallery(categoryCode, title)[0];
};

const sanitizeReportImages = (r) => {
  if (!r) return r;
  const t = String(r.title || '').toLowerCase();
  const code = String(r.categoryCode || r.categoryName || '').toUpperCase();

  // If report has custom base64 uploaded photo from current session, keep it
  if (r.imageUrl && r.imageUrl.startsWith('data:image')) {
    return r;
  }
  if (Array.isArray(r.imageUrls) && r.imageUrls.some(img => typeof img === 'string' && img.startsWith('data:image'))) {
    return r;
  }

  // Otherwise, match exact Desktop photo gallery
  const gallery = getReportImageGallery(code, t);
  const primaryImg = gallery[0];

  return {
    ...r,
    imageUrl: primaryImg,
    imageUrls: gallery
  };
};

export default function App() {
  // 'landing' | 'citizen' | 'admin'
  const [currentView, setCurrentView] = useState('landing');
  const [currentUser, setCurrentUser] = useState(null);

  const defaultDerikReport = {
    id: 'report-derik-001',
    userId: 'vatandas-derik-user',
    publicDisplayName: 'Derik Sakini M.A.',
    categoryCode: 'WASTE',
    categoryName: 'Çevre / Çöp',
    departmentName: 'Çevre Koruma Dairesi',
    title: 'Derik İlçe Merkezi Evsel Atık ve Çöp Konteyner Temizliği Talebi',
    description: 'Derik ilçesi Kale Mahallesi ana cadde üzerindeki çöp konteynerlerinin düzenli boşaltılması ve çevresinin dezenfekte edilmesi istenmektedir.',
    latitude: 37.3619,
    longitude: 40.2717,
    addressText: 'Derik / Kale Mahallesi, Mardin Yolu Üzeri',
    imageUrl: '/uploads/desktop_img_5_Ekran_goruntusu_2026-09-09_114658.png',
    imageUrls: ['/uploads/desktop_img_5_Ekran_goruntusu_2026-09-09_114658.png'],
    visibility: 'PUBLIC',
    priority: 'NORMAL',
    status: 'NEW',
    supportCount: 5,
    supportedUserIds: [],
    comments: [],
    createdAt: new Date().toISOString()
  };

  const [reports, setReports] = useState(() => {
    const saved = localStorage.getItem('dbb_reports');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const filtered = parsed.filter(r => !isFakeReport(r)).map(sanitizeReportImages);
        if (!filtered.some(r => String(r.id) === 'report-derik-001' || (r.title && r.title.includes('Derik')))) {
          filtered.push(defaultDerikReport);
        }
        return filtered;
      } catch (e) {}
    }
    return [defaultDerikReport];
  });

  // Restore untruncated reports from IndexedDB on mount (IndexedDB has GBs of storage!)
  useEffect(() => {
    getAllReportsIndexedDB().then(idbReports => {
      setReports(prev => {
        const map = new Map();
        // Add prev first
        prev.forEach(r => map.set(String(r.id), r));
        // Overlay IndexedDB (IndexedDB retains user uploaded photos permanently)
        if (Array.isArray(idbReports)) {
          idbReports.forEach(r => {
            if (!isFakeReport(r)) {
              map.set(String(r.id), r);
            }
          });
        }
        if (!map.has('report-derik-001')) {
          map.set('report-derik-001', defaultDerikReport);
        }
        return Array.from(map.values());
      });
    });
  }, []);

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('dbb_notifications');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.filter(n => typeof n.id === 'string' || (typeof n.id === 'number' && n.id > 1000));
      } catch (e) {}
    }
    return [];
  });

  const defaultServiceRequests = [
    {
      id: 'req-soc-101',
      applicantName: 'F.B. (68 Yaşında)',
      phone: '0532 *** ** 41',
      districtName: 'Sur / Fatih Mahallesi',
      addressText: 'Sur Fatih Mah. 12. Sokak No: 8',
      serviceType: 'ELDERLY_CARE',
      serviceTitle: 'Evde Sağlık & Yaşlı Bakım Hizmeti Talebi',
      description: 'Yalnız yaşayan kronik rahatsızlığı bulunan vatandaşımıza haftalık tansiyon takibi, pansuman ve kişisel öz bakım desteği verilmesi.',
      latitude: 37.9140,
      longitude: 40.2310,
      status: 'NEW',
      priority: 'HIGH',
      createdAt: new Date().toISOString()
    },
    {
      id: 'req-soc-102',
      applicantName: 'M.A. (Gazi Ailesi)',
      phone: '0533 *** ** 92',
      districtName: 'Kayapınar / Diclekent Mah.',
      addressText: 'Kayapınar Diclekent Bulvarı 24. Sokak No: 14',
      serviceType: 'DISABILITY_RAMP',
      serviceTitle: 'Tekerlekli Sandalye Rampa & Medikal Araç Desteği',
      description: 'Bedensel engelli vatandaşımız için ev girişine modüler tekerlekli sandalye rampası montajı ve medikal ürün temini.',
      latitude: 37.9310,
      longitude: 40.1870,
      status: 'IN_PROGRESS',
      assignedTeam: 'YASLI-EKIP-01 (Mobil Evde Bakım)',
      priority: 'CRITICAL',
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
    },
    {
      id: 'req-soc-103',
      applicantName: 'Z.T. (İhtiyaç Sahibi Aile)',
      phone: '0544 *** ** 18',
      districtName: 'Bağlar / Körhat Mahallesi',
      addressText: 'Bağlar Körhat Mah. 452. Sokak No: 3',
      serviceType: 'SOUP_KITCHEN',
      serviceTitle: 'Aşevi Sıcak Yemek & Gıda Kolisi Dağıtımı',
      description: '3 çocuklu dar gelirli aileye günlük 5 kişilik sıcak yemek ve aylık temel gıda desteği sağlanması.',
      latitude: 37.9150,
      longitude: 40.2010,
      status: 'COMPLETED',
      priority: 'NORMAL',
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
    }
  ];

  const [serviceRequests, setServiceRequests] = useState(() => {
    const saved = localStorage.getItem('dbb_service_requests');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const filtered = parsed.filter(s => !isFakeReport(s));
        if (filtered.length > 0) return filtered;
      } catch (e) {}
    }
    return defaultServiceRequests;
  });

  const [archivedReports, setArchivedReports] = useState(() => {
    const saved = localStorage.getItem('dbb_archived_reports');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.filter(r => !isFakeReport(r));
      } catch (e) {}
    }
    return [];
  });

  const [officialNotices, setOfficialNotices] = useState(() => {
    const saved = localStorage.getItem('dbb_official_notices');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [
      { id: 'notice-1', departmentName: 'DBB Kültür ve Sosyal İşler Dairesi', noticeType: 'CULTURE', title: 'Güneydoğu Anadolu Gastronomi ve Mutfak Sanatları Festivali', content: 'Fiskaya Seyir Terası ve Hevsel Bahçeleri alanında yöresel lezzet sunumları, meftune ve kaburga dolması atölyeleri, el emeği kadın kermesi ve akşam dengbêj dinletileri.', districtName: 'Sur / Fiskaya', latitude: 37.9190, longitude: 40.2320 },
      { id: 'notice-2', departmentName: 'DBB Gençlik ve Spor Hizmetleri Dairesi', noticeType: 'CULTURE', title: 'Sur Kültür Yolu & Dağkapı Meydanı Açık Hava Konser Programı', content: 'Dağkapı Meydanı açık hava sahnesinde yerel sanatçılarımızın katılımıyla kültür sanat konserleri, erbane gösterileri ve kermes alanı.', districtName: 'Sur / Dağkapı', latitude: 37.9175, longitude: 40.2185 },
      { id: 'notice-3', departmentName: 'DBB Tarımsal Hizmetler Dairesi', noticeType: 'CULTURE', title: '75 Parkı Geleneksel Diyarbakır Karpuz Festivali & Yarışması', content: 'Kayapınar 75 Parkı amfisinde en ağır karpuz yarışması, halk oyunları şöleni, çocuk oyun parkuru ve yöresel çiftçi kermesi stantları.', districtName: 'Kayapınar', latitude: 37.9370, longitude: 40.1760 },
      { id: 'notice-4', departmentName: 'DBB Kadın ve Aile Hizmetleri Dairesi', noticeType: 'CULTURE', title: 'Ofis Sanat Sokağı Gençlik El Emeği Kermesi ve Kitap İmzalamaları', content: 'Ofis Sanat Sokağı ve Anıtpark meydanında kadın kooperatiflerimizin ürettiği el sanatı ürünler kermesi ve yazar buluşmaları.', districtName: 'Yenişehir / Ofis', latitude: 37.9220, longitude: 40.2110 },
      { id: 'notice-5', departmentName: 'DİSKİ Genel Müdürlüğü', noticeType: 'WATER', title: 'Kayapınar Medya Mah. Ana Boru Islahı Su Kesintisi', content: 'Medya Mahallesi ve Diclekent Bulvarı çevresindeki içme suyu vanalarında bakım yapılacaktır. 08:00 - 16:00 arası su verilemeyecektir.', districtName: 'Kayapınar', latitude: 37.9300, longitude: 40.1850 }
    ];
  });

  const [polls, setPolls] = useState(() => {
    const saved = localStorage.getItem('dbb_polls');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter(p => p.id !== 1 && p.id !== 2 && p.id !== 3 && p.title !== "Kayapınar 75. Yıl Bulvarı Yeşil Gençlik Parkı");
        }
      } catch (e) {}
    }
    return [];
  });

  const safeSaveLocalStorage = (key, data) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.warn(`localStorage quota exceeded for ${key}. Heavy data safely retained in IndexedDB.`, e);
    }
  };

  // Save to both IndexedDB (GBs capacity) and localStorage safely on state changes
  useEffect(() => {
    if (Array.isArray(reports) && reports.length > 0) {
      saveAllReportsIndexedDB(reports);
    }
    safeSaveLocalStorage('dbb_reports', reports);
  }, [reports]);

  useEffect(() => { safeSaveLocalStorage('dbb_notifications', notifications); }, [notifications]);
  useEffect(() => { safeSaveLocalStorage('dbb_service_requests', serviceRequests); }, [serviceRequests]);
  useEffect(() => { safeSaveLocalStorage('dbb_archived_reports', archivedReports); }, [archivedReports]);
  useEffect(() => { safeSaveLocalStorage('dbb_official_notices', officialNotices); }, [officialNotices]);
  useEffect(() => { safeSaveLocalStorage('dbb_polls', polls); }, [polls]);

  // Default to landing / login screen on app startup
  useEffect(() => {
    setCurrentView('landing');
    setCurrentUser(null);
    localStorage.removeItem('userObj');
    localStorage.removeItem('jwtToken');
  }, []);

  // ── Data Fetching from API ──
  useEffect(() => {
    fetch('/api/polls')
      .then(r => r.json())
      .then(d => {
        if (Array.isArray(d)) {
          const realPolls = d.filter(p => p.id !== 1 && p.id !== 2 && p.id !== 3 && p.title !== "Kayapınar 75. Yıl Bulvarı Yeşil Gençlik Parkı");
          setPolls(realPolls);
        } else {
          setPolls([]);
        }
      })
      .catch(() => {
        setPolls([]);
      });
  }, []);

  const fetchNotifications = () => {
    fetch('/api/notifications')
      .then(r => r.json())
      .then(d => {
        if (Array.isArray(d)) {
          const realNotifs = d.filter(n => typeof n.id === 'string' || (typeof n.id === 'number' && n.id > 1000));
          setNotifications(realNotifs);
        }
      })
      .catch(() => {});
  };

  useEffect(() => { fetchNotifications(); }, []);

  useEffect(() => {
    fetch('/api/reports/active')
      .then(r => r.json())
      .then(d => {
        if (Array.isArray(d)) {
          const apiReports = d.filter(r => !isFakeReport(r));
          setReports(prev => {
            const map = new Map();
            // Put API reports
            apiReports.forEach(r => map.set(String(r.id), r));
            // Overlay existing state (which has IndexedDB/user uploaded photos)
            prev.forEach(r => {
              const existingInMap = map.get(String(r.id));
              if (existingInMap) {
                const localImages = (Array.isArray(r.imageUrls) && r.imageUrls.length > 0) ? r.imageUrls : (r.imageUrl ? [r.imageUrl] : []);
                const apiImages = (Array.isArray(existingInMap.imageUrls) && existingInMap.imageUrls.length > 0) ? existingInMap.imageUrls : (existingInMap.imageUrl ? [existingInMap.imageUrl] : []);
                const finalImages = localImages.length > 0 ? localImages : apiImages;

                map.set(String(r.id), {
                  ...existingInMap,
                  ...r,
                  imageUrl: finalImages[0] || existingInMap.imageUrl || r.imageUrl,
                  imageUrls: finalImages
                });
              } else {
                map.set(String(r.id), r);
              }
            });
            return Array.from(map.values());
          });
        }
      })
      .catch(() => {});

    fetch('/api/official-notices')
      .then(r => r.json())
      .then(d => { if (Array.isArray(d) && d.length > 0) setOfficialNotices(d); })
      .catch(() => {});

    fetch('/api/service-requests/all')
      .then(r => r.json())
      .then(d => {
        if (Array.isArray(d)) {
          const realRequests = d.filter(s => !isFakeReport(s));
          setServiceRequests(realRequests);
        }
      })
      .catch(() => {});

    fetch('/api/reports/archived')
      .then(r => r.json())
      .then(d => {
        if (Array.isArray(d)) {
          const realArch = d.filter(r => !isFakeReport(r));
          setArchivedReports(realArch);
        }
      })
      .catch(() => {});
  }, []);

  // ── Auth Helpers ──
  const getAuthHeaders = () => {
    const token = localStorage.getItem('jwtToken');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
  };

  const handleLogin = (user) => {
    setCurrentUser(user);
    localStorage.setItem('userObj', JSON.stringify(user));
    if (user.role === 'super_admin' || user.role === 'manager' || user.role === 'area_manager' || user.role === 'personnel' || user.role === 'admin') {
      setCurrentView('admin');
    } else {
      setCurrentView('citizen');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('userObj');
    localStorage.removeItem('jwtToken');
    setCurrentView('landing');
  };

  const handleEnterAdmin = (adminUser) => {
    // Called after admin credentials are verified in LandingPage
    setCurrentUser(adminUser);
    localStorage.setItem('userObj', JSON.stringify(adminUser));
    setCurrentView('admin');
  };

  // ── Event Handlers ──
  const handleAddReport = (newReport) => {
    if (currentUser) {
      newReport.userId = currentUser.id;
      newReport.publicDisplayName = currentUser.publicDisplayName || 'A.Y.';
    }
    setReports(prev => [newReport, ...prev]);
    fetch('/api/reports', { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(newReport) }).catch(() => {});
  };

  const handleSupportReport = (reportId) => {
    const uid = currentUser ? (currentUser.id || currentUser.publicDisplayName || 'vatandas-app-user') : 'vatandas-app-user';
    setReports(prev => prev.map(r => {
      if (r.id === reportId) {
        const supportedUsers = Array.isArray(r.supportedUserIds) ? [...r.supportedUserIds] : [];
        const userIndex = supportedUsers.indexOf(uid);
        let updatedUsers = [];

        if (userIndex > -1) {
          // User already supported -> TOGGLE OFF (Vazgeç)
          updatedUsers = supportedUsers.filter(id => id !== uid);
        } else {
          // User has not supported -> TOGGLE ON (Destek Ol)
          updatedUsers = [...supportedUsers, uid];
        }

        return {
          ...r,
          supportCount: updatedUsers.length,
          supportedUserIds: updatedUsers
        };
      }
      return r;
    }));
    fetch(`/api/reports/${reportId}/support`, { method: 'POST', headers: getAuthHeaders() }).catch(() => {});
  };

  const handleAddComment = (reportId, content) => {
    if (!content || !content.trim()) return;
    const userDisplayName = currentUser ? (currentUser.publicDisplayName || 'Vatandaş A.Y.') : 'Vatandaş A.Y.';
    const newCommentObj = {
      id: 'comment-' + Date.now(),
      userDisplayName,
      content: content.trim(),
      createdAt: new Date().toISOString()
    };
    setReports(prev => prev.map(r => {
      if (r.id === reportId) {
        const currentComments = Array.isArray(r.comments) ? [...r.comments] : [];
        return { ...r, comments: [...currentComments, newCommentObj] };
      }
      return r;
    }));
    fetch(`/api/reports/${reportId}/comments`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ content: content.trim(), userDisplayName }) }).catch(() => {});
  };

  const handleUpdateStatus = (reportId, newStatus, beforeAfterImageUrl) => {
    const targetReport = reports.find(r => r.id === reportId);
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: newStatus, beforeAfterImageUrl: beforeAfterImageUrl || r.beforeAfterImageUrl } : r));
    if (newStatus === 'IN_PROGRESS') {
      setNotifications(prev => [{ id: Date.now(), title: "👷 [DBB Saha Ekibi] Ekip Müdahaleye Başladı", message: `'${targetReport?.title || 'Sorun/Talebiniz'}' için belediye ekibimiz adrese sevk edildi.`, channel: "PUSH", notificationType: "STATUS_CHANGE", isRead: false, createdAt: new Date().toISOString() }, ...prev]);
    } else if (newStatus === 'RESOLVED') {
      setNotifications(prev => [{ id: Date.now(), title: "✅ [DBB Sorun/Talep Çözüldü]", message: `'${targetReport?.title || 'Sorun/Talebiniz'}' çözüldü!`, channel: "PUSH", notificationType: "RESOLVED_PROOF", isRead: false, createdAt: new Date().toISOString() }, ...prev]);
    }
    fetch(`/api/reports/${reportId}/status`, { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify({ status: newStatus, beforeAfterImageUrl }) }).catch(() => {});
  };

  const handleAssignDepartment = (reportId, departmentName, newStatus = 'IN_PROGRESS', assignedTeamCode = null) => {
    const targetReport = reports.find(r => r.id === reportId);
    setReports(prev => prev.map(r => r.id === reportId ? {
      ...r,
      departmentName: departmentName,
      status: newStatus,
      assignedTeamCode: assignedTeamCode || r.assignedTeamCode
    } : r));
    setNotifications(prev => [{
      id: Date.now(),
      title: assignedTeamCode ? `👷 [Saha Görevlendirmesi] Ekip Atandı: ${assignedTeamCode}` : `🤖 [Yapay Zekâ Otonom Sevk] ${departmentName} Birimine Atandı`,
      message: assignedTeamCode ? `'${targetReport?.title || 'Sorun Talebi'}' bildirimi için ${assignedTeamCode} kodlu saha ekibi görevlendirildi.` : `'${targetReport?.title || 'Sorun Talebi'}' Yapay Zekâ Otonom Sınıflandırması ile ${departmentName} birimine otomatik yönlendirildi ve saha ekibi görevlendirildi.`,
      channel: "PUSH",
      notificationType: "STATUS_CHANGE",
      isRead: false,
      createdAt: new Date().toISOString()
    }, ...prev]);
    fetch(`/api/reports/${reportId}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ departmentName, status: newStatus, assignedTeamCode })
    }).catch(() => {});
  };

  const handleReopenReport = (reportId, reason, reopenImageUrl) => {
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'REOPENED', imageUrl: reopenImageUrl || r.imageUrl } : r));
    fetch(`/api/reports/${reportId}/reopen`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ reason, reopenImageUrl }) }).catch(() => {});
  };

  const handleAddNotice = (newNotice) => {
    setOfficialNotices(prev => [newNotice, ...prev]);
    setNotifications(prev => [{ id: Date.now(), title: `📢 [${newNotice.departmentName || 'DBB'}] ${newNotice.title}`, message: newNotice.content, channel: "SMS", notificationType: "OFFICIAL_NOTICE", isRead: false, createdAt: new Date().toISOString() }, ...prev]);
    fetch('/api/official-notices', { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(newNotice) }).catch(() => {});
  };

  const handleDeleteNotice = (noticeId) => {
    setOfficialNotices(prev => prev.filter(n => n.id !== noticeId));
    fetch(`/api/official-notices/${noticeId}`, { method: 'DELETE', headers: getAuthHeaders() }).catch(() => {});
  };

  const handleEditNotice = (updatedNotice) => {
    setOfficialNotices(prev => prev.map(n => n.id === updatedNotice.id ? { ...n, ...updatedNotice } : n));
    fetch(`/api/official-notices/${updatedNotice.id}`, { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(updatedNotice) }).catch(() => {});
  };

  const handleAddServiceRequest = (newReq) => {
    const tempReq = { ...newReq, id: 'srv-' + Date.now() };
    setServiceRequests(prev => [tempReq, ...prev]);
    fetch('/api/service-requests', { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(newReq) })
      .then(r => r.json())
      .then(d => setServiceRequests(prev => prev.map(s => s.id === tempReq.id ? d : s)))
      .catch(() => {});
  };

  const handleUpdateServiceRequestStatus = (reqId, newStatus, assignedTeam = null) => {
    setServiceRequests(prev => prev.map(s => s.id === reqId ? { ...s, status: newStatus, assignedTeam: assignedTeam || s.assignedTeam } : s));
    fetch(`/api/service-requests/${reqId}/status`, { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify({ status: newStatus, assignedTeam }) }).catch(() => {});
  };

  const handleTriggerAutoArchive = () => {
    fetch('/api/reports/process-auto-archive', { method: 'POST', headers: getAuthHeaders() })
      .then(r => r.json())
      .then(() => {
        fetch('/api/reports/active').then(r => r.json()).then(d => setReports(d));
        fetch('/api/reports/archived').then(r => r.json()).then(d => setArchivedReports(d));
        fetchNotifications();
      }).catch(() => {});
  };

  const handleRestoreReport = (reportId) => {
    const target = archivedReports.find(r => r.id === reportId);
    if (target) {
      setArchivedReports(prev => prev.filter(r => r.id !== reportId));
      setReports(prev => [{ ...target, status: 'REOPENED' }, ...prev]);
      fetch(`/api/reports/${reportId}/restore`, { method: 'POST', headers: getAuthHeaders() }).catch(() => {});
    }
  };

  const handleMarkNotificationAsRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    fetch(`/api/notifications/${id}/read`, { method: 'POST', headers: getAuthHeaders() }).catch(() => {});
  };

  const handleMarkAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    fetch('/api/notifications/read-all', { method: 'POST', headers: getAuthHeaders() }).catch(() => {});
  };

  const handleSendTestNotification = () => {
    const testNotif = { id: Date.now(), title: "💧 [DİSKİ] Test Su Kesintisi SMS Uyarısı", message: "Kayapınar Medya Mahallesi ana boru arızası sebebiyle saat 14:00-18:00 arası kesinti.", channel: "SMS", notificationType: "OFFICIAL_NOTICE", isRead: false, createdAt: new Date().toISOString() };
    setNotifications(prev => [testNotif, ...prev]);
    fetch('/api/notifications/send-test', { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ title: testNotif.title, message: testNotif.message, channel: "SMS", type: "OFFICIAL_NOTICE" }) }).catch(() => {});
  };

  const handleAddPoll = (newPoll) => {
    setPolls(prev => [newPoll, ...prev]);
    fetch('/api/polls', { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(newPoll) }).catch(() => {});
  };

  const handleDeletePoll = (pollId) => {
    setPolls(prev => prev.filter(p => p.id !== pollId));
    fetch(`/api/polls/${pollId}`, { method: 'DELETE', headers: getAuthHeaders() }).catch(() => {});
  };

  const handleVotePoll = (pollId, choice) => {
    setPolls(prev => prev.map(p => {
      if (p.id === pollId) {
        return { ...p, yesCount: (p.yesCount || 0) + (choice === 'YES' ? 1 : 0), noCount: (p.noCount || 0) + (choice === 'NO' ? 1 : 0) };
      }
      return p;
    }));
    fetch(`/api/polls/${pollId}/vote`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify({ choice, userId: currentUser?.id || 'vatandas-demo-user' }) }).catch(() => {});
  };

  const handleDeleteReport = (reportId) => {
    setReports(prev => prev.filter(r => r.id !== reportId));
    setArchivedReports(prev => prev.filter(r => r.id !== reportId));
    fetch(`/api/reports/${reportId}`, { method: 'DELETE', headers: getAuthHeaders() }).catch(() => {});
  };

  const handleEditReport = (updatedReport) => {
    setReports(prev => prev.map(r => r.id === updatedReport.id ? { ...r, ...updatedReport } : r));
    fetch(`/api/reports/${updatedReport.id}`, { method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(updatedReport) }).catch(() => {});
  };

  // ── Render ──
  if (currentView === 'landing') {
    return (
      <LandingPage
        onLogin={handleLogin}
        onEnterAdmin={handleEnterAdmin}
      />
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#090d16' }}>
      <Header
        currentView={currentView}
        setCurrentView={setCurrentView}
        activeReportsCount={reports.length}
        officialNoticesCount={officialNotices.length}
        currentUser={currentUser}
        setCurrentUser={(u) => { if (!u) handleLogout(); else setCurrentUser(u); }}
      />

      <main style={{ flex: 1 }}>
        {currentView === 'citizen' ? (
          <CitizenMobileView
            reports={reports}
            officialNotices={officialNotices}
            serviceRequests={serviceRequests}
            archivedReports={archivedReports}
            notifications={notifications}
            polls={polls}
            onAddReport={handleAddReport}
            onDeleteReport={handleDeleteReport}
            onEditReport={handleEditReport}
            onSupportReport={handleSupportReport}
            onAddComment={handleAddComment}
            onReopenReport={handleReopenReport}
            onAddServiceRequest={handleAddServiceRequest}
            onMarkNotificationAsRead={handleMarkNotificationAsRead}
            onMarkAllNotificationsAsRead={handleMarkAllNotificationsAsRead}
            onSendTestNotification={handleSendTestNotification}
            onVotePoll={handleVotePoll}
            currentUser={currentUser}
          />
        ) : (
          <AdminDashboardView
            reports={reports}
            officialNotices={officialNotices}
            polls={polls}
            serviceRequests={serviceRequests}
            archivedReports={archivedReports}
            onUpdateStatus={handleUpdateStatus}
            onAssignDepartment={handleAssignDepartment}
            onAddNotice={handleAddNotice}
            onDeleteNotice={handleDeleteNotice}
            onEditNotice={handleEditNotice}
            onPublishPoll={handleAddPoll}
            onDeletePoll={handleDeletePoll}
            onUpdateServiceRequestStatus={handleUpdateServiceRequestStatus}
            onRestoreReport={handleRestoreReport}
            onTriggerAutoArchive={handleTriggerAutoArchive}
            onDeleteReport={handleDeleteReport}
            currentUser={currentUser}
          />
        )}
      </main>
    </div>
  );
}
