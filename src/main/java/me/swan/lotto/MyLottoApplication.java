package me.swan.lotto;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@SpringBootApplication
public class
MyLottoApplication {

    public static void main(String[] args) {
        SpringApplication.run(MyLottoApplication.class, args);
    }

    @Controller
    public static class HomeController {
        
        @GetMapping("/")
        public String index() {
            return "forward:/index.html";
        }
    }
}
