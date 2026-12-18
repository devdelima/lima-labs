package com.devdelima.limalabs;

import org.springframework.boot.SpringApplication;

public class TestLimaLabsApplication {

    public static void main(String[] args) {
        SpringApplication.from(LimaLabsApplication::main).with(TestcontainersConfiguration.class).run(args);
    }

}
