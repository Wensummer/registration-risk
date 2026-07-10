<template>
  <el-container
    class="_fc-designer"
    :style="height ? `height:${dragHeight};flex:0;` : ''"
    @dragenter="handleDragenter"
    @dragleave="handleDragleave"
    @drop="handleDrop"
  >
    <el-main>
      <el-container style="height: 100%" :key="locale && locale.name">
        <el-aside
          class="_fc-l-menu"
          v-show="!hiddenLeft"
          width="40px"
          v-if="false !== getConfig('showMenuBar')"
        >
          <el-tooltip
            effect="dark"
            content="返回"
            placement="right"
            :hide-after="0"
          >
            <div class="_fc-l-menu-item" @click="handleBack">
              <el-icon><ArrowLeft /></el-icon>
            </div>
          </el-tooltip>
          <el-tooltip
            effect="dark"
            :content="t('designer.comList')"
            placement="right"
            :hide-after="0"
          >
            <div
              class="_fc-l-menu-item"
              :class="{ active: activeModule === 'base' }"
              @click="activeModule = 'base'"
            >
              <i class="fc-icon icon-menu"></i>
            </div>
          </el-tooltip>
          <el-tooltip
            v-if="getConfig('showJsonPreview', true)"
            effect="dark"
            content="JSON"
            placement="right"
            :hide-after="0"
          >
            <div
              class="_fc-l-menu-item"
              :class="{ active: activeModule === 'json' }"
              @click="activeModule = 'json'"
            >
              <i class="fc-icon icon-script"></i>
            </div>
          </el-tooltip>

          <!-- 新增：模板列表按钮 -->
          <el-tooltip
            v-if="!templateId && getConfig('showTemplateBtn', true)"
            effect="dark"
            content="模板列表"
            placement="right"
            :hide-after="0"
          >
            <div
              class="_fc-l-menu-item"
              :class="{ active: activeModule === 'template' }"
              @click="activeModule = 'template'"
            >
              <el-icon><Document /></el-icon>
            </div>
          </el-tooltip>

          <!-- AI 智能助手按钮 -->
          <el-tooltip
            v-if="getConfig('showAi', true)"
            effect="dark"
            content="AI 助手"
            placement="right"
            :hide-after="0"
          >
            <div
              class="_fc-l-menu-item"
              :class="{ active: activeModule === 'ai' }"
              @click="activeModule = 'ai'"
            >
              <i class="fc-icon icon-ai bright"></i>
            </div>
          </el-tooltip>
        </el-aside>
        <el-aside
          class="_fc-l"
          v-if="!hiddenLeft"
          :width="activeModule === 'language' || activeModule === 'ai' ? '450px' : '266px'"
        >
          <div class="_fc-l-close" @click="hiddenLeft = true">
            <i class="fc-icon icon-arrow"></i>
          </div>
          <LanguageConfig v-if="activeModule === 'language'"></LanguageConfig>
          <JsonPreview v-if="activeModule === 'json'"></JsonPreview>
          <TemplatePanel
            v-if="activeModule === 'template'"
            @apply-template="applyTemplate"
          />
          <FcAiPanel v-show="activeModule === 'ai'"></FcAiPanel>
          <el-container style="height: 100%" v-if="activeModule === 'base'">
            <el-header height="40px" class="_fc-l-tabs">
              <div
                class="_fc-l-tab"
                :class="{ active: activeMenuTab === 'menu' }"
                @click="activeMenuTab = 'menu'"
              >
                {{ t('menu.component') }}
              </div>
              <div
                class="_fc-l-tab"
                :class="{ active: activeMenuTab === 'tree' }"
                @click="activeMenuTab = 'tree'"
              >
                {{ t('menu.tree') }}
              </div>
            </el-header>
            <el-main v-show="activeMenuTab === 'menu'">
              <template v-for="(item, index) in menuList">
                <div
                  class="_fc-l-group"
                  :key="index"
                  v-if="hiddenMenu.indexOf(item.name) === -1"
                >
                  <h4 class="_fc-l-title" @click="item.hidden = !item.hidden">
                    {{ t('menu.' + item.name) || item.title }}
                    <i
                      class="fc-icon icon-arrow"
                      :class="{ down: !item.hidden }"
                    />
                  </h4>
                  <fcDraggable
                    :group="{ name: 'default', pull: 'clone', put: false }"
                    :sort="false"
                    itemKey="name"
                    class="_fc-l-list"
                    :list="item.list"
                    v-show="!item.hidden"
                  >
                    <template #item="{ element }">
                      <div
                        class="_fc-l-item"
                        v-if="hiddenItem.indexOf(element.name) === -1"
                        @click="clickMenu(element)"
                      >
                        <div class="_fc-l-icon">
                          <i
                            class="fc-icon"
                            :class="element.icon || 'icon-input'"
                          ></i>
                        </div>
                        <span class="_fc-l-name">{{
                          t('com.' + element.name + '.name') || element.label
                        }}</span>
                      </div>
                    </template>
                  </fcDraggable>
                </div>
              </template>
            </el-main>
            <el-main v-if="activeMenuTab === 'tree'">
              <el-tree
                ref="treeRef"
                :data="treeInfo"
                default-expand-all
                :expand-on-click-node="false"
                @currentChange="treeChange"
              >
                <template #default="{ node, data }">
                  <div
                    class="_fc-tree-node"
                    :class="{ active: activeRule === data.rule }"
                  >
                    <div class="_fc-tree-label">
                      <i
                        class="fc-icon"
                        :class="
                          (data.rule._menu && data.rule._menu.icon) ||
                          'icon-cell'
                        "
                      ></i>
                      <span>{{
                        (
                          data.rule?.__fc__?.refRule?.__$title?.value ||
                          data.rule.title ||
                          ''
                        ).trim() ||
                        (data.rule.props && data.rule.props.label) ||
                        t(
                          'com.' +
                            (data.rule._menu && data.rule._menu.name) +
                            '.name',
                        ) ||
                        (data.rule._menu && data.rule._menu.label) ||
                        data.rule.type
                      }}</span>
                    </div>
                    <div class="_fc-tree-more" @click.stop v-if="!data.slot">
                      <el-dropdown trigger="click" size="default">
                        <i class="fc-icon icon-more"></i>
                        <template #dropdown>
                          <el-dropdown-menu>
                            <el-dropdown-item
                              v-if="data.rule._fc_drag_tag !== '_'"
                              key="1"
                              @click="toolHandle(data.rule, 'copy')"
                            >
                              {{ t('props.copy') }}
                            </el-dropdown-item>
                            <el-dropdown-item
                              v-if="
                                data.rule._menu &&
                                data.rule._menu.children &&
                                data.rule._fc_drag_tag !== '_'
                              "
                              key="2"
                              @click="toolHandle(data.rule, 'addChild')"
                            >
                              {{ t('form.appendChild') }}
                            </el-dropdown-item>
                            <el-dropdown-item
                              key="3"
                              @click="toolHandle(data.rule, 'delete')"
                            >
                              {{ t('props.delete') }}
                            </el-dropdown-item>
                          </el-dropdown-menu>
                        </template>
                      </el-dropdown>
                    </div>
                  </div>
                </template>
              </el-tree>
            </el-main>
          </el-container>
        </el-aside>
        <el-container class="_fc-m">
          <el-header class="_fc-m-tools" height="45">
            <div class="_fc-m-tools-l">
              <template v-if="!inputForm.state">
                <template v-if="getConfig('showDevice') !== false">
                  <div class="devices">
                    <i
                      class="fc-icon icon-pc"
                      :class="{ active: device === 'pc' }"
                      @click="setDevice('pc')"
                    ></i>
                    <i
                      class="fc-icon icon-pad"
                      :class="{ active: device === 'pad' }"
                      @click="setDevice('pad')"
                    ></i>
                    <i
                      class="fc-icon icon-mobile"
                      :class="{ active: device === 'mobile' }"
                      @click="setDevice('mobile')"
                    ></i>
                  </div>
                  <div class="line"></div>
                </template>
                <div>
                  <i
                    class="fc-icon icon-pre-step"
                    :class="{ disabled: !operation.list[operation.idx - 1] }"
                    @click="prevOperationRecord"
                  ></i>
                  <i
                    class="fc-icon icon-next-step"
                    :class="{ disabled: !operation.list[operation.idx + 1] }"
                    @click="nextOperationRecord"
                  ></i>
                </div>
              </template>
            </div>
            <div class="_fc-m-tools-r">
              <template v-if="!inputForm.state">
                <slot name="handle"></slot>
                <el-button
                  v-if="false !== getConfig('showPreviewBtn')"
                  type="primary"
                  plain
                  size="small"
                  @click="openPreview"
                  ><i class="fc-icon icon-preview"></i> {{ t('props.preview') }}
                </el-button>
                <el-popconfirm
                  :title="t('designer.clearWarn')"
                  width="200px"
                  :confirm-button-text="t('props.clear')"
                  :cancel-button-text="t('props.cancel')"
                  @confirm="clearDragRule"
                >
                  <template #reference>
                    <el-button type="danger" plain size="small"
                      ><i class="fc-icon icon-delete"></i>{{ t('props.clear') }}
                    </el-button>
                  </template>
                </el-popconfirm>

                <!-- 模板设计模式：更新按钮 -->
                <el-button
                  v-if="templateId"
                  type="success"
                  plain
                  size="small"
                  @click="handleUpdateTemplate"
                >
                  <i class="fc-icon icon-save-online"></i> 更新
                </el-button>

                <!-- 表单设计模式：暂存按钮 -->
                <el-button
                  v-if="!templateId && getConfig('showSaveBtn', false)"
                  type="success"
                  plain
                  size="small"
                  @click="handleSave"
                  ><i class="fc-icon icon-save-online"></i>
                  {{ t('props.save') }}
                </el-button>

                <!-- 表单设计模式：发布按钮 -->
                <el-button
                  v-if="!templateId"
                  type="primary"
                  plain
                  size="small"
                  @click="handlePublish"
                  ><i class="fc-icon icon-send"></i>{{ t('props.publish') }}
                </el-button>
                <el-dropdown
                  trigger="click"
                  size="default"
                  v-if="handle && handle.length"
                >
                  <el-button class="_fd-m-extend" plain size="small">
                    <i class="fc-icon icon-more"></i>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item
                        v-for="item in handle"
                        @click.stop="triggerHandle(item)"
                      >
                        <div>{{ item.label }}</div>
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
              <template v-if="getConfig('showInputData', true)">
                <div class="line"></div>
                <div class="_fd-input-btn">
                  <el-switch
                    size="default"
                    :model-value="inputForm.state"
                    inline-prompt
                    @update:model-value="openInputData"
                  >
                    <template #active-action>
                      <i
                        class="fc-icon icon-edit2"
                        style="font-size: 12px; color: #fff"
                      ></i>
                    </template>
                    <template #inactive-action>
                      <i
                        class="fc-icon icon-edit2"
                        style="font-size: 12px; color: #333"
                      ></i>
                    </template>
                  </el-switch>
                </div>
              </template>
            </div>
          </el-header>
          <el-main class="_fc-m-con">
            <a
              :key="activeRule ? activeRule._fc_id : ''"
              class="_fc-watermark" style="
                position: absolute !important;
                inset: auto 0 9px 50% !important;
                display: block !important;
                visibility: visible !important;
                width: 160px !important;
                height: 17px !important;
                padding: 0 !important;
                margin: 0 0 0 -80px !important;
                overflow: hidden !important;
                text-align: center !important;
                opacity: 1 !important;
              "
              target="_blank"
              rel="noopener noreferrer"
              href="https://form-create.com/"
            ></a>
            <div
              class="_fc-m-drag"
              :class="device"
              ref="dragCon"
              :style="{
                '--fc-drag-empty': `'${t('designer.dragEmpty')}'`,
                '--fc-child-empty': `'${t('designer.childEmpty')}'`,
              }"
              @click.stop="handleCanvas"
            >
              <div class="_fc-m-input" v-if="inputForm.state">
                <ViewForm
                  :key="inputForm.key"
                  :rule="inputForm.rule"
                  :option="inputForm.option"
                  :locale="locale?.name"
                  v-model:api="inputForm.api"
                  :disabled="false"
                ></ViewForm>
              </div>
              <DragForm
                v-else
                :rule="dragForm.rule"
                :option="formOptions"
                :locale="locale?.name"
                v-model:api="dragForm.api"
              >
                <template #title="scope">
                  <el-tooltip
                    v-if="scope.rule.title"
                    :content="scope.rule.title"
                    placement="bottom"
                    :disabled="!scope.rule.title"
                  >
                    <span class="_fc-label-text">{{ scope.rule.title }}</span>
                  </el-tooltip>
                  <span v-else class="_fc-label-text"></span>
                </template>
              </DragForm>
            </div>
            <div class="_fc-m-input-handle" v-if="inputForm.state">
              <el-button plain @click="inputClear()">{{
                t('props.clear')
              }}</el-button>
              <el-button plain @click="inputReset()">{{
                t('props.reset')
              }}</el-button>
              <el-button type="primary" plain @click="inputSave()">{{
                t('props.save')
              }}</el-button>
            </div>
          </el-main>
        </el-container>
        <el-aside
          class="_fc-r"
          width="340px"
          v-show="!hiddenRight"
          v-if="!config || config.showConfig !== false"
        >
          <div class="_fc-r-close" @click="hiddenRight = true">
            <i class="fc-icon icon-arrow"></i>
          </div>
          <!-- Tab 2: 表单配置 -->
          <el-tabs
            v-model="activeTab"
            class="_fc-r-vertical-tabs"
            v-if="
              !activeRule &&
              !customForm.isShow &&
              config.showFormConfig !== false
            "
          >
            <el-tab-pane :label="t('designer.form')" name="form">
              <div class="_fc-r-tab-form">
                <DragForm
                  :rule="form.rule"
                  :option="form.option"
                  :modelValue="form.value"
                  @change="formOptChange"
                  v-model:api="form.api"
                  @mounted="formMounted"
                >
                  <template #title="scope">
                    <template v-if="scope.rule.warning">
                      <Warning :tooltip="scope.rule.warning">
                        {{ scope.rule.title }}
                      </Warning>
                    </template>
                    <template v-else>
                      {{ scope.rule.title }}
                    </template>
                  </template>
                </DragForm>
              </div>
            </el-tab-pane>
          </el-tabs>
          <!-- 组件配置 -->
          <el-tabs
            v-model="activeSubTab"
            class="_fc-r-vertical-tabs"
            stretch
            v-if="
              !!activeRule ||
              customForm.isShow ||
              (config && config.showFormConfig === false)
            "
          >
            <el-tab-pane label="属性" name="config">
              <div class="_fc-r-sub-content">

                <!-- 类型和编号 -->
                <template
                  v-if="
                    activeRule ||
                    (customForm.config &&
                      (customForm.config.name || customForm.config.label))
                  "
                >
                  <div class="_fc-r-box">
                    <i
                      class="fc-icon"
                      :class="
                        !!activeRule
                          ? activeRule._menu.icon || 'icon-input'
                          : 'icon-input'
                      "
                    ></i>
                    <p class="_fc-r-title">
                      {{
                        !!activeRule
                          ? activeRule._menu.label
                          : customForm.config.name
                      }}
                    </p>
                  </div>
                  <el-divider />
                </template>

                <!-- 基础配置和属性配置 -->
                <div class="_fc-r-config _fc-r-config-base-props">
                  <div style="grid-area: base">
                    <p v-if="baseForm.isShow" class="_fc-r-config-title">
                      {{ t('designer.rule') }}
                    </p>
                    <p v-else class="_fc-r-config-title">
                      {{ t('designer.rule') }}
                    </p>
                    <!-- <el-divider v-if="baseForm.isShow">{{
                      t("designer.rule")
                    }}</el-divider> -->
                    <template
                      v-if="
                        activePermission.name !== false &&
                        activeRule &&
                        activeRule.name &&
                        config.showComponentName !== false
                      "
                    >
                      <div class="_fc-r-no" style="margin-bottom: 10px;">
                        <p class="_fc-r-title-form">
                          <Warning :tooltip="t('warning.name')">
                            {{ t('designer.name') }}
                          </Warning>
                        </p>
                        <el-input
                          size="small"
                          class="_fc-r-name-input"
                          v-model.trim="activeRule.name"
                          :readonly="getConfig('nameReadonly') !== false"
                        >
                          <template #suffix>
                            <i class="fc-icon icon-group" @click="copyName"></i>
                          </template>
                          <template #append>
                            <i
                              class="fc-icon icon-auto"
                              @click="updateName"
                            ></i>
                          </template>
                        </el-input>
                      </div>
                    </template>

                    <DragForm
                      v-show="baseForm.isShow"
                      v-model:api="baseForm.api"
                      :rule="baseForm.rule"
                      :option="baseForm.options"
                      :modelValue="baseForm.value"
                      @change="baseChange"
                    >
                      <template #title="scope">
                        <template v-if="scope.rule.warning">
                          <Warning :tooltip="scope.rule.warning">
                            {{ scope.rule.title }}
                          </Warning>
                        </template>
                        <template v-else>
                          {{ scope.rule.title }}
                        </template>
                      </template>
                    </DragForm>
                  </div>

                  <div style="grid-area: props">
                    <el-divider />
                    <p v-if="propsForm.isShow" class="_fc-r-config-title">
                      {{ t('designer.props') }}
                    </p>
                    <DragForm
                      v-show="propsForm.isShow"
                      v-model:api="propsForm.api"
                      :rule="propsForm.rule"
                      :option="propsForm.options"
                      :modelValue="propsForm.value"
                      @change="propChange"
                      @removeField="propRemoveField"
                    >
                      <template #title="scope">
                        <template v-if="scope.rule.warning">
                          <Warning :tooltip="scope.rule.warning">
                            {{ scope.rule.title }}
                            <el-icon size="16" style="margin-left: 5px"
                              ><InfoFilled color="#ccc"
                            /></el-icon>
                          </Warning>
                        </template>
                        <template v-else>
                          {{ scope.rule.title }}
                        </template>
                      </template>
                    </DragForm>
                    <DragForm
                      v-if="customForm.isShow && customForm.propsShow"
                      v-model:api="customForm.api"
                      :rule="customForm.rule"
                      :option="customForm.options"
                      :key="customForm.key"
                      @change="customFormChange"
                    ></DragForm>
                  </div>
                </div>
                <div v-if="activeRule" style="grid-area: validate">
                  <el-divider v-if="validateForm.isShow" />
                  <p v-if="validateForm.isShow" class="_fc-r-config-title">
                    {{ t('designer.validate') }}
                  </p>
                  <DragForm
                    v-if="validateForm.isShow"
                    v-model:api="validateForm.api"
                    :rule="validateForm.rule"
                    :option="validateForm.options"
                    :modelValue="validateForm.value"
                    @change="validateChange"
                    :key="activeRule._fc_id"
                  ></DragForm>
                </div>
              </div>
            </el-tab-pane>

            <el-tab-pane label="样式" name="style">
              <div class="_fc-r-sub-content">
                <div>
                  <div style="grid-area: style">
                    <DragForm
                      v-show="styleForm.isShow"
                      :rule="styleForm.rule"
                      :option="styleForm.options"
                      :modelValue="styleForm.value"
                      @change="styleChange"
                      v-model:api="styleForm.api"
                    ></DragForm>
                  </div>
                </div>
              </div>
            </el-tab-pane>
            <el-tab-pane label="事件" name="incident">
              <div style="grid-area: event">
                <p v-if="eventShow" class="_fc-r-config-title">
                  {{ t('designer.event') }}
                </p>
                <div class="line"></div>
                <EventConfig
                  v-if="eventShow"
                  :event-name="(activeRule && activeRule._menu.event) || []"
                  :component-name="(activeRule && activeRule._menu.name) || ''"
                  :model-value="(activeRule && activeRule._on) || {}"
                  @update:modelValue="changeEvent"
                ></EventConfig>
              </div>
            </el-tab-pane>
          </el-tabs>
        </el-aside>
        <div class="_fc-l-open" v-if="hiddenLeft" @click="hiddenLeft = false">
          <i class="fc-icon icon-arrow"></i>
        </div>
        <div class="_fc-r-open" v-if="hiddenRight" @click="hiddenRight = false">
          <i class="fc-icon icon-arrow"></i>
        </div>
        <el-dialog
          v-model="preview.state"
          title="表单预览"
          width="60%"
          class="_fd-preview-dialog"
          append-to-body
        >
          <el-tabs class="_fd-preview-tabs" v-model="previewStatus">
            <el-tab-pane :label="t('form.formMode')" name="form"></el-tab-pane>
            <el-tab-pane
              :label="t('form.componentMode')"
              name="component"
            ></el-tab-pane>
            <el-tab-pane :label="t('form.htmlMode')" name="html"></el-tab-pane>
          </el-tabs>
          <div
            class="_fd-preview-copy"
            v-if="['component', 'html'].indexOf(previewStatus) > -1"
            @click="copyCode"
          >
            <i class="fc-icon icon-copy"></i>
          </div>
          <div v-if="previewStatus === 'form'" class="_fd-preview-form-wrapper">
            <ViewForm
              :rule="preview.rule"
              :option="preview.option"
              v-model:api="preview.api"
              @submit="previewSubmit"
              @reset="previewReset"
              :locale="locale?.name"
              v-if="preview.state"
            >
              <template #title="scope">
                <el-tooltip
                  v-if="scope.rule.title"
                  :content="scope.rule.title"
                  placement="bottom"
                  :disabled="!scope.rule.title"
                >
                  <span class="_fc-label-text">{{ scope.rule.title }}</span>
                </el-tooltip>
                <span v-else class="_fc-label-text"></span>
              </template>
              <template v-for="(_, name) in $slots" #[name]="scope">
                <slot :name="name" v-bind="scope ?? {}" />
              </template>
            </ViewForm>
          </div>
          <pre
            class="_fd-preview-code"
            ref="previewCode"
            v-else-if="previewStatus === 'component'"
          ><code v-html="preview.component"></code></pre>
          <pre
            class="_fd-preview-code"
            ref="previewCode"
            v-else
          ><code v-html="preview.html"></code></pre>
          <template #footer>
            <div class="dialog-footer">
              <el-button @click="preview.state = false">{{
                t('props.cancel')
              }}</el-button>
            </div>
          </template>
        </el-dialog>
      </el-container>
    </el-main>
  </el-container>
