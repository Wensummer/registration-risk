<template>
  <div class="_fd-required">
    <el-switch v-model="required"></el-switch>
    <div v-if="required" class="_fd-required-msg">
      <div class="_fd-required-msg-title">输入提示语</div>
      <LanguageInput
        v-model="requiredMsg"
        :placeholder="t('validate.requiredPlaceholder')"
      ></LanguageInput>
    </div>
  </div>
</template>

<script>
import is from "@form-create/utils/lib/type";
import { defineComponent } from "vue";
import LanguageInput from "./language/LanguageInput.vue";

export default defineComponent({
  name: "Required",
  components: { LanguageInput },
  emits: ["update:modelValue"],
  props: {
    modelValue: {},
  },
  inject: ["designer"],
  watch: {
    required() {
      this.update();
    },
    requiredMsg() {
      this.update();
    },
    modelValue(n) {
      const flag = is.String(n);
      if (n === undefined) {
        this.required = false
      } else if (flag) {
        this.required = true
      } else {
        this.required = !!n
      }
      this.requiredMsg = flag ? n : "";
    },
  },
  computed: {
    t() {
      return this.designer.setupState.t;
    },
  },
  data() {
    const flag = is.String(this.modelValue);
    if (this.modelValue === undefined) {
      this.requiredVal = false
    } else if (flag) {
      this.requiredVal = true
    } else {
      this.requiredVal = !!this.modelValue
    }
    return {
      required: this.requiredVal,
      requiredMsg: flag ? this.modelValue : "",
    };
  },
  methods: {
    update() {
      let val;
      if (this.required === false) {
        val = false;
      } else {
        val = this.requiredMsg || true;
      }
      this.$emit("update:modelValue", val);
    },
  },
});
</script>

<style>
._fd-required {
  /* display: flex; */

  /* align-items: center; */

  /* flex-direction: column; */
  width: 100%;
}

._fd-required .el-input {
  margin-left: 15px;
}

._fd-required .el-switch {
  height: 28px;
}

._fd-required-msg {
  position: relative;
  left: -125px;
  display: flex;
  align-items: center;
  width: 275px;
  margin-top: 5px;
}

._fd-required-msg-title {
  width: 125px;
  margin-right: 40px;
}
</style>
