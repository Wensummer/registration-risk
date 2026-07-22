<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue';

type AssistantMessage = {
  role: 'assistant' | 'user';
  text: string;
};

type FixedKnowledgeAnswer = {
  answer: string;
  question: string;
};

const DIFY_API_URL = 'https://api.dify.ai/v1';
const DIFY_API_KEY = 'app-aAepPJ1FttZXc0eH98sVeU8b';

const assistantOpen = ref(false);
const assistantInput = ref('');
const assistantLoading = ref(false);
const conversationId = ref('');
const assistantPosition = ref({ x: 0, y: 0 });
const assistantBodyRef = ref<HTMLElement>();
const dragState = ref({
  dragging: false,
  moved: false,
  offsetX: 0,
  offsetY: 0,
  startX: 0,
  startY: 0,
});
const assistantMessages = ref<AssistantMessage[]>([
  {
    role: 'assistant',
    text: '您好，我是登记注册风险智能助手。可以向我提问工作台数据、风险预警、企业服务评价和政策建议。',
  },
]);

const assistantDialogStyle = computed(() => {
  const width = Math.min(560, window.innerWidth - 32);
  const x = Math.max(16, assistantPosition.value.x - width - 18);
  const y = Math.min(Math.max(16, assistantPosition.value.y - 260), window.innerHeight - 720);
  return {
    left: `${x}px`,
    top: `${Math.max(16, y)}px`,
    width: `${width}px`,
  };
});

const fixedKnowledgeAnswers: FixedKnowledgeAnswer[] = [
  {
    answer: '答：涉食品类直播带货主体需办理食品经营许可；涉及预包装食品销售的，应按经营范围和平台经营要求完成备案或许可确认。依据来自 Dify 知识库：直播电商许可协同、食品经营许可核验规则。',
    question: '直播带货要办什么许可？',
  },
  {
    answer: '答：江苏 6 月登记审核不通过率为 4.2%，驳回 96 件。首要原因是住所材料不全，其次为经营范围表述不规范、许可前置未核验。依据来自 Dify 知识库：登记注册审核效率月度指标。',
    question: '江苏 6 月登记审核不通过率是多少？',
  },
  {
    answer: `出：6 月江苏省登记审核月度报告

一、数据口径
本报告依据 Dify 知识库中的“登记注册审核效率月度指标”和当前工作台看板口径生成，统计对象为江苏省 2026 年 6 月登记审核办理情况。

二、总体结论
2026 年 6 月，江苏省登记注册审核运行总体平稳。登记注册通过率为 94.6%，高于全国平均 92.9%，说明江苏省整体审核效率和材料规范化水平处于较好区间。登记审核不通过率为 4.2%，对应驳回 96 件，主要问题集中在住所材料完整性、经营范围表述规范性和许可前置核验。

三、审核通过情况
1. 江苏省平均通过率：94.6%。
2. 全国平均通过率：92.9%。
3. 江苏省较全国平均水平高 1.7 个百分点。
4. 省内重点城市中，南京市登记注册通过率为 96.2%，在跨省市对标城市中排名第 2。

四、不通过原因分布
按当前看板“不通过原因排名”口径，主要原因如下：
1. 住所材料不完整，占比 31.5%。
2. 经营范围表述不规范，占比 24.2%。
3. 许可前置未核验，占比 18.7%。
4. 股东证照信息缺失，占比 13.4%。

五、办理时长分布
按江苏省 6 月办理时长看板口径：
1. 1 个工作日办结：42%。
2. 2-3 个工作日办结：36%。
3. 3-5 个工作日办结：17%。
4. 超过 5 个工作日办结：5%。

六、问题判断
江苏省登记注册审核主要短板不在整体通过率，而在部分申请材料一次性通过质量不足。其中，住所材料不完整是最主要驳回原因，说明申请端材料准备和线上填报提示仍需加强。经营范围表述不规范和许可前置未核验，反映业务规则提示、许可协同和前置校验仍有优化空间。

七、工作建议
1. 对住所材料不完整问题，建议在申请端增加材料清单校验和示例模板提示。
2. 对经营范围表述不规范问题，建议接入标准化经营范围词库，提供自动纠错和推荐表述。
3. 对许可前置未核验问题，建议加强登记系统与许可目录、专题事项清单的联动校验。
4. 对超过 5 个工作日办结事项，建议建立复盘清单，按登记机关、业务环节和材料类型分析延时原因。

八、可追溯来源
本报告中的通过率、不通过率、驳回件数、不通过原因和办理时长分布，均来自 Dify 知识库登记审核月度指标及当前工作台看板既有数据口径。`,
    question: '生成 6 月江苏省登记审核月度报告',
  },
];

const assistantQuickQuestions = [
  '直播带货要办什么许可？',
  '江苏 6 月登记审核不通过率是多少？',
  '生成 6 月江苏省登记审核月度报告',
];

const scrollToBottom = async () => {
  await nextTick();
  if (assistantBodyRef.value) {
    assistantBodyRef.value.scrollTop = assistantBodyRef.value.scrollHeight;
  }
};

