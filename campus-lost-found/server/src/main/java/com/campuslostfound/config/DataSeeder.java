package com.campuslostfound.config;

import com.campuslostfound.entity.User;
import com.campuslostfound.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * DataSeeder — runs once on startup.
 * Creates the default admin and demo users if they don't exist yet.
 * Uses the live BCryptPasswordEncoder so hashes are always correct.
 *
 * Credentials:
 *   Admin : admin@campus.edu / admin1234
 *   User  : demo@campus.edu  / demo1234
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedAdmin();
        seedDemoUser();
    }

    private void seedAdmin() {
        String email = "admin@campus.edu";
        if (userRepository.existsByEmail(email)) {
            log.info("Admin user already exists — skipping seed.");
            return;
        }
        User admin = User.builder()
                .name("System Admin")
                .email(email)
                .password(passwordEncoder.encode("admin1234"))
                .role(User.Role.ADMIN)
                .isActive(true)
                .isEmailVerified(true)
                .reputationScore(100)
                .department("Administration")
                .build();
        userRepository.save(admin);
        log.info("✅ Admin user seeded: {} / admin1234", email);
    }

    private void seedDemoUser() {
        String email = "demo@campus.edu";
        if (userRepository.existsByEmail(email)) {
            log.info("Demo user already exists — skipping seed.");
            return;
        }
        User demo = User.builder()
                .name("Demo Student")
                .email(email)
                .password(passwordEncoder.encode("demo1234"))
                .role(User.Role.USER)
                .isActive(true)
                .isEmailVerified(true)
                .reputationScore(25)
                .department("Computer Science")
                .studentId("2021CS001")
                .build();
        userRepository.save(demo);
        log.info("✅ Demo user seeded: {} / demo1234", email);
    }
}
