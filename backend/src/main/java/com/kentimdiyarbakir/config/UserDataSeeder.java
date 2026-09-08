package com.kentimdiyarbakir.config;

import com.kentimdiyarbakir.model.User;
import com.kentimdiyarbakir.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class UserDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserDataSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        String commonPasswordHash = passwordEncoder.encode("12345678");

        List<UserData> seedUsers = Arrays.asList(
            new UserData("Alişan", "Yatmaz", "alisanytmz21@gmail.com", "05320002121", "A.Y."),
            new UserData("Ahmet", "Yılmaz", "ahmet.yilmaz21@gmail.com", "05321112121", "A.Y."),
            new UserData("Mehmet", "Demir", "mehmet.demir21@gmail.com", "05332222121", "M.D."),
            new UserData("Zeynep", "Kaya", "zeynep.kaya21@gmail.com", "05343332121", "Z.K."),
            new UserData("Fatma", "Çelik", "fatma.celik21@gmail.com", "05354442121", "F.Ç."),
            new UserData("Berfin", "Aslan", "berfin.aslan21@gmail.com", "05365552121", "B.A."),
            new UserData("Devrim", "Öztürk", "devrim.ozturk21@gmail.com", "05376662121", "D.Ö."),
            new UserData("Emrah", "Yıldırım", "emrah.yildirim21@gmail.com", "05387772121", "E.Y."),
            new UserData("Mizgin", "Güneş", "mizgin.gunes21@gmail.com", "05398882121", "M.G."),
            new UserData("Veysel", "Bozkurt", "veysel.bozkurt21@gmail.com", "05409992121", "V.B."),
            new UserData("Dilan", "Şahin", "dilan.sahin21@gmail.com", "05410002121", "D.Ş.")
        );

        for (UserData data : seedUsers) {
            if (!userRepository.existsByEmail(data.email)) {
                User u = new User();
                u.setFirstName(data.firstName);
                u.setLastName(data.lastName);
                u.setEmail(data.email);
                u.setPhone(data.phone);
                u.setPublicDisplayName(data.publicDisplayName);
                u.setPasswordHash(commonPasswordHash);
                userRepository.save(u);
                System.out.println(">>> KENTİM DİYARBAKIR: Gerçek Vatandaş Kullanıcısı Veritabanına Kaydedildi -> " + data.email);
            }
        }
    }

    private static class UserData {
        String firstName;
        String lastName;
        String email;
        String phone;
        String publicDisplayName;

        UserData(String firstName, String lastName, String email, String phone, String publicDisplayName) {
            this.firstName = firstName;
            this.lastName = lastName;
            this.email = email;
            this.phone = phone;
            this.publicDisplayName = publicDisplayName;
        }
    }
}
