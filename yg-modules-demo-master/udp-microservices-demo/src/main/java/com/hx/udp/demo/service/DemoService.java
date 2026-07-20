package com.hx.udp.demo.service;

import com.hx.udp.demo.mapper.entity.DemoDO;

import java.util.List;

public interface DemoService {

    void create(DemoDO demoDO);

    void update(DemoDO demoDO);

    void delete(Long id);

    DemoDO getById(Long id);

    List<DemoDO> list(DemoDO query);

}
