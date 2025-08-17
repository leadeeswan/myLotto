package me.swan.lotto.service;

import me.swan.lotto.entity.LottoResult;
import me.swan.lotto.repository.LottoResultRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Optional;

@Service
public class LottoApiService {
    
    private static final String LOTTO_API_URL = "https://www.dhlottery.co.kr/common.do?method=getLottoNumber&drwNo=";
    
    @Autowired
    private LottoResultRepository lottoResultRepository;
    
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    @Transactional
    public String fetchAndSaveLottoResult(Integer drawNo) {
        try {
            // 이미 존재하는 회차인지 확인
            Optional<LottoResult> existing = lottoResultRepository.findById(drawNo);
            if (existing.isPresent()) {
                return String.format("%d회차는 이미 저장되어 있습니다.", drawNo);
            }
            
            // API 호출
            String url = LOTTO_API_URL + drawNo;
            String response = restTemplate.getForObject(url, String.class);
            
            if (response == null || response.trim().isEmpty()) {
                throw new RuntimeException("API 응답이 비어있습니다.");
            }
            
            // JSON 파싱
            JsonNode jsonNode = objectMapper.readTree(response);
            
            // returnValue 확인
            String returnValue = jsonNode.path("returnValue").asText();
            if (!"success".equals(returnValue)) {
                throw new RuntimeException("API 호출 실패: " + returnValue);
            }
            
            // 데이터 추출 및 변환
            LottoResult lottoResult = parseJsonToLottoResult(jsonNode);
            
            // DB 저장
            lottoResultRepository.save(lottoResult);
            
            return String.format("%d회차 로또 결과가 성공적으로 저장되었습니다. (추첨일: %s)", 
                               drawNo, lottoResult.getDrawDate());
            
        } catch (Exception e) {
            throw new RuntimeException("로또 결과 가져오기 실패: " + e.getMessage());
        }
    }
    
    private LottoResult parseJsonToLottoResult(JsonNode jsonNode) {
        try {
            Integer drawNo = jsonNode.path("drwNo").asInt();
            String drawDateStr = jsonNode.path("drwNoDate").asText();
            LocalDate drawDate = LocalDate.parse(drawDateStr, DateTimeFormatter.ofPattern("yyyy-MM-dd"));
            
            Integer number1 = jsonNode.path("drwtNo1").asInt();
            Integer number2 = jsonNode.path("drwtNo2").asInt();
            Integer number3 = jsonNode.path("drwtNo3").asInt();
            Integer number4 = jsonNode.path("drwtNo4").asInt();
            Integer number5 = jsonNode.path("drwtNo5").asInt();
            Integer number6 = jsonNode.path("drwtNo6").asInt();
            Integer bonusNumber = jsonNode.path("bnusNo").asInt();
            
            return new LottoResult(drawNo, drawDate, number1, number2, number3, 
                                 number4, number5, number6, bonusNumber);
            
        } catch (Exception e) {
            throw new RuntimeException("JSON 데이터 파싱 오류: " + e.getMessage());
        }
    }
    
    public boolean isDrawNoExists(Integer drawNo) {
        return lottoResultRepository.existsById(drawNo);
    }
    
    @Transactional
    public String fetchMultipleLottoResults(Integer startDrawNo, Integer endDrawNo) {
        if (startDrawNo > endDrawNo) {
            throw new RuntimeException("시작 회차가 끝 회차보다 클 수 없습니다.");
        }
        
        if (endDrawNo - startDrawNo > 50) {
            throw new RuntimeException("한 번에 최대 50회차까지만 가져올 수 있습니다.");
        }
        
        int successCount = 0;
        int skipCount = 0;
        int errorCount = 0;
        StringBuilder errors = new StringBuilder();
        
        for (int drawNo = startDrawNo; drawNo <= endDrawNo; drawNo++) {
            try {
                if (isDrawNoExists(drawNo)) {
                    skipCount++;
                    continue;
                }
                
                fetchAndSaveLottoResult(drawNo);
                successCount++;
                
                // API 호출 간격 (너무 빠르게 호출하지 않도록)
                Thread.sleep(100);
                
            } catch (Exception e) {
                errorCount++;
                errors.append(String.format("%d회차 오류: %s\n", drawNo, e.getMessage()));
            }
        }
        
        return String.format("성공: %d건, 건너뜀: %d건, 실패: %d건\n%s", 
                           successCount, skipCount, errorCount, 
                           errors.length() > 0 ? "오류 내용:\n" + errors.toString() : "");
    }
}