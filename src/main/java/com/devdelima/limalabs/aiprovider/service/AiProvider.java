package com.devdelima.limalabs.aiprovider.service;

public interface AiProvider {

    String chat(String systemPrompt, String userMessage);
}