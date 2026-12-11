package com.unifundtrace.backend.controller;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private static final Path DIR = Paths.get("uploads");

    @PostMapping
    @PreAuthorize("hasRole('TREASURER')")
    public Map<String, String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        String type = Optional.ofNullable(file.getContentType()).orElse("");
        String extension = switch (type) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "application/pdf" -> ".pdf";
            default -> throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Only JPG, PNG or PDF bills are allowed");
        };
        if (file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File is empty");
        }

        Files.createDirectories(DIR);
        String name = UUID.randomUUID() + extension;
        Files.copy(file.getInputStream(), DIR.resolve(name));
        return Map.of("url", "/api/files/" + name);
    }

    @GetMapping("/{name}")
    public ResponseEntity<Resource> get(@PathVariable String name) throws IOException {
        if (name.contains("..") || name.contains("/") || name.contains("\\")) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }

        Path path = DIR.resolve(name);
        if (!Files.exists(path)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "File not found");
        }

        String mime = Optional.ofNullable(Files.probeContentType(path))
                .orElse("application/octet-stream");
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(mime))
                .body(new UrlResource(path.toUri()));
    }
}
