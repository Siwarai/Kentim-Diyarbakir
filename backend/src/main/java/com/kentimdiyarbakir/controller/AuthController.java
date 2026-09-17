package com.kentimdiyarbakir.controller;

import com.kentimdiyarbakir.dto.AuthResponse;
import com.kentimdiyarbakir.dto.LoginRequest;
import com.kentimdiyarbakir.dto.RegisterRequest;
import com.kentimdiyarbakir.dto.UserDto;
import com.kentimdiyarbakir.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody RegisterRequest request) {
        try {
            AuthResponse response = authService.register(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@Valid @RequestBody LoginRequest request) {
        try {
            AuthResponse response = authService.login(request);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.status(401).body(Map.of("message", ex.getMessage()));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(Map.of("message", "Oturum açılmamış."));
        }
        try {
            UserDto userDto = authService.getCurrentUser(authentication.getName());
            return ResponseEntity.ok(userDto);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    @GetMapping("/pending-super-admins")
    public ResponseEntity<?> getPendingSuperAdmins() {
        try {
            return ResponseEntity.ok(authService.getPendingSuperAdmins());
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    @PostMapping("/approve-super-admin/{userId}")
    public ResponseEntity<?> approveSuperAdmin(@PathVariable java.util.UUID userId) {
        try {
            UserDto userDto = authService.approveSuperAdmin(userId);
            return ResponseEntity.ok(userDto);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    @PostMapping("/reject-super-admin/{userId}")
    public ResponseEntity<?> rejectSuperAdmin(@PathVariable java.util.UUID userId) {
        try {
            UserDto userDto = authService.rejectSuperAdmin(userId);
            return ResponseEntity.ok(userDto);
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }
}
