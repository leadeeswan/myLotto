package me.swan.lotto.controller;

import me.swan.lotto.entity.LottoNumber;
import me.swan.lotto.repository.LottoNumberRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/lotto")
public class LottoController {
    
    @Autowired
    private LottoNumberRepository lottoNumberRepository;
    
    @PostMapping("/save")
    public ResponseEntity<String> saveLottoNumbers(@RequestBody Map<String, Object> request) {
        try {
            @SuppressWarnings("unchecked")
            List<List<Integer>> sets = (List<List<Integer>>) request.get("sets");
            String mode = (String) request.get("mode");
            
            for (List<Integer> numbers : sets) {
                String numbersStr = numbers.toString().replaceAll("[\\[\\]\\s]", "");
                LottoNumber lottoNumber = new LottoNumber(numbersStr, mode);
                lottoNumberRepository.save(lottoNumber);
            }
            
            return ResponseEntity.ok("저장되었습니다.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("저장 중 오류가 발생했습니다: " + e.getMessage());
        }
    }
    
    @GetMapping("/saved")
    public ResponseEntity<List<LottoNumber>> getSavedNumbers() {
        try {
            List<LottoNumber> numbers = lottoNumberRepository.findAllOrderByCreatedAtDesc();
            return ResponseEntity.ok(numbers);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/saved/{id}")
    public ResponseEntity<String> deleteSavedNumber(@PathVariable Long id) {
        try {
            lottoNumberRepository.deleteById(id);
            return ResponseEntity.ok("삭제되었습니다.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("삭제 중 오류가 발생했습니다.");
        }
    }
}