package com.hx.udp.demo.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.hx.udp.demo.mapper.DemoMapper;
import com.hx.udp.demo.mapper.entity.DemoDO;
import com.hx.udp.demo.service.DemoService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DemoServiceImpl implements DemoService {

    private final DemoMapper demoMapper;

    @Override
    public void create(DemoDO demoDO) {
        demoMapper.insert(demoDO);
    }

    @Override
    public void update(DemoDO demoDO) {
        demoMapper.updateById(demoDO);
    }

    @Override
    public void delete(Long id) {
        demoMapper.deleteById(id);
    }

    @Override
    public DemoDO getById(Long id) {
        return demoMapper.selectById(id);
    }

    @Override
    public List<DemoDO> list(DemoDO query) {
        LambdaQueryWrapper<DemoDO> wrapper = new LambdaQueryWrapper<>();
        if (query.getName() != null) {
            wrapper.like(DemoDO::getName, query.getName());
        }
        if (query.getCode() != null) {
            wrapper.eq(DemoDO::getCode, query.getCode());
        }
        return demoMapper.selectList(wrapper);
    }

}
