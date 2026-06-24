package com.campuslostfound.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;

/**
 * LostItem entity - items reported as lost by users
 */
@Entity
@Table(name = "lost_items", indexes = {
    @Index(name = "idx_lost_item_status", columnList = "status"),
    @Index(name = "idx_lost_item_category", columnList = "category")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LostItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Category category;

    @Column(nullable = false)
    private String location;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "additional_images", columnDefinition = "TEXT")
    private String additionalImages; // JSON array of image URLs

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private ItemStatus status = ItemStatus.ACTIVE;

    @Column(name = "date_lost")
    private LocalDateTime dateLost;

    @Column(name = "qr_code_url")
    private String qrCodeUrl;

    @Column(name = "is_bookmarked")
    @Builder.Default
    private Boolean isBookmarked = false;

    @Column(name = "view_count")
    @Builder.Default
    private Integer viewCount = 0;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;

    @OneToMany(mappedBy = "lostItem", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Claim> claims;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum Category {
        ELECTRONICS, BOOKS, CLOTHING, ACCESSORIES, DOCUMENTS,
        KEYS, WALLET, BAG, SPORTS, STATIONERY, JEWELRY, OTHER
    }

    public enum ItemStatus {
        ACTIVE, CLAIMED, RESOLVED, EXPIRED, REMOVED
    }
}
