package me.swan.lotto.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "lotto_numbers")
public class LottoNumber {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String numbers;
    
    @Column(name = "generation_mode")
    private String generationMode;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
    
    public LottoNumber() {}
    
    public LottoNumber(String numbers, String generationMode) {
        this.numbers = numbers;
        this.generationMode = generationMode;
    }
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getNumbers() {
        return numbers;
    }
    
    public void setNumbers(String numbers) {
        this.numbers = numbers;
    }
    
    public String getGenerationMode() {
        return generationMode;
    }
    
    public void setGenerationMode(String generationMode) {
        this.generationMode = generationMode;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}