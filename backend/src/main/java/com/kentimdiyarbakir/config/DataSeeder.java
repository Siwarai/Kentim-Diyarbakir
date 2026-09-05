package com.kentimdiyarbakir.config;

import com.kentimdiyarbakir.model.OfficialNotice;
import com.kentimdiyarbakir.model.Report;
import com.kentimdiyarbakir.model.ReportComment;
import com.kentimdiyarbakir.repository.OfficialNoticeRepository;
import com.kentimdiyarbakir.repository.ReportCommentRepository;
import com.kentimdiyarbakir.repository.ReportRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ReportRepository reportRepository;
    private final OfficialNoticeRepository noticeRepository;
    private final ReportCommentRepository commentRepository;

    public DataSeeder(ReportRepository reportRepository, OfficialNoticeRepository noticeRepository, ReportCommentRepository commentRepository) {
        this.reportRepository = reportRepository;
        this.noticeRepository = noticeRepository;
        this.commentRepository = commentRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (reportRepository.count() > 0) return;

        System.out.println(">>> KENTİM DİYARBAKIR: Örnek Diyarbakır Verileri Yükleniyor...");

        // 1. Bildirim: Bağlar Yol Asfalt Çökmesi
        Report r1 = new Report();
        r1.setUserId("user-101");
        r1.setPublicDisplayName("A.Y.");
        r1.setCategoryCode("ROAD_DAMAGE");
        r1.setCategoryName("Yol / Kaldırım");
        r1.setDepartmentName("Fen İşleri");
        r1.setTitle("Bağlar Şeyh Şamil Mah. Derin Asfalt Çökmesi");
        r1.setDescription("Caddeden geçen ağır araçlar nedeniyle yolda tehlikeli boyutta bir çökme oluştu. Araç altları çarpıyor.");
        r1.setLatitude(37.9152);
        r1.setLongitude(40.2014);
        r1.setAddressText("Şeyh Şamil Mah. Cengiz Topel Cad. No:42, Bağlar / Diyarbakır");
        r1.setPriority("HIGH");
        r1.setStatus("IN_PROGRESS");
        r1.setSupportCount(18);
        r1.setImageUrl("https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80");
        reportRepository.save(r1);

        ReportComment c1 = new ReportComment();
        c1.setReportId(r1.getId());
        c1.setUserId("user-102");
        c1.setUserDisplayName("M.K.");
        c1.setContent("Dün akşam az kalsın burada kaza yapıyorduk, acilen kapatılması lazım!");
        commentRepository.save(c1);

        // 2. Bildirim: Sur İçi Çöp Birikmesi
        Report r2 = new Report();
        r2.setUserId("user-103");
        r2.setPublicDisplayName("H.S.");
        r2.setCategoryCode("WASTE");
        r2.setCategoryName("Çevre / Çöp");
        r2.setDepartmentName("Çevre Koruma");
        r2.setTitle("Sur İçi Dabanoğlu Sokak Çöp Birikintisi");
        r2.setDescription("Tarihi sokağın köşesindeki konteynerler 2 gündür boşaltılmadı. Koku yayılıyor.");
        r2.setLatitude(37.9135);
        r2.setLongitude(40.2378);
        r2.setAddressText("Dabanoğlu Sokağı, Sur / Diyarbakır");
        r2.setPriority("NORMAL");
        r2.setStatus("ASSIGNED");
        r2.setSupportCount(7);
        r2.setImageUrl("https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80");
        reportRepository.save(r2);

        // 3. Bildirim: Kayapınar Su Borusu Patlağı (DİSKİ)
        Report r3 = new Report();
        r3.setUserId("user-104");
        r3.setPublicDisplayName("E.B.");
        r3.setCategoryCode("WATER");
        r3.setCategoryName("Su / Altyapı");
        r3.setDepartmentName("DİSKİ");
        r3.setTitle("Kayapınar Diclekent Şebeke Borusu Sızıntısı");
        r3.setDescription("Kaldırım kenarındaki ana vanadan yola tazyikli temiz su akıyor.");
        r3.setLatitude(37.9360);
        r3.setLongitude(40.1780);
        r3.setAddressText("Diclekent Bulvarı Medya Park Karşısı, Kayapınar / Diyarbakır");
        r3.setPriority("HIGH");
        r3.setStatus("REVIEWING");
        r3.setSupportCount(12);
        r3.setImageUrl("https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80");
        reportRepository.save(r3);

        // 4. Bildirim: Yenişehir Acil Su Baskını Uyarısı
        Report r4 = new Report();
        r4.setUserId("user-105");
        r4.setPublicDisplayName("Ö.F.");
        r4.setCategoryCode("EMERGENCY");
        r4.setCategoryName("Acil / Afet");
        r4.setDepartmentName("İtfaiye / Afet Koordinasyon");
        r4.setTitle("Ofis Alt Geçidi Yağmur Suyu Birikmesi");
        r4.setDescription("Şiddetli yağış sonrası alt geçitte su seviyesi yükseldi. Araçlar mahsur kalabilir!");
        r4.setLatitude(37.9189);
        r4.setLongitude(40.2185);
        r4.setAddressText("Ofis Sanat Sokağı Girişi Alt Geçit, Yenişehir / Diyarbakır");
        r4.setPriority("CRITICAL");
        r4.setStatus("NEW");
        r4.setSupportCount(31);
        r4.setImageUrl("https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=800&q=80");
        reportRepository.save(r4);

        // 5. Resmî Duyuru: DİSKİ Planlı Su Kesintisi
        OfficialNotice n1 = new OfficialNotice();
        n1.setDepartmentName("DİSKİ Genel Müdürlüğü");
        n1.setNoticeType("WATER");
        n1.setTitle("Kayapınar ve Yenişehir İlçelerinde Zorunlu Ana Boru Islahı ve Su Kesintisi");
        n1.setContent("Medya Mahallesi ve Ofis semtini besleyen içme suyu ana hattında yürütülen arıza tamiratı nedeniyle 03.09.2026 tarihinde 08:00 - 16:00 saatleri arasında su kesintisi yaşanacaktır.");
        n1.setPriority("HIGH");
        n1.setLatitude(37.9300);
        n1.setLongitude(40.1850);
        noticeRepository.save(n1);

        // 6. Resmî Duyuru: Yol Kapanması
        OfficialNotice n2 = new OfficialNotice();
        n2.setDepartmentName("DBB Ulaşım Dairesi Başkanlığı");
        n2.setNoticeType("ROAD");
        n2.setTitle("Sur İçi Turizm Güzergahı Asfalt Kaplama Nedeniyle Geçici Trafiğe Kapatma");
        n2.setContent("Gazi Caddesi - Ulu Cami Meydanı arası asfalt ve trotuar yenileme çalışmaları sebebiyle araç trafiğine geçici olarak kapatılmıştır.");
        n2.setPriority("NORMAL");
        n2.setLatitude(37.9120);
        n2.setLongitude(40.2350);
        noticeRepository.save(n2);

        System.out.println(">>> KENTİM DİYARBAKIR: Sentetik Diyarbakır Verileri Yüklendi! (4 Bildirim, 2 Resmî Duyuru)");
    }
}
