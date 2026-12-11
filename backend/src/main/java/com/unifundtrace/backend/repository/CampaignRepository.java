package com.unifundtrace.backend.repository;

import com.unifundtrace.backend.entity.Campaign;
import com.unifundtrace.backend.entity.CampaignStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CampaignRepository extends JpaRepository<Campaign, Long> {
    List<Campaign> findByStatusOrderByCreatedAtDesc(CampaignStatus status);
    List<Campaign> findByClubNameOrderByCreatedAtDesc(String clubName);
    List<Campaign> findAllByOrderByCreatedAtDesc();
}
