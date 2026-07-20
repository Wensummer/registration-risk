package com.hx.udp.demo.common.handler;

import java.time.LocalDateTime;

import org.apache.ibatis.reflection.MetaObject;
import org.springframework.stereotype.Component;

import com.baomidou.mybatisplus.core.handlers.MetaObjectHandler;
import com.hx.udp.common.util.TokenSessionUtil;

import cn.dev33.satoken.stp.StpUtil;

/**
 * MyBatis-Plus 元数据自动填充
 */
@Component
public class CustomMetaObjectHandler implements MetaObjectHandler {

	@Override
	public void insertFill(MetaObject metaObject) {
		Long userId = getUserId();
		this.strictInsertFill(metaObject, "createUser", Long.class, userId);
		this.strictInsertFill(metaObject, "updateUser", Long.class, userId);
		this.strictInsertFill(metaObject, "createTime", LocalDateTime.class, LocalDateTime.now());
		this.strictInsertFill(metaObject, "updateTime", LocalDateTime.class, LocalDateTime.now());
		this.strictInsertFill(metaObject, "tenantId", Long.class, getTenantId());
	}

	@Override
	public void updateFill(MetaObject metaObject) {
		this.strictUpdateFill(metaObject, "updateUser", Long.class, getUserId());
		this.strictUpdateFill(metaObject, "updateTime", LocalDateTime.class, LocalDateTime.now());
	}

	private Long getUserId() {
		try {
			if (StpUtil.isLogin()) {
				Long accountId = TokenSessionUtil.getLong("accountId");
				return accountId;
			}
		} catch (Exception ignored) {
		}
		return 1L;
	}

	private Long getTenantId() {
		try {
			if (StpUtil.isLogin()) {
				Long tenantId = TokenSessionUtil.getLong("tenantId");
				return tenantId;
			}
		} catch (Exception ignored) {
		}
		return 901476427991265281L;
	}

}
