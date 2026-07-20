package com.hx.udp.demo;

import cn.hutool.system.HostInfo;
import com.ulisesbocchio.jasyptspringboot.annotation.EnableEncryptableProperties;
import lombok.extern.slf4j.Slf4j;
import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.core.env.Environment;
import org.springframework.scheduling.annotation.EnableScheduling;

@Slf4j
@SpringBootApplication(scanBasePackages = {"com.hx.udp"})
@EnableScheduling
@EnableEncryptableProperties
@EnableFeignClients(basePackages = {"com.hx.udp.**"})
@MapperScan(basePackages = {"com.hx.udp.**.mapper"})
public class UdpDemoApplication {

    private static final String SERVER_SSL_KEY_STORE = "service.ssl.key-store";

    public static void main(String[] args) {
        SpringApplication application = new SpringApplication(UdpDemoApplication.class);
        Environment env = application.run(args).getEnvironment();
        String serverPort = env.getProperty("server.port");
        String protocol = "http";
        if (env.getProperty(SERVER_SSL_KEY_STORE) != null) {
            protocol = "https";
        }
        log.info("\n----------------------------------------------------------\n\t" +
                        "Application '{}' is running! Access URLs:\n\t" +
                        "Local: \t\t{}://localhost:{}\n\t" +
                        "External: \t{}://{}:{}\n\t" +
                        "Profile(s): \t{}\n----------------------------------------------------------",
                env.getProperty("spring.application.name"),
                protocol,
                serverPort,
                protocol,
                new HostInfo().getAddress(),
                serverPort,
                env.getActiveProfiles());
    }

}
