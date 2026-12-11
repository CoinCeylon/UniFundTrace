package com.unifundtrace.backend.repository;

import com.unifundtrace.backend.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByCampaignIdOrderByCreatedAtDesc(Long campaignId);
    List<Expense> findByCampaignIdAndApprovedTrueOrderByApprovedAtDesc(Long campaignId);
}
