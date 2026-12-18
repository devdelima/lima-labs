package com.devdelima.limalabs.approvals.service;

import com.devdelima.limalabs.approvals.model.Approval;
import com.devdelima.limalabs.approvals.model.ApprovalStatus;
import com.devdelima.limalabs.approvals.repository.ApprovalRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ApprovalService {

    private final ApprovalRepository repository;

    public ApprovalService(ApprovalRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public Approval request(String type, String title, String description, String requestedBy) {
        return repository.save(new Approval(type, title, description, requestedBy));
    }

    public List<Approval> pending() {
        return repository.findByStatusOrderByCreatedAtAsc(ApprovalStatus.PENDING);
    }

    @Transactional
    public Approval decide(UUID id, boolean approved, String reason) {
        Approval approval = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Approval not found: " + id));
        approval.decide(approved, reason);
        return repository.save(approval);
    }
}