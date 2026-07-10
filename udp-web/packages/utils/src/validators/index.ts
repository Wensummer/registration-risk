/**
 * 通用校验规则
 * 包含ID类、名称类、排序类三种校验
 */

// ID类校验
export {
  ID_REGEX,
  ID_MAX_LENGTH,
  isValidId,
  createIdRule,
} from './id-validator';

// 名称类校验
export {
  NAME_REGEX,
  NAME_MAX_LENGTH,
  isValidName,
  createNameRule,
} from './name-validator';

// 排序类校验
export {
  SORT_MIN,
  SORT_MAX,
  isValidSort,
  createSortRule,
} from './sort-validator';

