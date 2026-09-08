import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import CitizenMobileView from './pages/CitizenMobileView';
import AdminDashboardView from './pages/AdminDashboardView';

export default function App() {
  const [currentView, setCurrentView] = useState('citizen'); // 'citizen' (Mobile View) or 'admin' (Desktop Web Panel)
  const [currentUser, setCurrentUser] = useState(null); // Auth User object
  const [reports, setReports] = useState([]);
  const [officialNotices, setOfficialNotices] = useState([]);
  const [serviceRequests, setServiceRequests] = useState([]);
  const [archivedReports, setArchivedReports] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [polls, setPolls] = useState([]);

  // Restore session from localStorage on initial render
  useEffect(() => {
    const savedUser = localStorage.getItem('userObj');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {}
    }
  }, []);

  // Fetch City Polls
  useEffect(() => {
    fetch('/api/polls')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setPolls(data);
        else throw new Error("Not array");
      })
      .catch(() => {
        setPolls([
          {
            id: 1,
            title: "Kayapınar 75. Yıl Bulvarı Yeşil Gençlik Parkı",
            description: "15.000 m² alan üzerine çocuk oyun alanları, bisiklet parkuru ve yeşil amfi tiyatro projesi.",
            districtName: "Kayapınar",
            category: "PARK",
            estimatedBudget: "18.500.000 TL",
            imageUrl: "https://images.unsplash.com/photo-1519331379826-f10be5486c6f?auto=format&fit=crop&w=800&q=80",
            yesCount: 1420,
            noCount: 185,
            status: "ACTIVE"
          },
          {
            id: 2,
            title: "Sur İçi Gazi Caddesi Yayalaştırma & Kültür Yolu",
            description: "Tarihi Sur bölgesinde araç trafiğinin kısıtlanması ve taş kaldırımların tarihi dokuya uygun yenilenmesi.",
            districtName: "Sur",
            category: "CULTURE",
            estimatedBudget: "24.000.000 TL",
            imageUrl: "https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=800&q=80",
            yesCount: 2180,
            noCount: 94,
            status: "ACTIVE"
          },
          {
            id: 3,
            title: "Bağlar Kuruçeşme Gençlik & Spor Kompleksi",
            description: "Gençler için ücretsiz kapalı yüzme havuzu, halı saha ve kütüphane kompleksi yapımı.",
            districtName: "Bağlar",
            category: "YOUTHS",
            estimatedBudget: "32.000.000 TL",
            imageUrl: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80",
            yesCount: 1890,
            noCount: 120,
            status: "ACTIVE"
          }
        ]);
      });
  }, []);

  // Fetch Notifications
  const fetchNotifications = () => {
    fetch('/api/notifications')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setNotifications(data);
        else throw new Error("Not array");
      })
      .catch(() => {
        setNotifications([
          {
            id: 1,
            title: "👷 [DBB Saha Ekibi] Ekip Müdahaleye Başladı",
            message: "'Bağlar Şeyh Şamil Mah. Asfalt Çökmesi' şikayetiniz için Fen İşleri ekiplerimiz adrese sevk edildi.",
            channel: "PUSH",
            notificationType: "STATUS_CHANGE",
            isRead: false,
            createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString()
          },
          {
            id: 2,
            title: "💧 [DİSKİ Genel Müdürlüğü] Su Kesintisi Uyarısı",
            message: "Kayapınar Medya Mahallesindeki ana şebeke bakımı sebebiyle 14:00-18:00 saatleri arasında su kesintisi yaşanacaktır.",
            channel: "SMS",
            notificationType: "OFFICIAL_NOTICE",
            isRead: false,
            createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString()
          },
          {
            id: 3,
            title: "✅ [DBB Şikayet Çözüldü] Kanıt Fotoğrafı Yüklendi",
            message: "'Sur İçi Çöp Birikintisi' bildirimi Çevre Koruma ekibimizce giderildi. Müdahale sonrası fotoğraf yüklenmiştir.",
            channel: "PUSH",
            notificationType: "RESOLVED_PROOF",
            isRead: true,
            createdAt: new Date(Date.now() - 1000 * 60 * 600).toISOString()
          }
        ]);
      });
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Fetch Reports, Official Notices, Service Requests, and Archived Reports from Spring Boot API or Seed Initial Demo State
  useEffect(() => {
    fetch('/api/reports/active')
      .then((res) => res.json())
      .then((data) => setReports(data))
      .catch(() => {
        setReports([
          {
            id: 'report-101',
            userId: 'user-101',
            publicDisplayName: 'A.Y.',
            categoryCode: 'ROAD_DAMAGE',
            categoryName: 'Yol / Kaldırım',
            departmentName: 'Fen İşleri',
            title: 'Bağlar Şeyh Şamil Mah. Asfalt Çökmesi',
            description: 'Caddeden geçen ağır araçlar nedeniyle derin asfalt çökmesi oluştu.',
            latitude: 37.9152,
            longitude: 40.2014,
            addressText: 'Şeyh Şamil Mah. Cengiz Topel Cad., Bağlar / Diyarbakır',
            priority: 'HIGH',
            status: 'IN_PROGRESS',
            supportCount: 18,
            imageUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
            comments: [{ userDisplayName: 'M.K.', content: 'Çok tehlikeli, acil ekip lazım!' }]
          },
          {
            id: 'report-102',
            userId: 'user-102',
            publicDisplayName: 'H.Ş.',
            categoryCode: 'WASTE',
            categoryName: 'Çevre / Çöp',
            departmentName: 'Çevre Koruma',
            title: 'Sur İçi Dabanoğlu Sokak Çöp Birikintisi',
            description: 'Tarihi sokağın köşesindeki konteynerler 2 gündür boşaltılmadı.',
            latitude: 37.9135,
            longitude: 40.2378,
            addressText: 'Dabanoğlu Sokağı, Sur / Diyarbakır',
            priority: 'NORMAL',
            status: 'ASSIGNED',
            supportCount: 7,
            imageUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
            comments: []
          },
          {
            id: 'report-103',
            userId: 'user-103',
            publicDisplayName: 'E.B.',
            categoryCode: 'WATER',
            categoryName: 'Su / Altyapı',
            departmentName: 'DİSKİ',
            title: 'Kayapınar Diclekent Şebeke Borusu Sızıntısı',
            description: 'Kaldırım kenarındaki ana vanadan yola tazyikli su akıyor.',
            latitude: 37.9360,
            longitude: 40.1780,
            addressText: 'Diclekent Bulvarı Medya Park Karşısı, Kayapınar / Diyarbakır',
            priority: 'HIGH',
            status: 'REVIEWING',
            supportCount: 12,
            imageUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80',
            comments: []
          }
        ]);
      });

    fetch('/api/official-notices')
      .then((res) => res.json())
      .then((data) => setOfficialNotices(data))
      .catch(() => {
        setOfficialNotices([
          {
            id: 'notice-1',
            departmentName: 'DİSKİ Genel Müdürlüğü',
            noticeType: 'WATER',
            title: 'Kayapınar ve Sur İlçelerinde Ana Boru Islahı Kesintisi',
            content: 'Medya Mahallesi ve Ofis semtinde arıza bakımı nedeniyle 08:00-16:00 su kesintisi yapılacaktır.',
            latitude: 37.9300,
            longitude: 40.1850
          }
        ]);
      });

    fetch('/api/service-requests/all')
      .then((res) => res.json())
      .then((data) => setServiceRequests(data))
      .catch(() => {
        setServiceRequests([
          {
            id: 'srv-101',
            userId: 'vatandas-demo-user',
            categoryCode: 'ELDERLY_CARE',
            categoryName: '👴 Yaşlı Bakımı & Evde Destek',
            title: 'Sur İçi Evde Yaşlı Bakımı ve Temizlik Talebi',
            description: '82 yaşındaki annem yalnız yaşamaktadır, haftalık temizlik ve özbakım desteği rica ediyoruz.',
            status: 'PLANNED',
            addressText: 'Dabanoğlu Mah. No:14, Sur / Diyarbakır',
            phone: '0532 111 2233',
            priority: 'URGENT',
            createdAt: new Date().toISOString()
          }
        ]);
      });

    fetch('/api/reports/archived')
      .then((res) => res.json())
      .then((data) => setArchivedReports(data))
      .catch(() => {
        setArchivedReports([
          {
            id: 'report-arch-1',
            userId: 'vatandas-demo-user',
            publicDisplayName: 'A.Y.',
            categoryCode: 'ROAD_DAMAGE',
            categoryName: 'Yol / Kaldırım',
            departmentName: 'Fen İşleri',
            title: 'Yenişehir Ofis Semti Sokak Aydınlatma Direği Yanmıyor',
            description: '5 gün önce iletilen aydınlatma arızası yasal işlem süresi içerisinde müdahale edilmediği için otomatik arşive alınmıştır.',
            status: 'EXPIRED',
            addressText: 'Ofis Ekinciler Cad., Yenişehir / Diyarbakır',
            createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString()
          }
        ]);
      });
  }, []);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('jwtToken');
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  };

  const handleAddReport = (newReport) => {
    if (currentUser) {
      newReport.userId = currentUser.id;
      newReport.publicDisplayName = currentUser.publicDisplayName || 'A.Y.';
    }
    setReports((prev) => [newReport, ...prev]);
    fetch('/api/reports', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(newReport)
    }).catch(() => {});
  };

  const handleSupportReport = (reportId) => {
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, supportCount: (r.supportCount || 0) + 1 } : r))
    );
    fetch(`/api/reports/${reportId}/support`, {
      method: 'POST',
      headers: getAuthHeaders()
    }).catch(() => {});
  };

  const handleAddComment = (reportId, content) => {
    const userDisplayName = currentUser ? (currentUser.publicDisplayName || 'Vatandaş A.Y.') : 'Vatandaş A.Y.';
    setReports((prev) =>
      prev.map((r) => {
        if (r.id === reportId) {
          const newComments = r.comments ? [...r.comments] : [];
          newComments.push({ userDisplayName, content });
          return { ...r, comments: newComments };
        }
        return r;
      })
    );
    fetch(`/api/reports/${reportId}/comments`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ content, userDisplayName })
    }).catch(() => {});
  };

  const handleUpdateStatus = (reportId, newStatus, beforeAfterImageUrl) => {
    const targetReport = reports.find(r => r.id === reportId);
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: newStatus, beforeAfterImageUrl: beforeAfterImageUrl || r.beforeAfterImageUrl } : r))
    );

    // Create local push notification for demo
    if (newStatus === 'IN_PROGRESS') {
      const notif = {
        id: Date.now(),
        title: "👷 [DBB Saha Ekibi] Ekip Müdahaleye Başladı",
        message: `'${targetReport ? targetReport.title : 'Şikayetiniz'}' için belediye ekibimiz adrese sevk edildi.`,
        channel: "PUSH",
        notificationType: "STATUS_CHANGE",
        isRead: false,
        createdAt: new Date().toISOString()
      };
      setNotifications((prev) => [notif, ...prev]);
    } else if (newStatus === 'RESOLVED') {
      const notif = {
        id: Date.now(),
        title: "✅ [DBB Şikayet Çözüldü] Kanıt Fotoğrafı Yüklendi",
        message: `'${targetReport ? targetReport.title : 'Şikayetiniz'}' çözüldü! Çözüm sonrası kanıt fotoğrafını mobil uygulamanızdan inceleyebilirsiniz.`,
        channel: "PUSH",
        notificationType: "RESOLVED_PROOF",
        isRead: false,
        createdAt: new Date().toISOString()
      };
      setNotifications((prev) => [notif, ...prev]);
    }

    fetch(`/api/reports/${reportId}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status: newStatus, beforeAfterImageUrl })
    }).catch(() => {});
  };

  const handleReopenReport = (reportId, reason, reopenImageUrl) => {
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: 'REOPENED', imageUrl: reopenImageUrl || r.imageUrl } : r))
    );
    fetch(`/api/reports/${reportId}/reopen`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ reason, reopenImageUrl })
    }).catch(() => {});
  };

  const handleAddNotice = (newNotice) => {
    setOfficialNotices((prev) => [newNotice, ...prev]);

    const notif = {
      id: Date.now(),
      title: `📢 [${newNotice.departmentName || 'DİSKİ / DBB Duyuru'}] ${newNotice.title}`,
      message: `${newNotice.content} (Etkilenen Bölge: ${newNotice.districtName || 'Diyarbakır Genel'})`,
      channel: "SMS",
      notificationType: "OFFICIAL_NOTICE",
      isRead: false,
      createdAt: new Date().toISOString()
    };
    setNotifications((prev) => [notif, ...prev]);

    fetch('/api/official-notices', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(newNotice)
    }).catch(() => {});
  };

  const handleAddServiceRequest = (newReq) => {
    const tempReq = {
      ...newReq,
      id: 'srv-' + Date.now()
    };
    setServiceRequests((prev) => [tempReq, ...prev]);

    fetch('/api/service-requests', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(newReq)
    })
      .then((res) => res.json())
      .then((data) => {
        setServiceRequests((prev) => prev.map((s) => (s.id === tempReq.id ? data : s)));
      })
      .catch(() => {});
  };

  const handleUpdateServiceRequestStatus = (reqId, newStatus) => {
    setServiceRequests((prev) =>
      prev.map((s) => (s.id === reqId ? { ...s, status: newStatus } : s))
    );

    fetch(`/api/service-requests/${reqId}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status: newStatus })
    }).catch(() => {});
  };

  const handleTriggerAutoArchive = () => {
    fetch('/api/reports/process-auto-archive', {
      method: 'POST',
      headers: getAuthHeaders()
    })
      .then((res) => res.json())
      .then(() => {
        fetch('/api/reports/active').then((res) => res.json()).then((data) => setReports(data));
        fetch('/api/reports/archived').then((res) => res.json()).then((data) => setArchivedReports(data));
        fetchNotifications();
      })
      .catch(() => {});
  };

  const handleRestoreReport = (reportId) => {
    const target = archivedReports.find((r) => r.id === reportId);
    if (target) {
      const restored = { ...target, status: 'REOPENED' };
      setArchivedReports((prev) => prev.filter((r) => r.id !== reportId));
      setReports((prev) => [restored, ...prev]);

      fetch(`/api/reports/${reportId}/restore`, {
        method: 'POST',
        headers: getAuthHeaders()
      }).catch(() => {});
    }
  };

  const handleMarkNotificationAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
    fetch(`/api/notifications/${id}/read`, {
      method: 'POST',
      headers: getAuthHeaders()
    }).catch(() => {});
  };

  const handleMarkAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    fetch('/api/notifications/read-all', {
      method: 'POST',
      headers: getAuthHeaders()
    }).catch(() => {});
  };

  const handleSendTestNotification = () => {
    const testNotif = {
      id: Date.now(),
      title: "💧 [DİSKİ Genel Müdürlüğü] Test Su Kesintisi SMS Uyarısı",
      message: "Kayapınar Medya Mahallesi ana boru arızası sebebiyle saat 14:00-18:00 arası kesinti yaşanacaktır.",
      channel: "SMS",
      notificationType: "OFFICIAL_NOTICE",
      isRead: false,
      createdAt: new Date().toISOString()
    };

    setNotifications((prev) => [testNotif, ...prev]);

    fetch('/api/notifications/send-test', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        title: testNotif.title,
        message: testNotif.message,
        channel: "SMS",
        type: "OFFICIAL_NOTICE"
      })
    }).catch(() => {});
  };

  const handleVotePoll = (pollId, choice) => {
    setPolls((prev) =>
      prev.map((p) => {
        if (p.id === pollId) {
          const yesAdd = choice === 'YES' ? 1 : 0;
          const noAdd = choice === 'NO' ? 1 : 0;
          return { ...p, yesCount: (p.yesCount || 0) + yesAdd, noCount: (p.noCount || 0) + noAdd };
        }
        return p;
      })
    );

    fetch(`/api/polls/${pollId}/vote`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ choice, userId: currentUser ? currentUser.id : 'vatandas-demo-user' })
    }).catch(() => {});
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#090d16' }}>
      <Header
        currentView={currentView}
        setCurrentView={setCurrentView}
        activeReportsCount={reports.length}
        officialNoticesCount={officialNotices.length}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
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
            serviceRequests={serviceRequests}
            archivedReports={archivedReports}
            onUpdateStatus={handleUpdateStatus}
            onAddNotice={handleAddNotice}
            onUpdateServiceRequestStatus={handleUpdateServiceRequestStatus}
            onRestoreReport={handleRestoreReport}
            onTriggerAutoArchive={handleTriggerAutoArchive}
            currentUser={currentUser}
          />
        )}
      </main>
    </div>
  );
}