</template>


<script>
import form from '../config/base/form';
import field from '../config/base/field';
import style from '../config/base/style';
import validate from '../config/base/validate';
import { deepCopy } from '@form-create/utils/lib/deepextend';
import is, { hasProperty } from '@form-create/utils/lib/type';
import { lower } from '@form-create/utils/lib/tocase';
import toArray from '@form-create/utils/lib/toarray';
import Mitt from '@form-create/utils/lib/mitt';
import ruleList, { defaultDrag } from '../config';
import fcDraggable from 'vuedraggable/src/vuedraggable';
import menus from '../config/menu';
import {
  copyTextToClipboard,
  formTemplate,
  formTemplateV3,
  getFormRuleDescription,
  getRuleDescription,
  getRuleTree,
  htmlTemplate,
  isNull,
  uniqueArray,
  upper,
  useLocale,
} from '../utils/index';
import viewForm, { designerForm } from '../utils/form';
import { t as globalT } from '../utils/locale';
import EventConfig from './EventConfig.vue';
import {
  computed,
  defineComponent,
  getCurrentInstance,
  markRaw,
  nextTick,
  provide,
  reactive,
  ref,
  toRef,
  toRefs,
  watch,
} from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft } from '@element-plus/icons-vue';
import { ElMessageBox } from 'element-plus';
import uniqueId from '@form-create/utils/lib/unique';
import debounce from '@form-create/utils/lib/debounce';
import errorMessage from '../utils/message';
import hljs from '../utils/highlight/highlight.min';
import xml from '../utils/highlight/xml.min';
import javascript from '../utils/highlight/javascript.min';
import TypeSelect from './TypeSelect.vue';
import PropsInput from './PropsInput.vue';
import LanguageConfig from './language/LanguageConfig.vue';
import JsonPreview from './JsonPreview.vue';
import TemplatePanel from './TemplatePanel.vue';
import FcAiPanel from './ai/AiPanel.vue';
import Warning from './Warning.vue';
import mergeProps from '@form-create/utils/lib/mergeprops';
import {
  getFormTemplateManageDetail,
  saveTemplateDesign,
} from '@/api/formTemplateManage.js';

hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('xml', xml);

