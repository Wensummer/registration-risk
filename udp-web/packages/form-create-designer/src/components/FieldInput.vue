<template>
    <div class="_fd-field-input">
        <i class="fc-icon icon-group" @click.stop="copy"></i>
        <el-input
            v-model="value"
            :readonly="fieldReadonly || disabled"
            :disabled="fieldReadonly || disabled"
            :maxlength="maxlength"
            @focus="onFocus"
            @blur="onInput"
        >
            <template #append v-if="!fieldReadonly">
                <i class="fc-icon icon-auto" @click="makeField"></i>
            </template>
        </el-input>
    </div>
</template>

<script>
import {defineComponent} from 'vue';
import uniqueId from '@form-create/utils/lib/unique';
import errorMessage from '../utils/message';
import {copyTextToClipboard} from '../utils/index';
import is from '@form-create/utils/lib/type';
import {checkFieldName} from '@/api/formColumn.js';

export default defineComponent({
    name: 'FieldInput',
    inject: ['designer'],
    emits: ['update:modelValue'],
    props: {
        modelValue: String,
        disabled: Boolean,
        maxlength: {
            type: Number,
            default: undefined,
        },
    },
    computed: {
        fieldReadonly() {
            return this.designer.setupState.fieldReadonly;
        },
        activeRule() {
            return this.designer.setupState.activeRule;
        },
        t() {
            return this.designer.setupState.t;
        },
        formId() {
            return this.designer.setupState.getConfig('formId');
        }
    },
    data() {
        return {
            value: this.modelValue || '',
            oldValue: '',
            checking: false,
            initialField: '', // 进入编辑时的原始字段值，用于后端校验排除当前记录
        }
    },
    mounted() {
        // 组件挂载时记录原始字段值，之后不再更新
        if (this.modelValue) {
            this.initialField = this.modelValue;
        }
    },
    watch: {
        modelValue(n) {
            this.value = n;
        }
    },
    methods: {
        copy() {
            copyTextToClipboard(this.modelValue);
        },
        getSubChildren() {
            let subChildren = this.designer.setupState.getSubFormChildren(this.activeRule) || [];
            subChildren = is.trueArray(subChildren) ? subChildren : this.designer.setupState.children;
            return subChildren;
        },
        getSubFieldChildren() {
            const subChildren = this.getSubChildren();
            const list = [];
            const getRule = (children) => {
                children && children.forEach(rule => {
                    if (rule && rule._fc_drag_tag && rule.field) {
                        list.push({...rule, children: []});
                    } else if (rule && rule.children) {
                        getRule(rule.children);
                    }
                });
                return list;
            }
            return getRule(subChildren);
        },
        checkValue() {
            const oldField = this.oldValue;
            let field = (this.value || '').replace(/[\s　]/g, '').toLowerCase();
            if (!field) {
                errorMessage(this.t('computed.fieldEmpty'));
                return oldField;
            } else if (!/^[a-zA-Z]/.test(field)) {
                errorMessage(this.t('computed.fieldChar'));
                return oldField;
            } else if (oldField.toLowerCase() !== field) {
                const flag = field.indexOf('.') > -1;
                if (flag) {
                    field = field.replaceAll('.', '_');
                }
                if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(field)) {
                    errorMessage(this.t('computed.fieldFormat'));
                    return oldField;
                }
                if (this.getSubFieldChildren().filter(v => v.field.toLowerCase() === field).length > 0) {
                    errorMessage(this.t('computed.fieldExist'));
                    return oldField;
                }
                if (flag) {
                    return field;
                }
            }
            this.oldValue = '';
            return field;
        },
        onFocus() {
            this.oldValue = this.value;
            // 每次聚焦时都更新 originalField 为当前值
            // 这样在用户修改后，originalField 存储的是修改前的值
            if (this.value) {
                this.activeRule.originalField = this.value;
            }
        },
        makeField() {
            this.oldValue = this.value;
            this.value = uniqueId().toLowerCase();
            this.onInput();
        },
        async validateFieldWithBackend() {
            if (!this.formId) return true;

            this.checking = true;
            try {
                const res = await checkFieldName({
                    formId: this.formId,
                    field: this.value,
                    initialField: this.initialField // 传入原始字段值，让后端排除当前记录
                });
                if (res?.data?.code !== 0) {
                    errorMessage(res?.data?.msg || '字段ID已存在，请修改！');
                    this.value = this.modelValue;
                    return false;
                }
            } catch (error) {
                console.error('校验字段名失败:', error);
                return false;
            } finally {
                this.checking = false;
            }
            return true;
        },
        emitFieldChange() {
            // 确保 originalField 存在（作为后备，正常情况在 onFocus 中已设置）
            // 注意：这里不能用 this.oldValue，因为它在 onInput() 中已被更新为新值
            if (!this.activeRule.originalField) {
                this.activeRule.originalField = this.modelValue;
            }
            this.designer.emit('changeField', {
                field: this.value,
                originalField: this.activeRule.originalField,
                rule: this.activeRule
            });
            this.$emit('update:modelValue', this.value);
        },
        async onInput() {
            // blur 时统一转小写，确保在 early return 之前生效
            this.value = (this.value || '').toLowerCase();
            if (this.value === this.modelValue) return;

            this.value = this.checkValue();
            this.oldValue = this.value;

            if (this.value === this.modelValue) return;

            // 创建验证 Promise 并注册到 designer，让保存操作可以等待验证完成
            const validationPromise = this.validateFieldWithBackend();

            // 将验证 Promise 注册到 designer，让 handleSave 可以等待
            if (this.designer.setupState.addPendingValidation) {
                this.designer.setupState.addPendingValidation(validationPromise);
            }

            const valid = await validationPromise;
            if (!valid) return;

            this.emitFieldChange();
        },
    },
});
</script>

<style>
._fd-field-input {
    width: 100%;
}

._fd-field-input > .fc-icon {
    position: absolute;
    top: 1px;
    right: 28px;
    z-index: 3;
    width: 24px;
    height: 24px;
    color: #a8abb2;
    text-align: center;
    cursor: pointer;
}

._fd-field-input > .fc-icon:hover {
    color: #2E73FF;
}

._fd-field-input .el-input-group__append {
    width: 25px;
    padding: 0;
    margin: 0;
    color: #606266;
    cursor: pointer;
}
</style>
