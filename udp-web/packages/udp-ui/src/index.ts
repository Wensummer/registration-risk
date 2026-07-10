// UDP Element UI
// 基于 Element Plus 的 UDP UI 组件库
// ==================== 组件 ====================
export * from './components';
export {
  // Basic components
  UdpButton,
  UdpButtonGroup,
  UdpInput,
  UdpSelect,
  UdpText,
  UdpIcon,
  UdpLink,
  UdpDivider,
  UdpScrollbar,
  // Form components
  UdpForm,
  UdpFormItem,
  UdpCheckbox,
  UdpCheckboxButton,
  UdpCheckboxGroup,
  UdpRadio,
  UdpRadioButton,
  UdpRadioGroup,
  UdpSwitch,
  UdpInputNumber,
  UdpDatePicker,
  UdpTimePicker,
  UdpSlider,
  UdpRate,
  UdpTransfer,
  UdpInputTag,
  UdpCascader,
  UdpMention,
  UdpTreeSelect,
  UdpTimeSelect,
  // Data components
  UdpTable,
  UdpTableColumn,
  UdpCard,
  UdpTag,
  UdpBadge,
  UdpEmpty,
  UdpSpin,
  UdpPagination,
  UdpProgress,
  UdpAvatar,
  UdpTree,
  UdpTimeline,
  UdpDescriptions,
  UdpDescriptionsItem,
  UdpStatistic,
  UdpResult,
  UdpSkeleton,
  UdpCollapse,
  UdpCollapseItem,
  UdpCarousel,
  UdpCarouselItem,
  UdpImage,
  UdpCalendar,
  // Feedback components
  UdpAlert,
  UdpDialog,
  UdpDrawer,
  UdpMessage,
  UdpMessageBox,
  UdpNotification,
  UdpPopconfirm,
  UdpTooltip,
  // Navigation components
  UdpMenu,
  UdpMenuItem,
  UdpSubMenu,
  UdpTabs,
  UdpTabPane,
  UdpBreadcrumb,
  UdpBreadcrumbItem,
  UdpDropdown,
  UdpDropdownItem,
  UdpDropdownMenu,
  UdpSteps,
  UdpStep,
  UdpPageHeader,
  UdpWatermark,
  UdpAnchor,
  UdpAffix,
} from './components';

// ==================== Composables ====================
export * from './composables';
export { useElementTheme, useDarkMode } from './composables';

// ==================== Types ====================
export * from './types';

// ==================== Vue 插件 ====================
import type { App } from 'vue';

// 导入所有组件
import {UdpButton} from './components/basic/button';
import {UdpButtonGroup} from './components/basic/button-group';
import {UdpText} from './components/basic/typography';
import { UdpIcon } from './components/basic/icon';
import {UdpLink} from './components/basic/link';
import {UdpDivider} from './components/basic/divider';
import {UdpScrollbar} from './components/basic/scrollbar';
import UdpForm, { UdpFormItem } from './components/form';
import {UdpInput} from './components/form/input';
import {UdpSelect} from './components/form/select';
import {UdpCheckbox, UdpCheckboxButton, UdpCheckboxGroup} from './components/form/checkbox';
import {UdpRadio, UdpRadioGroup, UdpRadioButton} from './components/form/radio';
import {UdpSwitch} from './components/form/switch';
import { UdpUpload, UdpFilePreview, useUpload } from './components/upload';
import {UdpInputNumber} from './components/form/input-number';
import {UdpDatePicker} from './components/form/date-picker';
import {UdpTimePicker} from './components/form/time-picker';
import {UdpTimeSelect} from './components/form/time-select';
import {UdpSlider} from './components/form/slider';
import {UdpRate} from './components/form/rate';
import {UdpTransfer} from './components/form/transfer';
import { UdpInputTag } from './components/form/input-tag';
import {UdpCascader} from './components/form/cascader';
import {UdpMention} from './components/form/mention';
import {UdpTreeSelect} from './components/form/tree-select';
import {UdpTable, UdpTableColumn} from './components/data/table';
import {UdpCard} from './components/data/card';
import {UdpTag} from './components/data/tag';
import {UdpBadge} from './components/data/badge';
import {UdpEmpty} from './components/data/empty';
import {UdpSpin} from './components/data/spin';
import {UdpPagination} from './components/data/pagination';
import {UdpProgress} from './components/data/progress';
import {UdpAvatar} from './components/data/avatar';
import {UdpTree} from './components/data/tree';
import {UdpTimeline} from './components/data/timeline';
import { UdpDescriptions, UdpDescriptionsItem } from './components/data/descriptions';
import {UdpStatistic} from './components/data/statistic';
import {UdpResult} from './components/data/result';
import { UdpSkeleton } from './components/data/skeleton';
import { UdpCollapse, UdpCollapseItem } from './components/data/collapse';
import { UdpCarousel, UdpCarouselItem } from './components/data/carousel';
import {UdpImage} from './components/data/image';
import {UdpCalendar} from './components/data/calendar';
import {UdpAlert} from './components/feedback/alert';
import {UdpDialog} from './components/feedback/dialog';
import {UdpDrawer} from './components/feedback/drawer';
import { UdpMessage } from './components/feedback/message';
import { UdpMessageBox } from './components/feedback/message-box';
import { UdpNotification } from './components/feedback/notification';
import { UdpPopconfirm } from './components/feedback/popconfirm';
import { UdpTooltip } from './components/feedback/tooltip';
import {UdpMenu, UdpMenuItem, UdpSubMenu} from './components/navigation/menu';
import {UdpTabs, UdpTabPane} from './components/navigation/tabs';
import {UdpBreadcrumb, UdpBreadcrumbItem} from './components/navigation/breadcrumb';
import {UdpDropdown, UdpDropdownItem, UdpDropdownMenu} from './components/navigation/dropdown';
import {UdpSteps, UdpStep} from './components/navigation/steps';
import { UdpPageHeader } from './components/navigation/page-header';
import {UdpAnchor} from './components/navigation/anchor';
import {UdpAffix} from './components/navigation/affix';
import {UdpWatermark} from './components/other/watermark';

