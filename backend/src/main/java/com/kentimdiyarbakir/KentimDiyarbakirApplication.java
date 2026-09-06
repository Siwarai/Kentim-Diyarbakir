package com.kentimdiyarbakir;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class KentimDiyarbakirApplication {

    public static void main(String[] args) {
        SpringApplication.run(KentimDiyarbakirApplication.class, args);
        System.out.println("==========================================================================");
        System.out.println("   KENTİM DİYARBAKIR - Akıllı Kent Platformu Backend Başarıyla Başlatıldı!  ");
        System.out.println("==========================================================================");
    }
}
