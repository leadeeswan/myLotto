package me.swan.lotto.repository;

import me.swan.lotto.entity.LottoNumber;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LottoNumberRepository extends JpaRepository<LottoNumber, Long> {
    
    @Query("SELECT l FROM LottoNumber l ORDER BY l.createdAt DESC")
    List<LottoNumber> findAllOrderByCreatedAtDesc();
    
    @Query("SELECT l FROM LottoNumber l WHERE l.generationMode = ?1 ORDER BY l.createdAt DESC")
    List<LottoNumber> findByGenerationModeOrderByCreatedAtDesc(String generationMode);
}