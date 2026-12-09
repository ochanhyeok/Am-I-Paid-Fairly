package com.amipaidfairly.salaryapi;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class SalaryApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(SalaryApiApplication.class, args);
    }
}
