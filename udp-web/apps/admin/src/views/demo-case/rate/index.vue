<script setup lang="ts">
import { ref } from 'vue';
import { ChatDotRound, ChatLineRound, ChatRound } from '@element-plus/icons-vue'
import { UdpRate } from '@udp/ui';

const value1 = ref(0);
const value2 = ref(0);
const value3 = ref(0);
const value4 = ref(0);
const value5 = ref(0);
const value6 = ref(0);
const value7 = ref(0);
const value8 = ref(0);
const value9 = ref(0);
const value10 = ref(0);
const value11 = ref(0);
const colors = ref(['#F7BA2A', '#F7BA2A', '#F7BA2A']);

const texts = ref(['极差', '失望', '一般', '满意', '惊喜']);

const customColors = ref([
  { color: '#f56c6c', percent: 20 },
  { color: '#e6a23c', percent: 40 },
  { color: '#f7ba2a', percent: 60 },
  { color: '#1989fa', percent: 80 },
  { color: '#5cb87a', percent: 100 },
]);

let lastValue = 0;
const mouseoverValue = ref(0);

const onMouseover = (value: number) => {
  mouseoverValue.value = value;
};

const onMouseleave = () => {
  mouseoverValue.value = 0;
};

const rateValue = ref(0);
const allowHalf = ref(true);
const lowThreshold = ref(2);
const highThreshold = ref(4);
const max = ref(5);
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Rate 评分 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        用于进行分级评分，支持自定义颜色、图标和半星选择
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">分隔型评分，用于对某一事物进行分级评价。</p>
      <div class="flex flex-col gap-6">
        <div class="flex items-center gap-4">
          <span class="text-sm w-20">默认不区分颜色</span>
          <UdpRate v-model="value1" />
          <span class="text-sm text-gray-500">{{ value1 }}</span>
        </div>
        <div class="flex items-center gap-4">
          <span class="text-sm w-20">区分颜色</span>
          <UdpRate v-model="value2" :colors="['#99A9BF', '#F7BA2A', '#FF9900']" />
          <span class="text-sm text-gray-500">{{ value2 }}</span>
        </div>
      </div>
    </div>

    <!-- 区域2：只读 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        只读
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">禁止用户进行评分操作。</p>
      <div class="flex flex-col gap-6">
        <div class="flex items-center gap-4">
          <UdpRate v-model="value3" disabled />
          <span class="text-sm text-gray-500">{{ value3 }}</span>
        </div>
        <div class="flex items-center gap-4">
          <UdpRate v-model="value4" disabled show-score text-color="#ff9900" score-template="{value} 分" />
        </div>
      </div>
    </div>

    <!-- 区域3：辅助文字 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        辅助文字
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">用辅助文字直接地表达对应分数。</p>
      <div class="flex flex-col gap-6">
        <div class="flex items-center gap-4">
          <span class="text-sm w-20">默认</span>
          <UdpRate v-model="value5" :texts="['极差', '失望', '一般', '满意', '惊喜']" show-text />
          <span class="text-sm text-gray-500">{{ texts[value5 - 1] }}</span>
        </div>
        <div class="flex items-center gap-4">
          <span class="text-sm w-20">自定义颜色</span>
          <UdpRate
            v-model="value6"
            :texts="['极差', '失望', '一般', '满意', '惊喜']"
            show-text
            :colors="['#f56c6c', '#e6a23c', '#f7ba2a', '#1989fa', '#5cb87a']"
          />
        </div>
      </div>
    </div>

    <!-- 区域4：其他 icon -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        其他 icon
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">当有多层评价时，可以使用不同类型的 icon 区分评分层级。</p>
      <div class="flex flex-col gap-6">
        <div class="flex items-center gap-4">
          <span class="text-sm w-20">默认</span>
          <UdpRate v-model="value7" />
        </div>
        <div class="flex items-center gap-4">
          <span class="text-sm w-20">使用图标</span>
          <UdpRate
            v-model="value8"
            :icons="[ChatRound, ChatLineRound, ChatDotRound]"
            :void-icon="ChatRound"
            :colors="['#F7BA2A', '#F7BA2A', '#F7BA2A']"
          />
        </div>
      </div>
    </div>

    <!-- 区域7：支持半星 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        支持半星
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以在评分中增加半星的选择。</p>
      <div class="flex flex-col gap-6">
        <div class="flex items-center gap-4">
          <span class="text-sm w-20">默认</span>
          <UdpRate v-model="value9" allow-half />
          <span class="text-sm text-gray-500">{{ value9 }}</span>
        </div>
        <div class="flex items-center gap-4">
          <span class="text-sm w-20">显示分数</span>
          <UdpRate v-model="value9" allow-half show-score score-template="{value} 分" />
        </div>
      </div>
    </div>

    <!-- 区域8：自定义分段阈值 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义分段阈值
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以通过 low-threshold 和 high-threshold 来设置颜色变化的分段阈值。</p>
      <div class="flex flex-col gap-6">
        <div class="flex items-center gap-4">
          <span class="text-sm w-20">low-threshold: 2</span>
          <UdpRate
            v-model="rateValue"
            :low-threshold="lowThreshold"
            :high-threshold="highThreshold"
            :max="max"
            :colors="['#F7BAba', '#f36b6d', '#ed181a']"
          />
          <span class="text-sm text-gray-500">{{ rateValue }}</span>
        </div>
      </div>
    </div>

    <!-- 区域10：最大值 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        最大值
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">你可以通过 max 属性来设置最大评分值。</p>
      <div class="flex flex-col gap-6">
        <div class="flex items-center gap-4">
          <span class="text-sm w-20">max: 10</span>
          <UdpRate v-model="value9" :max="10" />
          <span class="text-sm text-gray-500">{{ value9 }}</span>
        </div>
        <div class="flex items-center gap-4">
          <span class="text-sm w-20">max: 3</span>
          <UdpRate v-model="value10" :max="3" />
          <span class="text-sm text-gray-500">{{ value10 }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
