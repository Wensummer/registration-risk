# 示例：大模型 API Key 管理

这是完整功能生成的参考样例。它不是硬模板，但可作为后台管理 CRUD 的 golden sample。

## 假设

- 数据库：`mysql`、`dm(达梦)`、`kb（人大金仓)`、`pg（PostgreSQL‌）`
- deploy 版本：`udp813`
- 后端包名：`com.hx.udp.llm`
- 菜单 URL：`/biz/llm-api-key`
- 前端页面：`udp-web/apps/admin/src/views/biz/llm-api-key/index.vue`
- 不包含 Excel 导出。

## 字段设计

表：`udp_llm_api_key`

- `key_name`：Key 名称。
- `provider`：模型供应商，如 `openai`、`azure`、`qwen`、`deepseek`、`custom`。
- `model_name`：默认模型。
- `api_key`：敏感字段，保存原始值或密文，列表不直接返回。
- `base_url`：接口基础地址。
- `key_status`：状态，`1-启用`、`0-停用`。
- `expire_time`：过期时间。
- `last_used_time`：最近使用时间。
- `remark`：备注。
- 公共字段：`id`、`create_user`、`create_time`、`update_user`、`update_time`、`del_flag`、`tenant_id`。

## 文件清单

数据库：

- `deploy/mysql/udp813/llm-api-key-init.sql`

后端 API：

- `udp-framework-admin-api/src/main/java/com/hx/udp/llm/feign/LlmApiKeyFeignClient.java`
- `udp-framework-admin-api/src/main/java/com/hx/udp/llm/model/*LlmApiKey*.java`

后端 Core：

- `udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-core/src/main/java/com/hx/udp/llm/controller/LlmApiKeyController.java`
- `udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-core/src/main/java/com/hx/udp/llm/service/LlmApiKeyService.java`
- `udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-core/src/main/java/com/hx/udp/llm/service/impl/LlmApiKeyServiceImpl.java`
- `udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-core/src/main/java/com/hx/udp/llm/mapper/LlmApiKeyMapper.java`
- `udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-core/src/main/java/com/hx/udp/llm/mapper/entity/LlmApiKeyDO.java`

前端：

- `udp-web/apps/admin/src/api/biz/llm-api-key/index.ts`
- `udp-web/apps/admin/src/api/biz/llm-api-key/types.ts`
- `udp-web/apps/admin/src/views/biz/llm-api-key/index.vue`
- `udp-web/apps/admin/src/views/biz/llm-api-key/components/llm-api-key-form.vue`

## 接口路径

- `/api/llm/api-key/page`
- `/api/llm/api-key/create`
- `/api/llm/api-key/update`
- `/api/llm/api-key/update/status`
- `/api/llm/api-key/delete`
- `/api/llm/api-key/deleteBatch`

## 权限 Key

- `llmApiKey.query`
- `llmApiKey.create`
- `llmApiKey.update`
- `llmApiKey.updateStatus`
- `llmApiKey.delete`

## 敏感字段处理

- 列表响应使用 `apiKeyMasked`，不返回原始 `apiKey`。
- 编辑表单中 `apiKey` 留空表示不修改。
- 创建时 `apiKey` 必填。
- 如项目已有加密工具，保存前应加密；没有确认加密方案时，至少保证查询响应脱敏。
