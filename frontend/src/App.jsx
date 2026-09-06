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

  // Restore session from localStorage on initial render
  useEffect(() => {
    const savedUser = localStorage.getItem('userObj');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {}
    }
  }, []);

  // Fetch Reports, Official Notices, and Service Requests from Spring Boot API or Seed Initial Demo State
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
          },
          {
            id: 'srv-102',
            userId: 'vatandas-demo-user',
            categoryCode: 'BASIC_NEEDS',
            categoryName: '📦 Gıda, Aşevi & Yakacak Yardımı',
            title: 'Kışlık Yakacak ve Sıcak Yemek Desteği',
            description: 'Dar gelirli ailemiz için kışlık odun/kömür ve aşevi desteği talep ediyoruz.',
            status: 'RECEIVED',
            addressText: 'Şeyh Şamil Mah., Bağlar / Diyarbakır',
            phone: '0533 444 5566',
            priority: 'NORMAL',
            createdAt: new Date().toISOString()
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
    setReports((prev) =>
      prev.map((r) => (r.id === reportId ? { ...r, status: newStatus, beforeAfterImageUrl: beforeAfterImageUrl || r.beforeAfterImageUrl } : r))
    );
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
            onAddReport={handleAddReport}
            onSupportReport={handleSupportReport}
            onAddComment={handleAddComment}
            onReopenReport={handleReopenReport}
            onAddServiceRequest={handleAddServiceRequest}
            currentUser={currentUser}
          />
        ) : (
          <AdminDashboardView
            reports={reports}
            officialNotices={officialNotices}
            serviceRequests={serviceRequests}
            onUpdateStatus={handleUpdateStatus}
            onAddNotice={handleAddNotice}
            onUpdateServiceRequestStatus={handleUpdateServiceRequestStatus}
            currentUser={currentUser}
          />
        )}
      </main>
    </div>
  );
}
