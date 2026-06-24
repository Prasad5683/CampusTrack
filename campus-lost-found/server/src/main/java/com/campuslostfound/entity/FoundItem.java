package com.campuslostfound.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;

/**
 * FoundItem entity - items reported as found by users
 */
@Entity
@Table(name = "found_items", indexes = {
    @Index(name = "idx_found_item_status", columnList = "status"),
    @Index(name = "idx_found_item_category", columnList = "category")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FoundItem {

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
    private LostItem.Category category;

    @Column(nullable = false)
    private String location;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "additional_images", columnDefinition = "TEXT")
    private String additionalImages;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private LostItem.ItemStatus status = LostItem.ItemStatus.ACTIVE;

    @Column(name = "date_found")
    private LocalDateTime dateFound;

    @Column(name = "storage_location")
    private String storageLocation;

    @Column(name = "qr_code_url")
    private String qrCodeUrl;

    @Column(name = "view_count")
    @Builder.Default
    private Integer viewCount = 0;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;

    @OneToMany(mappedBy = "foundItem", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Claim> claims;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