export default defineComponent({
  name: 'FcDesigner',
  components: {
    Warning,
    JsonPreview,
    LanguageConfig,
    TemplatePanel,
    FcAiPanel,
    PropsInput,
    TypeSelect,
    fcDraggable,
    DragForm: designerForm.$form(),
    ViewForm: viewForm.$form(),
    EventConfig,
    ArrowLeft,
  },
  props: {
    menu: Array,
    height: [String, Number],
    config: {
      type: Object,
      default: () => ({}),
    },
    mask: {
      type: Boolean,
      default: undefined,
    },
    locale: Object,
    handle: Array,
  },
  emits: [
    'active',
    'create',
    'copy',
    'delete',
    'drag',
    'inputData',
    'save',
    'publish',
    'clear',
    'copyRule',
    'pasteRule',
    'sortUp',
    'sortDown',
    'changeDevice',
    'previewSubmit',
    'previewReset',
    'changeField',
  ],
  setup(props) {
    const { menu, height, mask, locale, handle } = toRefs(props);
    const vm = getCurrentInstance();
    const router = useRouter();
    const fcx = reactive({ active: null });
    provide('fcx', fcx);
    provide('designer', vm);

    const configRef = toRef(props, 'config', {});
    const baseRule = toRef(configRef.value, 'baseRule', null);
    const componentRule = toRef(configRef.value, 'componentRule', {});
    const validateRule = toRef(configRef.value, 'validateRule', null);
    const formRule = toRef(configRef.value, 'formRule', null);
    const updateDefaultRule = toRef(configRef.value, 'updateDefaultRule', {});

    const dragHeight = computed(() => {
      const h = height.value;
      if (!h) return '100%';
      return is.Number(h) ? `${h}px` : h;
    });
    const fieldReadonly = computed(() => {
      return configRef.value.fieldReadonly === true;
    });
    const hiddenMenu = computed(() => {
      return configRef.value.hiddenMenu || [];
    });
    const hiddenItem = computed(() => {
      return configRef.value.hiddenItem || [];
    });
    const hiddenDragMenu = computed(() => {
      return configRef.value.hiddenDragMenu === true;
    });
    const hiddenDragBtn = computed(() => {
      return configRef.value.hiddenDragBtn === true;
    });
    const configFormOrderStyle = computed(() => {
      const def = ['base', 'props', 'style', 'event'];
      let sort = configRef.value.configFormOrder
        ? [...configRef.value.configFormOrder]
        : [];
      let value = [];
      if (!sort.length) {
        value = def;
      } else {
        [...sort, ...def].forEach((v) => {
          if (value.indexOf(v) === -1 && def.indexOf(v) > -1) {
            value.push(v);
          }
        });
      }
      return value
        .map((v) => {
          return `"${v}"`;
        })
        .join(' ');
    });
    let _t = globalT;
    if (locale.value) {
      _t = useLocale(locale).t;
    }
    const t = (...args) => _t(...args);

    const tidyRuleConfig = (orgRule, configRule, ...args) => {
      if (configRule) {
        if (is.Function(configRule)) {
          return configRule(...args);
        }
        if (configRule.rule) {
          let rule = configRule.rule(...args);
          if (configRule.prepend) {
            rule = [...rule, ...orgRule(...args)];
          } else if (configRule.append) {
            rule = [...orgRule(...args), ...rule];
          }
          return rule;
        }
      }
      return orgRule(...args);
    };

    const defaultMenus = ref(deepCopy(menus));
    console.log(tidyRuleConfig(validate, validateRule.value, { t }), '789');
    const data = reactive({
      cacheProps: {},
      operation: {
        idx: -1,
        list: [],
      },
      hiddenLeft: false,
      hiddenRight: false,
      moveRule: null,
      addRule: null,
      added: null,
      bus: Mitt(),
      device: configRef.value?.device || 'pc',
      activeModule: 'base',
      activeTab: 'form',
      activeMenuTab: 'menu',
      activeSubTab: 'config', // 子Tab：config=组件配置, style=组件样式
      activeRule: null,
      activePermission: {},
      children: ref([]),
      treeInfo: [],
      dragRuleList: {},
      eventShow: false,
      unloadStatus: false,
      previewStatus: 'form',
      t,
      preview: {
        state: false,
        rule: [],
        option: {},
        api: {},
      },
      inputForm: {
        state: false,
        rule: [],
        option: {},
        api: {},
        data: {},
        key: '',
      },
      dragForm: ref({
        rule: [],
        api: {},
      }),
      formOptions: {},
      oldOptionsKeys: [],
      form: {
        rule: tidyRuleConfig(form, formRule.value, { t }),
        api: {},
        option: {
          global: {
            input:
              configRef.value?.updateConfigOnBlur !== false
                ? {
                    modelEmit: 'blur',
                  }
                : {},
            select: {
              props: {
                clearable: true,
              },
            },
          },
          form: {
            labelPosition: 'left',
            size: 'small',
          },
          submitBtn: false,
        },
        value: {
          form: {},
          submitBtn: false,
        },
      },
      baseForm: {
        isShow: false,
        rule: tidyRuleConfig(field, baseRule.value, { t }),
        api: {},
        value: {},
        options: {
          global: {
            input:
              configRef.value?.updateConfigOnBlur !== false
                ? {
                    modelEmit: 'blur',
                  }
                : {},
          },
          form: {
            labelPosition: 'left',
            size: 'small',
          },
          submitBtn: false,
          mounted: (fapi) => {
            fapi.activeRule = data.activeRule;
            fapi.setValue(fapi.options.formData || {});
          },
        },
      },
      styleForm: {
        isShow: false,
        rule: style({ t }),
        api: {},
        value: {},
        options: {
          form: {
            labelPosition: 'left',
            size: 'small',
          },
          submitBtn: false,
          mounted: (fapi) => {
            fapi.activeRule = data.activeRule;
            fapi.setValue(fapi.options.formData || {});
          },
        },
      },
      validateForm: {
        isShow: false,
        rule: tidyRuleConfig(validate, validateRule.value, { t }),
        api: {},
        value: [],
        options: {
          global: {
            input:
              configRef.value?.updateConfigOnBlur !== false
                ? {
                    modelEmit: 'blur',
                  }
                : {},
          },
          form: {
            labelPosition: 'top',
            size: 'small',
          },
          submitBtn: false,
          mounted: (fapi) => {
            fapi.activeRule = data.activeRule;
            fapi.setValue(fapi.options.formData || {});
          },
        },
      },
      propsForm: {
        isShow: false,
        rule: [],
        api: {},
        value: {},
        options: {
          global: {
            input:
              configRef.value?.updateConfigOnBlur !== false
                ? {
                    modelEmit: 'blur',
                  }
                : {},
            inputNumber: {
              props: {
                controlsPosition: 'right',
              },
            },
          },
          form: {
            labelPosition: 'left',
            size: 'small',
          },
          submitBtn: false,
          mounted: (fapi) => {
            fapi.activeRule = data.activeRule;
            fapi.setValue(fapi.options.formData || {});
          },
        },
      },
      customForm: {
        isShow: false,
        config: null,
        key: '',
        rule: [],
        api: {},
        options: {
          global: {
            input:
              configRef.value?.updateConfigOnBlur !== false
                ? {
                    modelEmit: 'blur',
                  }
                : {},
          },
          form: {
            labelPosition: 'left',
            size: 'small',
          },
          submitBtn: false,
        },
      },
      // 模板相关
      templateId: null, // 从 URL 获取
      lastSavedHash: null, // 记录最后一次保存时的内容哈希，用于判断是否有未保存的修改
      // 字段验证相关
      pendingValidations: new Set(), // 存储所有正在进行的字段验证 Promise
    });

    watch(
      () => data.preview.state,
      function (n) {
        if (!n) {
          nextTick(() => {
            data.previewStatus = 'form';
            data.preview.rule = data.preview.option = null;
          });
        }
      },
    );

    let unWatchActiveRule = null;

    const propFieldDeepFn = (field, call) => {
      if (field[10] !== '>') {
        field = field.replace('formCreate', '');
        if (!field) return;
        field = lower(field);
      } else {
        field = field.replace('formCreate>', '');
      }
      const split = field.split('>');
      const lastField = split.pop();
      let source = data.activeRule;
      split.forEach((id, idx) => {
        if (!idx) {
          id = lower(id);
        }
        if (!source[id]) {
          source[id] = {};
        }
        source = source[id];
      });
      call({ source, field: lastField });
    };
    watch(
      () => locale.value,
      (n) => {
        _t = n ? useLocale(locale).t : globalT;
        methods.clearActiveRule();
        const formVal = data.form.api.formData && data.form.api.formData();
        const baseFormVal =
          data.baseForm.api.formData && data.baseForm.api.formData();
        const validateFormVal =
          data.validateForm.api.formData && data.validateForm.api.formData();
        data.validateForm.rule = tidyRuleConfig(validate, validateRule.value, {
          t,
        });
        data.baseForm.rule = tidyRuleConfig(field, baseRule.value, { t });
        data.form.rule = tidyRuleConfig(form, formRule.value, { t });
        data.cacheProps = {};
        const rule = data.activeRule;
        let propsVal = null;
        if (rule) {
          propsVal =
            data.propsForm.api.formData && data.propsForm.api.formData();
          data.propsForm.rule = data.cacheProps[rule._fc_id] =
            methods.getPropsRule(rule);
        }
        nextTick(() => {
          formVal && data.form.api.setValue(formVal);
          baseFormVal && data.baseForm.api.setValue(baseFormVal);
          validateFormVal && data.validateForm.api.setValue(validateFormVal);
          propsVal && data.propsForm.api.setValue(propsVal);
        });
      },
    );

    const menuList = computed(() => {
      return Array.isArray(menu.value) ? menu.value : defaultMenus.value;
    });

    const methods = {
      // 计算当前内容的哈希值，用于判断是否有未保存的修改
      getContentHash() {
        const ruleJson = JSON.stringify(methods.getJson());
        const optionsJson = JSON.stringify(methods.getOptionsJson());
        // 简单的哈希算法：将两个JSON字符串拼接后计算长度和部分字符
        return `${ruleJson.length}-${optionsJson.length}-${ruleJson.slice(0, 10)}-${optionsJson.slice(0, 10)}`;
      },
      //点击画布
      handleCanvas() {
        console.log('handleCanvas', data.activeRule);
        methods.clearActiveRule();
      },
      handleBack() {
        const isTemplateMode = !!data.templateId;
        const message = isTemplateMode
          ? '您在模板设计页编辑的数据尚未保存，返回后修改内容将丢失。'
          : '您在表单设计页编辑的数据尚未暂存 / 发布，返回后修改内容将丢失。';
        const confirmText = isTemplateMode ? '更新并返回' : '暂存并返回';

        // 计算当前内容的哈希，用于判断是否有未保存的修改
        const currentHash = methods.getContentHash();
        const hasUnsavedChanges = currentHash !== data.lastSavedHash;

        // 如果内容没有变化，直接返回
        if (!hasUnsavedChanges) {
          methods.doBack();
          return;
        }

        ElMessageBox.confirm(message, '提示', {
          confirmButtonText: confirmText,
          cancelButtonText: '放弃修改',
          type: 'warning',
          distinguishCancelAndClose: true, // 区分点击"取消"按钮和点击关闭按钮
        })
          .then(async () => {
            if (isTemplateMode) {
              // 模板设计模式：调用更新接口
              await methods.handleUpdateTemplate();
              methods.doBack();
            } else {
              // 表单设计模式：触发 save 事件
              vm.emit('save', {
                rule: methods.getJson(),
                options: methods.getOptionsJson(),
              });
              methods.doBack();
            }
          })
          .catch((action) => {
            // action: 'cancel' 表示点击了"取消"按钮
            // action: 'close' 表示点击了关闭按钮(X)或按了ESC键
            if (action === 'cancel') {
              methods.doBack();
            }
            // 点击 X 或 ESC 时什么都不做，仅关闭弹窗
          });
      },
      doBack() {
        if (router && typeof router.back === 'function') {
          router.back();
        } else if (
          typeof globalThis !== 'undefined' &&
          globalThis.history &&
          typeof globalThis.history.back === 'function'
        ) {
          globalThis.history.back();
        }
      },
      setDevice(device) {
        data.device = device;
        vm.emit('changeDevice', device);
      },
      unWatchActiveRule() {
        unWatchActiveRule && unWatchActiveRule();
        unWatchActiveRule = null;
      },
      watchActiveRule() {
        methods.unWatchActiveRule();
        unWatchActiveRule = watch(
          () => data.activeRule,
          function (n) {
            n && methods.updateRuleFormData();
          },
          { deep: true, flush: 'post' },
        );
      },
      makeChildren(children) {
        return reactive({ children }).children;
      },
      addMenu(config) {
        if (!config.name) return;
        if (!config.list) {
          config.list = [];
        }
        let flag = true;
        menuList.value.forEach((v, i) => {
          if (v.name === config.name) {
            menuList.value[i] = config;
            flag = false;
          }
        });
        if (flag) {
          if (config.before) {
            menuList.value.unshift(config);
          } else {
            menuList.value.push(config);
          }
        }
      },
      removeMenu(name) {
        [...menuList.value].forEach((v, i) => {
          if (v.name === name) {
            menuList.value.splice(i, 1);
          }
        });
      },
      setMenuItem(name, list) {
        menuList.value.forEach((v) => {
          if (v.name === name) {
            v.list = list;
          }
        });
      },
      appendMenuItem(name, item) {
        menuList.value.forEach((v) => {
          if (v.name === name) {
            if (!v.list) {
              v.list = [];
            }
            v.list.push(...(Array.isArray(item) ? item : [item]));
          }
        });
      },
      removeMenuItem(item) {
        menuList.value.forEach((v) => {
          let idx;
          if (is.String(item)) {
            [...v.list].forEach((menu, idx) => {
              if (menu.name === item) {
                v.list.splice(idx, 1);
              }
            });
          } else {
              idx = v.list.indexOf(item);
              if (idx > -1) {
                v.list.splice(idx, 1);
              }
            }
        });
      },
      addComponent(component) {
        if (Array.isArray(component)) {
          component.forEach((v) => {
            data.dragRuleList[v.name] = v;
            v.menu && methods.appendMenuItem(v.menu, v);
          });
        } else {
          data.dragRuleList[component.name] = component;
          component.menu && methods.appendMenuItem(component.menu, component);
        }
      },
      openInputData(state) {
        data.inputForm.state =
          state === undefined ? !data.inputForm.state : !!state;
        if (data.inputForm.state) {
          data.inputForm.rule = designerForm.parseJson(methods.getJson());
          data.inputForm.option = designerForm.parseJson(
            methods.getOptionsJson(),
          );
          data.inputForm.option.formData = deepCopy(data.inputForm.data);
          data.inputForm.option.appendValue = false;
          data.inputForm.option.submitBtn.show = false;
          data.inputForm.option.resetBtn.show = false;
          methods.clearActiveRule();
        }
      },
      inputSave() {
        const formData = data.inputForm.api.formData();
        Object.keys(formData).forEach((k) => {
          if (isNull(formData[k])) {
            delete formData[k];
          }
        });
        const flag =
          JSON.stringify(data.inputForm.data) !== JSON.stringify(formData);
        data.inputForm.data = formData;
        data.inputForm.state = false;
        vm.emit('inputData', formData);
        flag && methods.addOperationRecord();
      },
      inputClear() {
        methods.inputReset({});
      },
      inputReset(formData) {
        data.inputForm.rule = designerForm.parseJson(methods.getJson());
        data.inputForm.option.formData =
          formData || deepCopy(data.inputForm.data);
        data.inputForm.key = uniqueId();
      },
      setFormData(formData) {
        data.inputForm.data = formData || {};
      },
      getFormData() {
        return data.inputForm.data;
      },
      getParent(rule) {
        let parent = rule.__fc__.parent.rule;
        const config = parent._menu;
        if (config && config.inside) {
          rule = parent;
          parent = parent.__fc__.parent.rule;
        }
        return { root: parent, parent: rule };
      },
      copyName() {
        copyTextToClipboard(data.activeRule.name);
      },
      updateName() {
        data.activeRule.name = 'ref_' + uniqueId();
      },
      makeDrag(group, tag, children, on, slot) {
        return {
          type: 'DragBox',
          wrap: {
            show: false,
          },
          col: {
            show: false,
          },
          inject: true,
          props: {
            rule: {
              props: {
                tag: 'el-col',
                group: {
                  name: group === true ? 'default' : group,
                  put(...args) {
                    return methods.dragPut(...args);
                  },
                },
                swapThreshold: tag === 'draggable' ? 0.25 : 0.8,
                ghostClass: 'ghost',
                animation: 150,
                // handle: '._fd-drag-btn', // 已移除手柄限制，整个组件都可以拖拽
                emptyInsertThreshold: 0,
                direction: 'auto',
                itemKey: '_fc_id',
              },
            },
            tag,
          },
          children,
          slot,
          on,
        };
      },
      clearDragRule() {
        methods.setRule([]);
        methods.addOperationRecord();
        data.unloadStatus = false;
        vm.emit('clear');
      },
      makeDragRule(children) {
        return methods.makeChildren([
          methods.makeDrag(true, 'draggable', children, {
            add: (inject, evt) => methods.dragAdd(children, evt),
            end: (inject, evt) => methods.dragEnd(children, evt),
            start: (inject, evt) => methods.dragStart(children, evt),
            unchoose: (inject, evt) => methods.dragUnchoose(children, evt),
          }),
        ]);
      },
      /**
       * 添加一个正在进行的字段验证 Promise
       * @param {Promise} promise - 验证 Promise
       */
      addPendingValidation(promise) {
        data.pendingValidations.add(promise);
        promise.finally(() => {
          data.pendingValidations.delete(promise);
        });
      },
      /**
       * 等待所有字段验证完成
       * @returns {Promise} - 所有验证完成后的 Promise
       */
      async waitForValidations() {
        // 强制失焦当前活动元素，触发字段验证
        if (document.activeElement && document.activeElement.blur) {
          document.activeElement.blur();
        }
        // 等待 nextTick 确保 blur 事件已触发
        await nextTick();
        // 等待所有正在进行的验证完成
        if (data.pendingValidations.size > 0) {
          await Promise.all(Array.from(data.pendingValidations));
        }
      },
      async handleSave() {
        // 等待所有字段验证完成
        await methods.waitForValidations();
        vm.emit('save', {
          rule: methods.getJson(),
          options: methods.getOptionsJson(),
        });
      },
      async handlePublish() {
        // 等待所有字段验证完成
        await methods.waitForValidations();
        ElMessageBox.confirm(
          '请确认当前表单是否已关联流程，若已关联，需重新发布对应流程以应用最新表单数据。',
          '提示',
          {
            confirmButtonText: '发布',
            cancelButtonText: '取消',
            type: 'warning',
          },
        )
          .then(() => {
            vm.emit('publish', {
              rule: methods.getJson(),
              options: methods.getOptionsJson(),
            });
          })
          .catch(() => {
            // 用户点击取消
          });
      },
      /**
       * 应用模板到画布（表单设计模式）
       * @param {String} templateId - 模板ID
       */
      async applyTemplate(templateId) {
        try {
          const res = await getFormTemplateManageDetail(templateId);
          if (res?.data?.code === 0 && res.data.data) {
            const { formContent, componentContent } = res.data.data;
            const rule = componentContent ? JSON.parse(componentContent) : [];
            const options = formContent ? JSON.parse(formContent) : {};

            // 检查画布是否有组件（检查 data.dragForm.rule[0].children）
            const canvasChildren = data.dragForm.rule[0]?.children || [];
            const hasComponents = canvasChildren.length > 0;

            if (hasComponents) {
              // 有组件，询问是否覆盖
              ElMessageBox.confirm(
                '画布中已有组件，应用模板将清空现有组件。是否继续？',
                '提示',
                {
                  confirmButtonText: '应用模板',
                  cancelButtonText: '取消',
                  type: 'warning',
                },
              )
                .then(() => {
                  // 确认覆盖
                  methods.setRule(rule);
                  methods.setOptions(options);
                  vm.proxy.$message.success('模板已应用');
                  // 应用模板后不更新哈希，让用户保存后才更新
                })
                .catch(() => {
                  // 用户取消
                });
            } else {
              // 画布为空，直接应用
              methods.setRule(rule);
              methods.setOptions(options);
              vm.proxy.$message.success('模板已应用');
              // 应用模板后不更新哈希，让用户保存后才更新
            }
          }
        } catch (error) {
          console.error('应用模板失败:', error);
          vm.proxy.$message.error('应用模板失败');
        }
      },
      /**
       * 更新模板（模板设计模式）
       */
      async handleUpdateTemplate() {
        if (!data.templateId) {
          vm.proxy.$message.warning('未找到模板信息');
          return;
        }

        try {
          const formContent = JSON.stringify(methods.getOptionsJson());
          const componentContent = JSON.stringify(methods.getJson());
          const res = await saveTemplateDesign({
            id: data.templateId,
            formContent,
            componentContent,
          });

          if (res?.data?.code === 0) {
            vm.proxy.$message.success('模板更新成功');
            // 保存成功后更新哈希，标记为已保存状态
            data.lastSavedHash = methods.getContentHash();
          } else {
            vm.proxy.$message.error(res?.data?.msg || '更新失败');
          }
        } catch (error) {
          console.error('更新模板失败:', error);
          vm.proxy.$message.error('更新模板失败');
        }
      },
      /**
       * 标记内容为已保存状态（供父组件在保存成功后调用）
       */
      markAsSaved() {
        data.lastSavedHash = methods.getContentHash();
      },
      /**
       * 初始化模板模式（从 URL 获取 templateId）
       */
      initTemplateMode() {
        const urlParams = new URLSearchParams(window.location.search);
        data.templateId = urlParams.get('templateId') || null;
      },
      /**
       * 模板设计模式：初始化加载模板内容
       */
      async initTemplateContent() {
        if (!data.templateId) return;

        try {
          const res = await getFormTemplateManageDetail(data.templateId);
          if (res?.data?.code === 0 && res.data.data) {
            const { formContent, componentContent } = res.data.data;
            const rule = componentContent ? JSON.parse(componentContent) : [];
            const options = formContent ? JSON.parse(formContent) : {};
            methods.setRule(rule);
            methods.setOptions(options);
            // 加载模板后记录初始哈希
            data.lastSavedHash = methods.getContentHash();
          }
        } catch (error) {
          console.error('加载模板失败:', error);
          vm.proxy.$message.error('加载模板失败');
        }
      },
      previewSubmit(...args) {
        vm.emit('previewSubmit', ...args);
      },
      previewReset(...args) {
        vm.emit('previewReset', ...args);
      },
      openPreview() {
        data.preview.state = true;
        const rule = methods.getJson();
        const options = methods.getOptionsJson();
        data.preview.rule = designerForm.parseJson(rule);
        // 尝试通过 option.global.info 配置 tooltip 的 placement
        // form-create 库支持通过 option.global.info 配置提示组件的属性
        // 参考文档: https://www.form-create.com/v3/element-ui/global#%E6%82%AC%E6%B5%AE%E6%8F%90%E7%A4%BA%E6%A1%86-info
        const parsedOptions = designerForm.parseJson(options);
        if (!parsedOptions.global) {
          parsedOptions.global = {};
        }
        // 设置 info 为 tooltip 类型，并配置 placement 为 bottom
        parsedOptions.global.info = {
          type: 'tooltip',
          placement: 'bottom',
          ...parsedOptions.global.info, // 保留原有配置
        };
        data.preview.option = parsedOptions;
        const useV2 = methods.getConfig('useTemplate', false);
        data.preview.component = hljs.highlight(
          useV2 ? formTemplate(rule, options) : formTemplateV3(rule, options),
          { language: 'xml' },
        ).value;
        data.preview.html = hljs.highlight(htmlTemplate(rule, options), {
          language: 'xml',
        }).value;
      },
      copyCode() {
        copyTextToClipboard(this.$refs.previewCode.innerText);
      },
      getHtml() {
        return htmlTemplate(methods.getJson(), methods.getOptionsJson());
      },
      getRule() {
        return methods.parseRule(deepCopy(data.dragForm.rule[0].children));
      },
      getJson() {
        return designerForm.toJson(methods.getRule());
      },
      getOption() {
        const options = deepCopy(data.formOptions);
        [
          'onReset',
          'onSubmit',
          'beforeSubmit',
          'onCreated',
          'onMounted',
          'onReload',
          'onChange',
          'beforeFetch',
        ].forEach((key) => {
          delete options[key];
        });
        Object.keys(options._event || {}).forEach((k) => {
          if (options._event[k]) {
            options[k] = options._event[k];
          }
        });
        delete options._event;
        options.submitBtn = options._submitBtn;
        options.resetBtn = options._resetBtn;
        options.resetBtn.innerText = t('props.reset');
        options.submitBtn.innerText = t('props.submit');
        const formData = deepCopy(data.inputForm.data);
        if (Object.keys(formData).length > 0) {
          options.formData = formData;
        }
        if (options.language) {
          Object.keys(options.language).forEach((k) => {
            Object.keys(options.language[k]).forEach((id) => {
              if (!options.language[k][id]) {
                delete options.language[k][id];
              }
            });
            if (!Object.keys(options.language[k]).length) {
              delete options.language[k];
            }
          });
        }
        Object.keys(options).forEach((k) => {
          if (is.Object(options[k]) && !Object.keys(options[k]).length) {
            delete options[k];
          }
        });
        delete options._submitBtn;
        delete options._resetBtn;
        return options;
      },
      getOptions() {
        return methods.getOption();
      },
      getOptionsJson() {
        return designerForm.toJson([methods.getOption()]).slice(1).slice(0, -1);
      },
      setRule(rules) {
        if (!rules) {
          rules = [];
        }
        data.children = ref(
          methods.loadRule(
            is.String(rules) ? designerForm.parseJson(rules) : deepCopy(rules),
          ),
        );
        methods.clearActiveRule();
        data.dragForm.rule = methods.makeDragRule(
          methods.makeChildren(data.children),
        );
        methods.updateTree();
      },
      setBaseRuleConfig(rule, append) {
        baseRule.value = { rule, append };
        data.baseForm.rule = tidyRuleConfig(field, baseRule.value, { t });
      },
      setComponentRuleConfig(name, rule, append) {
        componentRule.value[name] = { rule, append };
        data.cacheProps = {};
        const activeRule = data.activeRule;
        if (activeRule) {
          const propsVal =
            data.propsForm.api.formData && data.propsForm.api.formData();
          data.propsForm.rule = data.cacheProps[activeRule._fc_id] =
            tidyRuleConfig(
              activeRule._menu.props,
              componentRule.value && componentRule.value[activeRule._menu.name],
              activeRule,
              {
                t,
                api: data.dragForm.api,
              },
            );
          nextTick(() => {
            propsVal && data.propsForm.api.setValue(propsVal);
          });
        }
      },
      setValidateRuleConfig(rule, append) {
        validateRule.value = { rule, append };
        data.validateForm.rule = tidyRuleConfig(field, validateRule.value, {
          t,
        });
        console.log(data.validateForm, 'validateForm');
      },
      setFormRuleConfig(rule, append) {
        formRule.value = { rule, append };
        data.form.rule = tidyRuleConfig(field, formRule.value, { t });
      },
      clearActiveRule() {
        data.activeRule = null;
        data.activePermission = {};
        data.customForm.config = null;
        data.activeTab = 'form';
        fcx.active = '';
      },
      setOption(opt) {
        const defOptions = deepCopy(methods.getConfig('formOptions', {}));
        const defForm = defOptions.form || {};
        delete defOptions.form;
        let options = {
          ...defOptions,
          ...(is.String(opt) ? JSON.parse(opt) : deepCopy(opt || {})),
        };
        options.form = {
          inline: false,
          hideRequiredAsterisk: false,
          labelPosition: 'right',
          size: 'default',
          labelWidth: '95px',
          ...defForm,
          ...(options.form || {}),
        };
        options._event = {
          onReset: options.onReset || '',
          onSubmit: options.onSubmit || '',
          onCreated: options.onCreated || '',
          onMounted: options.onMounted || '',
          beforeSubmit: options.beforeSubmit || '',
          onReload: options.onReload || '',
          onChange: options.onChange || '',
          beforeFetch: options.beforeFetch || '',
        };
        if (!hasProperty(options, 'language')) {
          options.language = {};
        }
        options._resetBtn =
          typeof options.resetBtn === 'object'
            ? options.resetBtn
            : { show: options.resetBtn === true };
        options._submitBtn =
          typeof options.submitBtn === 'object'
            ? options.submitBtn
            : { show: options.submitBtn !== false };
        options.submitBtn = options.resetBtn = false;
        data.inputForm.data = options.formData || {};
        data.oldOptionsKeys = Object.keys(data.form.value);
        delete options.formData;
        data.formOptions = options;
        methods.updateOptionsValue();
      },
      setOptions(opt) {
        methods.setOption(opt);
      },
      mergeOptions(options) {
        ['form'].forEach((key) => {
          if (options[key]) {
            data.formOptions[key] = {
              ...(data.formOptions[key] || {}),
              ...options[key],
            };
          }
        });
        if (
          options.style &&
          (!data.formOptions.style ||
            data.formOptions.style.indexOf(options.style) === -1)
        ) {
          data.formOptions.style =
            (data.formOptions.style || '') + '\n' + options.style;
        }
        if (!data.formOptions.language) {
          data.formOptions.language = {};
        }
        if (options.language) {
          Object.keys(options.language).forEach((key) => {
            data.formOptions.language[key] = {
              ...(data.formOptions.language[key] || {}),
              ...options.language[key],
            };
          });
        }
        if (options.languageKey) {
          const language = methods.getConfig('localeOptions', [
            { value: 'zh-cn', label: '简体中文' },
            { value: 'en', label: 'English' },
          ]);
          options.languageKey.forEach((key) => {
            language.forEach(({ value }) => {
              if (!data.formOptions.language[value]) {
                data.formOptions.language[value] = {};
              }
              if (!data.formOptions.language[value][key]) {
                data.formOptions.language[value][key] = '';
              }
            });
          });
        }
      },
      updateOptionsValue() {
        const old = {};
        data.oldOptionsKeys.forEach((k) => {
          old[k] = undefined;
        });
        const value = { ...old, ...data.formOptions.form };
        Object.keys(data.formOptions).forEach((key) => {
          const item = data.formOptions[key];
          value['>' + key] = item;
          value['formCreate' + upper(key)] = item;
          if (typeof item === 'object') {
            Object.keys(item).forEach((k) => {
              value[key + '>' + k] = item[k];
            });
          }
        });
        data.form.value = value;
      },
      loadRule(rules, pConfig, template) {
        const loadRule = [];
        rules.forEach((rule) => {
          if (is.String(rule)) {
            return loadRule.push(rule);
          }
          let config =
            data.dragRuleList[rule._fc_drag_tag] ||
            data.dragRuleList[rule.type];
          if (!config) {
            config = defaultDrag(rule);
            rule._fc_drag_tag = '_';
          }
          if (template) {
            rule._fc_template = template;
          }
          config && config.loadRule && config.loadRule(rule);
          rule.children = methods.loadRule(
            rule.children || [],
            config,
            template,
          );
          if (rule.control) {
            rule._control = rule.control;
            delete rule.control;
          }
          if (rule.computed) {
            rule._computed = rule.computed;
            delete rule.computed;
          }
          if (rule.on) {
            rule._on = rule.on;
            delete rule.on;
          }
          if (rule.hook) {
            rule._hook = rule.hook;
            delete rule.hook;
          }
          if (config) {
            const slot = rule.slot;
            let _config;
            if (pConfig && pConfig.slot && slot && slot !== 'default') {
              _config = methods.getSlotConfig(pConfig, slot, config);
            }
            delete rule.slot;
            rule = methods.makeRule(_config || config, rule);
            if (slot) {
              rule.slot = slot;
            }
          }
          loadRule.push(rule);
        });
        return loadRule;
      },
      // NOSONAR: S3776 - 递归解析表单组件树，处理 DragBox/col/row/tab/group 等多种容器类型
      parseRule(children, pSlot) {
        return [...children].reduce((initial, rule) => {
          let slot = pSlot;
          if (is.String(rule)) {
            initial.push(rule);
            return initial;
          } else if (rule.type === 'DragBox') {
            initial.push(
              ...methods.parseRule(rule.children, slot || rule.slot),
            );
            return initial;
          } else if (rule.type === 'DragTool') {
            slot = rule.slot || pSlot;
            rule = rule.children[0];
            if (is.String(rule)) {
              initial.push(rule);
              return initial;
            }
            if (rule.type === 'DragBox') {
              initial.push(
                ...methods.parseRule(rule.children, slot || rule.slot),
              );
              return initial;
            }
          }
          if (!rule) return initial;
          rule = { ...rule };
          if (slot && slot !== 'default') {
            rule.slot = slot;
          }
          if (rule.children && rule.children.length) {
            rule.children = methods.parseRule(rule.children);
          }

          delete rule.key;
          delete rule.component;
          if (rule._menu) {
            rule._menu.parseRule && rule._menu.parseRule(rule);
            delete rule._menu;
          }
          if (rule._fc_drag_tag === '_') {
            delete rule._fc_drag_tag;
          }
          if (rule._control) {
            rule.control = rule._control;
            delete rule._control;
          }
          if (rule._computed) {
            rule.computed = rule._computed;
            delete rule._computed;
          }
          if (!rule.slot) {
            delete rule.slot;
          }
          if (rule._on) {
            rule.on = rule._on;
            delete rule._on;
          }
          if (rule._hook) {
            rule.hook = rule._hook;
            delete rule._hook;
          }
          rule.props &&
            Object.keys(rule.props).forEach((k) => {
              const v = rule.props[k];
              if (isNull(v)) {
                delete rule.props[k];
              }
            });
          Object.keys(rule)
            .filter(
              (k) =>
                k.indexOf('__') === 0 ||
                (Array.isArray(rule[k]) && rule[k].length === 0) ||
                (is.Object(rule[k]) && Object.keys(rule[k]).length === 0),
            )
            .forEach((k) => {
              delete rule[k];
            });
          initial.push(rule);
          return initial;
        }, []);
      },
      fields() {
        return data.dragForm.api
          .all()
          .map((rule) => rule.field)
          .filter((id) => !!id);
      },
      formMounted() {
        data.form.api.hidden(true, configRef.value.hiddenFormConfig || []);
        data.form.api.disabled(true, configRef.value.disabledFormConfig || []);
      },
      baseChange(field, value, _, fapi) {
        methods.handleChange('', field, value, _, fapi);
      },
      formOptChange(field, value) {
        data.form.value[field] = value;
        if (field.indexOf('formCreate') === 0) {
          field = '>' + lower(field.replace('formCreate', ''));
        }
        if (field.indexOf('>') === -1) {
          field = 'form>' + field;
        }
        let source = data.formOptions;
        const split = field.split('>');
        const lastField = split.pop();
        split.forEach((k) => {
          if (k) {
            if (!source[k]) {
              source[k] = {};
            }
            source = source[k];
          }
        });
        source[lastField] = value;
      },
      propRemoveField(field, _, fapi) {
        if (
          data.activeRule &&
          fapi[data.activeRule._fc_id] === data.activeRule
        ) {
          methods.unWatchActiveRule();
          const org = field;
          data.dragForm.api.sync(data.activeRule);
          if (field.indexOf('__') !== 0) {
            if (field === 'formCreateChild') {
              delete data.activeRule.children[0];
            } else if (
              field.indexOf('formCreate') === 0 ||
              field.indexOf('>') > 0
            ) {
              if (field.indexOf('formCreate') < 0) {
                field = 'props>' + field;
              }
              propFieldDeepFn(field, ({ source, field }) => {
                delete source[field];
              });
            } else {
              delete data.activeRule.props[field];
            }
          }
          methods.watchActiveRule();
          data.activeRule._menu?.watch?.[org]?.({
            field: org,
            value: undefined,
            api: fapi,
            rule: data.activeRule,
            ctx: vm,
          });
        }
      },
      propChange(field, value, _, fapi) {
        methods.handleChange('props', field, value, _, fapi);
      },
      styleChange(field, value, _, fapi) {
        if (data.customForm.config) {
          return data.customForm.config.style.change(field, value);
        }
        methods.handleChange('', field, value, _, fapi);
      },
      // NOSONAR: S3776 - 表单字段变更处理，需处理组件联动/监听/激活规则状态切换等逻辑
      handleChange(key, field, value, _, fapi) {
        if (
          data.activeRule &&
          fapi[data.activeRule._fc_id] === data.activeRule
        ) {
          methods.unWatchActiveRule();
          const org = field;
          if (field.indexOf('__') !== 0) {
            if (field === 'formCreateChild') {
              data.activeRule.children[0] = value;
            } else if (
              field.indexOf('formCreate') === 0 ||
              field.indexOf('>') > 0
            ) {
              if (field.indexOf('formCreate') < 0) {
                field = (key ? key + '>' : '') + field;
              }
              propFieldDeepFn(field, ({ source, field }) => {
                if (isNull(value)) {
                  delete source[field];
                } else {
                  source[field] = value;
                }
              });
            } else if (key && isNull(value)) {
                delete data.activeRule[key][field];
              } else {
                (key ? data.activeRule[key] : data.activeRule)[field] = value;
              }
          }
          methods.watchActiveRule();
          data.activeRule._menu?.watch?.[org]?.({
            field: org,
            value,
            api: fapi,
            rule: data.activeRule,
            ctx: vm,
          });
        }
      },
      validateChange(field, value, _, fapi) {
        if (
          !data.activeRule ||
          data.validateForm.api[data.activeRule._fc_id] !== data.activeRule
        )
          return;
        methods.handleChange('', field, value, _, fapi);
        data.dragForm.api.refreshValidate();
        data.dragForm.api.nextTick(() => {
          data.dragForm.api.clearValidateState(data.activeRule.__fc__.id);
        });
      },
      triggerActive(rule) {
        let dragTool;
        if (is.String(rule)) {
          rule = methods.findRule(rule);
        }
        if (!rule) {
          return;
        }
        if (rule._menu.inside) {
          dragTool = rule.children[0];
        } else {
          dragTool = rule.__fc__.parent.rule;
        }
        if (dragTool && dragTool.type === 'DragTool') {
          const el = data.dragForm.api.el(dragTool.__fc__.id);
          if (el) {
            fcx.active = el.id;
            vm.emit('active', rule);
            methods.toolActive(rule);
          }
        }
      },
      customFormChange(field, value) {
        if (data.customForm.config) {
          data.customForm.config.change(field, value);
        }
      },
      customActive(config) {
        data.baseForm.isShow = false;
        data.propsForm.isShow = false;
        data.eventShow = false;
        data.validateForm.isShow = false;
        data.styleForm.isShow =
          !!config.style && methods.getConfig('showStyleForm') !== false;
        data.activeRule = null;
        data.activePermission = {};
        fcx.active = '';

        data.customForm.config = config;
        data.customForm.isShow = true;
        data.customForm.propsShow =
          config.props && methods.getConfig('showPropsForm') !== false;
        data.customForm.key = uniqueId();
        data.customForm.rule = data.customForm.propsShow
          ? config.props({ t })
          : [];
        data.customForm.options.formData = config.formData;
        if (config.style) {
          data.styleForm.value = config.style.formData || {};
        }
        nextTick(() => {
          data.activeTab = 'props';
          data.activeSubTab = 'config'; // 默认显示组件配置子Tab
        });
      },
      getPropsRule(rule) {
        let propsRule = tidyRuleConfig(
          rule._menu.props,
          componentRule.value && componentRule.value[rule._menu.name],
          rule,
          {
            t,
            api: data.dragForm.api,
          },
        );
        if (componentRule.value && componentRule.value.default) {
          const def = componentRule.value.default;
          propsRule = tidyRuleConfig(
            () => propsRule,
            is.Function(def)
              ? {
                  rule: def,
                  append: true,
                }
              : def,
            rule,
            {
              t,
              api: data.dragForm.api,
            },
          );
        }
        return propsRule;
      },
      findRule(id) {
        let rule = undefined;
        const findTree = (children) => {
          children.forEach((item) => {
            if (
              [item.rule.field, item.rule.name, item.rule._fc_id].indexOf(id) >
              -1
            ) {
              rule = item.rule;
            } else if (item.children) {
              findTree(item.children);
            }
          });
        };
        findTree(data.treeInfo);
        return rule;
      },
      toolActive(rule) {
        if (
          configRef.value.beforeActiveRule &&
          false === configRef.value.beforeActiveRule({ rule })
        ) {
          return;
        }
        methods.unWatchActiveRule();
        data.customForm.isShow = false;
        data.customForm.config = null;
        if (data.activeRule) {
          delete data.propsForm.api[data.activeRule._fc_id];
          delete data.baseForm.api[data.activeRule._fc_id];
          delete data.validateForm.api[data.activeRule._fc_id];
          delete data.styleForm.api[data.activeRule._fc_id];
          delete data.dragForm.api.activeRule;
        }
        const permission = methods.getPermission(rule);

        data.activeRule = rule;
        data.activePermission = permission;
        data.dragForm.api.activeRule = rule;

        nextTick(() => {
          data.activeTab = 'props';
          data.activeSubTab = 'config'; // 默认显示组件配置子Tab
          nextTick(() => {
            data.propsForm.api[data.activeRule._fc_id] = data.activeRule;
            data.baseForm.api[data.activeRule._fc_id] = data.activeRule;
            data.validateForm.api[data.activeRule._fc_id] = data.activeRule;
            data.styleForm.api[data.activeRule._fc_id] = data.activeRule;
          });
        });
        if (!data.cacheProps[rule._fc_id]) {
          data.cacheProps[rule._fc_id] = methods.getPropsRule(rule);
        }

        // 先设置 isShow 状态
        const input = hasProperty(rule, 'field');
        data.baseForm.isShow =
          permission.base !== false &&
          input &&
          rule.input !== false &&
          methods.getConfig('showBaseForm') !== false;
        data.propsForm.isShow =
          permission.props !== false &&
          data.cacheProps[rule._fc_id].length > 0 &&
          methods.getConfig('showPropsForm') !== false;
        data.styleForm.isShow =
          permission.style !== false &&
          rule._menu.style !== false &&
          methods.getConfig('showStyleForm') !== false;
        data.eventShow =
          permission.event !== false &&
          rule._menu.event !== false &&
          methods.getConfig('showEventForm') !== false;
        const showValidateForm = methods.getConfig('showValidateForm');
        data.validateForm.isShow =
          permission.validate !== false &&
          ((data.baseForm.isShow && showValidateForm !== false) ||
            showValidateForm === true) &&
          rule._menu.validate !== false;
        data.propsForm.rule = data.cacheProps[rule._fc_id];

        // 准备配置数据
        const hiddenItemConfig = methods.getConfig('hiddenItemConfig', {});
        const disabledItemConfig = methods.getConfig('disabledItemConfig', {});
        const hiddenField = uniqueArray([
          ...(permission.hiddenConfig || []),
          ...(hiddenItemConfig?.default || []),
          ...(hiddenItemConfig?.[rule._menu.name] || []),
        ]);
        const hiddenBaseField = [
          ...hiddenField,
          ...(rule._menu.hiddenBaseField || []),
        ];
        const disabledField = uniqueArray([
          ...(permission.disabledConfig || []),
          ...(disabledItemConfig?.default || []),
          ...(disabledItemConfig?.[rule._menu.name] || []),
        ]);

        // 等待 api 初始化后再操作
        initApiDelayed(rule, hiddenBaseField, hiddenField, disabledField);

        methods.updateRuleFormData();
        methods.watchActiveRule();
      },
      getConfig(key, def) {
        if (configRef.value && hasProperty(configRef.value, key)) {
          return configRef.value[key]
        }
        return def
      },
      getPermission(rule) {
        let permission = {};
        const matches = (itemVal, ruleVal) =>
          itemVal &&
          (Array.isArray(itemVal)
            ? itemVal.indexOf(ruleVal) > -1
            : itemVal === ruleVal);
        (configRef.value?.componentPermission || []).forEach((item) => {
          const flag =
            matches(item.field, rule.field) ||
            matches(item.name, rule.name) ||
            (item.id && matches(item.id, rule._fc_id)) ||
            (item.tag && matches(item.tag, rule._fc_drag_tag));
          if (flag) {
            permission = item.permission || {};
          }
        });
        return permission;
      },
      updateRuleFormData() {
        const rule = data.activeRule;
        let formData = {
          formCreateChild: '' + rule.children[0],
          'formCreateWrap>labelWidth': '',
        };
        const appendConfigData = configRef.value.appendConfigData;
        if (is.Function(appendConfigData)) {
          formData = { ...formData, ...appendConfigData(rule) };
        } else if (Array.isArray(appendConfigData)) {
          appendConfigData.forEach((v) => {
            formData[v] = undefined;
          });
        }
        Object.keys(rule).forEach((k) => {
          if (
            ['effect', 'config', 'payload', 'id', 'type', '_menu'].indexOf(k) <
            0
          )
            formData['formCreate' + upper(k)] = deepCopy(rule[k]);
        });
        Object.keys(rule.props).forEach((k) => {
          const item = rule.props[k];
          formData[k] = deepCopy(item);
          if (is.Object(item)) {
            Object.keys(item).forEach((sub) => {
              formData[k + '>' + sub] = deepCopy(item[sub]);
            });
          }
        });
        ['props', 'effect', 'attrs', 'style', 'wrap'].forEach((name) => {
          rule[name] &&
            typeof rule[name] === 'object' &&
            Object.keys(rule[name]).forEach((k) => {
              formData['formCreate' + upper(name) + '>' + k] = deepCopy(
                rule[name][k],
              );
            });
        });
        const configAttrs = rule._menu.attrs || {};
        Object.keys(configAttrs).forEach((k) => {
          formData['__' + k] = configAttrs[k]({ rule });
        });
        data.propsForm.value = formData;
        data.styleForm.value = {
          style: rule.style,
          class: rule.class,
          id: rule.id,
        };

        if (data.baseForm.isShow) {
          // 先获取 baseForm.rule 中定义的所有字段，用于清空旧值
          const baseFormRuleFields = new Set();
          if (data.baseForm.rule && Array.isArray(data.baseForm.rule)) {
            data.baseForm.rule.forEach((item) => {
              if (item.field) {
                baseFormRuleFields.add(item.field);
              }
            });
          }

          // 先清空 baseForm.value 中所有可能存在的字段，避免切换组件时保留上一个组件的值
          const clearedBaseFormValue = {};
          baseFormRuleFields.forEach((field) => {
            clearedBaseFormValue[field] = undefined;
          });

          data.baseForm.value = {
            ...clearedBaseFormValue,
            field: rule.field,
            title: rule.title || '',
            info: rule.info,
            _control: rule._control,
            ...formData,
          };
          data.validateForm.value = {
            validate: rule.validate ? [...rule.validate] : [],
            $required: formData.formCreate$required,
          };
          data.dragForm.api.refreshValidate();
          data.dragForm.api.nextTick(() => {
            data.dragForm.api.clearValidateState(rule.__fc__.id);
          });
        }
      },
      dragStart(children) {
        data.moveRule = children;
        data.added = false;
      },
      dragUnchoose(children, evt) {
        data.addRule = {
          children,
          oldIndex: evt.oldIndex,
        };
      },
      clickMenu(menu) {
        if (this.checkDragToContainer(menu)) {
          methods.dragMenu({
            menu,
            children: data.children,
            index: data.children.length,
          });
        }
      },
      checkOnly(menu) {
        let flag = false;
        data.dragForm.api.all().forEach((rule) => {
          flag =
            flag ||
            rule._fc_template === menu.name ||
            (rule._menu && rule._menu.name === menu.name);
        });
        if (flag) {
          errorMessage(
            data.t('struct.only', {
              label: t('com.' + menu.name + '.name') || menu.label,
            }),
          );
        }
        return flag;
      },
      dragMenu({ menu, children, index, slot }) {
        if (data.inputForm.state) {
          return;
        }
        if (menu.only && methods.checkOnly(menu)) {
          return;
        }
        methods.handleAddBefore();
        const dragRule = data.dragRuleList[menu.name];
        vm.emit('drag', {
          item: menu,
          dragRule,
        });
        const rule = methods.makeRule(data.dragRuleList[dragRule.name]);
        if (slot) {
          rule.slot = slot;
        }
        children.splice(index, 0, rule);
        const firstRule = rule.type === 'DragTool' ? rule.children[0] : rule;
        methods.handleAddAfter({ rule });
        if (firstRule && methods.getConfig('autoActive', true)) {
          nextTick(() => {
            methods.triggerActive(firstRule);
          });
        }
      },
      replaceField(rule) {
        const flag = ['array', 'object'].indexOf(rule._menu.subForm) > -1;
        let temp = methods.parseRule(deepCopy([rule]))[0];
        const autoResetName = false !== methods.getConfig('autoResetName');
        if (flag) {
          temp.field = uniqueId();
          if (autoResetName) {
            temp.name = 'ref_' + uniqueId();
          }
        }
        temp = designerForm.toJson(temp);
        if (flag) {
          temp = methods.batchReplaceUni(temp);
        } else {
          temp = methods.batchReplaceField(temp);
          if (autoResetName) {
            temp = methods.batchReplaceName(temp);
          }
        }
        return methods.loadRule([designerForm.parseJson(temp)])[0];
      },
      batchReplaceField(json) {
        const regex = /"field"\s*:\s*"(\w+)"/g;
        json = json.replace(regex, (match, p1) => {
          const key = uniqueId();
          return `"field":"${key}"`;
        });
        return methods.batchReplaceUni(json);
      },
      batchReplaceUni(json) {
        const regex = /"_fc_id"\s*:\s*"(\w+)"/g;
        json = json.replace(regex, () => {
          return `"_fc_id":"id_${uniqueId()}"`;
        });
        return json;
      },
      batchReplaceName(json) {
        const regex = /"name"\s*:\s*"ref_(\w+)"/g;
        json = json.replace(regex, () => {
          return `"name":"ref_${uniqueId()}"`;
        });
        return json;
      },
      getTrueRule(rule) {
        if (!rule) {
          return;
        }
        if (rule._menu) {
          return rule._menu._get();
        }
        if (rule._config) {
          return rule._config._get();
        }
      },
      checkDragToContainer(menu) {
        return (
          !menu.allowDragTo ||
          (Array.isArray(menu.allowDragTo)
            ? menu.allowDragTo.indexOf('draggable') > -1
            : menu.allowDragTo === 'draggable')
        );
      },
      dragPut(to, from, dragEl) {
        const toRule = methods.getTrueRule(to.el.__rule__);
        const _menu = dragEl._underlying_vm_.__fc__
          ? dragEl._underlying_vm_._config || dragEl._underlying_vm_._menu
          : dragEl._underlying_vm_;
        if (!toRule) {
          return !_menu || this.checkDragToContainer(_menu);
        }
        const toMenu = toRule._menu;
        const _fc_allow_drag = dragEl._fc_allow_drag || {};
        if (_fc_allow_drag[toRule._fc_id] === undefined) {
          const _rule = methods.getTrueRule(dragEl._underlying_vm_);
          _fc_allow_drag[toRule._fc_id] = !(
            _menu &&
            toMenu &&
            !methods.checkDrag({
              menu: _menu,
              toMenu,
              rule: _rule,
              toRule,
            })
          );
          dragEl._fc_allow_drag = _fc_allow_drag;
        }
        return dragEl._fc_allow_drag[toRule._fc_id];
      },
      checkDrag({ menu, toMenu, rule, toRule }) {
        if (!methods.checkAllowDrag(menu, toMenu)) {
          return false;
        }
        if (
          toRule.children &&
          toMenu.maxChildren &&
          toMenu.maxChildren <= toRule.children[0]?.children?.length
        ) {
          return false;
        }
        if (
          menu.checkDrag &&
          false ===
            menu.checkDrag({
              menu,
              toMenu,
              rule,
              toRule,
              designer: vm,
            })
        ) {
          return false;
        }
        if (
          toMenu.checkDrag &&
          false ===
            toMenu.checkDrag({
              menu,
              toMenu,
              rule,
              toRule,
              designer: vm,
            })
        ) {
          return false;
        }
        if (
          configRef.value.checkDrag &&
          false ===
            configRef.value.checkDrag({
              menu,
              toMenu,
              rule,
              toRule,
            })
        ) {
          return false;
        }
        return true;
      },
      checkAllowDrag(from, to) {
        function checkDragCondition(tmp) {
          if (Array.isArray(tmp)) {
            tmp = { item: tmp };
          }
          if (toArray(tmp.item).indexOf(from.name) > -1) {
            return true;
          }
          return toArray(tmp.menu).indexOf(from.menu) > -1;
        }

        const globalAllowDrag = methods.getConfig('allowDrag', {})[to.name];
        const globalDenyDrag = methods.getConfig('denyDrag', {})[to.name];
        if (
          from.allowDragTo &&
          (Array.isArray(from.allowDragTo)
            ? from.allowDragTo.indexOf(to.name) === -1
            : from.allowDragTo !== to.name)
        ) {
          return false;
        }
        if (to.allowDrag && checkDragCondition(to.allowDrag)) {
          return true;
        }
        if (globalAllowDrag && checkDragCondition(globalAllowDrag)) {
          return true;
        }
        if (to.allowDrag || globalAllowDrag) {
          return false;
        }
        if (to.denyDrag && checkDragCondition(to.denyDrag)) {
          return false;
        }
        return !(globalDenyDrag && checkDragCondition(globalDenyDrag));
      },
      dragAdd(children, evt, slot) {
        delete evt.item._fc_allow_drag;
        const newIndex = evt.newIndex;
        const menu = evt.item._underlying_vm_ || evt.item.__rule__;
        data.added = true;
        if (menu && menu.__fc__) {
          if (data.addRule) {
            methods.handleSortBefore();
            const rule = data.addRule.children.splice(
              data.addRule.children.indexOf(menu),
              1,
            )[0];
            if (slot) {
              rule.slot = slot;
            } else {
              delete rule.slot;
            }
            children.splice(newIndex, 0, rule);
            methods.handleSortAfter({ rule: rule });
          }
        } else {
          methods.dragMenu({ menu, children, index: newIndex, slot });
        }
        // data.dragForm.api.refresh();
      },
      dragEnd(children, { item, newIndex, oldIndex }, slot) {
        delete item._fc_allow_drag;
        if (
          !data.added &&
          !(data.moveRule === children && newIndex === oldIndex)
        ) {
          methods.handleSortBefore();
          const rule = data.moveRule.splice(oldIndex, 1);
          if (slot) {
            rule.slot = slot;
          }
          children.splice(newIndex, 0, rule[0]);
          methods.handleSortAfter({ rule: rule[0] });
        }
        data.moveRule = null;
        data.addRule = null;
        data.added = false;
      },
      getSlotConfig(pConfig, slot, config) {
        let slotConfig = {};
        (pConfig.slot || []).forEach((item) => {
          if (item.name === slot) {
            slotConfig = item.config || {};
          }
        });
        return {
          ...config,
          dragBtn: false,
          handleBtn: config.children ? ['addChild'] : false,
          ...slotConfig,
        };
      },
      // NOSONAR: S3776 - 表单组件规则生成，处理默认规则/自定义规则/更新规则等多种情况
      makeRule(config, _rule) {
        let rule = _rule || config.rule({ t });
        const updateRule =
          updateDefaultRule.value && updateDefaultRule.value[config.name];
        if (!_rule && updateRule) {
          if (typeof updateRule === 'function') {
            try {
              updateRule(rule);
            } catch (e) {
              console.error(e);
            }
          } else {
            let _rule = deepCopy(updateRule);
            delete _rule.children;
            delete _rule.component;
            rule = mergeProps([rule, _rule]);
          }
        }
        rule._menu = markRaw({ ...config });
        rule._menu._get = () => {
          return rule;
        };
        if (!rule._fc_id) {
          rule._fc_id = 'id_' + uniqueId();
        }
        if (!rule.name) {
          rule.name = 'ref_' + uniqueId();
        }
        if (config.component) {
          rule.component = markRaw(config.component);
        }
        if (!rule._computed) {
          rule._computed = {};
        }
        if (!rule.effect) {
          rule.effect = {};
        }
        if (config.input && !rule.field) {
          rule.field = uniqueId();
        }
        // 字段ID统一转小写
        if (rule.field) {
          rule.field = rule.field.toLowerCase();
        }
        if (config.languageKey) {
          methods.mergeOptions({
            languageKey: config.languageKey,
          });
        }
        if (!hasProperty(rule, 'display')) {
          rule.display = true;
        }
        if (!hasProperty(rule, 'hidden')) {
          rule.hidden = false;
        }
        if (!rule.children) {
          rule.children = [];
        }
        rule._fc_drag_tag = config.name;
        let only = config.only === true;
        let drag;

        const children = rule.children || [];
        if (config.drag) {
          rule.children = [
            (drag = methods.makeDrag(
              config.drag,
              rule._menu ? rule._menu.name : rule.type,
              children,
              {
                end: (inject, evt) =>
                  methods.dragEnd(inject.self.children, evt),
                add: (inject, evt) =>
                  methods.dragAdd(inject.self.children, evt),
                start: (inject, evt) =>
                  methods.dragStart(inject.self.children, evt),
                unchoose: (inject, evt) =>
                  methods.dragUnchoose(inject.self.children, evt),
              },
            )),
          ];
          drag._config = rule._menu;
        }

        if (config.children && !_rule && !children.length) {
          for (let i = 0; i < (config.childrenLen || 1); i++) {
            const child = methods.makeRule(data.dragRuleList[config.children]);
            (drag || rule).children.push(child);
          }
        }
        const dragMask =
          mask.value !== undefined
            ? mask.value !== false
            : config.mask !== false;
        if (config.tool === false) {
          return rule;
        }
        if (config.inside) {
          rule.children = methods.makeChildren([
            {
              type: 'DragTool',
              props: {
                dragBtn: config.dragBtn !== false,
                children: config.children,
                mask: dragMask,
                handleBtn: config.handleBtn,
                only,
              },
              inject: true,
              on: {
                delete: ({ self }) => {
                  const parent = methods.getParent(self).parent;
                  if (
                    methods.handleRemoveBefore({ parent, rule: parent }) !==
                    false
                  ) {
                    parent.__fc__.rm();
                    vm.emit('delete', parent);
                    if (data.activeRule === parent) {
                      methods.clearActiveRule();
                    }
                    methods.handleRemoveAfter({ rule: parent });
                  }
                },
                create: ({ self }) => {
                  methods.handleAddBefore();
                  const top = methods.getParent(self);
                  vm.emit('create', top.parent);
                  const rule = methods.makeRule(top.parent._menu);
                  if (top.parent.slot) {
                    rule.slot = top.parent.slot;
                  }
                  top.root.children.splice(
                    top.root.children.indexOf(top.parent) + 1,
                    0,
                    rule,
                  );
                  methods.handleAddAfter({ rule: top.parent });
                },
                addChild: ({ self }) => {
                  methods.handleAddBefore();
                  const top = methods.getParent(self);
                  const config = top.parent._menu;
                  const item = data.dragRuleList[config.children];
                  if (!item) return;
                  const rule = methods.makeRule(item);
                  (!config.drag
                    ? top.parent
                    : top.parent.children[0]
                  ).children[0].children.push(rule);
                  methods.handleAddAfter({ rule });
                },
                copy: ({ self }) => {
                  methods.handleCopyBefore();
                  const top = methods.getParent(self);
                  vm.emit('copy', top.parent);
                  const temp = methods.replaceField(top.parent);
                  top.root.children.splice(
                    top.root.children.indexOf(top.parent) + 1,
                    0,
                    temp,
                  );
                  methods.handleCopyAfter({ rule: top.parent });
                },
                active: ({ self }) => {
                  const top = methods.getParent(self);
                  vm.emit('active', top.parent);
                  setTimeout(() => {
                    methods.toolActive(top.parent);
                  }, 10);
                },
              },
              _config: rule._menu,
              children: rule.children,
            },
          ]);
          return rule;
        } else {
          return {
            type: 'DragTool',
            props: {
              dragBtn: config.dragBtn !== false,
              children: config.children,
              mask: dragMask,
              handleBtn: config.handleBtn,
              only,
            },
            inject: true,
            display: !!rule.display,
            on: {
              delete: ({ self }) => {
                if (
                  methods.handleRemoveBefore({
                    parent: self,
                    rule: self.children[0],
                  }) !== false
                ) {
                  vm.emit('delete', self.children[0]);
                  self.__fc__.rm();
                  if (data.activeRule === self.children[0]) {
                    methods.clearActiveRule();
                  }
                  methods.handleRemoveAfter({ rule: self.children[0] });
                }
              },
              create: ({ self }) => {
                methods.handleAddBefore();
                vm.emit('create', self.children[0]);
                const top = methods.getParent(self);
                const rule = methods.makeRule(self.children[0]._menu);
                if (top.parent.slot) {
                  rule.slot = top.parent.slot;
                }
                top.root.children.splice(
                  top.root.children.indexOf(top.parent) + 1,
                  0,
                  rule,
                );
                methods.handleAddAfter({ rule });
              },
              addChild: ({ self }) => {
                methods.handleAddBefore();
                const config = self.children[0]._menu;
                const item = data.dragRuleList[config.children];
                if (!item) return;
                const rule = methods.makeRule(item);
                (!config.drag
                  ? self
                  : self.children[0]
                ).children[0].children.push(rule);
                methods.handleAddAfter({ rule });
              },
              copy: ({ self }) => {
                methods.handleCopyBefore();
                vm.emit('copy', self.children[0]);
                const top = methods.getParent(self);
                const temp = methods.replaceField(self.children[0]);
                if (self.slot) {
                  temp.slot = self.slot;
                }
                top.root.children.splice(
                  top.root.children.indexOf(top.parent) + 1,
                  0,
                  temp,
                );
                methods.handleCopyAfter({ rule: self.children[0] });
              },
              active: ({ self }) => {
                vm.emit('active', self.children[0]);
                setTimeout(() => {
                  methods.toolActive(self.children[0]);
                }, 10);
              },
            },
            _config: rule._menu,
            children: methods.makeChildren([rule]),
          };
        }
      },
      toolHandle(rule, event) {
        if (!rule._fc_drag_tag || rule._menu.tool === false) {
          rule.__fc__.rm();
          return;
        }
        let toolVm;
        if (rule._menu.inside) {
          toolVm = rule.children[0].__fc__.exportEl;
        } else {
          toolVm = rule.__fc__.parent.exportEl;
        }
        toolVm.$emit(event);
      },
      handleAddBefore() {},
      handleRemoveBefore({ rule }) {
        if (
          configRef.value.beforeRemoveRule &&
          false === configRef.value.beforeRemoveRule({ rule })
        ) {
          return false;
        }
      },
      handleCopyBefore() {},
      handleSortBefore() {},
      addOperationRecord() {
        const rule = methods.getJson();
        const formData = deepCopy(data.inputForm.data);
        const list = data.operation.list.slice(0, data.operation.idx + 1);
        list.push({ rule, formData });
        data.operation.list = list;
        data.operation.idx = list.length - 1;
        data.unloadStatus = list.length !== 1;
      },
      prevOperationRecord() {
        if (!data.operation.list[data.operation.idx - 1]) {
          return;
        }
        const item = data.operation.list[--data.operation.idx];
        methods.useOperationRecord(item);
        methods.clearActiveRule();
      },
      nextOperationRecord() {
        if (!data.operation.list[data.operation.idx + 1]) {
          return;
        }
        const item = data.operation.list[++data.operation.idx];
        methods.useOperationRecord(item);
        methods.clearActiveRule();
      },
      useOperationRecord(item) {
        data.inputForm.data = item.formData;
        methods.setRule(item.rule);
      },
      handleAddAfter() {
        methods.addOperationRecord();
        methods.updateTree();
      },
      handleRemoveAfter() {
        methods.addOperationRecord();
        methods.updateTree();
      },
      handleCopyAfter() {
        methods.addOperationRecord();
        methods.updateTree();
      },
      handleSortAfter() {
        methods.addOperationRecord();
        methods.updateTree();
      },
      treeChange(data) {
        methods.triggerActive(data.rule);
      },
      getFormDescription() {
        return getFormRuleDescription(methods.getDescription());
      },
      getDescription() {
        return getRuleDescription(data.dragForm.rule[0].children);
      },
      getSubFormDescription(rule) {
        let ctx = rule.__fc__ && rule.__fc__.parent;
        while (ctx) {
          if (
            ctx.rule._menu &&
            ['array', 'object'].indexOf(ctx.rule._menu.subForm) > -1
          ) {
            return getFormRuleDescription(
              getRuleDescription(ctx.rule.children),
            );
          } else {
            ctx = ctx.parent;
          }
        }
        return null;
      },
      getSubFormChildren(rule) {
        let ctx = rule.__fc__ && rule.__fc__.parent;
        while (ctx) {
          if (
            ctx.rule._menu &&
            ['array', 'object'].indexOf(ctx.rule._menu.subForm) > -1
          ) {
            return ctx.rule.children || [];
          } else {
            ctx = ctx.parent;
          }
        }
        return null;
      },
      updateTree: debounce(function () {
        nextTick(() => {
          data.treeInfo = getRuleTree(data.dragForm.rule[0].children);
        });
      }, 300),
      findTree(field) {
        let tree = undefined;
        const findTree = (children) => {
          children.forEach((item) => {
            if (item.rule.field === field) {
              tree = item.children;
            } else if (item.children) {
              findTree(item.children);
            }
          });
        };
        findTree(data.treeInfo);
        return tree || [];
      },
      handleDragenter(e) {
        data.bus.$emit('dragenter', e);
      },
      handleDragleave(e) {
        data.bus.$emit('dragleave', e);
      },
      handleDrop(e) {
        data.bus.$emit('drop', e);
      },
      changeEvent(on) {
        data.activeRule._on = on;
      },
      triggerHandle(item) {
        item.handle();
      },
      bindHotkey(event) {
        const isCtrlOrCmd = event.ctrlKey || event.metaKey;
        if (
          !getSelection().toString() &&
          isCtrlOrCmd &&
          event.target.tagName === 'BODY' &&
          [
            'ArrowUp',
            'ArrowDown',
            'Backspace',
            'c',
            'x',
            'z',
            'p',
            '1',
            '2',
            '3',
            '4',
          ].indexOf(event.key) > -1
        ) {
          event.preventDefault();
          if (data.inputForm.state) {
            return;
          }
          if (hotKey[event.key]) {
            hotKey[event.key](event);
          } else if ('1234'.indexOf(event.key) > -1) {
            hotKey.num(event);
          }
        }
      },
      // NOSONAR: S3776 - 粘贴 FormCreate 配置，需解析/验证/合并 JSON 组件树
      bindPaste(event) {
        if (data.inputForm.state) {
          return;
        }
        let content = event.clipboardData.getData('text/plain');
        if (content && content.indexOf('FormCreate:') === 0) {
          let children = data.children;
          content = content.slice(11, content.length);
          if (methods.getConfig('autoResetField') !== false) {
            content = methods.batchReplaceField(content);
          }
          if (methods.getConfig('autoResetName') !== false) {
            content = methods.batchReplaceName(content);
          }
          const copyRule = methods.loadRule([
            designerForm.parseJson(content),
          ])[0];
          let flag = true;
          if (data.activeRule && data.activeRule._menu.drag) {
            const _rule = methods.getTrueRule(copyRule);
            if (
              _rule &&
              !methods.checkDrag({
                rule: _rule,
                menu: _rule._menu,
                toRule: data.activeRule,
                toMenu: data.activeRule._menu,
              })
            ) {
              return;
            }
            if (data.activeRule._menu.inside) {
              children = data.activeRule.children[0].children[0].children;
            } else {
              children = data.activeRule.children[0].children;
            }
          } else if (data.customForm.config && data.customForm.config.onPaste) {
            data.customForm.config.onPaste(copyRule);
            flag = false;
          }
          if (flag) {
            children.push(copyRule);
          }
          methods.updateTree();
          methods.addOperationRecord();
          vm.emit('pasteRule', { event, copyRule });
        }
      },
    };
    methods.addDragRule = methods.addComponent;

    const hotKey = {
      z(e) {
        if (e.shiftKey) {
          methods.nextOperationRecord();
        } else {
          methods.prevOperationRecord();
        }
      },
      Backspace() {
        if (!data.activeRule) {
          return;
        }
        methods.toolHandle(data.activeRule, 'delete');
      },
      c(event) {
        const rule = data.activeRule;
        if (!rule) {
          return;
        }
        copyTextToClipboard(
          'FormCreate:' + designerForm.toJson(methods.parseRule([rule])[0]),
        );
        vm.emit('copyRule', { event, rule });
      },
      x(e) {
        if (!data.activeRule) {
          return;
        }
        hotKey.c(e);
        methods.toolHandle(data.activeRule, 'delete');
      },
      p() {
        methods.openPreview();
      },
      num(event) {
        const num = event.key;
        if (num === '1') {
          data.activeModule = 'base';
          data.activeMenuTab = 'menu';
        } else if (num === '2') {
          data.activeModule = 'base';
          data.activeMenuTab = 'tree';
        } else if (num === '3') {
          data.activeModule = 'json';
        } else if (num === '4') {
          data.activeModule = 'language';
        }
      },
      ArrowUp(event) {
        let rule = data.activeRule;
        if (!rule) {
          return;
        }
        if (!rule._menu.inside) {
          rule = rule.__fc__.parent.rule;
        }
        const parentRule = rule.__fc__.parent.rule;
        const idx = parentRule.children.indexOf(rule);

        if (parentRule.children.length > 1 && idx >= 0) {
          let direction = 0;
            if (event.key === 'ArrowUp') direction = -1;
            else if (event.key === 'ArrowDown') direction = 1;

          if (
            direction &&
            idx + direction >= 0 &&
            idx + direction < parentRule.children.length
          ) {
            parentRule.children.splice(idx, 1);
            parentRule.children.splice(idx + direction, 0, rule);
            methods.updateTree();
            methods.addOperationRecord();
            vm.emit('sort' + (event.key === 'ArrowUp' ? 'Up' : 'Down'), {
              event,
              rule,
            });
          }
        }
      },
      ArrowDown(event) {
        hotKey.ArrowUp(event);
      },
    };
    // 提取自 toolActive，减少函数嵌套层级
    const initApiDelayed = async (rule, hiddenBaseField, hiddenField, disabledField) => {
      await nextTick();
      if (data.baseForm.api.disabled) {
        data.baseForm.api.disabled(false);
        data.baseForm.api.hidden(false);
      }
      const l2Tasks = [];
      // L2a: 设置隐藏字段
      l2Tasks.push(() => {
        if (data.baseForm.api.all) {
          data.baseForm.api.all().forEach((item) => {
            if (item.name || item.field) {
              item.hidden =
                hiddenBaseField.indexOf(item.name) !== -1 ||
                hiddenBaseField.indexOf(item.field) !== -1;
            }
          });
        }
        if (data.propsForm.api.hidden) {
          data.propsForm.api.hidden(true, hiddenField);
        }
        if (
          !methods.getConfig('showControl', true) &&
          data.baseForm.api.hidden
        ) {
          data.baseForm.api.hidden(true, '_control');
        }
      });
      // 同步设置禁用字段
      if (disabledField.length && data.baseForm.api.disabled) {
        data.baseForm.api.disabled(true, disabledField);
        l2Tasks.push(() => {
          if (data.propsForm.api.disabled) {
            data.propsForm.api.disabled(true, disabledField);
          }
        });
      }
      // 校验表单
      if (data.validateForm.isShow) {
        l2Tasks.push(() => {
          if (data.validateForm.api.hidden) {
            data.validateForm.api.hidden(
              methods.getConfig('validateOnlyRequired') === true ||
                rule._menu.validate === 'required',
              ['validate'],
            );
          }
        });
      }
      await nextTick();
      l2Tasks.forEach((task) => task());
    };
    data.dragForm.rule = methods.makeDragRule(
      methods.makeChildren(data.children),
    );
    methods.setOption({});
    if (!menu.value) {
      methods.addComponent(ruleList);
    } else {
      ruleList.forEach((v) => {
        data.dragRuleList[v.name] = v;
      });
    }

    const inputCheckStatus = computed(() => {
      return Object.keys(data.inputForm.data).length > 0;
    });

    return {
      ...toRefs(data),
      ...methods,
      dragHeight,
      t,
      handle,
      inputCheckStatus,
      fieldReadonly,
      hiddenMenu,
      hiddenItem,
      hiddenDragMenu,
      hiddenDragBtn,
      menuList,
      configFormOrderStyle,
    };
  },
  created() {
    document.body.ondrop = (e) => {
      e.preventDefault();
      e.stopPropagation();
    };
    window.onbeforeunload = (e) => {
      if (this.unloadStatus && this.config?.exitConfirm !== false) {
        e.returnValue = this.t('designer.unload');
      }
    };
  },
  mounted() {
    // 初始化模板模式
    this.initTemplateMode();

    // 如果是模板设计模式，加载模板内容
    if (this.templateId) {
      this.initTemplateContent();
    }

    if (this.config?.hotKey !== false) {
      document.addEventListener('keydown', this.bindHotkey);
      document.addEventListener('paste', this.bindPaste);
    }
  },
  unmounted() {
    document.removeEventListener('keydown', this.bindHotkey);
    document.removeEventListener('paste', this.bindPaste);
  },
});
</script>