// 组件映射
const components = {
  UdpButton,
  UdpButtonGroup,
  UdpInput,
  UdpSelect,
  UdpText,
  UdpIcon,
  UdpLink,
  UdpDivider,
  UdpScrollbar,
  UdpForm,
  UdpCheckbox,
  UdpCheckboxButton,
  UdpCheckboxGroup,
  UdpRadio,
  UdpUpload,
  UdpSwitch,
  UdpInputNumber,
  UdpDatePicker,
  UdpTimePicker,
  UdpTimeSelect,
  UdpSlider,
  UdpRate,
  UdpTransfer,
  UdpInputTag,
  UdpCascader,
  UdpMention,
  UdpTreeSelect,
  UdpTable,
  UdpTableColumn,
  UdpCard,
  UdpTag,
  UdpBadge,
  UdpEmpty,
  UdpSpin,
  UdpPagination,
  UdpProgress,
  UdpAvatar,
  UdpTree,
  UdpTimeline,
  UdpDescriptions,
  UdpStatistic,
  UdpResult,
  UdpSkeleton,
  UdpCollapse,
  UdpCarousel,
  UdpImage,
  UdpCalendar,
  UdpAlert,
  UdpDialog,
  UdpDrawer,
  UdpMessageBox,
  UdpMenu,
  UdpTabs,
  UdpBreadcrumb,
  UdpDropdown,
  UdpSteps,
  UdpPageHeader,
  UdpWatermark,
  UdpAnchor,
  UdpAffix,
};

/**
 * UDP Element UI 插件
 */
const install = (app: App) => {
  // 注册所有组件
  Object.keys(components).forEach((key) => {
    const component = (components as Record<string, any>)[key];
    if (component.default) {
      app.component(component.default.name || key, component.default);
    }
  });
};

// 默认导出插件
export default {
  install,
};

// 单独导出所有组件
export {
  UdpButton as Button,
  UdpButtonGroup as ButtonGroup,
  UdpInput as Input,
  UdpSelect as Select,
  UdpText as Typography,
  UdpIcon as Icon,
  UdpLink as Link,
  UdpDivider as Divider,
  UdpScrollbar as Scrollbar,
  UdpForm as Form,
  UdpFormItem as FormItem,
  UdpCheckbox as Checkbox,
  UdpCheckboxButton as CheckboxButton,
  UdpCheckboxGroup as CheckboxGroup,
  UdpRadio as Radio,
  UdpRadioGroup as RadioGroup,
  UdpRadioButton as RadioButton,
  UdpUpload as Upload,
  UdpFilePreview as FilePreview,
  UdpSwitch as Switch,
  UdpInputNumber as InputNumber,
  UdpDatePicker as DatePicker,
  UdpTimePicker as TimePicker,
  UdpTimeSelect as TimeSelect,
  UdpSlider as Slider,
  UdpRate as Rate,
  UdpTransfer as Transfer,
  UdpInputTag as InputTag,
  UdpCascader as Cascader,
  UdpMention as Mention,
  UdpTreeSelect as TreeSelect,
  UdpTable as Table,
  UdpTableColumn as TableColumn,
  UdpCard as Card,
  UdpTag as Tag,
  UdpBadge as Badge,
  UdpEmpty as Empty,
  UdpSpin as Spin,
  UdpPagination as Pagination,
  UdpProgress as Progress,
  UdpAvatar as Avatar,
  UdpTree as Tree,
  UdpTimeline as Timeline,
  UdpDescriptions as Descriptions,
  UdpDescriptionsItem as DescriptionsItem,
  UdpStatistic as Statistic,
  UdpResult as Result,
  UdpSkeleton as Skeleton,
  UdpCollapse as Collapse,
  UdpCollapseItem as CollapseItem,
  UdpCarousel as Carousel,
  UdpCarouselItem as CarouselItem,
  UdpImage as Image,
  UdpCalendar as Calendar,
  UdpAlert as Alert,
  UdpDialog as Dialog,
  UdpDrawer as Drawer,
  UdpMessage as Message,
  UdpMessageBox as MessageBox,
  UdpNotification as Notification,
  UdpPopconfirm as Popconfirm,
  UdpTooltip as Tooltip,
  UdpMenu as Menu,
  UdpMenuItem as MenuItem,
  UdpSubMenu as SubMenu,
  UdpTabs as Tabs,
  UdpTabPane as TabPane,
  UdpBreadcrumb as Breadcrumb,
  UdpBreadcrumbItem as BreadcrumbItem,
  UdpDropdown as Dropdown,
  UdpDropdownItem as DropdownItem,
  UdpDropdownMenu as DropdownMenu,
  UdpSteps as Steps,
  UdpStep as Step,
  UdpPageHeader as PageHeader,
  UdpWatermark as Watermark,
  UdpAnchor as Anchor,
  UdpAffix as Affix,
};
