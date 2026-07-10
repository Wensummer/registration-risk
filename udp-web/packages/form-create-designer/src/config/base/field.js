export default function field({ t }) {
  return [
    {
      type: 'FieldInput',
      field: 'field',
      value: '',
      title: t('form.field'),
      warning: t('warning.field'),
      props: {
        maxlength: 50,
      },
    },
    {
      type: 'input',
      field: 'title',
      value: '',
      title: t('form.title'),
      props: {
        maxlength: 100,
      },
    },
    {
      type: 'input',
      field: 'info',
      value: '',
      title: t('form.info'),
      props: {
        maxlength: 100,
      },
    },
    {
      type: 'SizeInput',
      field: 'formCreateWrap>labelWidth',
      value: '',
      title: t('form.labelWidth'),
    },
    {
      type: 'Struct',
      field: '_control',
      name: 'control',
      value: [],
      title: t('form.control'),
      warning: t('form.controlDocument', {
        doc:
          '<a target="_blank" href="https://view.form-create.com/control" style="color: inherit;text-decoration: underline;">' +
          t('form.document') +
          '</a>',
      }),

      props: {
        defaultValue: [],
        validate(val) {
          if (!Array.isArray(val)) return false;
          if (!val.length) return true;
          return !val.some(({ rule }) => {
            return !Array.isArray(rule);
          });
        },
      },
    },
  ];
}
