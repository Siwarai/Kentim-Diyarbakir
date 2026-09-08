-- =============================================================================
-- KENTİM DİYARBAKIR - POSTGRESQL 17 & POSTGIS UZAMSAL VERİTABANI ŞEMASI (DDL)
-- Revize Veritabanı Planı (Ağustos 2026) Birebir Gerçeklemesi
-- =============================================================================

-- 0. UUID Eklentisi (PostgreSQL 17 Dahili Destekler)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS Tablosu (Vatandaş ve Personel Kimlik Bilgileri)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    public_display_name VARCHAR(120) NOT NULL DEFAULT 'A.Y.',
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(30) UNIQUE,
    password_hash VARCHAR(255),
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('PENDING', 'ACTIVE', 'BLOCKED', 'DELETED')),
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ,
    last_login_at TIMESTAMPTZ
);

-- 2. ROLES, PERMISSIONS, USER_ROLES, ROLE_PERMISSIONS (RBAC Yetkilendirme)
CREATE TABLE IF NOT EXISTS roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT
);

CREATE TABLE IF NOT EXISTS permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE NOT NULL,
    description TEXT
);

CREATE TABLE IF NOT EXISTS user_roles (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    assigned_by UUID REFERENCES users(id),
    PRIMARY KEY (user_id, role_id)
);

CREATE TABLE IF NOT EXISTS role_permissions (
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- 3. DEPARTMENTS Tablosu (Belediye Hiyerarşik Birimleri)
CREATE TABLE IF NOT EXISTS departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_department_id UUID REFERENCES departments(id),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);

-- 4. EMPLOYEES Tablosu (Saha/Operasyon Personeli)
CREATE TABLE IF NOT EXISTS employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    department_id UUID NOT NULL REFERENCES departments(id),
    employee_no VARCHAR(50) UNIQUE,
    title VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE
);

-- 5. REPORT_CATEGORIES Tablosu (Bildirim Kategorileri)
CREATE TABLE IF NOT EXISTS report_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    map_color VARCHAR(20) DEFAULT '#3b82f6',
    icon_key VARCHAR(80),
    default_department_id UUID REFERENCES departments(id),
    is_emergency BOOLEAN DEFAULT FALSE,
    allow_public BOOLEAN DEFAULT TRUE,
    is_active BOOLEAN DEFAULT TRUE
);

-- 6. REPORTS Tablosu (Ana Vatandaş Bildirimi)
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    category_id UUID REFERENCES report_categories(id),
    department_id UUID REFERENCES departments(id),
    category_code VARCHAR(50),
    category_name VARCHAR(100),
    department_name VARCHAR(100),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    visibility VARCHAR(20) NOT NULL DEFAULT 'PUBLIC' CHECK (visibility IN ('PUBLIC', 'LIMITED', 'PRIVATE')),
    priority VARCHAR(20) NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('LOW', 'NORMAL', 'HIGH', 'CRITICAL')),
    status VARCHAR(30) NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'REVIEWING', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REOPENED', 'ARCHIVED')),
    public_display_snapshot VARCHAR(120) DEFAULT 'A.Y.',
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    address_text VARCHAR(500),
    image_url TEXT,
    before_after_image_url TEXT,
    support_count INT DEFAULT 1,
    duplicate_of_report_id UUID REFERENCES reports(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ NOT NULL DEFAULT (CURRENT_TIMESTAMP + INTERVAL '7 days'),
    resolved_at TIMESTAMPTZ,
    archived_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ
);

-- 7. REPORT_STATUS_HISTORY Tablosu (Durum Değişim Zaman Çizelgesi)
CREATE TABLE IF NOT EXISTS report_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    old_status VARCHAR(30),
    new_status VARCHAR(30) NOT NULL,
    changed_by UUID REFERENCES users(id),
    reason_code VARCHAR(50),
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. REPORT_REOPEN_REQUESTS Tablosu (Vatandaş Çözüm İtirazı)
CREATE TABLE IF NOT EXISTS report_reopen_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    requested_by UUID REFERENCES users(id),
    reason TEXT NOT NULL,
    media_id UUID,
    status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED')),
    reviewed_by UUID REFERENCES users(id),
    review_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMPTZ
);

-- 9. REPORT_MEDIA Tablosu (Medya ve Kanıt Kayıtları)
CREATE TABLE IF NOT EXISTS report_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    uploaded_by UUID REFERENCES users(id),
    storage_key TEXT NOT NULL,
    media_type VARCHAR(20) DEFAULT 'IMAGE' CHECK (media_type IN ('IMAGE', 'VIDEO')),
    mime_type VARCHAR(100),
    file_size BIGINT,
    media_role VARCHAR(30) DEFAULT 'EVIDENCE' CHECK (media_role IN ('EVIDENCE', 'BEFORE', 'AFTER', 'REOPEN_EVIDENCE')),
    visibility VARCHAR(20) DEFAULT 'PUBLIC' CHECK (visibility IN ('PUBLIC', 'PRIVATE', 'AUTHORIZED_ONLY')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 10. REPORT_SUPPORTS Tablosu ("Ben de bu sorunu yaşıyorum" Desteği)
CREATE TABLE IF NOT EXISTS report_supports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_report_support_user UNIQUE (report_id, user_id)
);

