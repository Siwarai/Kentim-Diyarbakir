package com.kentimdiyarbakir.config;

import com.kentimdiyarbakir.model.FieldTeam;
import com.kentimdiyarbakir.repository.FieldTeamRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class FieldTeamDataSeeder implements CommandLineRunner {

    private final FieldTeamRepository fieldTeamRepository;

    public FieldTeamDataSeeder(FieldTeamRepository fieldTeamRepository) {
        this.fieldTeamRepository = fieldTeamRepository;
    }

    @Override
    public void run(String... args) {
        if (fieldTeamRepository.count() == 0) {
            List<FieldTeam> initialTeams = List.of(
                new FieldTeam("FEN-EKIP-01", "FEN", "Kayapınar Asfalt Yanal Ekibi", "Ahmet Yılmaz", "21 AB 101", "Asfalt ve Yol Aracı", 37.9320, 40.1890, "ON_ROUTE", "QR-FEN-101"),
                new FieldTeam("DISKI-EKIP-04", "DISKI", "Sur İçi Altyapı & Su Şebeke Ekibi", "Mehmet Demir", "21 DC 404", "Kombine Vidanjör", 37.9135, 40.2370, "ON_SITE", "QR-DISKI-404"),
                new FieldTeam("ZABITA-EKIP-02", "ZABITA", "Bağlar Kaldırım & Esnaf Devriyesi", "Hasan Çelik", "21 ZBT 02", "Zabıta Devriye Aracı", 37.9160, 40.2030, "ON_ROUTE", "QR-ZABITA-02"),
                new FieldTeam("YASLI-EKIP-01", "YASLI_SAGLIK", "Yenişehir Evde Sağlık & Yaşlı Bakım", "Ayşe Kaya", "21 SGK 01", "Mobil Sağlık Ambulansı", 37.9210, 40.2190, "ON_SITE", "QR-YASLI-01"),
                new FieldTeam("PARK-EKIP-03", "PARK_BAHCE", "75 Parkı Yeşil Alan ve Ağaç Ekibi", "Ömer Aslan", "21 PB 03", "Peyzaj ve Sulama Aracı", 37.9360, 40.1780, "STANDBY", "QR-PARK-03"),
                new FieldTeam("AFET-EKIP-01", "AFET", "AKOM Acil Müdahale Timi", "Ramazan Kaplan", "21 AKOM 01", "Kurtarma ve Operasyon Aracı", 37.9150, 40.2100, "STANDBY", "QR-AKOM-01")
            );

            fieldTeamRepository.saveAll(initialTeams);
            System.out.println("✅ FieldTeamDataSeeder: Diyarbakır saha ekipleri (6 canlı ekip) başarıyla oluşturuldu.");
        }
    }
}
