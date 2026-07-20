package com.hx.udp.demo.common.handler;

import org.mybatis.spring.MyBatisSystemException;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.hx.udp.common.exception.UdpRuntimeException;
import com.hx.udp.common.model.Result;

import cn.dev33.satoken.exception.NotLoginException;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestControllerAdvice
@Order(value = Ordered.HIGHEST_PRECEDENCE)
public class CustomGlobalExceptionHandler {

    @ExceptionHandler(value = UdpRuntimeException.class)
    public Result<?> handleUdpRuntimeException(UdpRuntimeException e) {
        log.error("业务异常 - code: {}, message: {}", e.getCode(), e.getMessage(), e);
        return Result.error(e.getCode(), e.getMessage());
    }

    @ExceptionHandler(value = NotLoginException.class)
    public Result<?> handleNotLoginException(NotLoginException e) {
        log.error("登录异常 - type: {}, message: {}", e.getType(), e.getMessage(), e);
        return Result.error(401, e.getMessage());
    }

    @ExceptionHandler(value = IllegalStateException.class)
    public Result<String> handleIllegalStateException(IllegalStateException e) {
        log.error("系统状态异常 - {}", e.getMessage(), e);
        return Result.error(-1, e.getMessage());
    }

    @ExceptionHandler(value = MyBatisSystemException.class)
    public Result<?> handleMyBatisSystemException(MyBatisSystemException e) {
        Throwable cause = e.getCause();
        if (cause != null) {
            cause = cause.getCause();
            if (cause instanceof UdpRuntimeException udpException) {
                return Result.error(udpException.getCode(), udpException.getMessage());
            }
        }
        log.error("数据库系统异常 - {}", e.getMessage(), e);
        return Result.error(-99, "系统异常");
    }

    @ExceptionHandler(value = MethodArgumentNotValidException.class)
    public Result<?> handleMethodArgumentNotValidException(MethodArgumentNotValidException e) {
        String errorMessage = e.getAllErrors().isEmpty()
                ? "参数校验失败"
                : e.getAllErrors().get(0).getDefaultMessage();
        log.error("参数校验异常 - {}", errorMessage, e);
        return Result.error(-1, errorMessage);
    }

    @ExceptionHandler(value = RuntimeException.class)
    public Result<?> handleRuntimeException(RuntimeException e) {
        log.error("系统异常 - {}", e.getMessage(), e);
        return Result.error(-1, e.getMessage());
    }

    @ExceptionHandler(value = Exception.class)
    public Result<?> handleException(Exception e) {
        log.error("未知异常 - {}", e.getMessage(), e);
        return Result.error(-99, "系统异常");
    }

}
