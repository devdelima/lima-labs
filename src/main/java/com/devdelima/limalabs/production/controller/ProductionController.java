package com.devdelima.limalabs.production.controller;

import com.devdelima.limalabs.production.service.ProductionService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/production")
public class ProductionController {

    private final ProductionService service;

    public ProductionController(ProductionService service) {
        this.service = service;
    }

    @PostMapping
    public Map<String, String> start(@RequestBody Map<String, String> body) {
        service.produce(body.get("title"), body.get("description"));
        return Map.of("status",
                "Produção iniciada. Hefesto e o time estão trabalhando; "
                        + "o pacote cai na fila de aprovações.");
    }
}