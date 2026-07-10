import uniqueId from '@form-create/utils/lib/unique';
import {
    getInjectArg,
    localeProps,
    makePersonOptionsRule,
    makeTreeOptions,
} from '../../utils/index';

const label = '人员列表';
const name = 'personList';

export default {
    menu: 'main',
    // 使用已有的选择器图标，确保左侧列表显示正常
    icon: 'icon-select',
    label,
    name,
    input: true,
    event: ['change', 'visibleChange', 'removeTag', 'clear', 'blur', 'focus'],
    validate: ['string', 'number', 'array'],
    // 修复：确保从 JSON 加载时能正确识别为 personList 组件
    loadRule(rule) {
        // 确保 _fc_drag_tag 被正确设置为 personList
        // 这样即使从 JSON 加载时也能找到正确的配置
        rule._fc_drag_tag = 'personList';
    },
    rule({t}) {
        return {
            // 使用自定义 PersonSelector 组件，支持头像+姓名显示
            type: 'fc-person-selector',
            field: uniqueId(),
            title: t('com.personList.name') || label,
            info: '',
            $required: false,
            props: {
                placeholder: '请选择人员',
                showAvatar: true,  // 默认显示头像
                showName: true,    // 默认显示姓名
                departmentConfig: null,  // 部门配置（通过 PersonDepartmentConfig 组件设置）
                // 关键：options 必须在 props 里面，才能作为 prop 传递给自定义组件
                options: makeTreeOptions(t('props.option'), { label: 'label', value: 'value' }, 1),
            },
        };
    },
    watch: {
        multiple({ rule }) {
            rule.key = uniqueId();
        },
    },
    props(_, { t }) {
        return localeProps(t, name + '.props', [
            // ========== 数据配置 ==========
            // 关键：使用 'props.options' 而不是 'options'，匹配 rule() 中的路径
            makePersonOptionsRule(t, 'props.options'),

            // ========== 选择配置 ==========
            { type: 'switch', field: 'multiple' },
            { type: 'inputNumber', field: 'multipleLimit', props: { min: 0 } },
            { type: 'switch', field: 'collapseTags' },

            // ========== 基础配置 ==========
            { type: 'input', field: 'placeholder' },
            { type: 'switch', field: 'disabled' },
            { type: 'switch', field: 'clearable' },

            // ========== 搜索配置 ==========
            { type: 'switch', field: 'filterable' },
            { type: 'switch', field: 'defaultFirstOption' },

            // ========== 人员样式 ==========
            { type: 'switch', field: 'showAvatar', value: true },
            { type: 'switch', field: 'showName', value: true },
        ]);
    },
};

