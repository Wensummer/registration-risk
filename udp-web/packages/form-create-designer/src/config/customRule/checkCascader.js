import uniqueId from '@form-create/utils/lib/unique';
import {
  localeOptions,
  localeProps,
  makeTreeOptions,
  makeTreeOptionsRule,
} from '../../utils/index';

const label = '级联多选';
const name = 'checkCascader';

export default {
  menu: 'main',
  icon: 'icon-cascader',
  label,
  name,
  input: true,
  event: [
    'change',
    'expandChange',
    'blur',
    'focus',
    'visibleChange',
    'removeTag',
  ],
  validate: ['string', 'number', 'array'],
  rule({ t }) {
    return {
      type: 'cascader',
      field: uniqueId(),
      title: t('com.checkCascader.name'),
      info: '',
      effect: {
        fetch: '',
      },
      $required: false,
      props: {
        options: makeTreeOptions(
          t('props.option'),
          { label: 'label', value: 'value' },
          3,
        ),
        props: {
          multiple: true,
        },
      },
    };
  },
  props(_, { t }) {
    return localeProps(t, name + '.props', [
      makeTreeOptionsRule(t, 'props.options'),
      ...[
        {
          type: 'switch',
          field: 'disabled',
        },
        {
          type: 'switch',
          field: 'clearable',
        },
        {
          type: 'input',
          field: 'placeholder',
        },
        {
          type: 'Object',
          field: 'props',
          wrap: {
            labelPosition: 'top', // 或 'top', 'right'
          },
          props: {
            rule: localeProps(t, name + '.propsOpt', [
              {
                type: 'select',
                field: 'expandTrigger',
                options: localeOptions(t, [
                  { label: 'click', value: 'click' },
                  {
                    label: 'hover',
                    value: 'hover',
                  },
                ]),
              },
              {
                type: 'switch',
                field: 'checkStrictly',
              },
              {
                type: 'switch',
                field: 'emitPath',
                value: true,
                warning: t('com.checkCascader.emitPathName'),
              },
              {
                type: 'input',
                field: 'value',
                value: 'value',
                warning: t('com.checkCascader.valueName'),
              },
              {
                type: 'input',
                field: 'label',
                value: 'label',
                warning: t('com.checkCascader.labelName'),
              },
              {
                type: 'input',
                field: 'children',
                value: 'children',
                warning: t('com.checkCascader.childrenName'),
              },
              {
                type: 'input',
                field: 'disabled',
                value: 'disabled',
                warning: t('com.checkCascader.disabledName'),
              },
              {
                type: 'input',
                field: 'leaf',
                warning: t('com.checkCascader.leafName'),
              },
            ]),
          },
        },
        {
          type: 'switch',
          field: 'showAllLevels',
          value: true,
        },
        {
          type: 'switch',
          field: 'collapseTags',
        },
        {
          type: 'switch',
          field: 'collapseTagsTooltip',
        },
        {
          type: 'input',
          field: 'separator',
        },
        {
          type: 'switch',
          field: 'filterable',
        },
        {
          type: 'select',
          field: 'tagType',
          options: [
            { label: 'success', value: 'success' },
            { label: 'info', value: 'info' },
            { label: 'warning', value: 'warning' },
            { label: 'danger', value: 'danger' },
          ],
        },
      ],
    ]);
  },
};
