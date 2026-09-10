package com.kentimdiyarbakir.config;

import com.kentimdiyarbakir.model.CityPoll;
import com.kentimdiyarbakir.model.OfficialNotice;
import com.kentimdiyarbakir.model.Report;
import com.kentimdiyarbakir.model.ReportCategory;
import com.kentimdiyarbakir.model.ReportComment;
import com.kentimdiyarbakir.repository.CityPollRepository;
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
    private final CityPollRepository pollRepository;

    public DataSeeder(ReportRepository reportRepository, 
                      OfficialNoticeRepository noticeRepository, 
                      ReportCommentRepository commentRepository,
                      ReportCategoryRepository categoryRepository,
                      CityPollRepository pollRepository) {
        this.reportRepository = reportRepository;
        this.noticeRepository = noticeRepository;
        this.commentRepository = commentRepository;
        this.categoryRepository = categoryRepository;
        this.pollRepository = pollRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (pollRepository.count() == 0) {
            CityPoll p1 = new CityPoll(
                "Sur İçi Yürüyüş Yoluna Hangi Ağaçlar Dikilsin?",
                "Tarihi Sur içi Gazi Caddesi ve Ulu Cami çevresindeki yayalaştırılan yürüyüş aksı için peyzaj ve ağaçlandırma projesi başlatıyoruz. Mahalle sakinleri ve vatandaşlarımız olarak hangi tür ağaç ve bitki örtüsünü tercih edersiniz?",
                "Sur",
                "PARK",
                "1.200.000 TL",
                "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=600"
            );
            p1.setCreatedByRole("MANAGER");
            p1.setYesCount(142);
            p1.setNoCount(18);
            pollRepository.save(p1);

            CityPoll p2 = new CityPoll(
                "Kayapınar 75 Parkına Yeni Spor & Bisiklet Yolu Yapılsın mı?",
                "75 Metrelik yol boyunca kesintisiz 4 km kauçuk zeminli koşu ve bisiklet parkuru projesi kamuoyu onayına sunulmuştur.",
                "Kayapınar",
                "TRANSPORTATION",
                "3.500.000 TL",
                "https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=600"
            );
            p2.setCreatedByRole("MANAGER");
            p2.setYesCount(289);
            p2.setNoCount(34);
            pollRepository.save(p2);
        }

        if (reportRepository.count() > 0) return;

        System.out.println(">>> KENTİM DİYARBAKIR: Resmî Duyurular ve Etkinlikler Yükleniyor...");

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

        // 9. Resmî Beledi̇ye Etki̇nli̇ği̇: Güneydoğu Anadolu Gastronomi ve Mutfak Festivali (Fiskaya)
        OfficialNotice n5 = new OfficialNotice();
        n5.setDepartmentName("DBB Kültür ve Sosyal İşler Dairesi");
        n5.setNoticeType("CULTURE");
        n5.setTitle("Güneydoğu Anadolu Gastronomi ve Mutfak Sanatları Festivali");
        n5.setContent("Fiskaya Seyir Terası ve Hevsel Bahçeleri alanında yöresel lezzet sunumları, meftune ve kaburga dolması atölyeleri, el emeği kadın kermesi ve akşam dengbêj dinletileri. Tüm halkımız davetlidir!");
        n5.setPriority("HIGH");
        n5.setDistrictName("Sur / Fiskaya");
        n5.setAffectedRadiusMeters(500);
        n5.setLatitude(37.9190);
        n5.setLongitude(40.2320);
        noticeRepository.save(n5);

        // 10. Resmî Belediye Etkinliği: Sur Kültür Yolu Açık Hava Konserleri
        OfficialNotice n6 = new OfficialNotice();
        n6.setDepartmentName("DBB Gençlik ve Spor Hizmetleri Dairesi");
        n6.setNoticeType("CULTURE");
        n6.setTitle("Sur Kültür Yolu & Dağkapı Meydanı Açık Hava Konser Programı");
        n6.setContent("Dağkapı Meydanı açık hava sahnesinde yerel sanatçılarımızın katılımıyla kültür sanat konserleri, erbane gösterileri ve kermes alanı kurulacaktır.");
        n6.setPriority("NORMAL");
        n6.setDistrictName("Sur");
        n6.setAffectedRadiusMeters(600);
        n6.setLatitude(37.9175);
        n6.setLongitude(40.2185);
        noticeRepository.save(n6);

        // 11. Resmî Belediye Etkinliği: Diyarbakır Geleneksel Karpuz Festivali
        OfficialNotice n7 = new OfficialNotice();
        n7.setDepartmentName("DBB Tarımsal Hizmetler Dairesi");
        n7.setNoticeType("CULTURE");
        n7.setTitle("75 Parkı Geleneksel Diyarbakır Karpuz Festivali & Yarışması");
        n7.setContent("Kayapınar 75 Parkı etkinlik amfisinde en ağır karpuz yarışması, halk oyunları şöleni, çocuk oyun parkuru ve yöresel çiftçi kermesi stantları.");
        n7.setPriority("NORMAL");
        n7.setDistrictName("Kayapınar");
        n7.setAffectedRadiusMeters(700);
        n7.setLatitude(37.9370);
        n7.setLongitude(40.1760);
        noticeRepository.save(n7);

        // 12. Resmî Belediye Etkinliği: Gençlik El Emeği Kermesi & Kitap Günleri
        OfficialNotice n8 = new OfficialNotice();
        n8.setDepartmentName("DBB Kadın ve Aile Hizmetleri Dairesi");
        n8.setNoticeType("CULTURE");
        n8.setTitle("Ofis Sanat Sokağı Gençlik El Emeği Kermesi ve Kitap İmzalamaları");
        n8.setContent("Ofis Sanat Sokağı ve Anıtpark meydanında kadın kooperatiflerimizin ürettiği el sanatı ürünler kermesi ve yazar buluşmaları gerçekleştirilmektedir.");
        n8.setPriority("NORMAL");
        n8.setDistrictName("Yenişehir / Ofis");
        n8.setAffectedRadiusMeters(400);
        n8.setLatitude(37.9220);
        n8.setLongitude(40.2110);
        noticeRepository.save(n8);

        System.out.println(">>> KENTİM DİYARBAKIR: PostgreSQL Sentetik Verileri Başarıyla Yüklendi!");
    }
}