<style scoped>
._fc-watermark {
  background-image: url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAUAAAAAiCAYAAAAu2wBPAAABG2lUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4KPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iWE1QIENvcmUgNi4wLjAiPgogPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4KICA8cmRmOkRlc2NyaXB0aW9uIHJkZjphYm91dD0iIi8+CiA8L3JkZjpSREY+CjwveDp4bXBtZXRhPgo8P3hwYWNrZXQgZW5kPSJyIj8+l1vpCgAAAAFzUkdCAK7OHOkAAAAEc0JJVAgICAh8CGSIAAAQoElEQVR4nO1dW3KbSBf+usGM335lBQMjKVV6imYFI6/Azgoir2CcFdhegZMVRF5BnBVYs4I4T1QJMMwKwrw5GLr/B53GRwhdLTuZDF9VKgj6crr79OlzAwMNGjRo0KBBgwYNGjRo0KBBgwYNGjT4mSHiOP4MoL+Dtg48zxsDQBzH1wAGqyoopc7b7fbZDvpu0KBBg40hi6J4v4N2bpjwG2AN4QcAUsqrHfTdoEGDBltBWpY1fmwjSqlP7HqwZrWx53k3j+27QYMGDbaF7XleEsfxCMCQ3R8DSNZtREr5jl3/yR4l1BYAuJjVDBvtr0GDBt8VNgDkeX5p2/bQ3CyK4rLT6Yw2bYzM3xa7dVzxCxqkAC63aL91d3fXWlam1+slm7bbYDnCMBxqrV0A6Ha7Z+vUieO4lef5CQAIIW46nc53PfB833c3Kf8z8ZHv++7e3l7fsqxf6VZ6d3f31880xm1hA0C32x3HcZxgqqXBsqw3AEZbtHfKrlMm/FqY1f5GnuelW7R/6DjOUrqiKIIQYqyU2kqIN6jFGynlgK7P1qlwd3fXchzH8MMI31njdxznGsTfayAB4D0ZMc8EEnwfhBADAFBKlc8cx8Ht7e24KIrzbrc7/k4kbgVzmO1CgEt2zRl0EMexu0lDVSGnlHrPrk8qxT/hCaG1HgghPkRR9OEp+2nQ4EdFEARnjuPERvjVQWs9kFJeB0Fw9nyUbY/JZNKPouij4zixbdvuLtq02fV7AKWgKopigA20QKXUiZQP8lRKOWbX3C9YaoaPxEgpNWNG27b9a57nHvXXAjAMw/CvRhNswKGUOvjeNDwlgiAYSCm5NTZSSl3atn0DTLVz27aHZp9IKU/DMEx+9H0ihDgCcLTLNksBSMGQMUiLsyzrIo7j0wX1AAB5nh8b9VlKecgejStpMaXfjmuGj4FS6u9FqnsQBGMppfE5bmvON/hJ8W8z+TZBHMctpVRp+Witj2sEWwrgbDKZXFmW9RkAhBCn+A/uE64BoiiKS8uyBvSzhdmARhWpOVFIyPFkam5Ov+GVeMT4qdDtdsdRFKUAWkKI2iTvMAyPhBB/aK37QogUQKKU+lTdHEEQDGzb/hUA6hzHYRgeWZb1v6Io/qk6+n3fd/f39/8AgDzPZwQ2+WcGQohDrXVLCJFIKW8AXFb9o+ReOASA+/v7L3t7e0me50MhxKEQIsmy7JzT5fu+6zjOn3jweaVKqctVGz8MwyHNiSuESNapswmofXNQ1tIUx3HJL57n1QbKVq3JU4CtF5+fv/M8H9X1z2n0PO+S+O0NAGitP3U6ndGCMoeY7ruZ+SFeOmRpZkmWZe+rfRdFMRBCuPRztEyre/ny5U0URSNMM0DcIAgGpj+zDoav+doppd5XeblCW7qIlzmozVda6z4ALNoDZp6UUq9Y9UEcx+Xc8XY5Pav21owA7HQ6oziOL7Bc8MFMQrvdNo1x7a+M8NLG5SrreMvgxzZIUSPESTiUDnEhRPlMSnlye3s7FkK8NnQKIVxzotq2fQ4WBKDT9qNSCiREZwSg4zinSqkh1R2a+5PJpG9Z1scqDeSkPgvD8C1nXAoojADAsqx3SqkjKaVrntu2fQlKWwqC4Kxi/pixDW9vb8ffvn07rm6aRXMipRwGQXBebWsbRFF0AeZi4TTx+aZNNKSx1Gr5UsqPSqkWgHR/f//JgxVkUn7A/PzAcZzTIAjedrvdmYNdCHFqBEIQBC+EEBfsWQpgVCnjkRZWQko5jKLoXZZl7x3HuVZKufy54zjDMAyP+cHLDhhUXUR1kFK+zfP8EgDyPE9Y3RFdjqMoOsRsmtwXUHqb4TceYKH6AHAymUxev3z5cibfd9kerKvH54nRzfssxxkEwYmU8sI8q+ytOXpmBCDhCvM5gXMwb3GQkJspz4TcGzABtKO3TlaCBJNLP5PKfR4NvFFKfZJS/g/TMbS01gMAHwEcAMD9/f3YcRwAgBDiD94PnbbmZ4ufoAQj/FNQ4Mf3fdeyrGs8zMuVUuqLlPJXKt8SQnwIwzBdkDoyxIIDqiJkEpBAFkL0tdYDrfWAGK8UGjVzkiilLmlOqr6kbTEEAK31WGv9V3W+tdYXAI6B6aaVUg4BQEr5BhX+C4JggIfxb5tNsDZI+PEULrNe5RiklBdBELQWpQitM4dUJgEwFkK4xIcAcOI4zhDTMV8BSMx6YsorF77v37BDzdRL19Heaf4WliMLalD3jDRWM7YUwJjm5hWmvOxalnXt+/7v/NDlws/wBABYlvUHjcslBcEjGlKaG67QpPSvSs8Fu3W1ip45AbhFTuCMkMM0mGLAtb90F2+dLAPlnvW5D4SfgnmenzDN6V273X7L6p5TvSOt9SAMw2Gn0xn1er0kDMOxEGIghBjEcdxi2uGMQLRt+xWImShU36JyN6bOL7/88kFr3SLaDiqmxLlhDlrIOgHYwlRIHZsTe39/PyXBYITfTZZlrznTmZMRgGvGRo/e4EH4jdrt9jGfTzMnNXRsBKXUORcQNN+fqe9hEASX3W53TO6LxNz3fX/GvOcBNf4G0iaIokgvey6lHBqzijQ/APP+NN/335v1klKe+r5faw4DaCmlzvM8H9U8AwAIIca//fZbGZxh62Xqz2iZlOEwBODu7e0N8OC/4wJiF2gBSLTW55ZlXZk83IqvMc2ybEbIkZXzGYBJhzqmem+YcvKu0+mUe7A6LqNQtNvt18CsdaOUes33zrb08DQYAKWDuKxIOYHLMCPkWPCjenLs9LSWUp5GUaT5P6XUVzqtXSqW2LZd95ZKKqWcMe08z0uzLCsXQwjBI9elEKXouIEZ+4ielXOxv79/yOqcA9NFMCe7EGJcPaF7vV7CfKQuCbUq0izLDrrd7rjX6yW9Xi/xPC/lQSil1NvqRqTNk1THprUuaZZSzjBjdU4egbSqHXmelyqlSmHL6ddal2tDmxvAbKpV3fztGjT/rumvqgj0er2E00p+1zq863a7Z2a96oRknucz82zbNu8rqZrY/GAXQnDf2K4FIJRSx51OZ+R5XsroN75KKKXmfJFkZpoDfEhrBwCfsizzlFIHWZbNWYRa6/JQI4ViXaxDz6hKT50JjKIozi3LMtJ0EMex63leUi1HuYID87uS+3fE02LwxLl/NRhRcCAFpsIHzOysE8Zc2wPQN9pexQw+BHBFGp4LIC2K4r1lWUOuITLBUgaL9vb2XnFfSV3+lVLKZOvPaJQMVwu0DC7IDhcIT4M+o9OUS9aYk20xqrtp2/aNmQ/jCAdm3Q6YjeKX1oYQYuvEamNiL8Ld3d1fdDkw94QQo7qylmVdGc2Dj6HS30o/atVP5nleGkWR+Tm3Llprfq/OJbLSj78mkrqDhvvkpJSv6nhZCNHSeqps53nex4N7LAWQTCaTfhzHf+Z5/oJcQCDz39R5sS6RSqly7pfQ41bpqRWANaZqqTJWOh1Wcv/qtC2ApcXsEFd1X5PJ8/xv27ZvqptZCFEyhFLq70WNkr8BwDT4ACCtCIEBMNXwKPhxQ9G0GwB9M7FsM5TClnIUAZRJqINlA+SLug7tDCeVw2cO9/f3bhzHCRNAyaKyfE62gVLqn7r7tMlTTH1Zrrnf6/USE50UQgx833dJ2+I+1Y1fpWT9rlXXbEpgylcL2qodQ7XMFmSWqAg7AEBRFKllWXXFbzDNyKilZYu+kwWPuIA9klLOuUmMsAGmObrmmgdBlFLgvMrrbIit6KkVgJQTeIUHrWJQV65GyKVA7TvBW5/Wi6CU+tJut7faBOTA3hSXmM6D6/u+a4QT00RuAPRJ+wIe1PFFNF4ppb4s61AIcbPs+SIopVZqHEVRpC9fvuRaxkJQKsE2pABYOd+1mgoPhjiO8yf5DAf0+LmyCdbtY+dm5yOQgFLSaoJyc+BBnqqfdgOMVh3M5jn54uaCgLZtx0CpJDw28LY2PbUCEChzAo0ArDrOVwm5mXeC8YjTelfI8zxhZpW7pOiA/k+5qcnNMvJLHVG7X4Cp70IIMaT6RuMpzV9gTqAlWzJbLbTWidFAtNZXVZNqCRJMgy615hswNR0eSV5t/coHCmborQRDjsD80rtKpl8FrfUXI/gXuCOMa8UgeQ66loH48Aioj6JXYVnWKdOMlpatIOF9drvdtZQcy7LMW1q1SdoUJNmAjBLl4aO1/qvb7Y4WF33AQjuJUjAS87smGFIr5Mi5yJniOXP/FoKEWUI/j+q+DsJTLKraF5lgY3p2SuXKVAPmNugzh/6Mr/H+/p63WRtZjaLowgR1VvjxquBO8bm24zhuRVH0ldr+zB4Zult1/fFAwCNQO98824C/OmnAAgyuUuqMrmt9Uk+B+/v7sp+a99kBlBsaQP0YnhskUBL6OVz2ni995WcAbB5U4hF4nnvIcXt7e214mQVBBhVaZ6C1Hq5Lwy7oWe4omj0Ryg8k1Ag5HuFdlhbzXVGJ2F3zDR+G4VBK+dH8NpHbCoyQcen/8tSjgMKYfvaBefOXhPDItBFF0UfGGAiC4AQslWUThqTNmgLTCHkQBCembTLZS7OD05VlWTlOKeUHPieTyaTP00AeA8dxPnIhSPNdRuVRYyXwMdXR/tRYtl5xHLdIuAzpeYIfwNIBAK11GVGWUp7e3t5ex3H8ZjKZ9CeTST8Mw6Moij4IIcq0kW/fvs35+Jehki0yjKLogvNbEARnLMBWygfuU+S85vu+G0XRB1ZnDrZtf2XjOgyCYGB4qkLP0TJ6hBClUrZKAFaFgJGsVSHHI7xc+9jVhw92gk6nM2L+MVdKeU1a0VdiBrPJ3tYJH64RAPMnvmVZ3AyYMX9ZnbdgC6WU+mo0M5b3lWZZ9nqTsZGGytNKLkzbjuPEeDiwRjylotfrJYvmhPKmXDzet5UC6DuOE0dRFFfnW2v9dlEEGhX/MU9reg7Qepl1NOsVU8qVsYKSoihe/wiWDjC13ogXjNAZKKVGlmV9tizrsxDiI5jgLoriYJvXCbMsO8ADL59wfuNzU0mvKg8J4rXPURR9Jh4dYokb4e7ujsuZEynlNfvk2tr0CCHKvbVUAFLqy5h3Sv9zIZcs+nsgz+Wr2QTdbvdMKfUWs5qFEeaJ1vp1NefKgJvBhJnUHuMPJNSm2lDO3u8kdGa0G8KomsS5LjqdzpVS6kAIwWksx6amf4Rq7qRfNidE56OCWFLKMzBNCpX5XpZoz98e4if3c4HW66CyXi4rMsqy7GADn+uzoNPpjLIs+x3TtVs0Z4+ivdfrJVmWLeK3sn2+ZqSEcF7r078UwLuiKBYe/HRYcwXi0fSsDO2FYThkOYFQSp3zKI1if9mN3iPmvpIXP8qpWAcy8VytdZrneW2C6lMijuPW/f29u7e392pR+s62MF8BBqZpFOua05PJpP8U9ADT8RZFMdBap1rrdJ2NV8n+P3gu/18dzHp9T57ZFobXgc34YV2Yt7Ao9y9dxTvV8t+LnpUCkOzor0uKvPA8L6VyMR4k7tjzvIMl9Ro0WIkoir6CAk7tdnvtxNgGDdbBKh+gSeIcLXjMTZI+njj3r8F/Czwq/yO6Uxr8+7FSAALTDyTU3a983eWHy/1r8O+GZVklTz138KPBfwNrCcDqBxII5ddddvhHjxo0AFCm7oCCTg0/NXgSLHwTpAp6NWnm7wywj1hW3z197g8fNPjJQMGFxofcoEGDBg0aNGjQoEGDHeL/8DGxPwUCk/oAAAAASUVORK5CYII=") !important;
  background-repeat: no-repeat !important;
  background-position: center !important;
  background-size: cover !important;
}

