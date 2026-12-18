package com.devdelima.limalabs.memory.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.Stream;

@Service
public class MemoryService {

    private final Path root;

    public MemoryService(@Value("${MEMORY_PATH:memory}") String memoryPath) {
        this.root = Path.of(memoryPath).toAbsolutePath().normalize();
    }

    public List<String> listDocuments() {
        if (!Files.exists(root)) {
            return List.of();
        }
        try (Stream<Path> paths = Files.walk(root)) {
            return paths
                    .filter(Files::isRegularFile)
                    .filter(path -> path.toString().endsWith(".md"))
                    .map(path -> root.relativize(path).toString().replace('\\', '/'))
                    .sorted()
                    .toList();
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to list memory documents", e);
        }
    }

    public String read(String relativePath) {
        Path target = resolveSafely(relativePath);
        try {
            return Files.readString(target, StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to read memory document: " + relativePath, e);
        }
    }

    public void write(String relativePath, String content) {
        Path target = resolveSafely(relativePath);
        try {
            Files.createDirectories(target.getParent());
            Files.writeString(target, content, StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to write memory document: " + relativePath, e);
        }
    }

    public boolean exists(String relativePath) {
        return Files.exists(resolveSafely(relativePath));
    }

    private Path resolveSafely(String relativePath) {
        Path target = root.resolve(relativePath).normalize();
        if (!target.startsWith(root)) {
            throw new IllegalArgumentException("Path escapes memory folder: " + relativePath);
        }
        return target;
    }
}