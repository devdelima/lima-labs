package com.devdelima.limalabs.agents.service;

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
public class AgentRegistry {

    private final Path root;

    public AgentRegistry(@Value("${AGENTS_PATH:agents}") String agentsPath) {
        this.root = Path.of(agentsPath).toAbsolutePath().normalize();
    }

    public List<String> listAgents() {
        if (!Files.exists(root)) {
            return List.of();
        }
        try (Stream<Path> paths = Files.walk(root)) {
            return paths
                    .filter(Files::isRegularFile)
                    .filter(path -> path.toString().endsWith(".md"))
                    .map(path -> root.relativize(path).toString()
                            .replace('\\', '/')
                            .replace(".md", ""))
                    .sorted()
                    .toList();
        } catch (IOException e) {
            throw new UncheckedIOException("Failed to list agents", e);
        }
    }

    public String definition(String agentName) {
        Path target = root.resolve(agentName + ".md").normalize();
        if (!target.startsWith(root)) {
            throw new IllegalArgumentException("Invalid agent name: " + agentName);
        }
        try {
            return Files.readString(target, StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new UncheckedIOException("Agent not found: " + agentName, e);
        }
    }
}