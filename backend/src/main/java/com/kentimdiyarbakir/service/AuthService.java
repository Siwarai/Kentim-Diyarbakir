package com.kentimdiyarbakir.service;

import com.kentimdiyarbakir.dto.AuthResponse;
import com.kentimdiyarbakir.dto.LoginRequest;
import com.kentimdiyarbakir.dto.RegisterRequest;
import com.kentimdiyarbakir.dto.UserDto;
import com.kentimdiyarbakir.model.User;
import com.kentimdiyarbakir.repository.UserRepository;
import com.kentimdiyarbakir.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Bu e-posta adresi ile zaten bir hesap mevcut.");
        }

        User user = new User();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));

        String reqRole = request.getRequestedRole();
        boolean isSuperAdminReq = reqRole != null && (reqRole.equalsIgnoreCase("super_yonetici") || reqRole.equalsIgnoreCase("super_admin") || reqRole.equalsIgnoreCase("manager") || reqRole.equalsIgnoreCase("ROLE_SUPER_YONETICI") || reqRole.equalsIgnoreCase("ROLE_SUPER_ADMIN"));

        if (isSuperAdminReq) {
            user.setStatus("PENDING_APPROVAL");
            user.setRequestedRole("super_yonetici");
        } else {
            user.setStatus("ACTIVE");
            user.setRequestedRole("citizen");
        }

        String publicDisplay = request.getPublicDisplayName();
        if (publicDisplay == null || publicDisplay.trim().isEmpty()) {
            String fInitial = (request.getFirstName() != null && !request.getFirstName().isEmpty()) 
                    ? request.getFirstName().substring(0, 1).toUpperCase() : "A";
            String lInitial = (request.getLastName() != null && !request.getLastName().isEmpty()) 
                    ? request.getLastName().substring(0, 1).toUpperCase() : "Y";
            publicDisplay = fInitial + "." + lInitial + ".";
        }
        user.setPublicDisplayName(publicDisplay);

        User savedUser = userRepository.save(user);

        if (isSuperAdminReq) {
            UserDto userDto = new UserDto(
                    savedUser.getId(),
                    savedUser.getEmail(),
                    savedUser.getPublicDisplayName(),
                    savedUser.getFirstName(),
                    savedUser.getLastName(),
                    savedUser.getPhone(),
                    Collections.singletonList("ROLE_SUPER_YONETICI_PENDING"),
                    "PENDING_APPROVAL",
                    "super_yonetici"
            );
            return new AuthResponse(null, userDto);
        }

        List<String> roles = Collections.singletonList("ROLE_CITIZEN");
        String token = jwtTokenProvider.generateToken(savedUser.getEmail(), savedUser.getId().toString(), savedUser.getPublicDisplayName(), roles);

        UserDto userDto = new UserDto(
                savedUser.getId(),
                savedUser.getEmail(),
                savedUser.getPublicDisplayName(),
                savedUser.getFirstName(),
                savedUser.getLastName(),
                savedUser.getPhone(),
                roles,
                "ACTIVE",
                "citizen"
        );

        return new AuthResponse(token, userDto);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("E-posta veya parola hatalı."));

        if (user.getPasswordHash() != null && !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("E-posta veya parola hatalı.");
        }

        if ("PENDING_APPROVAL".equalsIgnoreCase(user.getStatus())) {
            throw new IllegalArgumentException("⏳ Süper Yönetici hesabınız Genel Sistem Yöneticisi (Admin) onayını beklemektedir. Admin onayladıktan sonra giriş yapabilirsiniz.");
        }

        if ("REJECTED".equalsIgnoreCase(user.getStatus())) {
            throw new IllegalArgumentException("❌ Süper Yönetici başvurunuz Genel Sistem Yöneticisi tarafından reddedilmiştir.");
        }

        boolean isSuperYonetici = "super_yonetici".equalsIgnoreCase(user.getRequestedRole()) || "super_admin".equalsIgnoreCase(user.getRequestedRole());

        List<String> roles = isSuperYonetici 
                ? Collections.singletonList("ROLE_SUPER_YONETICI") 
                : Collections.singletonList("ROLE_CITIZEN");

        String token = jwtTokenProvider.generateToken(user.getEmail(), user.getId().toString(), user.getPublicDisplayName(), roles);

        UserDto userDto = new UserDto(
                user.getId(),
                user.getEmail(),
                user.getPublicDisplayName(),
                user.getFirstName(),
                user.getLastName(),
                user.getPhone(),
                roles,
                user.getStatus(),
                isSuperYonetici ? "super_yonetici" : user.getRequestedRole()
        );

        return new AuthResponse(token, userDto);
    }

    public UserDto getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Kullanıcı bulunamadı."));

        boolean isSuperYonetici = "super_yonetici".equalsIgnoreCase(user.getRequestedRole()) || "super_admin".equalsIgnoreCase(user.getRequestedRole());

        List<String> roles = isSuperYonetici
                ? Collections.singletonList("ROLE_SUPER_YONETICI")
                : Collections.singletonList("ROLE_CITIZEN");

        return new UserDto(
                user.getId(),
                user.getEmail(),
                user.getPublicDisplayName(),
                user.getFirstName(),
                user.getLastName(),
                user.getPhone(),
                roles,
                user.getStatus(),
                isSuperYonetici ? "super_yonetici" : user.getRequestedRole()
        );
    }

    public List<UserDto> getPendingSuperAdmins() {
        return userRepository.findByStatus("PENDING_APPROVAL").stream()
                .map(u -> new UserDto(
                        u.getId(),
                        u.getEmail(),
                        u.getPublicDisplayName(),
                        u.getFirstName(),
                        u.getLastName(),
                        u.getPhone(),
                        Collections.singletonList("ROLE_SUPER_YONETICI_PENDING"),
                        u.getStatus(),
                        "super_yonetici"
                ))
                .collect(Collectors.toList());
    }

    public UserDto approveSuperAdmin(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Kullanıcı bulunamadı."));
        user.setStatus("ACTIVE");
        user.setRequestedRole("super_yonetici");
        User updated = userRepository.save(user);

        return new UserDto(
                updated.getId(),
                updated.getEmail(),
                updated.getPublicDisplayName(),
                updated.getFirstName(),
                updated.getLastName(),
                updated.getPhone(),
                Collections.singletonList("ROLE_SUPER_YONETICI"),
                updated.getStatus(),
                updated.getRequestedRole()
        );
    }

    public UserDto rejectSuperAdmin(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Kullanıcı bulunamadı."));
        user.setStatus("REJECTED");
        User updated = userRepository.save(user);

        return new UserDto(
                updated.getId(),
                updated.getEmail(),
                updated.getPublicDisplayName(),
                updated.getFirstName(),
                updated.getLastName(),
                updated.getPhone(),
                Collections.singletonList("ROLE_CITIZEN"),
                updated.getStatus(),
                updated.getRequestedRole()
        );
    }
}
