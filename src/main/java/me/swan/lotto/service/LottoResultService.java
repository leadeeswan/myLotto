package me.swan.lotto.service;

import me.swan.lotto.entity.LottoResult;
import me.swan.lotto.repository.LottoResultRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class LottoResultService {
    
    @Autowired
    private LottoResultRepository lottoResultRepository;
    
    @Transactional
    public String importLottoResults() {
        try {
            Path filePath = Paths.get("excel/lotto-result.txt");
            List<String> lines = Files.readAllLines(filePath);
            
            List<LottoResult> results = new ArrayList<>();
            int successCount = 0;
            int errorCount = 0;
            
            for (String line : lines) {
                try {
                    LottoResult result = parseLine(line.trim());
                    if (result != null) {
                        results.add(result);
                        successCount++;
                        
                        // 배치 크기로 나누어 저장 (메모리 효율성)
                        if (results.size() >= 100) {
                            lottoResultRepository.saveAll(results);
                            results.clear();
                        }
                    }
                } catch (Exception e) {
                    errorCount++;
                    System.err.println("파싱 오류 - 라인: " + line + ", 오류: " + e.getMessage());
                }
            }
            
            // 남은 데이터 저장
            if (!results.isEmpty()) {
                lottoResultRepository.saveAll(results);
            }
            
            Long totalCount = lottoResultRepository.countTotalResults();
            return String.format("성공: %d건, 실패: %d건, DB 총 개수: %d건", 
                               successCount, errorCount, totalCount);
            
        } catch (IOException e) {
            throw new RuntimeException("파일 읽기 오류: " + e.getMessage());
        }
    }
    
    private LottoResult parseLine(String line) {
        if (line == null || line.isEmpty()) {
            return null;
        }
        
        String[] parts = line.split(",");
        if (parts.length != 9) {
            throw new RuntimeException("잘못된 형식: " + line);
        }
        
        try {
            Integer drawNo = Integer.parseInt(parts[0].trim());
            LocalDate drawDate = parseDate(parts[1].trim());
            Integer number1 = Integer.parseInt(parts[2].trim());
            Integer number2 = Integer.parseInt(parts[3].trim());
            Integer number3 = Integer.parseInt(parts[4].trim());
            Integer number4 = Integer.parseInt(parts[5].trim());
            Integer number5 = Integer.parseInt(parts[6].trim());
            Integer number6 = Integer.parseInt(parts[7].trim());
            Integer bonusNumber = Integer.parseInt(parts[8].trim());
            
            return new LottoResult(drawNo, drawDate, number1, number2, number3, 
                                 number4, number5, number6, bonusNumber);
            
        } catch (NumberFormatException e) {
            throw new RuntimeException("숫자 파싱 오류: " + line + " - " + e.getMessage());
        }
    }
    
    private LocalDate parseDate(String dateStr) {
        try {
            // 2002.12.7 형태 파싱
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy.M.d");
            return LocalDate.parse(dateStr, formatter);
        } catch (Exception e) {
            throw new RuntimeException("날짜 파싱 오류: " + dateStr + " - " + e.getMessage());
        }
    }
    
    public List<LottoResult> getAllResults() {
        return lottoResultRepository.findAllOrderByDrawNoDesc();
    }
    
    public Long getTotalCount() {
        return lottoResultRepository.countTotalResults();
    }
    
    public Integer getMaxDrawNo() {
        return lottoResultRepository.findMaxDrawNo();
    }
    
    @Transactional
    public void clearAllResults() {
        lottoResultRepository.deleteAll();
    }
}