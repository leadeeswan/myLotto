package me.swan.lotto.service;

import me.swan.lotto.entity.LottoNumber;
import me.swan.lotto.entity.LottoResult;
import me.swan.lotto.repository.LottoNumberRepository;
import me.swan.lotto.repository.LottoResultRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

@Service
public class LottoWinningService {
    
    @Autowired
    private LottoNumberRepository lottoNumberRepository;
    
    @Autowired
    private LottoResultRepository lottoResultRepository;
    
    public static class WinningResult {
        private Long lottoNumberId;
        private String userNumbers;
        private String winningNumbers;
        private String bonusNumber;
        private Integer drawNo;
        private Integer matchCount;
        private boolean bonusMatch;
        private String prize;
        private String generationMode;
        private String createdAt;
        
        // 생성자
        public WinningResult(Long lottoNumberId, String userNumbers, String winningNumbers, 
                           String bonusNumber, Integer drawNo, Integer matchCount, 
                           boolean bonusMatch, String prize, String generationMode, String createdAt) {
            this.lottoNumberId = lottoNumberId;
            this.userNumbers = userNumbers;
            this.winningNumbers = winningNumbers;
            this.bonusNumber = bonusNumber;
            this.drawNo = drawNo;
            this.matchCount = matchCount;
            this.bonusMatch = bonusMatch;
            this.prize = prize;
            this.generationMode = generationMode;
            this.createdAt = createdAt;
        }
        
        // Getters
        public Long getLottoNumberId() { return lottoNumberId; }
        public String getUserNumbers() { return userNumbers; }
        public String getWinningNumbers() { return winningNumbers; }
        public String getBonusNumber() { return bonusNumber; }
        public Integer getDrawNo() { return drawNo; }
        public Integer getMatchCount() { return matchCount; }
        public boolean isBonusMatch() { return bonusMatch; }
        public String getPrize() { return prize; }
        public String getGenerationMode() { return generationMode; }
        public String getCreatedAt() { return createdAt; }
    }
    
    public List<WinningResult> checkWinningForDraw(Integer drawNo) {
        // 해당 회차의 당첨 번호 조회
        Optional<LottoResult> lottoResultOpt = lottoResultRepository.findById(drawNo);
        if (!lottoResultOpt.isPresent()) {
            throw new RuntimeException("해당 회차의 당첨 결과를 찾을 수 없습니다: " + drawNo + "회차");
        }
        
        LottoResult lottoResult = lottoResultOpt.get();
        Integer[] winningNumbers = lottoResult.getMainNumbers();
        Integer bonusNumber = lottoResult.getBonusNumber();
        
        // 모든 저장된 로또 번호 조회
        List<LottoNumber> userNumbers = lottoNumberRepository.findAllOrderByCreatedAtDesc();
        
        List<WinningResult> results = new ArrayList<>();
        
        for (LottoNumber userNumber : userNumbers) {
            WinningResult result = analyzeWinning(userNumber, winningNumbers, bonusNumber, drawNo);
            results.add(result);
        }
        
        return results;
    }
    
    public WinningResult checkSingleNumberWinning(Long lottoNumberId, Integer drawNo) {
        // 사용자 번호 조회
        Optional<LottoNumber> lottoNumberOpt = lottoNumberRepository.findById(lottoNumberId);
        if (!lottoNumberOpt.isPresent()) {
            throw new RuntimeException("해당 로또 번호를 찾을 수 없습니다: " + lottoNumberId);
        }
        
        // 해당 회차의 당첨 번호 조회
        Optional<LottoResult> lottoResultOpt = lottoResultRepository.findById(drawNo);
        if (!lottoResultOpt.isPresent()) {
            throw new RuntimeException("해당 회차의 당첨 결과를 찾을 수 없습니다: " + drawNo + "회차");
        }
        
        LottoNumber userNumber = lottoNumberOpt.get();
        LottoResult lottoResult = lottoResultOpt.get();
        Integer[] winningNumbers = lottoResult.getMainNumbers();
        Integer bonusNumber = lottoResult.getBonusNumber();
        
        return analyzeWinning(userNumber, winningNumbers, bonusNumber, drawNo);
    }
    
