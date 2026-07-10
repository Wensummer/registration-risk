export type IconType =
  'add' | 'edit' | 'delete' | 'view' | 'page' | 'export' | 'import' | 'search' |
  'refresh' | 'download' | 'upload' | 'setting' | 'list' | 'back' | 'link' | 'unlink' |
  'send' | 'copy';

export const ICON_TYPE_MAP: Record<IconType, string> = {
  add: 'hx-line-built-in:add-line',
  edit: 'hx-line-built-in:edit-line',
  view: 'hx-line-built-in:eye-line',
  page: 'hx-line-built-in:file-text-line',
  setting: 'hx-line-built-in:settings-4-line',
  import: 'hx-line-built-in:login-box-line',
  export: 'hx-line-built-in:logout-box-r-line',
  search: 'hx-line-built-in:search-line',
  refresh: 'hx-line-built-in:refresh-line',
  download: 'hx-line-built-in:download-2-line',
  upload: 'hx-line-built-in:upload-2-line',
  delete: 'hx-line-built-in:delete-bin-6-line',
  list: 'hx-line-built-in:list-unordered',
  back: 'hx-line-built-in:arrow-left-line',
  link: 'hx-line-built-in:link',
  unlink: 'hx-line-built-in:link-unlink',
  send: 'hx-line-built-in:send-plane-line',
  copy: 'hx-line-built-in:file-copy-2-line',
}