/* 只读字段光标样式 */
:deep(.el-input.is-disabled),
:deep(.el-input.is-disabled *),
:deep(.el-textarea.is-disabled),
:deep(.el-textarea.is-disabled *),
:deep(.el-radio.is-disabled),
:deep(.el-radio.is-disabled *),
:deep(.el-checkbox.is-disabled),
:deep(.el-checkbox.is-disabled *),
:deep(.el-radio-group.is-disabled),
:deep(.el-radio-group.is-disabled *),
:deep(.el-checkbox-group.is-disabled),
:deep(.el-checkbox-group.is-disabled *) {
  cursor: text !important;
}

/* 右侧竖向 Tab 样式 */
._fc-r {
  position: relative;
}

:deep(._fc-r-vertical-tabs) {
  height: 100%;

  /* display: flex;
  flex-direction: row; */
  padding: 0 5px; /* 减小左右padding，给内容更多空间 */
}

/* :deep(._fc-r-vertical-tabs .el-tabs__header) {
  margin: 0;
}

:deep(._fc-r-vertical-tabs .el-tabs__nav-wrap) {
  width: 40px;
  flex-shrink: 0;
} */

/* :deep(._fc-r-vertical-tabs .el-tabs__content) {
  flex: 1;
  height: 100%;
  overflow: hidden;
} */

