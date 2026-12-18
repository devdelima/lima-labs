package com.devdelima.limalabs.approvals.controller;

import com.devdelima.limalabs.approvals.model.Approval;
import com.devdelima.limalabs.approvals.service.ApprovalService;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/approvals")
public class ApprovalController {

    private final ApprovalService service;

    public ApprovalController(ApprovalService service) {
        this.service = service;
    }

    @GetMapping("/pending")
    public List<Approval> pending() {
        return service.pending();
    }

    @PostMapping
    public Approval request(@RequestBody Map<String, String> body) {
        return service.request(body.get("type"), body.get("title"),
                body.get("description"), body.get("requestedBy"));
    }

    @PostMapping("/{id}/decide")
    public Approval decide(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        return service.decide(id, Boolean.parseBoolean(body.get("approved")), body.get("reason"));
    }

    @DeleteMapping("/cleanup")
    public Map<String, Object> cleanup() {
        long removed = service.cleanup();
        return Map.of("status", "Fila limpa", "removed", removed);
    }
}