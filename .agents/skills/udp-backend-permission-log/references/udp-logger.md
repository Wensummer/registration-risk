# UdpLogger 规则

后端日志优先使用 `UdpLogger`，不要在新代码里随意引入 `@Slf4j`。

推荐：

```java
UdpLogger.info(MODEL_NAME, LOG_CREATE + "记录", "id=" + entity.getId());
UdpLogger.warn(MODEL_NAME, LOG_UPDATE + "记录", "数据库更新失败", "返回结果=" + result);
UdpLogger.error(MODEL_NAME, "操作失败", e);
```

要点：

- 第一个参数是中文模块名。
- 操作日志能定位业务对象，例如 `id=xxx`。
- 批量操作记录 ids。
- 敏感字段不要写入日志。
