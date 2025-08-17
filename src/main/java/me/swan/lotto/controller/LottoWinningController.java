package me.swan.lotto.controller;

import me.swan.lotto.service.LottoWinningService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/lotto-winning")
public class LottoWinningController {
    
    @Autowired
    private LottoWinningService lottoWinningService;
    
    @PostMapping("/check-draw/{drawNo}")
    public ResponseEntity<?> checkWinningForDraw(@PathVariable Integer drawNo) {
        try {
            List<LottoWinningService.WinningResult> results = 
                lottoWinningService.checkWinningForDraw(drawNo);
            return ResponseEntity.ok(results);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("당첨 확인 실패: " + e.getMessage());
        }
    }
    
    @PostMapping("/check-single")
    public ResponseEntity<?> checkSingleNumberWinning(@RequestBody Map<String, Object> request) {
        try {
            Long lottoNumberId = Long.valueOf(request.get("lottoNumberId").toString());
            Integer drawNo = Integer.valueOf(request.get("drawNo").toString());
            
            LottoWinningService.WinningResult result = 
                lottoWinningService.checkSingleNumberWinning(lottoNumberId, drawNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("당첨 확인 실패: " + e.getMessage());
        }
    }
    
    @GetMapping("/summary/{drawNo}")
    public ResponseEntity<?> getWinningSummary(@PathVariable Integer drawNo) {
        try {
            LottoWinningService.WinningSummary summary = 
                lottoWinningService.getWinningSummary(drawNo);
            return ResponseEntity.ok(summary);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("통계 조회 실패: " + e.getMessage());
        }
    }
}