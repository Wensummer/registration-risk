package com.hx.udp.demo.controller;

import java.util.List;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.hx.udp.common.model.Result;
import com.hx.udp.demo.mapper.entity.DemoDO;
import com.hx.udp.demo.service.DemoService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/demo")
@RequiredArgsConstructor
public class DemoController {

    private final DemoService demoService;

    @PostMapping("/create")
    public Result<Void> create(@RequestBody DemoDO demoDO) {
        demoService.create(demoDO);
        return Result.success();
    }

    @PostMapping("/update")
    public Result<Void> update(@RequestBody DemoDO demoDO) {
        demoService.update(demoDO);
        return Result.success();
    }

    @PostMapping("/delete")
    public Result<Void> delete(@RequestBody DemoDO demoDO) {
        demoService.delete(demoDO.getId());
        return Result.success();
    }

    @PostMapping("/get")
    public Result<DemoDO> getById(@RequestBody DemoDO demoDO) {
        return Result.success(demoService.getById(demoDO.getId()));
    }

    @PostMapping("/list")
    public Result<List<DemoDO>> list(@RequestBody DemoDO query) {
        return Result.success(demoService.list(query));
    }

}
