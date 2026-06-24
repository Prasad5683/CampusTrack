package com.campuslostfound.service;

import com.campuslostfound.dto.ClaimDTO;
import com.campuslostfound.dto.ItemDTO;
import com.campuslostfound.entity.*;
import com.campuslostfound.exception.BadRequestException;
import com.campuslostfound.exception.ResourceNotFoundException;
import com.campuslostfound.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;

/**
 * Claim Service - handles claim requests and approvals
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ClaimService {

    private final ClaimRepository claimRepository;
    private final LostItemRepository lostItemRepository;
    private final FoundItemRepository foundItemRepository;
    private final UserRepository userRepository;
    private final CloudinaryService cloudinaryService;
    private final NotificationService notificationService;
    private final ItemService itemService;

    @Transactional
    public ClaimDTO.Response submitClaim(ClaimDTO.Request request, MultipartFile proofImage, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Claim claim = Claim.builder()
                .user(user)
                .claimMessage(request.getClaimMessage())
                .proofDescription(request.getProofDescription())
                .status(Claim.ClaimStatus.PENDING)
                .build();

        User itemOwner;

        if ("LOST".equals(request.getItemType())) {
            LostItem lostItem = lostItemRepository.findById(request.getItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Lost item not found"));

            if (lostItem.getCreatedBy().getId().equals(user.getId())) {
                throw new BadRequestException("You cannot claim your own item");
            }

            // Check for duplicate claim
            claimRepository.findByUserIdAndLostItemId(user.getId(), request.getItemId())
                    .ifPresent(c -> { throw new BadRequestException("You have already submitted a claim for this item"); });

            claim.setLostItem(lostItem);
            itemOwner = lostItem.getCreatedBy();
        } else {
            FoundItem foundItem = foundItemRepository.findById(request.getItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Found item not found"));

            if (foundItem.getCreatedBy().getId().equals(user.getId())) {
                throw new BadRequestException("You cannot claim your own item");
            }

            claimRepository.findByUserIdAndFoundItemId(user.getId(), request.getItemId())
                    .ifPresent(c -> { throw new BadRequestException("You have already submitted a claim for this item"); });

            claim.setFoundItem(foundItem);
            itemOwner = foundItem.getCreatedBy();
        }

        // Upload proof image if provided
        if (proofImage != null && !proofImage.isEmpty()) {
            String proofUrl = cloudinaryService.uploadImage(proofImage, "claim-proofs");
            claim.setProofImageUrl(proofUrl);
        }

        claim = claimRepository.save(claim);

        // Notify item owner
        notificationService.createNotification(
                itemOwner,
                "New Claim Request",
                user.getName() + " has submitted a claim for your item: " +
                        (claim.getLostItem() != null ? claim.getLostItem().getTitle() : claim.getFoundItem().getTitle()),
                Notification.NotificationType.CLAIM_SUBMITTED,
                claim.getId(),
                "CLAIM"
        );

        log.info("Claim submitted by {} for item {}", userEmail, request.getItemId());
        return mapToClaimResponse(claim);
    }

    @Transactional(readOnly = true)
    public Page<ClaimDTO.Response> getUserClaims(String userEmail, int page, int size) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return claimRepository.findByUserIdOrderByCreatedAtDesc(user.getId(), pageable)
                .map(this::mapToClaimResponse);
    }

    @Transactional(readOnly = true)
    public Page<ClaimDTO.Response> getAllClaims(int page, int size, Claim.ClaimStatus status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        if (status != null) {
            return claimRepository.findByStatusOrderByCreatedAtDesc(status, pageable)
                    .map(this::mapToClaimResponse);
        }
        return claimRepository.findAll(pageable).map(this::mapToClaimResponse);
    }

    @Transactional
    public ClaimDTO.Response updateClaimStatus(Long claimId, ClaimDTO.AdminAction action, String adminEmail) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found"));

        claim.setStatus(action.getStatus());
        claim.setAdminNote(action.getAdminNote());

        if (action.getStatus() == Claim.ClaimStatus.APPROVED ||
            action.getStatus() == Claim.ClaimStatus.REJECTED) {
            claim.setResolvedAt(LocalDateTime.now());
        }

        // Update item status if approved
        if (action.getStatus() == Claim.ClaimStatus.APPROVED) {
            if (claim.getLostItem() != null) {
                LostItem item = claim.getLostItem();
                item.setStatus(LostItem.ItemStatus.CLAIMED);
                lostItemRepository.save(item);
            } else if (claim.getFoundItem() != null) {
                FoundItem item = claim.getFoundItem();
                item.setStatus(LostItem.ItemStatus.CLAIMED);
                foundItemRepository.save(item);
            }

            // Increase reputation score
            User claimant = claim.getUser();
            claimant.setReputationScore(claimant.getReputationScore() + 10);
            userRepository.save(claimant);
        }

        claim = claimRepository.save(claim);

        // Notify claimant
        String notifTitle = action.getStatus() == Claim.ClaimStatus.APPROVED
                ? "Claim Approved!" : "Claim Update";
        String notifMessage = action.getStatus() == Claim.ClaimStatus.APPROVED
                ? "Your claim has been approved. Please collect your item."
                : "Your claim status has been updated to: " + action.getStatus().name();

        notificationService.createNotification(
                claim.getUser(),
                notifTitle,
                notifMessage,
                action.getStatus() == Claim.ClaimStatus.APPROVED
                        ? Notification.NotificationType.CLAIM_APPROVED
                        : Notification.NotificationType.CLAIM_REJECTED,
                claim.getId(),
                "CLAIM"
        );

        log.info("Claim {} updated to {} by admin {}", claimId, action.getStatus(), adminEmail);
        return mapToClaimResponse(claim);
    }

    @Transactional
    public void cancelClaim(Long claimId, String userEmail) {
        Claim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found"));

        if (!claim.getUser().getEmail().equals(userEmail)) {
            throw new BadRequestException("You can only cancel your own claims");
        }

        if (claim.getStatus() != Claim.ClaimStatus.PENDING) {
            throw new BadRequestException("Only pending claims can be cancelled");
        }

        claim.setStatus(Claim.ClaimStatus.CANCELLED);
        claimRepository.save(claim);
    }

    private ClaimDTO.Response mapToClaimResponse(Claim claim) {
        ItemDTO.Response itemResponse = null;
        String itemType = null;

        if (claim.getLostItem() != null) {
            itemResponse = itemService.mapToLostItemResponse(claim.getLostItem());
            itemType = "LOST";
        } else if (claim.getFoundItem() != null) {
            itemResponse = itemService.mapToFoundItemResponse(claim.getFoundItem());
            itemType = "FOUND";
        }

        return ClaimDTO.Response.builder()
                .id(claim.getId())
                .item(itemResponse)
                .itemType(itemType)
                .claimant(ItemDTO.UserSummary.builder()
                        .id(claim.getUser().getId())
                        .name(claim.getUser().getName())
                        .profileImage(claim.getUser().getProfileImage())
                        .department(claim.getUser().getDepartment())
                        .reputationScore(claim.getUser().getReputationScore())
                        .build())
                .claimMessage(claim.getClaimMessage())
                .proofDescription(claim.getProofDescription())
                .proofImageUrl(claim.getProofImageUrl())
                .status(claim.getStatus())
                .adminNote(claim.getAdminNote())
                .resolvedAt(claim.getResolvedAt())
                .createdAt(claim.getCreatedAt())
                .build();
    }
}
