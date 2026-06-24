package com.campuslostfound.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

/**
 * Email Service — sends transactional emails.
 * Gracefully disabled when spring.mail.enabled=false or credentials are placeholders.
 */
@Service
@Slf4j
public class EmailService {

    @Value("${spring.mail.enabled:false}")
    private boolean mailEnabled;

    @Value("${spring.mail.username:your_email@gmail.com}")
    private String fromEmail;

    @Value("${app.cors.allowed-origins:http://localhost:3000}")
    private String frontendUrl;

    // Lazily injected so the app starts even without mail config
    private org.springframework.mail.javamail.JavaMailSender mailSender;

    public EmailService(
            @org.springframework.beans.factory.annotation.Autowired(required = false)
            org.springframework.mail.javamail.JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    private boolean canSend() {
        return mailEnabled
                && mailSender != null
                && fromEmail != null
                && !fromEmail.equals("your_email@gmail.com");
    }

    @Async
    public void sendVerificationEmail(String toEmail, String name, String token) {
        if (!canSend()) {
            log.info("[EMAIL SKIPPED] Verification email for {} — mail not configured. Token: {}", toEmail, token);
            return;
        }
        try {
            String verifyUrl = frontendUrl.split(",")[0] + "/verify-email?token=" + token;
            String body = buildEmailTemplate("Email Verification",
                    "Hi " + name + ",",
                    "Please verify your email address to complete your registration.",
                    "Verify Email", verifyUrl,
                    "This link expires in 24 hours.");
            sendHtmlEmail(toEmail, "Verify Your Email - Campus Lost & Found", body);
        } catch (Exception e) {
            log.error("Failed to send verification email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Async
    public void sendPasswordResetEmail(String toEmail, String name, String token) {
        if (!canSend()) {
            log.info("[EMAIL SKIPPED] Password reset for {} — mail not configured. Token: {}", toEmail, token);
            return;
        }
        try {
            String resetUrl = frontendUrl.split(",")[0] + "/reset-password?token=" + token;
            String body = buildEmailTemplate("Password Reset",
                    "Hi " + name + ",",
                    "You requested to reset your password. Click the button below.",
                    "Reset Password", resetUrl,
                    "This link expires in 1 hour. If you didn't request this, ignore this email.");
            sendHtmlEmail(toEmail, "Reset Your Password - Campus Lost & Found", body);
        } catch (Exception e) {
            log.error("Failed to send password reset email to {}: {}", toEmail, e.getMessage());
        }
    }

    @Async
    public void sendClaimNotificationEmail(String toEmail, String name, String itemTitle, String status) {
        if (!canSend()) {
            log.info("[EMAIL SKIPPED] Claim notification for {} — mail not configured.", toEmail);
            return;
        }
        try {
            String body = buildEmailTemplate("Claim Status Update",
                    "Hi " + name + ",",
                    "Your claim for '" + itemTitle + "' has been " + status.toLowerCase() + ".",
                    "View Claim", frontendUrl.split(",")[0] + "/dashboard/claims",
                    "Login to your account for more details.");
            sendHtmlEmail(toEmail, "Claim Update - Campus Lost & Found", body);
        } catch (Exception e) {
            log.error("Failed to send claim notification email to {}: {}", toEmail, e.getMessage());
        }
    }

    private void sendHtmlEmail(String to, String subject, String htmlBody) throws Exception {
        jakarta.mail.internet.MimeMessage message = mailSender.createMimeMessage();
        org.springframework.mail.javamail.MimeMessageHelper helper =
                new org.springframework.mail.javamail.MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(fromEmail, "Campus Lost & Found");
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlBody, true);
        mailSender.send(message);
        log.info("Email sent to: {}", to);
    }

    private String buildEmailTemplate(String heading, String greeting, String body,
                                       String buttonText, String buttonUrl, String footer) {
        return "<!DOCTYPE html><html><head><meta charset=\"UTF-8\"></head><body style=\"font-family:Arial,sans-serif;background:#f4f4f4;margin:0;padding:20px;\">"
                + "<div style=\"max-width:600px;margin:0 auto;background:white;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);\">"
                + "<div style=\"background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:40px;text-align:center;\">"
                + "<h1 style=\"color:white;margin:0;font-size:28px;\">🎓 Campus Lost &amp; Found</h1></div>"
                + "<div style=\"padding:40px;\">"
                + "<h2 style=\"color:#333;margin-bottom:10px;\">" + heading + "</h2>"
                + "<p style=\"color:#666;font-size:16px;\">" + greeting + "</p>"
                + "<p style=\"color:#666;font-size:16px;line-height:1.6;\">" + body + "</p>"
                + "<div style=\"text-align:center;margin:30px 0;\">"
                + "<a href=\"" + buttonUrl + "\" style=\"background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);color:white;padding:14px 32px;border-radius:8px;text-decoration:none;font-size:16px;font-weight:bold;\">"
                + buttonText + "</a></div>"
                + "<p style=\"color:#999;font-size:14px;text-align:center;\">" + footer + "</p></div>"
                + "<div style=\"background:#f8f8f8;padding:20px;text-align:center;\">"
                + "<p style=\"color:#999;font-size:12px;margin:0;\">© 2024 Campus Lost &amp; Found System.</p></div></div></body></html>";
    }
}
