package com.campuslostfound;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.mail.MailSenderAutoConfiguration;
import org.springframework.boot.autoconfigure.mail.MailSenderValidatorAutoConfiguration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Main entry point for the Campus Lost & Found System
 * Industry-level Spring Boot Application
 */
@SpringBootApplication(exclude = {
    MailSenderAutoConfiguration.class,
    MailSenderValidatorAutoConfiguration.class
})
@EnableAsync
@EnableScheduling
public class CampusLostFoundApplication {

    public static void main(String[] args) {
        SpringApplication.run(CampusLostFoundApplication.class, args);
    }
}
