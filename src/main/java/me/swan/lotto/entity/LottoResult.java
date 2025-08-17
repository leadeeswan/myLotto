package me.swan.lotto.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "lotto_results")
public class LottoResult {
    
    @Id
    private Integer drawNo;
    
    @Column(name = "draw_date", nullable = false)
    private LocalDate drawDate;
    
    @Column(name = "number1", nullable = false)
    private Integer number1;
    
    @Column(name = "number2", nullable = false)
    private Integer number2;
    
    @Column(name = "number3", nullable = false)
    private Integer number3;
    
    @Column(name = "number4", nullable = false)
    private Integer number4;
    
    @Column(name = "number5", nullable = false)
    private Integer number5;
    
    @Column(name = "number6", nullable = false)
    private Integer number6;
    
    @Column(name = "bonus_number", nullable = false)
    private Integer bonusNumber;
    
    public LottoResult() {}
    
    public LottoResult(Integer drawNo, LocalDate drawDate, Integer number1, Integer number2, 
                       Integer number3, Integer number4, Integer number5, Integer number6, 
                       Integer bonusNumber) {
        this.drawNo = drawNo;
        this.drawDate = drawDate;
        this.number1 = number1;
        this.number2 = number2;
        this.number3 = number3;
        this.number4 = number4;
        this.number5 = number5;
        this.number6 = number6;
        this.bonusNumber = bonusNumber;
    }
    
    public Integer getDrawNo() {
        return drawNo;
    }
    
    public void setDrawNo(Integer drawNo) {
        this.drawNo = drawNo;
    }
    
    public LocalDate getDrawDate() {
        return drawDate;
    }
    
    public void setDrawDate(LocalDate drawDate) {
        this.drawDate = drawDate;
    }
    
    public Integer getNumber1() {
        return number1;
    }
    
    public void setNumber1(Integer number1) {
        this.number1 = number1;
    }
    
    public Integer getNumber2() {
        return number2;
    }
    
    public void setNumber2(Integer number2) {
        this.number2 = number2;
    }
    
    public Integer getNumber3() {
        return number3;
    }
    
    public void setNumber3(Integer number3) {
        this.number3 = number3;
    }
    
    public Integer getNumber4() {
        return number4;
    }
    
    public void setNumber4(Integer number4) {
        this.number4 = number4;
    }
    
    public Integer getNumber5() {
        return number5;
    }
    
    public void setNumber5(Integer number5) {
        this.number5 = number5;
    }
    
    public Integer getNumber6() {
        return number6;
    }
    
    public void setNumber6(Integer number6) {
        this.number6 = number6;
    }
    
    public Integer getBonusNumber() {
        return bonusNumber;
    }
    
    public void setBonusNumber(Integer bonusNumber) {
        this.bonusNumber = bonusNumber;
    }
    
    public Integer[] getMainNumbers() {
        return new Integer[]{number1, number2, number3, number4, number5, number6};
    }
}