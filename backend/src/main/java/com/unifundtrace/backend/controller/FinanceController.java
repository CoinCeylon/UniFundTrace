package com.unifundtrace.backend.controller;

import com.unifundtrace.backend.entity.Campaign;
import com.unifundtrace.backend.entity.Donation;
import com.unifundtrace.backend.entity.Expense;
import com.unifundtrace.backend.repository.CampaignRepository;
import com.unifundtrace.backend.repository.DonationRepository;
import com.unifundtrace.backend.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Stream;

@RestController
@RequestMapping("/api/finance")
@RequiredArgsConstructor
public class FinanceController {

    private final CampaignRepository campaignRepository;
    private final DonationRepository donationRepository;
    private final ExpenseRepository expenseRepository;

    public record CollectorRow(String name, int donations, BigDecimal total) {
    }

    public record IncomeRow(Long id, String trackingCode, String donorName, BigDecimal amount,
                            String collectorName, boolean verified, Instant at) {
    }

    public record OutgoingRow(Long id, String description, BigDecimal amount, boolean approved,
                              String billUrl, String billHash, String submittedBy, String approvedBy,
                              Instant at) {
    }

    public record FinanceReport(String title, String clubName, BigDecimal target,
                                BigDecimal income, BigDecimal verifiedIncome,
                                BigDecimal approvedOutgoing, BigDecimal pendingOutgoing,
                                BigDecimal balance, List<CollectorRow> collectors,
                                List<IncomeRow> incomes, List<OutgoingRow> outgoings) {
    }

    @GetMapping("/campaign/{campaignId}")
    @PreAuthorize("hasAnyRole('TREASURER','OFFICER')")
    @Transactional(readOnly = true)
    public FinanceReport report(@PathVariable Long campaignId) {
        Campaign campaign = campaignRepository.findById(campaignId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Campaign not found"));
        List<Donation> donations = donationRepository.findByCampaignIdOrderByCreatedAtDesc(campaignId);
        List<Expense> expenses = expenseRepository.findByCampaignIdOrderByCreatedAtDesc(campaignId);

        BigDecimal income = sum(donations.stream().map(Donation::getAmount));
        BigDecimal verified = sum(donations.stream()
                .filter(donation -> donation.getBatch() != null)
                .map(Donation::getAmount));
        BigDecimal approved = sum(expenses.stream()
                .filter(expense -> Boolean.TRUE.equals(expense.getApproved()))
                .map(Expense::getAmount));
        BigDecimal pending = sum(expenses.stream()
                .filter(expense -> !Boolean.TRUE.equals(expense.getApproved()))
                .map(Expense::getAmount));

        Map<String, List<Donation>> byCollector = new TreeMap<>();
        donations.forEach(donation -> byCollector
                .computeIfAbsent(donation.getCollector().getName(), key -> new ArrayList<>())
                .add(donation));

        List<CollectorRow> collectors = byCollector.entrySet().stream()
                .map(entry -> new CollectorRow(entry.getKey(), entry.getValue().size(),
                        sum(entry.getValue().stream().map(Donation::getAmount))))
                .sorted(Comparator.comparing(CollectorRow::total).reversed())
                .toList();

        List<IncomeRow> incomes = donations.stream()
                .map(donation -> new IncomeRow(
                        donation.getId(),
                        donation.getTrackingCode(),
                        donation.getDonorName(),
                        donation.getAmount(),
                        donation.getCollector().getName(),
                        donation.getBatch() != null,
                        donation.getCreatedAt()))
                .toList();

        List<OutgoingRow> outgoings = expenses.stream()
                .map(expense -> new OutgoingRow(
                        expense.getId(),
                        expense.getDescription(),
                        expense.getAmount(),
                        Boolean.TRUE.equals(expense.getApproved()),
                        expense.getBillUrl(),
                        expense.getBillHash(),
                        expense.getSubmittedBy() != null ? expense.getSubmittedBy().getName() : null,
                        expense.getApprovedBy() != null ? expense.getApprovedBy().getName() : null,
                        expense.getCreatedAt()))
                .toList();

        return new FinanceReport(
                campaign.getTitle(),
                campaign.getClubName(),
                campaign.getTargetAmount(),
                income,
                verified,
                approved,
                pending,
                verified.subtract(approved),
                collectors,
                incomes,
                outgoings);
    }

    private static BigDecimal sum(Stream<BigDecimal> values) {
        return values.reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
