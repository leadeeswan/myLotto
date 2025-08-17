package me.swan.lotto.repository;

import me.swan.lotto.entity.LottoResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LottoResultRepository extends JpaRepository<LottoResult, Integer> {
    
    @Query("SELECT l FROM LottoResult l ORDER BY l.drawNo DESC")
    List<LottoResult> findAllOrderByDrawNoDesc();
    
    @Query("SELECT l FROM LottoResult l WHERE l.drawNo >= ?1 AND l.drawNo <= ?2 ORDER BY l.drawNo")
    List<LottoResult> findByDrawNoBetween(Integer startDraw, Integer endDraw);
    
    @Query("SELECT MAX(l.drawNo) FROM LottoResult l")
    Integer findMaxDrawNo();
    
    @Query("SELECT COUNT(l) FROM LottoResult l")
    Long countTotalResults();
}