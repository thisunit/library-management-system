package com.thekade.nopolin.auth_service.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookResponseDTO {
    private Long id;
    private String isbn;
    private String title;
    private String author;
    private String publisher;
    private Integer publicationYear;
    private String category;
    private Integer totalQuantity;
    private Integer availableQuantity;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private boolean available;
}
