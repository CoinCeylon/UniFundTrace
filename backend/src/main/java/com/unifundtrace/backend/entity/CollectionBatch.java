package com.unifundtrace.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "collection_batches")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CollectionBatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "campaign_id", nullable = false)
    private Campaign campaign;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "treasurer_id", nullable = false)
    private User treasurer;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal totalAmount;

    @Column(nullable = false)
    private Integer donationCount;

    @Column(nullable = false, length = 64)
    private String batchHash;

    @Column(length = 128)
    private String cardanoTxHash;

    @Column(length = 500)
    private String bankSlipUrl;

    @Column(nullable = false, updatable = false)
    private Instant verifiedAt;

    @PrePersist
    void onCreate() {
        if (verifiedAt == null) {
            verifiedAt = Instant.now();
        }
    }
}
