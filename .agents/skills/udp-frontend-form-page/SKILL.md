---
name: udp-frontend-form-page
description: Use for UDP admin create/edit forms, drawers, dialogs, validation, submit/reset flows, API integration, and list refresh behavior. Use also for Chinese prompts like 新增表单, 编辑表单, 抽屉表单, 弹窗表单.
---

# UDP Frontend Form Page

Use this skill for create/edit forms, form drawers, and modal dialogs in UDP admin.

Before implementation, read the relevant reference files listed below.

## Rules

- Prefer existing page-local form components.
- Preserve existing drawer/dialog behavior when refactoring.
- Align form fields with backend save/update request models.
- Required frontend validation should match backend validation and database required fields.
- Submit actions should call existing API wrappers and refresh the parent list after success.
- Keep form state reset predictable when opening for create vs edit.

## References

- Drawer form: `references/drawer-form.md`
- Modal form: `references/modal-form.md`
- Validation: `references/validation-patterns.md`
