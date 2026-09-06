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

        List<String> roles = Collections.singletonList("ROLE_CITIZEN");
        String token = jwtTokenProvider.generateToken(savedUser.getEmail(), savedUser.getId().toString(), savedUser.getPublicDisplayName(), roles);

        UserDto userDto = new UserDto(
                savedUser.getId(),
                savedUser.getEmail(),
                savedUser.getPublicDisplayName(),
                savedUser.getFirstName(),
                savedUser.getLastName(),
                savedUser.getPhone(),
                roles
        );

        return new AuthResponse(token, userDto);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("E-posta veya parola hatalı."));

        if (user.getPasswordHash() != null && !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("E-posta veya parola hatalı.");
        }

        List<String> roles = Collections.singletonList("ROLE_CITIZEN");
        String token = jwtTokenProvider.generateToken(user.getEmail(), user.getId().toString(), user.getPublicDisplayName(), roles);

        UserDto userDto = new UserDto(
                user.getId(),
                user.getEmail(),
                user.getPublicDisplayName(),
                user.getFirstName(),
                user.getLastName(),
                user.getPhone(),
                roles
        );

        return new AuthResponse(token, userDto);
    }

    public UserDto getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Kullanıcı bulunamadı."));

        List<String> roles = Collections.singletonList("ROLE_CITIZEN");
        return new UserDto(
                user.getId(),
                user.getEmail(),
                user.getPublicDisplayName(),
                user.getFirstName(),
                user.getLastName(),
                user.getPhone(),
                roles
        );
    }
}
