# ServiceImpl 规则

ServiceImpl 推荐模式：

- 继承 `ServiceImpl<XxxMapper, XxxDO>`，如果同模块已有此风格。
- 使用 `@Service`，需要 bean 名称时按现有模块风格补充。
- 统一使用 `@Resource` 注入 Mapper 和 Service。
- 定义中文 `MODEL_NAME`。
- 定义操作常量：`LOG_CREATE`、`LOG_UPDATE`、`LOG_DELETE`、`LOG_BATCH_DELETE`、`LOG_QUERY`、`LOG_PAGE`。
- 对 request、id、批量 ids 做空值校验。
- 写操作加 `@Transactional(rollbackFor = Exception.class)`。
- 使用 `UdpRuntimeException` 和已有 `ErrorCode`。
- 使用防御式 `getCurrentTenantId()` / `getCurrentUserId()`，避免直接裸调用 `AccountCache`。
- 成功写入、分页、导出等关键操作用 `UdpLogger` 记录。

创建：

- Request 复制到 DO。
- 设置 `tenantId`、`createUser`、`updateUser`、`delFlag`。
- 插入失败时抛异常。

更新：

- 先轻量检查记录是否存在。
- 优先使用 `LambdaUpdateWrapper` 直接更新。
- 条件包含 `id`、`delFlag`、租户条件。

删除：

- 默认软删除。
- 删除前检查记录存在。
- 批量删除必须检查 ids 非空。

分页：

- 构建 `Page<XxxDO>`。
- 查询条件包含租户和未删除。
- 动态追加 keyword、状态、类型等筛选。
- 返回 `PageResult` 必须设置 `records`、`total`、`current`、`size`。

## 核心模板

```java
@Service
public class XxxServiceImpl extends ServiceImpl<XxxMapper, XxxDO> implements XxxService {

    private static final String MODEL_NAME = "XXX管理";
    private static final String LOG_CREATE = "新增XXX";
    private static final String LOG_UPDATE = "编辑XXX";
    private static final String LOG_DELETE = "删除XXX";

    @Resource
    private XxxMapper xxxMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public SaveXxxResponse createXxx(SaveXxxRequest request) {
        Assert.notNull(request, "请求参数不能为空");

        XxxDO entity = new XxxDO();
        BeanUtils.copyProperties(request, entity);
        entity.setTenantId(getCurrentTenantId());
        entity.setCreateUser(getCurrentUserId());
        entity.setUpdateUser(getCurrentUserId());
        entity.setDelFlag(0);

        int rows = xxxMapper.insert(entity);
        if (rows <= 0) {
            throw new UdpRuntimeException(ErrorCode.OPERATE_FAILED);
        }

        UdpLogger.info(MODEL_NAME, LOG_CREATE, "id={}", entity.getId());
        SaveXxxResponse response = new SaveXxxResponse();
        response.setId(entity.getId());
        return response;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public UpdateXxxResponse updateXxx(UpdateXxxRequest request) {
        Assert.notNull(request, "请求参数不能为空");
        Assert.notNull(request.getId(), "主键不能为空");

        LambdaUpdateWrapper<XxxDO> wrapper = Wrappers.lambdaUpdate(XxxDO.class)
            .eq(XxxDO::getId, request.getId())
            .eq(XxxDO::getTenantId, getCurrentTenantId())
            .eq(XxxDO::getDelFlag, 0)
            .set(XxxDO::getName, request.getName())
            .set(XxxDO::getStatus, request.getStatus())
            .set(XxxDO::getUpdateUser, getCurrentUserId())
            .set(XxxDO::getUpdateTime, LocalDateTime.now());

        int rows = xxxMapper.update(null, wrapper);
        if (rows <= 0) {
            throw new UdpRuntimeException(ErrorCode.DATA_NOT_EXIST);
        }

        UdpLogger.info(MODEL_NAME, LOG_UPDATE, "id={}", request.getId());
        return new UpdateXxxResponse(request.getId());
    }

    @Override
    public PageResult<QueryXxxResponse> queryPageXxx(PageParam<QueryXxxRequest> page) {
        PageParam<QueryXxxRequest> safePage = Optional.ofNullable(page).orElseGet(PageParam::new);
        QueryXxxRequest query = Optional.ofNullable(safePage.getModel()).orElseGet(QueryXxxRequest::new);

        LambdaQueryWrapper<XxxDO> wrapper = Wrappers.lambdaQuery(XxxDO.class)
            .eq(XxxDO::getTenantId, getCurrentTenantId())
            .eq(XxxDO::getDelFlag, 0)
            .like(StringUtils.isNotBlank(query.getKeyword()), XxxDO::getName, query.getKeyword())
            .eq(query.getStatus() != null, XxxDO::getStatus, query.getStatus())
            .orderByDesc(XxxDO::getCreateTime);

        Page<XxxDO> result = xxxMapper.selectPage(toMybatisPage(safePage), wrapper);
        List<QueryXxxResponse> records = result.getRecords().stream()
            .map(this::toQueryResponse)
            .collect(Collectors.toList());

        return PageResult.<QueryXxxResponse>builder()
            .records(records)
            .total(result.getTotal())
            .current(result.getCurrent())
            .size(result.getSize())
            .build();
    }
}
```

`Assert`、`ErrorCode`、`PageResult.builder()`、`toMybatisPage`、`UdpLogger` 的具体 API 以现有同类模块为准；模板表达顺序、边界条件和租户/软删除约束。
