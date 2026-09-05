package com.kentimdiyarbakir.service;

import org.springframework.stereotype.Service;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Pattern;

@Service
public class ModerationService {

    // Temel Türkçe küfür, hakaret ve nefret söylemi kelimeleri filtresi (MVP kütüphanesi)
    private static final List<String> BAD_WORDS = Arrays.asList(
        "orospu", "piç", "göt", "sik", "amk", "aq", "yarrak", "ipne", "ibne", "kahpe", "yavşak", "şerefsiz", "dalyarak", "bocuk"
    );

    /**
     * Metindeki küfürlü kelimeleri sansürler (örn: "orospu" -> "***")
     */
    public String sanitizeText(String text) {
        if (text == null || text.trim().isEmpty()) {
            return text;
        }

        String sanitized = text;
        for (String word : BAD_WORDS) {
            String regex = "(?i)\\b" + Pattern.quote(word) + "\\b|(?i)" + Pattern.quote(word);
            sanitized = sanitized.replaceAll(regex, "***");
        }
        return sanitized;
    }

    /**
     * Metnin sansürlenmesi gerekip gerekmediğini denetler
     */
    public boolean containsBadLanguage(String text) {
        if (text == null) return false;
        String lower = text.toLowerCase();
        return BAD_WORDS.stream().anyMatch(lower::contains);
    }
}
