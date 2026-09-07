package com.kentimdiyarbakir.config;

import com.kentimdiyarbakir.model.Department;
import com.kentimdiyarbakir.repository.DepartmentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DepartmentDataSeeder implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DepartmentDataSeeder.class);

    @Autowired
    private DepartmentRepository departmentRepository;

    @Override
    public void run(String... args) throws Exception {
        if (departmentRepository.count() == 0) {
            logger.info("🏛️ Seeding 15 Diyarbakır Büyükşehir Belediyesi Departments...");

            List<Department> departments = List.of(
                new Department("FEN_ISLERI", "Fen İşleri Dairesi Başkanlığı", "🏗️", "Yol, asfalt çökmesi, kaldırım yapım ve fiziki tamir işleri", "0412 222 00 01", "Ahmet Y.", 24),
                new Department("DISKI", "DİSKİ Genel Müdürlüğü", "💧", "İçme suyu, kanalizasyon, mazgal tıkanıklıkları ve altyapı", "0412 185 00 00", "Mehmet K.", 32),
                new Department("ELEKTRIK", "Elektrik, Aydınlatma & Sinyalizasyon", "⚡", "Sokak aydınlatma direkleri, kavşak sinyalizasyon ve trafo arızaları", "0412 222 00 03", "Ali R.", 14),
                new Department("YOL_YAPIM", "Yol Yapım, Bakım ve Altyapı Dairesi", "🛣️", "Bulvar açma, kavşak asfaltlama ve ağır iş makineleri", "0412 222 00 04", "Hasan B.", 18),
                new Department("EVDE_SAGLIK", "Yaşlı Bakım & Evde Sağlık Hizmetleri", "👵", "Yatalak, engelli ve yaşlı vatandaşlara evde sağlık ve hijyen desteği", "0412 222 00 05", "Dr. Zeynep T.", 10),
                new Department("SOSYAL_HIZMET", "Sosyal Hizmetler Dairesi Başkanlığı", "🤝", "Aşevi, sosyal yardım, erzak, giyim ve gizli hassas destekler", "0412 222 00 06", "Fatma A.", 16),
                new Department("KUTUPHANE", "Kütüphaneler, Bilgi Evleri & Gençlik", "📚", "Halk kütüphaneleri, gençlik merkezleri ve ücretsiz internet alanları", "0412 222 00 07", "Mustafa C.", 8),
                new Department("PARK_BAHCE", "Park ve Bahçeler Dairesi Başkanlığı", "🌳", "Yeşil alanlar, çocuk parkları, peyzaj ve fidan dikimi", "0412 222 00 08", "Cemal Ş.", 20),
                new Department("CEVRE_KORUMA", "Çevre Koruma ve Kontrol Dairesi", "🗑️", "Atık yönetimi, çöp konteynerleri ve hava/gürültü kirliliği denetimi", "0412 222 00 09", "Sibel D.", 22),
                new Department("ILACLAMA", "Sağlık İşleri & Vektör İlaçlama Dairesi", "🧼", "Sivrisinek, haşere ilaçlama ve sokak hayvanları rehabilitasyonu", "0412 222 00 10", "Veteriner Hakan S.", 12),
                new Department("ZABITA", "Zabıta Dairesi Başkanlığı", "👮", "Kaldırım işgali, seyyar satıcı denetimi, fiyat kontrolü ve gürültü", "0412 153 00 00", "Zabıta Müdürü Ömer F.", 28),
                new Department("ITFAIYE_AKOM", "İtfaiye & Afet Koordinasyon Dairesi", "🚨", "Yangın, kurtarma, sel ve acil afet durumlarda 7/24 müdahale", "0412 110 00 00", "İtfaiye Amiri Ramazan B.", 30),
                new Department("ULASIM_UKOME", "Ulaşım Dairesi Başkanlığı (UKOME)", "🚌", "Halk otobüs hatları, duraklar, akıllı kart ve trafik düzenlemeleri", "0412 222 00 13", "Süleyman G.", 15),
                new Department("KULTUR_TURIZM", "Kültür ve Turizm Dairesi Başkanlığı", "🎭", "Tarihi Sur restorasyon takibi, tiyatro ve kültürel etkinlikler", "0412 222 00 14", "Dilan E.", 9),
                new Department("MUHTARLIK", "Muhtarlık İşleri Dairesi Başkanlığı", "🏘️", "Mahalle muhtarlarının belediyeye doğrudan altyapı bildirimleri", "0412 222 00 15", "İbrahim P.", 7)
            );

            departmentRepository.saveAll(departments);
            logger.info("✅ 15 Diyarbakır BB Departments successfully seeded to database!");
        }
    }
}
