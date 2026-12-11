package com.unifundtrace.backend.controller;

import com.unifundtrace.backend.dto.ApiDtos.*;
import com.unifundtrace.backend.entity.Campaign;
import com.unifundtrace.backend.entity.Expense;
import com.unifundtrace.backend.entity.User;
import com.unifundtrace.backend.repository.CampaignRepository;
import com.unifundtrace.backend.repository.ExpenseRepository;
import com.unifundtrace.backend.service.CurrentUserService;
import com.unifundtrace.backend.util.HashUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseRepository expenseRepository;
    private final CampaignRepository campaignRepository;
    private final CurrentUserService currentUserService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('TREASURER')")
    @Transactional
    public ExpenseDto createExpense(@Valid @RequestBody CreateExpenseRequest req) {
        User treasurer = currentUserService.requireCurrentUser();
        Campaign campaign = campaignRepository.findById(req.campaignId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Campaign not found"));

        String billHash = (req.billHash() != null && !req.billHash().isBlank())
                ? req.billHash().trim()
                : HashUtil.sha256Hex(campaign.getId() + "|" + req.amount().toPlainString() + "|"
                        + req.description().trim() + "|" + (req.billUrl() != null ? req.billUrl().trim() : ""));

        Expense saved = expenseRepository.save(Expense.builder()
                .campaign(campaign)
                .submittedBy(treasurer)
                .amount(req.amount())
                .description(req.description().trim())
                .billUrl(req.billUrl())
                .billHash(billHash)
                .build());

        return ExpenseDto.from(saved);
    }

    @PatchMapping("/{id}/approve")
    @PreAuthorize("hasRole('OFFICER')")
    @Transactional
    public ExpenseDto approveExpense(
            @PathVariable Long id,
            @RequestBody(required = false) ApproveExpenseRequest req) {
        User officer = currentUserService.requireCurrentUser();
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Expense not found"));
        if (Boolean.TRUE.equals(expense.getApproved())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Expense already approved");
        }

        expense.setApproved(true);
        expense.setApprovedBy(officer);
        expense.setApprovedAt(Instant.now());
        if (req != null && req.cardanoTxHash() != null && !req.cardanoTxHash().isBlank()) {
            expense.setCardanoTxHash(req.cardanoTxHash().trim());
        }

        Campaign campaign = expense.getCampaign();
        campaign.setSpentAmount(campaign.getSpentAmount().add(expense.getAmount()));
        campaignRepository.save(campaign);

        return ExpenseDto.from(expenseRepository.save(expense));
    }

    @GetMapping("/campaign/{campaignId}")
    @PreAuthorize("hasAnyRole('TREASURER', 'OFFICER')")
    @Transactional(readOnly = true)
    public List<ExpenseDto> listByCampaign(@PathVariable Long campaignId) {
        return expenseRepository.findByCampaignIdOrderByCreatedAtDesc(campaignId)
                .stream()
                .map(ExpenseDto::from)
                .toList();
    }
}
