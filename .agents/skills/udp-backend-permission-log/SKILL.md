---
name: udp-backend-permission-log
description: Use for UDP backend permissions and logs: AuthPermission, AuthMapper, permission keys, UdpLogger, operation constants, and audit messages. Use also for Chinese prompts like 后端权限, 按钮权限, 权限标识, 操作日志.
---

# UDP Backend Permission And Log

Use this skill when adding backend permissions or operation logging.

Before implementation, read the relevant reference files listed below.

## Permission Rules

- Use existing permission key style from nearby modules.
- Controller methods may use `@AuthPermission`.
- Bind mapper methods with `@AuthMapper` when data permission scanning requires it.
- Keep frontend button permission keys consistent with backend permission values.

## Logging Rules

- Prefer `UdpLogger`.
- Use Chinese module names, for example `角色管理`.
- Define operation constants in ServiceImpl.
- Log successful writes and important query/export operations.
- Use `key=value` style details where practical.

## References

- Auth permission: `references/auth-permission.md`
- Auth mapper: `references/auth-mapper.md`
- UdpLogger: `references/udp-logger.md`
- Operation log: `references/operation-log.md`
