package com.devdelima.limalabs.approvals.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "approvals")
@Getter
public class Approval {

    @Id
    private UUID id;

    @Column(nullable = false, length = 50)
    private String type;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ApprovalStatus status;

    @Column(name = "requested_by", nullable = false, length = 100)
    private String requestedBy;

    @Column(name = "decision_reason")
    private String decisionReason;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "decided_at")
    private Instant decidedAt;

    protected Approval() {
    }

    public Approval(String type, String title, String description, String requestedBy) {
        this.id = UUID.randomUUID();
        this.type = type;
        this.title = title;
        this.description = description;
        this.requestedBy = requestedBy;
        this.status = ApprovalStatus.PENDING;
    }

    public void decide(boolean approved, String reason) {
        if (this.status != ApprovalStatus.PENDING) {
            throw new IllegalStateException("Approval already decided");
        }
        this.status = approved ? ApprovalStatus.APPROVED : ApprovalStatus.REJECTED;
        this.decisionReason = reason;
        this.decidedAt = Instant.now();
    }
}