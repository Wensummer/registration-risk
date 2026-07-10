export default function validate({ t }) {
  return [
    {
      type: 'Required',
      field: '$required',
      title: t('validate.required'),
      wrap: {
        labelPosition: 'left', // 或 'top', 'right'
      },
    },
    {
      type: 'validate',
      field: 'validate',
      title: t('validate.rule'),
      value: [],
      wrap: {
        labelPosition: 'top', // 或 'top', 'right'
      },
    },
  ];
}
