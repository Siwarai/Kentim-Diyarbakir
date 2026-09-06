package com.kentimdiyarbakir.config;

import com.kentimdiyarbakir.model.OfficialNotice;
import com.kentimdiyarbakir.model.Report;
import com.kentimdiyarbakir.model.ReportCategory;
import com.kentimdiyarbakir.model.ReportComment;
import com.kentimdiyarbakir.repository.OfficialNoticeRepository;
import com.kentimdiyarbakir.repository.ReportCategoryRepository;
import com.kentimdiyarbakir.repository.ReportCommentRepository;
import com.kentimdiyarbakir.repository.ReportRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ReportRepository reportRepository;
    private final OfficialNoticeRepository noticeRepository;
    private final ReportCommentRepository commentRepository;
    private final ReportCategoryRepository categoryRepository;

    public DataSeeder(ReportRepository reportRepository, 
                      OfficialNoticeRepository noticeRepository, 
                      ReportCommentRepository commentRepository,
                      ReportCategoryRepository categoryRepository) {
        this.reportRepository = reportRepository;
        this.noticeRepository = noticeRepository;
        this.commentRepository = commentRepository;
        this.categoryRepository = categoryRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (reportRepository.count() > 0) return;

        System.out.println(">>> KENTİM DİYARBAKIR: PostgreSQL Sentetik Verileri Yükleniyor...");

        Optional<ReportCategory> roadCat = categoryRepository.findByCode("ROAD_DAMAGE");
        Optional<ReportCategory> wasteCat = categoryRepository.findByCode("WASTE");
        Optional<ReportCategory> waterCat = categoryRepository.findByCode("WATER");
        Optional<ReportCategory> emergencyCat = categoryRepository.findByCode("EMERGENCY");

        // 1. Bildirim: Bağlar Yol Asfalt Çökmesi
        Report r1 = new Report();
        r1.setUserId("u1111111-1111-1111-1111-111111111111");
        r1.setPublicDisplayName("A.Y.");
        r1.setCategoryCode("ROAD_DAMAGE");
        r1.setCategoryName("Yol / Kaldırım");
        roadCat.ifPresent(c -> r1.setCategoryId(c.getId()));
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
        c1.setUserId("u2222222-2222-2222-2222-222222222222");
        c1.setUserDisplayName("M.K.");
        c1.setContent("Dün akşam az kalsın burada kaza yapıyorduk, acilen kapatılması lazım!");
        commentRepository.save(c1);

        // 2. Bildirim: Sur İçi Çöp Birikmesi
        Report r2 = new Report();
        r2.setUserId("u2222222-2222-2222-2222-222222222222");
        r2.setPublicDisplayName("H.Ş.");
        r2.setCategoryCode("WASTE");
        r2.setCategoryName("Çevre / Çöp");
        wasteCat.ifPresent(c -> r2.setCategoryId(c.getId()));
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
        r3.setUserId("u3333333-3333-3333-3333-333333333333");
        r3.setPublicDisplayName("E.B.");
        r3.setCategoryCode("WATER");
        r3.setCategoryName("Su / Altyapı");
        waterCat.ifPresent(c -> r3.setCategoryId(c.getId()));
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
        r4.setUserId("u1111111-1111-1111-1111-111111111111");
        r4.setPublicDisplayName("Ö.F.");
        r4.setCategoryCode("EMERGENCY");
        r4.setCategoryName("Acil / Afet");
        emergencyCat.ifPresent(c -> r4.setCategoryId(c.getId()));
        r4.setDepartmentName("İtfaiye / Afet Coordination");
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
        n1.setContent("Medya Mahallesi ve Ofis semtini besleyen içme suyu ana hattında yürütülen arıza tamiratı nedeniyle 08:00 - 16:00 saatleri arasında su kesintisi yaşanacaktır.");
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

        System.out.println(">>> KENTİM DİYARBAKIR: PostgreSQL Sentetik Verileri Başarıyla Yüklendi!");
    }
}