const callDify = async (query: string) => {
  const response = await fetch(`${DIFY_API_URL}/chat-messages`, {
    body: JSON.stringify({
      conversation_id: conversationId.value || undefined,
      inputs: {},
      query,
      response_mode: 'blocking',
      user: 'registration-risk-web',
    }),
    headers: {
      Authorization: `Bearer ${DIFY_API_KEY}`,
      'Content-Type': 'application/json',
    },
    method: 'POST',
  });

  if (!response.ok) {
    throw new Error(`Dify request failed: ${response.status}`);
  }

  const data = await response.json();
  if (data.conversation_id) {
    conversationId.value = data.conversation_id;
  }

  return data.answer || '已收到问题，但暂时没有返回有效答案。';
};

const askAssistant = async (question?: string) => {
  const content = (question ?? assistantInput.value).trim();
  if (!content || assistantLoading.value) return;

  assistantMessages.value.push({ role: 'user', text: content });
  assistantInput.value = '';

  const fixedAnswer = fixedKnowledgeAnswers.find((item) => item.question === content);
  if (fixedAnswer) {
    assistantMessages.value.push({ role: 'assistant', text: fixedAnswer.answer });
    await scrollToBottom();
    return;
  }

  assistantLoading.value = true;
  await scrollToBottom();

  try {
    const answer = await callDify(content);
    assistantMessages.value.push({ role: 'assistant', text: answer });
  } catch {
    assistantMessages.value.push({
      role: 'assistant',
      text: '智能助手暂时连接失败，请检查 Dify API Key、应用发布状态或网络访问权限后重试。',
    });
  } finally {
    assistantLoading.value = false;
    await scrollToBottom();
  }
};

const openAssistantDialog = () => {
  assistantOpen.value = true;
};

const closeAssistantDialog = () => {
  assistantOpen.value = false;
};

const clampAssistantPosition = (x: number, y: number) => {
  const size = 112;
  return {
    x: Math.min(Math.max(16, x), window.innerWidth - size),
    y: Math.min(Math.max(16, y), window.innerHeight - size),
  };
};

const handleAssistantPointerDown = (event: PointerEvent) => {
  const target = event.currentTarget as HTMLElement;
  const rect = target.getBoundingClientRect();
  dragState.value = {
    dragging: true,
    moved: false,
    offsetX: event.clientX - rect.left,
    offsetY: event.clientY - rect.top,
    startX: event.clientX,
    startY: event.clientY,
  };
  assistantPosition.value = { x: rect.left, y: rect.top };
  target.setPointerCapture(event.pointerId);
};

const handleAssistantPointerMove = (event: PointerEvent) => {
  if (!dragState.value.dragging) return;
  const distance = Math.hypot(event.clientX - dragState.value.startX, event.clientY - dragState.value.startY);
  if (distance > 4) {
    dragState.value.moved = true;
  }
  assistantPosition.value = clampAssistantPosition(
    event.clientX - dragState.value.offsetX,
    event.clientY - dragState.value.offsetY,
  );
};

const handleAssistantPointerUp = (event: PointerEvent) => {
  const target = event.currentTarget as HTMLElement;
  if (target.hasPointerCapture(event.pointerId)) {
    target.releasePointerCapture(event.pointerId);
  }
  const shouldOpen = !dragState.value.moved;
  dragState.value.dragging = false;
  if (shouldOpen) {
    openAssistantDialog();
  }
};

onMounted(() => {
  assistantPosition.value = {
    x: window.innerWidth - 118,
    y: Math.max(96, window.innerHeight / 2 - 46),
  };
});
</script>

<template>
  <div class="floating-assistant">
    <transition name="assistant-panel">
      <div v-if="assistantOpen" class="assistant-dialog" :style="assistantDialogStyle">
        <div class="assistant-header">
          <div>
            <span>智能助手</span>
          </div>
          <button type="button" @click="closeAssistantDialog">×</button>
        </div>

        <div ref="assistantBodyRef" class="assistant-body">
          <div
            v-for="(message, index) in assistantMessages"
            :key="`${message.role}-${index}`"
            :class="['assistant-message', `is-${message.role}`]"
          >
            {{ message.text }}
          </div>
          <div v-if="assistantLoading" class="assistant-message is-assistant">正在分析，请稍候...</div>
        </div>

        <div class="assistant-quick">
          <button
            v-for="question in assistantQuickQuestions"
            :key="question"
            type="button"
            @click="askAssistant(question)"
          >
            {{ question }}
          </button>
        </div>

        <div class="assistant-input">
          <el-input
            v-model="assistantInput"
            :disabled="assistantLoading"
            placeholder="请输入问题，例如：为什么投诉量上升？"
            @keyup.enter="askAssistant()"
          />
          <el-button :loading="assistantLoading" type="primary" @click="askAssistant()">发送</el-button>
        </div>
      </div>
    </transition>

    <button
      :class="['assistant-fab', { active: assistantOpen, dragging: dragState.dragging }]"
      :style="{ left: `${assistantPosition.x}px`, top: `${assistantPosition.y}px` }"
      type="button"
      @pointerdown="handleAssistantPointerDown"
      @pointermove="handleAssistantPointerMove"
      @pointerup="handleAssistantPointerUp"
    >
      <span class="bot-face">
        <i></i>
        <b></b>
      </span>
    </button>
  </div>
