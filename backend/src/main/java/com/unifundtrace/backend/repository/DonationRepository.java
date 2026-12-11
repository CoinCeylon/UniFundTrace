package com.unifundtrace.backend.repository;

import com.unifundtrace.backend.entity.Donation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DonationRepository extends JpaRepository<Donation, Long> {
    Optional<Donation> findByTrackingCode(String trackingCode);
    List<Donation> findByCampaignIdOrderByCreatedAtDesc(Long campaignId);
    List<Donation> findByCampaignIdAndBatchIsNullOrderByCreatedAtAsc(Long campaignId);
}