:deep(._fc-r-vertical-tabs .el-tab-pane) {
  height: 100%;
  overflow: visible auto; /* 允许横向内容可见，但通过容器控制不出现滚动条 */
}

/* :deep(._fc-r-vertical-tabs .el-tab-pane::-webkit-scrollbar) {
  width: 6px;
} */

:deep(._fc-r-vertical-tabs .el-tab-pane::-webkit-scrollbar-thumb) {
  background-color: rgb(0 0 0 / 20%);
  border-radius: 3px;
}

:deep(._fc-r-vertical-tabs .el-tab-pane::-webkit-scrollbar-track) {
  background-color: transparent;
}

:deep(._fc-r-vertical-tabs .el-tabs__item) {
  height: auto;
  padding: 15px 13px;
  font-size: 14px;
  line-height: 1;

  /* writing-mode: vertical-rl; 文字竖向排列 */

  /* text-orientation: upright; 文字正立 */
  letter-spacing: 2px;
}

/* :deep(._fc-r-vertical-tabs .el-tabs__nav) {
  display: flex;
  flex-direction: column;
  align-items: center;
} */

/* 内容区样式和滚动优化 */
._fc-r-tab-props {
  padding: 0; /* 主Tab容器不需要padding */
}

._fc-r-tab-form {
  box-sizing: border-box; /* 确保padding包含在宽度内 */
  padding: 15px 10px 15px 15px; /* 减小右侧padding，给radio按钮组更多空间 */
  overflow-x: hidden; /* 防止横向滚动 */
}

