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

    public List<String> list(String folder) {
        Path dir = resolveSafely(folder);
        if (!Files.exists(dir)) {
            return List.of();
        }
        try (Stream<Path> paths = Files.walk(dir)) {
            return paths
                    .filter(Files::isRegularFile)
                    .filter(path -> path.toString().endsWith(".md"))
                    .map(path -> root.relativize(path).toString().replace('\\', '/'))
                    .sorted()
                    .toList();
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to list memory folder: " + folder, e);
        }
    }

    public String read(String path) {
        try {
            return Files.readString(resolveSafely(path), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Memory document not found: " + path, e);
        }
    }

    public void write(String path, String content) {
        Path target = resolveSafely(path);
        try {
            Files.createDirectories(target.getParent());
            Files.writeString(target, content, StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to write memory document: " + path, e);
        }
    }

    public boolean exists(String path) {
        return Files.exists(resolveSafely(path));
    }

    private Path resolveSafely(String path) {
        Path target = root.resolve(path).normalize();
        if (!target.startsWith(root)) {
            throw new IllegalArgumentException("Invalid memory path: " + path);
        }
        return target;
    }
}