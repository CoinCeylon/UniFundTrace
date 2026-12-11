package com.unifundtrace.backend.repository;

import com.unifundtrace.backend.entity.CollectionBatch;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CollectionBatchRepository extends JpaRepository<CollectionBatch, Long> {
    List<CollectionBatch> findByCampaignIdOrderByVerifiedAtDesc(Long campaignId);
}
