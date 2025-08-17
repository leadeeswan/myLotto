package me.swan.lotto.controller;

import me.swan.lotto.entity.LottoResult;
import me.swan.lotto.service.LottoResultService;
import me.swan.lotto.service.LottoApiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/lotto-results")
public class LottoResultController {
    
    @Autowired
    private LottoResultService lottoResultService;
    
    @Autowired
    private LottoApiService lottoApiService;
    
    @PostMapping("/import")
    public ResponseEntity<String> importLottoResults() {
        try {
            String result = lottoResultService.importLottoResults();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("데이터 import 실패: " + e.getMessage());
        }
    }
    
    @GetMapping("/all")
    public ResponseEntity<List<LottoResult>> getAllResults() {
        try {
            List<LottoResult> results = lottoResultService.getAllResults();
            return ResponseEntity.ok(results);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        try {
            Map<String, Object> stats = new HashMap<>();
            stats.put("totalCount", lottoResultService.getTotalCount());
            stats.put("maxDrawNo", lottoResultService.getMaxDrawNo());
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/clear")
    public ResponseEntity<String> clearAllResults() {
        try {
            lottoResultService.clearAllResults();
            return ResponseEntity.ok("모든 로또 결과 데이터가 삭제되었습니다.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("데이터 삭제 실패: " + e.getMessage());
        }
    }
    
    @PostMapping("/fetch/{drawNo}")
    public ResponseEntity<String> fetchLottoResultByDrawNo(@PathVariable Integer drawNo) {
        try {
            String result = lottoApiService.fetchAndSaveLottoResult(drawNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("회차 가져오기 실패: " + e.getMessage());
        }
    }
    
    @PostMapping("/fetch-range")
    public ResponseEntity<String> fetchLottoResultRange(@RequestBody Map<String, Integer> request) {
        try {
            Integer startDrawNo = request.get("startDrawNo");
            Integer endDrawNo = request.get("endDrawNo");
            
            if (startDrawNo == null || endDrawNo == null) {
                return ResponseEntity.badRequest().body("시작 회차와 끝 회차를 입력해주세요.");
            }
            
            String result = lottoApiService.fetchMultipleLottoResults(startDrawNo, endDrawNo);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("범위 가져오기 실패: " + e.getMessage());
        }
    }
}