    private WinningResult analyzeWinning(LottoNumber userNumber, Integer[] winningNumbers, 
                                       Integer bonusNumber, Integer drawNo) {
        // 사용자 번호 파싱
        List<Integer> userNumbersList = parseNumbersString(userNumber.getNumbers());
        List<Integer> winningNumbersList = Arrays.asList(winningNumbers);
        
        // 일치하는 번호 개수 계산
        int matchCount = 0;
        for (Integer num : userNumbersList) {
            if (winningNumbersList.contains(num)) {
                matchCount++;
            }
        }
        
        // 보너스 번호 일치 여부 확인
        boolean bonusMatch = userNumbersList.contains(bonusNumber);
        
        // 당첨 등급 결정
        String prize = determinePrize(matchCount, bonusMatch);
        
        // 결과 생성
        return new WinningResult(
            userNumber.getId(),
            userNumber.getNumbers(),
            Arrays.toString(winningNumbers).replaceAll("[\\[\\]\\s]", ""),
            bonusNumber.toString(),
            drawNo,
            matchCount,
            bonusMatch,
            prize,
            userNumber.getGenerationMode(),
            userNumber.getCreatedAt().toString()
        );
    }
    
    private List<Integer> parseNumbersString(String numbersStr) {
        List<Integer> numbers = new ArrayList<>();
        String[] parts = numbersStr.split(",");
        for (String part : parts) {
            try {
                numbers.add(Integer.parseInt(part.trim()));
            } catch (NumberFormatException e) {
                // 파싱 오류 시 무시
            }
        }
        return numbers;
    }
    
    private String determinePrize(int matchCount, boolean bonusMatch) {
        switch (matchCount) {
            case 6:
                return "1등";
            case 5:
                return bonusMatch ? "2등" : "3등";
            case 4:
                return "4등";
            case 3:
                return "5등";
            default:
                return "낙첨";
        }
    }
    
    public static class WinningSummary {
        private Integer drawNo;
        private Long totalNumbers;
        private Long firstPrize;
        private Long secondPrize;
        private Long thirdPrize;
        private Long fourthPrize;
        private Long fifthPrize;
        private Long noWin;
        
        public WinningSummary(Integer drawNo, Long totalNumbers, Long firstPrize, Long secondPrize,
                            Long thirdPrize, Long fourthPrize, Long fifthPrize, Long noWin) {
            this.drawNo = drawNo;
            this.totalNumbers = totalNumbers;
            this.firstPrize = firstPrize;
            this.secondPrize = secondPrize;
            this.thirdPrize = thirdPrize;
            this.fourthPrize = fourthPrize;
            this.fifthPrize = fifthPrize;
            this.noWin = noWin;
        }
        
        // Getters
        public Integer getDrawNo() { return drawNo; }
        public Long getTotalNumbers() { return totalNumbers; }
        public Long getFirstPrize() { return firstPrize; }
        public Long getSecondPrize() { return secondPrize; }
        public Long getThirdPrize() { return thirdPrize; }
        public Long getFourthPrize() { return fourthPrize; }
        public Long getFifthPrize() { return fifthPrize; }
        public Long getNoWin() { return noWin; }
    }
    
    public WinningSummary getWinningSummary(Integer drawNo) {
        List<WinningResult> results = checkWinningForDraw(drawNo);
        
        long totalNumbers = results.size();
        long firstPrize = results.stream().mapToLong(r -> "1등".equals(r.getPrize()) ? 1 : 0).sum();
        long secondPrize = results.stream().mapToLong(r -> "2등".equals(r.getPrize()) ? 1 : 0).sum();
        long thirdPrize = results.stream().mapToLong(r -> "3등".equals(r.getPrize()) ? 1 : 0).sum();
        long fourthPrize = results.stream().mapToLong(r -> "4등".equals(r.getPrize()) ? 1 : 0).sum();
        long fifthPrize = results.stream().mapToLong(r -> "5등".equals(r.getPrize()) ? 1 : 0).sum();
        long noWin = results.stream().mapToLong(r -> "낙첨".equals(r.getPrize()) ? 1 : 0).sum();
        
        return new WinningSummary(drawNo, totalNumbers, firstPrize, secondPrize, 
                                thirdPrize, fourthPrize, fifthPrize, noWin);
    }
}