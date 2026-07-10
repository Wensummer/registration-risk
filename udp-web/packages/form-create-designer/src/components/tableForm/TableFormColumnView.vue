<template>
    <div class="_fd-tf-col" :style="colStyle">
        <div class="_fd-tf-title" :style="{textAlign: align || 'center'}">
            <span v-if="required" class="_fd-tf-required">*</span>{{ label || '' }}
        </div>
        <div class="_fd-tf-con">
            <slot></slot>
        </div>
    </div>
</template>

<script>
import is from '@form-create/utils/lib/type';
import {defineComponent} from 'vue';

export default defineComponent({
    name: 'TableFormColumnView',
    props: {
        label: String,
        align: String,
        width: [Number, String],
        color: String,
        required: Boolean,
    },
    computed: {
        colStyle() {
            const w = this.width;
            let width
            if (is.Number(w)) {
                width = `${w}px`
            } else if (!w || w === 'auto') {
                width = '180px'
            } else {
                width = w
            }
            const style = {width};
            if (this.color) {
                style.color = this.color;
            }
            return style;
        }
    },
    data() {
        return {};
    }
});
</script>

<style>

._fd-tf-col ._fd-tf-con .el-form-item {
    margin-bottom: 1px !important;
}

._fd-tf-col {
    display: flex;
    flex-shrink: 0;
    flex-flow: column wrap;
    width: 180px;
}

._fd-tf-con .el-form-item__label, ._fd-tf-con .van-field__label {
    display: none !important;
}

._fd-tf-con {
    display: flex;
    flex: 1;
    width: 100%;
}

._fd-tf-con .el-form-item__content {
    display: flex;
    width: 100% !important;
    margin-left: 0 !important;
}


._fd-tf-title {
    box-sizing: border-box;
    height: 40px;
    padding: 0 5px;
    margin-bottom: 0;
    border-bottom: 1px solid #ebeef5;
}

._fd-tf-required {
    margin-right: 4px;
    color: #f56c6c;
}

._fd-tf-con ._fc-l-item {
    display: flex;
    flex-shrink: 0;
    width: 100%;
    margin-top: 4px;
}

._fd-tf-con ._fc-l-item > * {
    display: none !important;
}

._fd-tf-con .el-input-number, ._fd-tf-con .el-select, ._fd-tf-con .el-slider, ._fd-tf-con .el-cascader, ._fd-tf-con .el-date-editor {
    width: 100%;
}

._fd-tf-col:has(._fd-tf-col) {
    width: auto !important;
}
</style>
