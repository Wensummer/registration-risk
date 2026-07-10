<template>
  <div
    class="_fd-drag-tool"
    @click.stop="active"
    :class="[shouldApplyLayout ? layoutClass : '', { active: fcx.active === id, 'can-drag': permission.move !== false && !hiddenBtn }]"
  >
    <div class="_fd-drag-mask" v-if="mask"></div>
    <!-- 已移除左上角手柄图标，整个组件都可以拖拽 -->
    <div
      class="_fd-drag-r"
      v-if="btns !== false && !hiddenMenu && permission.dragMenu !== false"
    >
      <slot name="handle">
        <div
          class="_fd-drag-btn"
          v-if="
            permission.create !== false &&
            isCreate &&
            (btns === true || btns.indexOf('create') > -1)
          "
          @click.stop="$emit('create')"
        >
          <i class="fc-icon icon-add"></i>
        </div>
        <div
          class="_fd-drag-btn"
          v-if="
            permission.copy !== false &&
            !only &&
            (btns === true || btns.indexOf('copy') > -1)
          "
          @click.stop="$emit('copy')"
        >
          <i class="fc-icon icon-copy"></i>
        </div>
        <div
          class="_fd-drag-btn"
          v-if="
            permission.addChild !== false &&
            children &&
            (btns === true || btns.indexOf('addChild') > -1)
          "
          @click.stop="$emit('addChild')"
        >
          <i class="fc-icon icon-add-child"></i>
        </div>
        <div
          class="_fd-drag-btn _fd-drag-danger"
          v-if="
            permission.delete !== false &&
            (btns === true || btns.indexOf('delete') > -1)
          "
          @click.stop="$emit('delete')"
        >
          <i class="fc-icon icon-delete"></i>
        </div>
      </slot>
    </div>
    <slot name="default"></slot>
  </div>
</template>

<script>
import { defineComponent, nextTick } from 'vue';

const LAYOUT_CLASS_LIST = [
  '_fd-span-full',
  '_fd-span-threeQuarter',
  '_fd-span-twoThird',
  '_fd-span-half',
  '_fd-span-third',
  '_fd-span-quarter',
];

export default defineComponent({
  name: 'DragTool',
  emits: ['create', 'copy', 'addChild', 'delete', 'active', 'fc.el'],
  props: {
    dragBtn: Boolean,
    children: String,
    mask: Boolean,
    handleBtn: [Boolean, Array],
    formCreateInject: Object,
    unique: String,
    only: Boolean,
  },
  inject: {
    fcx: {
      default: null,
    },
    designer: {
      default: null,
    },
    dragTool: {
      default: null,
    },
  },
  provide() {
    return {
      dragTool: this,
    };
  },
  data() {
    return {
      parentLayoutEl: null,
    };
  },
  computed: {
    isCreate() {
      return this.dragTool ? !!this.dragTool.children : false;
    },
    btns() {
      if (Array.isArray(this.handleBtn)) {
        return this.handleBtn.length ? this.handleBtn : false;
      }
      return this.handleBtn !== false;
    },
    id() {
      return this.unique || this.formCreateInject.id;
    },
    hiddenMenu() {
      return this.designer.ctx.hiddenDragMenu;
    },
    hiddenBtn() {
      return this.designer.ctx.hiddenDragBtn;
    },
    rule() {
      return this.formCreateInject?.rule;
    },
    effectiveRule() {
      if (!this.rule) return null;
      if (Array.isArray(this.rule.children) && this.rule.children.length) {
        const firstChild = this.rule.children[0];
        if (firstChild && firstChild.col) {
          return firstChild;
        }
      }
      return this.rule;
    },
    permission() {
      if (!this.rule) {
        return {};
      } else {
        return this.designer.setupState.getPermission(this.rule);
      }
    },
    layoutSpan() {
      const spanMap = {
        full: 24,
        threeQuarter: 18,
        twoThird: 16,
        half: 12,
        third: 8,
        quarter: 6,
      };
      const span = this.effectiveRule?.col?.span ?? spanMap.full;
      const layoutMap = {
        24: 'full',
        18: 'threeQuarter',
        16: 'twoThird',
        12: 'half',
        8: 'third',
        6: 'quarter',
      };
      return layoutMap[span] || 'full';
    },
    layoutClass() {
      return `_fd-span-${this.layoutSpan}`;
    },
    shouldApplyLayout() {
      // tableFormColumn 需要跳过布局类，保持固定宽度 180px
      const skipTypes = ['tableFormColumn'];
      // 组件类型存储在 _config.name 中，而不是 rule.type
      const componentType = this.rule?._config?.name;
      const result = !(componentType && skipTypes.includes(componentType));
      console.log('[DragTool] shouldApplyLayout:', {
        componentType,
        skipTypes,
        result,
        this: this
      });
      return result;
    },
  },
  watch: {
    layoutClass() {
      this.applyLayoutClass();
    },
  },
  methods: {
    active() {
      if (this.fcx.active === this.id) return;
      this.fcx.active = this.id;
      this.$emit('active');
    },
    applyLayoutClass() {
      const componentType = this.rule?._config?.name;
      const target = this.parentLayoutEl || this.$el?.parentElement;
      if (!target) return;

      console.log('[DragTool] applyLayoutClass START:', {
        componentType,
        targetClassName: target.className,
        targetTagName: target.tagName,
        layoutClass: this.layoutClass,
        shouldApplyLayout: this.shouldApplyLayout
      });

      // 移除所有布局类
      for (const cls of LAYOUT_CLASS_LIST) {
        target.classList.remove(cls);
      }

      // tableForm 和 tableFormColumn 等特殊容器组件不需要应用布局类
      if (!this.shouldApplyLayout) {
        console.log('[DragTool] applyLayoutClass SKIP:', componentType);
        return;
      }

      // 正常应用布局类
      const cls = this.layoutClass;
      if (cls) {
        target.classList.add(cls);
        console.log('[DragTool] applyLayoutClass ADD:', {
          componentType,
          addedClass: cls,
          resultClassName: target.className
        });
      }
    },
  },
  mounted() {
    this.parentLayoutEl = this.$el?.parentElement || null;
    nextTick(() => {
      this.applyLayoutClass();
    });
    this.$emit('fc.el', this);
  },
  updated() {
    this.applyLayoutClass();
  },
  beforeUnmount() {
    if (this.parentLayoutEl) {
      for (const cls of LAYOUT_CLASS_LIST) {
        this.parentLayoutEl.classList.remove(cls);
      }
    }
  },
});
</script>