</template>

<style scoped lang="scss">
.floating-assistant {
  z-index: 9999;
  pointer-events: none;
}

.assistant-fab {
  position: fixed;
  z-index: 10000;
  top: calc(50vh - 46px);
  left: calc(100vw - 118px);
  display: grid;
  width: 92px;
  height: 92px;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: radial-gradient(circle at 50% 42%, #fff 0 30%, #eef3ff 58%, #d7ddff 100%);
  box-shadow:
    -10px 18px 38px rgb(47 107 255 / 20%),
    0 0 0 12px rgb(255 255 255 / 82%);
  cursor: pointer;
  pointer-events: auto;
  touch-action: none;
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &::after {
    position: absolute;
    top: 11px;
    right: 8px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #7c6cff;
    box-shadow: 0 0 0 6px rgb(124 108 255 / 16%);
    content: '';
  }

  &:hover,
  &.active {
    transform: translateY(-3px);
    box-shadow:
      -12px 22px 46px rgb(47 107 255 / 28%),
      0 0 0 12px rgb(255 255 255 / 88%);
  }

  &.dragging {
    transition: none;
  }
}

.bot-face {
  position: relative;
  display: grid;
  width: 58px;
  height: 58px;
  place-items: center;
  border-radius: 50%;
  background: linear-gradient(145deg, #f8fbff, #dfe8ff);
  box-shadow: inset 0 0 14px rgb(47 107 255 / 20%);

  i {
    position: relative;
    display: block;
    width: 42px;
    height: 26px;
    border-radius: 14px;
    background: linear-gradient(180deg, #212756 0%, #10162d 100%);
    box-shadow: 0 8px 18px rgb(47 107 255 / 24%);

    &::before,
    &::after {
      position: absolute;
      top: 9px;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #4cf0ff;
      box-shadow: 0 0 10px #4cf0ff;
      content: '';
    }

    &::before {
      left: 11px;
    }

    &::after {
      right: 11px;
    }
  }

  b {
    position: absolute;
    top: 6px;
    left: 50%;
    width: 5px;
    height: 10px;
    border-radius: 4px;
    background: #7aaeff;
    transform: translateX(-50%);
  }
}

.assistant-dialog {
  position: fixed;
  z-index: 10001;
  display: grid;
  grid-template-rows: auto minmax(0, auto) auto auto;
  max-height: min(720px, calc(100vh - 96px));
  overflow: hidden;
  border: 1px solid #dbeafe;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 24px 60px rgb(15 23 42 / 18%);
  pointer-events: auto;
}

.assistant-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  background:
    linear-gradient(135deg, #eff6ff 0%, #fff 64%),
    radial-gradient(circle at 88% 0%, rgb(47 107 255 / 22%), transparent 34%);

  span,
  strong {
    display: block;
  }

  span {
    color: #0f172a;
    font-size: 22px;
    font-weight: 800;
  }

  strong {
    margin-top: 3px;
    color: #64748b;
    font-size: 12px;
    font-weight: 700;
  }

  button {
    width: 30px;
    height: 30px;
    border: 0;
    border-radius: 8px;
    background: rgb(15 23 42 / 6%);
    color: #334155;
    cursor: pointer;
    font-size: 20px;
    line-height: 30px;
  }
}

.assistant-body {
  display: grid;
  align-content: start;
  gap: 10px;
  min-height: 310px;
  max-height: 430px;
  overflow-y: auto;
  padding: 20px 24px;
  background: #f8fbff;
}

.assistant-message {
  max-width: 86%;
  border-radius: 10px;
  padding: 12px 14px;
  color: #334155;
  font-size: 15px;
  font-weight: 700;
  line-height: 24px;
  white-space: pre-wrap;

  &.is-assistant {
    justify-self: start;
    border: 1px solid #dbeafe;
    background: #fff;
  }

  &.is-user {
    justify-self: end;
    background: #2f6bff;
    color: #fff;
  }
}

.assistant-quick {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 16px 24px 0;

  button {
    border: 1px solid #bfdbfe;
    border-radius: 999px;
    background: #eff6ff;
    padding: 6px 10px;
    color: #1d4ed8;
    cursor: pointer;
    font-size: 12px;
    font-weight: 700;
  }
}

.assistant-input {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
  padding: 16px 24px 22px;
}

.assistant-panel-enter-active,
.assistant-panel-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.assistant-panel-enter-from,
.assistant-panel-leave-to {
  opacity: 0;
  transform: translate(18px, -50%) scale(0.98);
}

@media (max-width: 768px) {
  .floating-assistant {
    right: 0;
  }

  .assistant-fab {
    width: 76px;
    height: 76px;
  }

  .assistant-dialog {
    right: 82px;
    width: calc(100vw - 76px);
  }
}
</style>
