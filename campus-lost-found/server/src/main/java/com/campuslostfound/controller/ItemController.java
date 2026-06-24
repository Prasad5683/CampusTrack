package com.campuslostfound.controller;

import com.campuslostfound.dto.ApiResponse;
import com.campuslostfound.dto.ItemDTO;
import com.campuslostfound.entity.LostItem;
import com.campuslostfound.service.ItemService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/**
 * Item Controller - REST endpoints for Lost and Found items
 */
@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
public class ItemController {

    private final ItemService itemService;

    // ==================== LOST ITEMS ====================

    @PostMapping(value = "/lost", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<ItemDTO.Response>> createLostItem(
            @RequestPart("item") @Valid ItemDTO.Request request,
            @RequestPart(value = "images", required = false) List<MultipartFile> images,
            @AuthenticationPrincipal UserDetails userDetails) {
        ItemDTO.Response response = itemService.createLostItem(request, images, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(response, "Lost item reported successfully!"));
    }

    @GetMapping("/lost")
    public ResponseEntity<ApiResponse<Page<ItemDTO.Response>>> getLostItems(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) LostItem.Category category,
            @RequestParam(required = false) LostItem.ItemStatus status,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String dateFrom,
            @RequestParam(required = false) String dateTo,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        ItemDTO.SearchFilter filter = ItemDTO.SearchFilter.builder()
                .keyword(keyword).category(category).status(status)
                .location(location).dateFrom(dateFrom).dateTo(dateTo)
                .sortBy(sortBy).sortDir(sortDir).page(page).size(size)
                .build();

        return ResponseEntity.ok(ApiResponse.success(itemService.getLostItems(filter)));
    }

    @GetMapping("/lost/{id}")
    public ResponseEntity<ApiResponse<ItemDTO.Response>> getLostItemById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(itemService.getLostItemById(id)));
    }

    @PutMapping("/lost/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<ItemDTO.Response>> updateLostItem(
            @PathVariable Long id,
            @Valid @RequestBody ItemDTO.Request request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
                itemService.updateLostItem(id, request, userDetails.getUsername()),
                "Item updated successfully!"));
    }

    @DeleteMapping("/lost/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Void>> deleteLostItem(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        itemService.deleteLostItem(id, userDetails.getUsername(), isAdmin);
        return ResponseEntity.ok(ApiResponse.success(null, "Item removed successfully!"));
    }

    // ==================== FOUND ITEMS ====================

    @PostMapping(value = "/found", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<ItemDTO.Response>> createFoundItem(
            @RequestPart("item") @Valid ItemDTO.Request request,
            @RequestPart(value = "images", required = false) List<MultipartFile> images,
            @AuthenticationPrincipal UserDetails userDetails) {
        ItemDTO.Response response = itemService.createFoundItem(request, images, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created(response, "Found item reported successfully!"));
    }

    @GetMapping("/found")
    public ResponseEntity<ApiResponse<Page<ItemDTO.Response>>> getFoundItems(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) LostItem.Category category,
            @RequestParam(required = false) LostItem.ItemStatus status,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String dateFrom,
            @RequestParam(required = false) String dateTo,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        ItemDTO.SearchFilter filter = ItemDTO.SearchFilter.builder()
                .keyword(keyword).category(category).status(status)
                .location(location).dateFrom(dateFrom).dateTo(dateTo)
                .sortBy(sortBy).sortDir(sortDir).page(page).size(size)
                .build();

        return ResponseEntity.ok(ApiResponse.success(itemService.getFoundItems(filter)));
    }

    @GetMapping("/found/{id}")
    public ResponseEntity<ApiResponse<ItemDTO.Response>> getFoundItemById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(itemService.getFoundItemById(id)));
    }

    @PutMapping("/found/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<ItemDTO.Response>> updateFoundItem(
            @PathVariable Long id,
            @Valid @RequestBody ItemDTO.Request request,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.success(
                itemService.updateFoundItem(id, request, userDetails.getUsername()),
                "Item updated successfully!"));
    }

    // ==================== MATCHING ====================

    @GetMapping("/{id}/matches")
    public ResponseEntity<ApiResponse<List<ItemDTO.Response>>> getSuggestedMatches(
            @PathVariable Long id,
            @RequestParam String type) {
        return ResponseEntity.ok(ApiResponse.success(itemService.getSuggestedMatches(id, type)));
    }
}