<style>
._fd-drag-tool {
  position: relative;
  z-index: 0;
  box-sizing: border-box;
  display: block;
  min-height: 20px;
  padding: 2px;
  overflow: hidden;
  word-break: break-all;
  word-wrap: break-word;
  outline: 1px dashed var(--fc-tool-border-color);

  /* 宽度变化动画 */
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1), max-width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* 拖拽时禁用动画以保证性能 */
._fd-drag-tool.ghost,
._fd-drag-tool.sortable-ghost {
  transition: none !important;
}

._fd-drag-tool ._fd-drag-tool {
  height: calc(100% - 6px);
  margin: 3px;
}

._fd-drag-tool + ._fd-drag-tool {
  margin-top: 5px;
}

._fd-drag-tool.active {
  outline: 1px solid #2e73ff;
}

._fd-drag-tool.active > div > ._fd-drag-btn {
  display: flex;
}

._fd-drag-tool:not(.active):hover > div > ._fd-drag-btn {
  display: flex !important;
  opacity: 0.7;
}

._fd-drag-tool._fd-drop-hover ._fd-drag-box {
  padding-top: 15px !important;
  padding-bottom: 15px !important;
}

._fd-drag-tool ._fd-drag-btn {
  display: none;
}

._fd-drag-r {
  position: absolute;
  top: calc(100% - 20px);
  right: 2px;
  z-index: 1904;
}

._fd-drag-l {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1904;
}

._fd-drag-btn {
  float: left;
  justify-content: center;
  width: 18px;
  height: 18px;
  padding-bottom: 1px;
  line-height: 20px;
  color: #fff;
  text-align: center;
  cursor: pointer;
  background-color: #2e73ff;
}

._fd-drag-btn + ._fd-drag-btn {
  margin-left: 2px;
}

._fd-drag-danger {
  background-color: #ff2e2e;
}

._fd-drag-btn i {
  font-size: 14px;
}

._fd-drag-mask {
  position: absolute;
  inset: 0;
  z-index: 1900;
}

._fd-drag-tool:hover {
  z-index: 1;
  outline-style: solid;
  outline-color: rgb(46 115 255 / 50%);
}

/* 可拖拽组件的悬浮样式 */
._fd-drag-tool.can-drag {
  cursor: move;
  transition: all 0.2s ease;
}

._fd-drag-tool.can-drag:hover {
  outline-width: 2px;
  outline-color: rgb(46 115 255 / 80%);
  background-color: rgb(46 115 255 / 3%);
  box-shadow: 0 2px 8px rgb(46 115 255 / 15%);
}

._fd-drag-tool.can-drag.active:hover {
  outline-width: 2px;
  outline-color: #2e73ff;
  background-color: rgb(46 115 255 / 5%);
  box-shadow: 0 2px 12px rgb(46 115 255 / 20%);
}

._fd-drag-tool:has(
    ._fd-drag-tool:not(.active):hover,
    ._fd-drag-tool.active:hover
  )
  > div
  > ._fd-drag-btn {
  display: none !important;
}
</style>
