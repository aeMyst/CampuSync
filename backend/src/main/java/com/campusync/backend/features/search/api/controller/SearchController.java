package com.campusync.backend.features.search.api.controller;

import com.campusync.backend.features.search.api.dto.SearchResultDto;
import com.campusync.backend.features.search.application.SearchService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/search")
@SecurityRequirement(name = "bearerAuth")
public class SearchController {

    private final SearchService searchService;

    public SearchController(SearchService searchService) {
        this.searchService = searchService;
    }

    @GetMapping
    @Operation(summary = "Search clubs and posts by name, content, or tag")
    public ResponseEntity<SearchResultDto> search(@RequestParam String q) {
        return ResponseEntity.ok(searchService.search(q));
    }
}