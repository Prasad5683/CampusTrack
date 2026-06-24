package com.campuslostfound.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

/**
 * Cloudinary Service for image upload and management.
 * Gracefully skips upload when credentials are not configured.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class CloudinaryService {

    private final Cloudinary cloudinary;

    @Value("${cloudinary.cloud-name}")
    private String cloudName;

    /**
     * Returns true only when real Cloudinary credentials are configured.
     */
    private boolean isConfigured() {
        return cloudName != null
                && !cloudName.isBlank()
                && !cloudName.equals("your_cloud_name");
    }

    /**
     * Upload image to Cloudinary.
     * Returns null (no image) when Cloudinary is not configured,
     * so item creation still succeeds without an image.
     */
    public String uploadImage(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        if (!isConfigured()) {
            log.warn("Cloudinary not configured — skipping image upload for file: {}. " +
                     "Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET " +
                     "in application.properties to enable image uploads.", file.getOriginalFilename());
            return null;
        }

        try {
            Map<?, ?> uploadResult = cloudinary.uploader().upload(
                    file.getBytes(),
                    ObjectUtils.asMap(
                            "folder", "campus-lost-found/" + folder,
                            "resource_type", "auto",
                            "quality", "auto",
                            "fetch_format", "auto"
                    )
            );
            String url = (String) uploadResult.get("secure_url");
            log.info("Image uploaded to Cloudinary: {}", url);
            return url;
        } catch (IOException e) {
            log.error("Failed to upload image to Cloudinary: {}", e.getMessage());
            // Return null instead of throwing — item creation should not fail due to image upload
            return null;
        } catch (Exception e) {
            log.error("Unexpected error uploading to Cloudinary: {}", e.getMessage());
            return null;
        }
    }

    /**
     * Delete image from Cloudinary.
     */
    public void deleteImage(String publicId) {
        if (!isConfigured() || publicId == null) return;
        try {
            cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
            log.info("Image deleted from Cloudinary: {}", publicId);
        } catch (Exception e) {
            log.error("Failed to delete image from Cloudinary: {}", e.getMessage());
        }
    }

    /**
     * Extract public ID from a Cloudinary URL.
     */
    public String extractPublicId(String imageUrl) {
        if (imageUrl == null || imageUrl.isBlank()) return null;
        String[] parts = imageUrl.split("/");
        String filename = parts[parts.length - 1];
        int dotIndex = filename.lastIndexOf('.');
        return dotIndex > 0 ? filename.substring(0, dotIndex) : filename;
    }
}
