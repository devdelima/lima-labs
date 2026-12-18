package com.devdelima.limalabs.aiprovider.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;

import java.util.List;
import java.util.Map;

@Service
public class GeminiProvider implements AiProvider {

    private static final int MAX_ATTEMPTS = 3;

    private final RestClient client;
    private final String apiKey;
    private final String model;

    public GeminiProvider(@Value("${GEMINI_API_KEY:}") String apiKey,
                          @Value("${GEMINI_MODEL:gemini-3.5-flash-lite}") String model) {
        this.apiKey = apiKey;
        this.model = model;
        this.client = RestClient.create("https://generativelanguage.googleapis.com");
    }

    @Override
    public String chat(String systemPrompt, String userMessage) {
        if (apiKey.isBlank()) {
            throw new IllegalStateException("GEMINI_API_KEY environment variable is required");
        }
        Map<String, Object> body = Map.of(
                "systemInstruction", Map.of("parts", List.of(Map.of("text", systemPrompt))),
                "contents", List.of(Map.of("parts", List.of(Map.of("text", userMessage)))),
                "generationConfig", Map.of(
                        "maxOutputTokens", 2048,
                        "temperature", 0.7)
        );
        RuntimeException lastError = null;
        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            try {
                JsonNode response = client.post()
                        .uri("/v1beta/models/{model}:generateContent", model)
                        .header("x-goog-api-key", apiKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(body)
                        .retrieve()
                        .body(JsonNode.class);
                return response
                        .path("candidates").path(0)
                        .path("content").path("parts").path(0)
                        .path("text").asText();
            } catch (HttpServerErrorException e) {
                lastError = e;
                pause(attempt * 5000L);
            }
        }
        throw lastError;
    }

    private void pause(long millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}