/* 横向子Tab样式 */
._fc-r-sub-tabs {
  margin-top: 10px;
}

:deep(._fc-r-sub-tabs .el-tabs__header) {
  margin: 0 0 10px;
}

:deep(._fc-r-sub-tabs .el-tabs__content) {
  padding: 0;
}

:deep(._fc-r-sub-tabs .el-tab-pane) {
  padding: 0 10px 0 0; /* 只给右侧留滚动条空间 */
}

/* 覆盖主Tab的竖向样式，改为横向 */
:deep(._fc-r-sub-tabs .el-tabs__nav-wrap) {
  width: auto !important; /* 取消固定宽度 */
}

:deep(._fc-r-sub-tabs .el-tabs__nav) {
  display: flex !important; /* 横向flex布局 */
  flex-direction: row !important; /* 横向排列 */
  align-items: center !important;
}

:deep(._fc-r-sub-tabs .el-tabs__item) {
  height: auto !important;
  padding: 0 20px !important;
  line-height: normal !important;
  letter-spacing: normal !important;
  white-space: nowrap !important; /* 防止文字换行 */
  writing-mode: horizontal-tb !important; /* 横向文字 */
  text-orientation: mixed !important;
}

/* 子Tab内容区域 */
._fc-r-sub-content {
  padding: 0 5px 0 0; /* 左侧padding，右侧已在el-tab-pane处理 */
}

/* 子Tab内的Grid布局 */
._fc-r-config-base-props {
  grid-template-areas: 'base' 'props';
}

._fc-r-config-style-event {
  grid-template-areas: 'style' 'event';
}

:deep(.el-form-item--small .el-form-item__label) {
  height: auto !important;
}

:deep(.el-form-item--small .el-form-item__content) {
  justify-content: end;
}

:deep(.el-divider--horizontal) {
  margin: 12px 0;
}

:deep(.el-input-number--small) {
  width: 100%;
}

/* 确保表单内容区域正常显示 */
:deep(._fc-r-tab-form .el-form-item__content) {
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  overflow: visible;
}

:deep(._fc-r-tab-form .el-form-item) {
  margin-bottom: 18px;
}

/* 确保下拉框正常显示 */
:deep(._fc-r-tab-form .el-select) {
  width: 100%;
}
</style>
