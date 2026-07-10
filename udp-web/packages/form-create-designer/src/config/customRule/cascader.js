import uniqueId from '@form-create/utils/lib/unique';
import {
  localeOptions,
  localeProps,
  makeTreeOptions,
  makeTreeOptionsRule,
} from '../../utils/index';

const label = '级联选择器';
const name = 'cascader';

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
      type: name,
      field: uniqueId(),
      title: t('com.cascader.name'),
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
                warning: t('com.cascader.emitPathName'),
              },
              {
                type: 'input',
                field: 'value',
                value: 'value',
                warning: t('com.cascader.valueName'),
              },
              {
                type: 'input',
                field: 'label',
                value: 'label',
                warning: t('com.cascader.labelName'),
              },
              {
                type: 'input',
                field: 'children',
                value: 'children',
                warning: t('com.cascader.childrenName'),
              },
              {
                type: 'input',
                field: 'disabled',
                value: 'disabled',
                warning: t('com.cascader.disabledName'),
              },
              {
                type: 'input',
                field: 'leaf',
                warning: t('com.cascader.leafName'),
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
          type: 'input',
          field: 'separator',
        },
        {
          type: 'switch',
          field: 'filterable',
        },
      ],
    ]);
  },
};
