import formCreate from '@form-create/element-ui';

/**
 * @type {typeof formCreate}
 */
const viewForm = formCreate;

/**
 * @type {ReturnType<typeof formCreate.factory>}
 */
const designerForm = formCreate.factory();

export default viewForm;

export {designerForm};
