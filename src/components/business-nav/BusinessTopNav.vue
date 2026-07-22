<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

defineOptions({ name: 'BusinessTopNav' });

const route = useRoute();
const router = useRouter();

const businessNavItems = [
  { icon: '▣', label: '监管总览', path: '/overview' },
  { icon: '⚙', label: '规则配置', path: '/rule-labels', suffix: '▾' },
];

const activePath = computed(() => route.path);

const goTo = (path: string) => {
  router.push(path);
};
</script>

<template>
  <div class="business-topbar">
    <div class="topbar-left">
      <button class="refresh-btn" type="button" @click="router.go(0)">↻</button>
      <button
        v-for="item in businessNavItems"
        :key="item.label"
        :class="['module-tab', { active: activePath.startsWith(item.path) }]"
        type="button"
        @click="goTo(item.path)"
      >
        <span>{{ item.icon }}</span>
        {{ item.label }}
        <em v-if="item.suffix">{{ item.suffix }}</em>
      </button>
    </div>

    <div class="topbar-right">
      <span class="square-entry"></span>
      <div class="search-box">
        <span>⌕</span>
        <input placeholder="搜索" />
        <b>Ctrl K</b>
      </div>
      <button type="button">⚙</button>
      <button type="button">◔</button>
      <button type="button">□</button>
      <button type="button">♢</button>
      <div class="user-dot"></div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.business-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  min-height: 54px;
  border-bottom: 1px solid #e5e7eb;
  background: #fff;
  padding: 8px 12px;
}

.topbar-left,
.topbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.refresh-btn,
.module-tab,
.topbar-right button {
  border: 0;
  background: transparent;
  color: #333;
  cursor: pointer;
  font-weight: 700;
}

.refresh-btn {
  display: grid;
  width: 34px;
  height: 34px;
  place-items: center;
  border-radius: 8px;
  font-size: 22px;
}

.module-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 38px;
  border-radius: 8px;
  padding: 0 14px;
  color: #3f3f46;
  font-size: 15px;

  span {
    color: #4b5563;
    font-size: 15px;
  }

  em {
    margin-left: 4px;
    color: #27272a;
    font-style: normal;
  }

  &.active {
    background: #f0f0f0;
    box-shadow: 0 4px 0 #363636;
  }
}

.square-entry {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: #ededed;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 34px;
  border-radius: 999px;
  background: #f1f1f1;
  padding: 0 10px;

  span {
    color: #52525b;
    font-size: 18px;
    line-height: 1;
  }

  input {
    width: 56px;
    border: 0;
    outline: 0;
    background: transparent;
    color: #3f3f46;
    font-size: 13px;
    font-weight: 700;
  }

  b {
    border-radius: 5px;
    background: #dfdfdf;
    padding: 3px 7px;
    color: #737373;
    font-size: 12px;
    font-weight: 700;
  }
}

.topbar-right button {
  display: grid;
  width: 30px;
  height: 30px;
  place-items: center;
  border-radius: 8px;
  font-size: 16px;

  &:hover {
    background: #f3f4f6;
  }
}

.user-dot {
  position: relative;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #242424;

  &::after {
    position: absolute;
    right: 2px;
    bottom: 3px;
    width: 10px;
    height: 10px;
    border: 2px solid #fff;
    border-radius: 50%;
    background: #10b981;
    content: "";
  }
}

@media (max-width: 1280px) {
  .business-topbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .topbar-left,
  .topbar-right {
    width: 100%;
    overflow-x: auto;
    padding-bottom: 2px;
  }
}
</style>
