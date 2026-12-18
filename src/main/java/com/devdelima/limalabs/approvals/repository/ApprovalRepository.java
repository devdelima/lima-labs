package com.devdelima.limalabs.approvals.repository;

import com.devdelima.limalabs.approvals.model.Approval;
import com.devdelima.limalabs.approvals.model.ApprovalStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ApprovalRepository extends JpaRepository<Approval, UUID> {

    List<Approval> findByStatusOrderByCreatedAtAsc(ApprovalStatus status);
}