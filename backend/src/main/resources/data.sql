-- =============================================================================
-- KENTİM DİYARBAKIR - POSTGRESQL BAŞLANGIÇ VERİLERİ (SEED DATA)
-- =============================================================================

-- 1. Varsayılan Roller (RBAC)
INSERT INTO roles (id, code, name, description) VALUES 
('11111111-1111-1111-1111-111111111111', 'ROLE_CITIZEN', 'Vatandaş', 'Mobil ve web arayüzünden bildirim yapan vatandaş'),
('22222222-2222-2222-2222-222222222222', 'ROLE_EMPLOYEE', 'Belediye / Birim Personeli', 'Saha ve birim operasyon takip personeli'),
('33333333-3333-3333-3333-333333333333', 'ROLE_ADMIN', 'Sistem Yöneticisi / Üst Yönetim', 'Tam yetkili sistem yöneticisi')
ON CONFLICT (code) DO NOTHING;

-- 2. Belediye Birimleri (Departments)
INSERT INTO departments (id, code, name, is_active) VALUES
('a1111111-1111-1111-1111-111111111111', 'FEN_ISLERI', 'Fen İşleri Dairesi Başkanlığı', TRUE),
('a2222222-2222-2222-2222-222222222222', 'CEVRE_KORUMA', 'Çevre Koruma ve Kontrol Dairesi', TRUE),
('a3333333-3333-3333-3333-333333333333', 'DISKI', 'DİSKİ Genel Müdürlüğü', TRUE),
('a4444444-4444-4444-4444-444444444444', 'ZABITA', 'Zabıta Dairesi Başkanlığı', TRUE),
('a5555555-5555-5555-5555-555555555555', 'AFET_ITFAIVE', 'Afet ve İtfaiye Dairesi', TRUE)
ON CONFLICT (code) DO NOTHING;

-- 3. Bildirim Kategorileri (Report Categories)
INSERT INTO report_categories (id, code, name, map_color, icon_key, default_department_id, is_emergency, allow_public, is_active) VALUES
('c1111111-1111-1111-1111-111111111111', 'ROAD_DAMAGE', 'Yol / Kaldırım', '#3b82f6', 'road', 'a1111111-1111-1111-1111-111111111111', FALSE, TRUE, TRUE),
('c2222222-2222-2222-2222-222222222222', 'WASTE', 'Çevre / Çöp', '#10b981', 'trash', 'a2222222-2222-2222-2222-222222222222', FALSE, TRUE, TRUE),
('c3333333-3333-3333-3333-333333333333', 'WATER', 'Su / Altyapı', '#06b6d4', 'droplet', 'a3333333-3333-3333-3333-333333333333', FALSE, TRUE, TRUE),
('c4444444-4444-4444-4444-444444444444', 'ZABITA', 'Zabıta / Kamu Alanı', '#f59e0b', 'shield', 'a4444444-4444-4444-4444-444444444444', FALSE, TRUE, TRUE),
('c5555555-5555-5555-5555-555555555555', 'EMERGENCY', 'Acil / Afet Uyarısı', '#ef4444', 'alert-triangle', 'a5555555-5555-5555-5555-555555555555', TRUE, TRUE, TRUE)
ON CONFLICT (code) DO NOTHING;

-- 4. Demo Kullanıcılar (Users)
INSERT INTO users (id, first_name, last_name, public_display_name, email, phone, password_hash, status, email_verified) VALUES
('10000000-0000-0000-0000-000000000001', 'Alişan', 'Yatmaz', 'A.Y.', 'alisan@diyarbakir.bel.tr', '05551112233', '$2a$10$e7xX3u6Q2m2S3l1x5G7m8u9e0k1l2m3n4o5p6q7r8s9t0u1v2w3x4', 'ACTIVE', TRUE),
('10000000-0000-0000-0000-000000000002', 'Hasan', 'Şahin', 'H.Ş.', 'hasan@diyarbakir.bel.tr', '05552223344', '$2a$10$e7xX3u6Q2m2S3l1x5G7m8u9e0k1l2m3n4o5p6q7r8s9t0u1v2w3x4', 'ACTIVE', TRUE),
('10000000-0000-0000-0000-000000000003', 'Elif', 'Bozkurt', 'E.B.', 'elif@diski.gov.tr', '05553334455', '$2a$10$e7xX3u6Q2m2S3l1x5G7m8u9e0k1l2m3n4o5p6q7r8s9t0u1v2w3x4', 'ACTIVE', TRUE)
ON CONFLICT (email) DO NOTHING;

-- 5. Kullanıcı Rol Eşleşmeleri
INSERT INTO user_roles (user_id, role_id) VALUES
('10000000-0000-0000-0000-000000000001', '33333333-3333-3333-3333-333333333333'),
('10000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111'),
('10000000-0000-0000-0000-000000000003', '22222222-2222-2222-2222-222222222222')
ON CONFLICT DO NOTHING;
