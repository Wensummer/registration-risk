# 完整功能实施顺序

完整管理功能推荐顺序：

1. 确认业务对象、字段、数据库类型、deploy 版本。
2. 读取同类模块，后台管理优先参考角色管理。
3. 生成 `deploy/{dbType}/{version}` SQL。
4. 生成后端 DO 和 Mapper。
5. 生成 Request、Response、FeignClient。
6. 生成 Controller、Service、ServiceImpl 和 CRUD 逻辑。
7. 补权限注解、Mapper 授权绑定和 `UdpLogger`。
8. 按需补 Excel 导出。
9. 生成前端 API wrapper、列表页、表单页、详情页、路由菜单、按钮权限。
10. 检查数据库、后端、前端契约一致性。
11. 整理生成文件、契约检查结果和需要人工确认的事项。
