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
        n1.setTitle("Kayapınar Medya Mah. Ana Boru Islahı Su Kesintisi");
        n1.setContent("Medya Mahallesi ve Diclekent Bulvarı çevresindeki içme suyu vanalarında bakım yapılacaktır. 08:00 - 16:00 arası su verilemeyecektir.");
        n1.setPriority("HIGH");
        n1.setDistrictName("Kayapınar");
        n1.setAffectedRadiusMeters(800);
        n1.setLatitude(37.9300);
        n1.setLongitude(40.1850);
        noticeRepository.save(n1);

        // 6. Resmî Duyuru: DBB Ulaşım Yol Çalışması
        OfficialNotice n2 = new OfficialNotice();
        n2.setDepartmentName("DBB Ulaşım Dairesi");
        n2.setNoticeType("ROAD");
        n2.setTitle("Sur İçi Gazi Caddesi Asfalt Yenileme Yol Kapama");
        n2.setContent("Tarihi Sur içi Gazi Caddesi ve Ulu Cami meydanı aksında taş parke onarımı ve asfalt yenileme nedeniyle araç trafiği alternatif güzergahlara yönlendirilecektir.");
        n2.setPriority("NORMAL");
        n2.setDistrictName("Sur");
        n2.setAffectedRadiusMeters(600);
        n2.setLatitude(37.9120);
        n2.setLongitude(40.2350);
        noticeRepository.save(n2);

        // 7. Resmî Duyuru: Afet & Meteoroloji Acil Uyarısı
        OfficialNotice n3 = new OfficialNotice();
        n3.setDepartmentName("DBB Afet Koordinasyon Merkezi");
        n3.setNoticeType("EMERGENCY");
        n3.setTitle("Diyarbakır Genelinde Şiddetli Yağış ve Sel Uyarısı");
        n3.setContent("Meteoroloji 15. Bölge Müdürlüğü verilerine göre kentimizde akşam saatlerinden itibaren lokal gök gürültülü sağanak yağış ve kuvvetli rüzgar beklenmektedir. Dere yataklarına yakın bölgelerde tedbirli olunmalıdır.");
        n3.setPriority("CRITICAL");
        n3.setDistrictName("Diyarbakır Genel");
        n3.setAffectedRadiusMeters(3000);
        n3.setLatitude(37.9150);
        n3.setLongitude(40.2100);
        noticeRepository.save(n3);

        // 8. Resmî Duyuru: Çevre Koruma Vektör İlaçlama
        OfficialNotice n4 = new OfficialNotice();
        n4.setDepartmentName("DBB Çevre Koruma Dairesi");
        n4.setNoticeType("PEST");
        n4.setTitle("Bağlar ve Yenişehir İlçeleri Gece Haşere İlaçlama Programı");
        n4.setContent("Sivrisinek ve karasinek ile mücadele kapsamında bu gece 22:00 - 02:00 saatleri arasında ULV cihazlı mobil araçlarımızla ilaçlama yapılacaktır. Pencerelerin kapalı tutulması önerilir.");
        n4.setPriority("NORMAL");
        n4.setDistrictName("Bağlar / Yenişehir");
        n4.setAffectedRadiusMeters(1200);
        n4.setLatitude(37.9180);
        n4.setLongitude(40.2050);
        noticeRepository.save(n4);

        // 9. Resmî Duyuru: Kültür & Sanat Etkinliği
        OfficialNotice n5 = new OfficialNotice();
        n5.setDepartmentName("DBB Kültür ve Sosyal İşler Dairesi");
        n5.setNoticeType("CULTURE");
        n5.setTitle("Diclekent Parkı Açık Hava Şehir Tiyatrosu Etkinliği");
        n5.setContent("Büyükşehir Belediyesi Şehir Tiyatroları oyuncularımız tarafından bu cumartesi saat 20:00'de Diclekent Parkı Amfi Tiyatro alanında ücretsiz halk tiyatrosu gösterimi yapılacaktır.");
        n5.setPriority("NORMAL");
        n5.setDistrictName("Kayapınar");
        n5.setAffectedRadiusMeters(400);
        n5.setLatitude(37.9350);
        n5.setLongitude(40.1750);
        noticeRepository.save(n5);

        System.out.println(">>> KENTİM DİYARBAKIR: PostgreSQL Sentetik Verileri Başarıyla Yüklendi!");
    }
}
