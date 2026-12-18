package com.devdelima.limalabs.approvals.service;

import com.devdelima.limalabs.approvals.model.Approval;
import com.devdelima.limalabs.approvals.model.ApprovalStatus;
import com.devdelima.limalabs.approvals.repository.ApprovalRepository;
import com.devdelima.limalabs.memory.service.MemoryService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class ApprovalService {

    private final ApprovalRepository repository;
    private final MemoryService memory;

    public ApprovalService(ApprovalRepository repository, MemoryService memory) {
        this.repository = repository;
        this.memory = memory;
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
        Approval saved = repository.save(approval);
        recordDecision(saved);
        return saved;
    }

    @Transactional
    public long cleanup() {
        long removed = repository.count();
        repository.deleteAll();
        return removed;
    }

    private void recordDecision(Approval approval) {
        String path = "decisoes/" + LocalDate.now() + "-" + approval.getId() + ".md";
        String content = """
                # Decisão do CEO — %s

                - Tipo: %s
                - Título: %s
                - Pedido por: %s
                - Resultado: %s
                - Motivo: %s

                ## Contexto
                %s
                """.formatted(
                LocalDate.now(),
                approval.getType(),
                approval.getTitle(),
                approval.getRequestedBy(),
                approval.getStatus(),
                approval.getDecisionReason() == null ? "(sem motivo registrado)" : approval.getDecisionReason(),
                approval.getDescription());
        memory.write(path, content);
    }
}