-- 11. REPORT_COMMENTS Tablosu (Bildirim Yorumları)
CREATE TABLE IF NOT EXISTS report_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    user_display_name VARCHAR(120) DEFAULT 'Vatandaş A.Y.',
    parent_comment_id UUID REFERENCES report_comments(id),
    content TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'VISIBLE' CHECK (status IN ('VISIBLE', 'HIDDEN', 'FLAGGED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 12. ASSIGNMENTS Tablosu (Saha Ekibi İş Atama)
CREATE TABLE IF NOT EXISTS assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
    department_id UUID REFERENCES departments(id),
    employee_id UUID REFERENCES employees(id),
    assigned_by UUID REFERENCES users(id),
    status VARCHAR(30) DEFAULT 'ASSIGNED' CHECK (status IN ('ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    assigned_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMPTZ
);

-- 13. OFFICIAL_ANNOUNCEMENTS Tablosu (Resmî Belediye Duyuruları)
CREATE TABLE IF NOT EXISTS official_announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    department_id UUID REFERENCES departments(id),
    department_name VARCHAR(150),
    created_by UUID REFERENCES users(id),
    notice_type VARCHAR(40) NOT NULL DEFAULT 'GENERAL' CHECK (notice_type IN ('GENERAL', 'WATER', 'ROAD', 'TRANSPORT', 'EMERGENCY', 'SOCIAL')),
    title VARCHAR(250) NOT NULL,
    content TEXT NOT NULL,
    priority VARCHAR(20) DEFAULT 'NORMAL' CHECK (priority IN ('NORMAL', 'HIGH', 'CRITICAL')),
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    start_at TIMESTAMPTZ,
    end_at TIMESTAMPTZ,
    status VARCHAR(20) DEFAULT 'PUBLISHED' CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 14. ROAD_CLOSURES Tablosu (Yol Kapanmaları & Çalışmaları)
CREATE TABLE IF NOT EXISTS road_closures (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_by UUID REFERENCES users(id),
    title VARCHAR(200) NOT NULL,
    reason TEXT,
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('PLANNED', 'ACTIVE', 'ENDED')),
    start_at TIMESTAMPTZ,
    end_at TIMESTAMPTZ,
    alternative_route TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 15. WATER_EVENTS Tablosu (DİSKİ Su Kesintileri ve Arızaları)
CREATE TABLE IF NOT EXISTS water_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_type VARCHAR(20) DEFAULT 'OFFICIAL' CHECK (source_type IN ('OFFICIAL', 'CITIZEN')),
    report_id UUID REFERENCES reports(id),
    created_by UUID REFERENCES users(id),
    event_type VARCHAR(40) DEFAULT 'OUTAGE' CHECK (event_type IN ('OUTAGE', 'PIPE_BURST', 'MAINTENANCE')),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    verified BOOLEAN DEFAULT TRUE,
    start_at TIMESTAMPTZ,
    estimated_end_at TIMESTAMPTZ,
    status VARCHAR(30) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'RESOLVED', 'ARCHIVED'))
);

-- 16. EMERGENCY_ALERTS Tablosu (Acil Durum Uyarıları)
CREATE TABLE IF NOT EXISTS emergency_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID REFERENCES reports(id),
    created_by UUID REFERENCES users(id),
    event_type VARCHAR(40) DEFAULT 'ACCIDENT',
    priority VARCHAR(20) DEFAULT 'CRITICAL',
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    status VARCHAR(30) DEFAULT 'NEW' CHECK (status IN ('NEW', 'VERIFIED', 'DISPATCHED', 'UNDER_CONTROL', 'CLOSED')),
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    closed_at TIMESTAMPTZ
);

-- 17. NOTIFICATIONS Tablosu (Anlık Bildirimler)
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    reference_type VARCHAR(50),
    reference_id UUID,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 18. AUDIT_LOGS Tablosu (Sistem Erişim ve Değişiklik İzleme)
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    old_data JSONB,
    new_data JSONB,
    ip_address VARCHAR(45),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- =============================================================================
-- İNDEKS TASARIMLARI (Sorgu Performans İndeksleri)
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_reports_lat_lng ON reports(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_reports_active_filter ON reports(status, visibility, expires_at);
CREATE INDEX IF NOT EXISTS idx_official_announcements_status ON official_announcements(status);
