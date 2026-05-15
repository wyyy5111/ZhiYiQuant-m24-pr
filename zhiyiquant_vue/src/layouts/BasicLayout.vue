<template>
  <div
    class="zy-workbench"
    :class="[
      settings.theme,
      {
        collapsed,
        'is-mobile': isMobile,
        'mobile-open': mobileMenuOpen
      }
    ]"
    :style="{ '--zy-accent': settings.primaryColor }"
  >
    <aside class="zy-rail">
      <button class="rail-brand" type="button" @click="goDashboard">
        <img src="/brand-mark.png" alt="" class="brand-mark" aria-hidden="true">
        <span class="brand-copy">
          <strong>{{ title }}</strong>
          <small>Quant OS</small>
        </span>
      </button>

      <div class="rail-section-label">Workspace</div>

      <a-menu
        class="rail-menu"
        mode="inline"
        :inline-collapsed="collapsed && !isMobile"
        :selected-keys="[selectedMenuKey]"
        @click="handleMenuSelect"
      >
        <a-menu-item v-for="item in visibleMenus" :key="menuPath(item)">
          <a-icon :type="menuIcon(item)" />
          <span>{{ menuTitle(item) }}</span>
        </a-menu-item>
      </a-menu>

      <div class="rail-footer">
        <div class="runtime-dot"></div>
        <div class="runtime-copy">
          <strong>Local Engine</strong>
          <span>v{{ appVersion }}</span>
        </div>
      </div>
    </aside>

    <button
      v-if="isMobile && mobileMenuOpen"
      class="mobile-scrim"
      type="button"
      aria-label="Close navigation"
      @click="mobileMenuOpen = false"
    ></button>

    <section class="zy-stage">
      <header class="zy-topbar">
        <div class="topbar-left">
          <button class="icon-button" type="button" @click="toggleNav">
            <a-icon :type="isMobile && mobileMenuOpen ? 'close' : (collapsed ? 'menu-unfold' : 'menu-fold')" />
          </button>
          <div class="route-copy">
            <span>{{ activeRouteMeta.kicker }}</span>
            <strong>{{ currentTitle }}</strong>
          </div>
        </div>

        <div class="market-status">
          <span class="status-item">
            <i></i>
            API 127.0.0.1:5051
          </span>
          <span class="status-item muted">{{ buildLabel }}</span>
        </div>

        <right-content
          prefix-cls="zy-header-action"
          :top-menu="false"
          :is-mobile="isMobile"
          :theme="settings.theme"
          @refresh="handleRefresh"
        />
      </header>

      <main class="zy-content">
        <transition name="zy-page" mode="out-in">
          <router-view :key="refreshKey" />
        </transition>
      </main>
    </section>

    <setting-drawer ref="settingDrawer" :settings="settings" @change="handleSettingChange">
      <div class="setting-drawer-title">桌面偏好</div>
    </setting-drawer>
  </div>
</template>

<script>
import { updateTheme } from '@/components/SettingDrawer/settingConfig'
import { i18nRender } from '@/locales'
import { mapState } from 'vuex'
import {
  CONTENT_WIDTH_TYPE,
  SIDEBAR_TYPE,
  TOGGLE_MOBILE_TYPE,
  TOGGLE_NAV_THEME,
  TOGGLE_LAYOUT,
  TOGGLE_FIXED_HEADER,
  TOGGLE_FIXED_SIDEBAR,
  TOGGLE_CONTENT_WIDTH,
  TOGGLE_HIDE_HEADER,
  TOGGLE_COLOR,
  TOGGLE_WEAK,
  TOGGLE_MULTI_TAB
} from '@/store/mutation-types'

import defaultSettings from '@/config/defaultSettings'
import RightContent from '@/components/GlobalHeader/RightContent'
import SettingDrawer from '@/components/SettingDrawer/SettingDrawer'

const routeMetaMap = {
  Dashboard: { kicker: 'Command Center', description: '账户、收益、订单与策略运行态' },
  Analysis: { kicker: 'AI Research', description: '多智能体市场分析与自选标的' },
  Indicator: { kicker: 'Signal Lab', description: 'K 线、指标、回测与策略验证' },
  TradingAssistant: { kicker: 'Execution Desk', description: '自动交易策略配置与执行记录' },
  Portfolio: { kicker: 'Risk Monitor', description: '持仓、预警、组合与资产监控' },
  Profile: { kicker: 'Identity', description: '个人资料与通知偏好' },
  Settings: { kicker: 'System', description: '模型、接口、交易连接和本地配置' }
}

export default {
  name: 'BasicLayout',
  components: {
    SettingDrawer,
    RightContent
  },
  data () {
    return {
      collapsed: false,
      mobileMenuOpen: false,
      title: defaultSettings.title,
      appVersion: typeof APP_VERSION !== 'undefined' ? APP_VERSION : '1.0.4',
      settings: {
        layout: defaultSettings.layout,
        contentWidth: defaultSettings.layout === 'sidemenu' ? CONTENT_WIDTH_TYPE.Fluid : defaultSettings.contentWidth,
        theme: defaultSettings.navTheme,
        primaryColor: defaultSettings.primaryColor,
        fixedHeader: defaultSettings.fixedHeader,
        fixSiderbar: defaultSettings.fixSiderbar,
        colorWeak: defaultSettings.colorWeak,
        hideHintAlert: false,
        hideCopyButton: false,
        multiTab: true
      },
      isMobile: false,
      refreshKey: 0,
      isInitialThemeColorLoad: true
    }
  },
  computed: {
    ...mapState({
      mainMenu: state => state.permission.addRouters
    }),
    visibleMenus () {
      const routes = this.mainMenu.find(item => item.path === '/')
      return ((routes && routes.children) || []).filter(item => !item.hidden)
    },
    selectedMenuKey () {
      const currentPath = this.$route.path
      const matched = this.visibleMenus.find(item => {
        const path = this.menuPath(item)
        return currentPath === path || currentPath.startsWith(`${path}/`)
      })
      return matched ? this.menuPath(matched) : currentPath
    },
    currentTitle () {
      const meta = this.$route.meta || {}
      return meta.title ? i18nRender(meta.title) : this.title
    },
    activeRouteMeta () {
      return routeMetaMap[this.$route.name] || {
        kicker: 'Workspace',
        description: '本地量化工作区'
      }
    },
    buildLabel () {
      if (typeof BUILD_DATE !== 'undefined') {
        return BUILD_DATE
      }
      return 'Desktop Runtime'
    }
  },
  created () {
    this.settings.theme = this.$store.state.app.theme
    this.settings.primaryColor = this.$store.state.app.color || defaultSettings.primaryColor

    this.$watch('collapsed', () => {
      this.$store.commit(SIDEBAR_TYPE, this.collapsed)
    })
    this.$watch('isMobile', () => {
      this.$store.commit(TOGGLE_MOBILE_TYPE, this.isMobile)
    })
    this.$watch('$store.state.app.theme', (val) => {
      this.settings.theme = val
      if (val === 'dark' || val === 'realdark') {
        document.body.classList.add('dark')
        document.body.classList.remove('light')
      } else {
        document.body.classList.remove('dark')
        document.body.classList.add('light')
      }
    }, { immediate: true })
    this.$watch('$store.state.app.color', (val) => {
      if (val) {
        this.settings.primaryColor = val
        if (process.env.NODE_ENV !== 'production' || process.env.VUE_APP_PREVIEW === 'true') {
          updateTheme(val, this.isInitialThemeColorLoad)
          if (this.isInitialThemeColorLoad) {
            this.isInitialThemeColorLoad = false
          }
        }
      }
    }, { immediate: true })
  },
  mounted () {
    this.$root.$on('show-setting-drawer', this.openSettingDrawer)
    this.syncResponsiveState()
    window.addEventListener('resize', this.syncResponsiveState, { passive: true })
  },
  beforeDestroy () {
    this.$root.$off('show-setting-drawer', this.openSettingDrawer)
    window.removeEventListener('resize', this.syncResponsiveState)
  },
  methods: {
    i18nRender,
    menuTitle (item) {
      return item && item.meta && item.meta.title ? i18nRender(item.meta.title) : item.name
    },
    menuIcon (item) {
      return (item && item.meta && item.meta.icon) || 'appstore'
    },
    menuPath (item) {
      const path = (item && item.path) || '/'
      return path
        .replace(/\/:.*$/, '')
        .replace(/\/$/, '') || '/'
    },
    handleMenuSelect ({ key }) {
      if (key && key !== this.$route.path) {
        this.$router.push(key)
      }
      this.mobileMenuOpen = false
    },
    goDashboard () {
      if (this.$route.path !== '/dashboard') {
        this.$router.push('/dashboard')
      }
      this.mobileMenuOpen = false
    },
    toggleNav () {
      if (this.isMobile) {
        this.mobileMenuOpen = !this.mobileMenuOpen
        return
      }
      this.collapsed = !this.collapsed
    },
    syncResponsiveState () {
      const nextIsMobile = typeof window !== 'undefined' ? window.innerWidth < 980 : false
      this.isMobile = nextIsMobile
      if (nextIsMobile) {
        this.collapsed = false
      } else {
        this.mobileMenuOpen = false
      }
    },
    handleRefresh () {
      this.refreshKey += 1
    },
    openSettingDrawer () {
      if (this.$refs.settingDrawer && typeof this.$refs.settingDrawer.showDrawer === 'function') {
        this.$refs.settingDrawer.showDrawer()
      }
    },
    handleSettingChange ({ type, value }) {
      switch (type) {
        case 'theme':
          this.settings.theme = value
          this.$store.commit(TOGGLE_NAV_THEME, value)
          break
        case 'layout':
          this.settings.layout = value
          this.$store.commit(TOGGLE_LAYOUT, value)
          break
        case 'contentWidth':
          this.settings.contentWidth = value
          this.$store.commit(TOGGLE_CONTENT_WIDTH, value)
          break
        case 'fixedHeader':
          this.settings.fixedHeader = value
          this.$store.commit(TOGGLE_FIXED_HEADER, value)
          break
        case 'fixSiderbar':
          this.settings.fixSiderbar = value
          this.$store.commit(TOGGLE_FIXED_SIDEBAR, value)
          break
        case 'primaryColor':
        case 'color':
          this.settings.primaryColor = value
          this.$store.commit(TOGGLE_COLOR, value)
          break
        case 'colorWeak':
        case 'weak':
          this.settings.colorWeak = value
          this.$store.commit(TOGGLE_WEAK, value)
          break
        case 'multiTab':
          this.settings.multiTab = value
          this.$store.commit(TOGGLE_MULTI_TAB, value)
          break
        case 'autoHideHeader':
        case 'hideHeader':
          this.$store.commit(TOGGLE_HIDE_HEADER, value)
          break
        default:
          break
      }
    }
  }
}
</script>

<style lang="less" scoped>
@rail-width: 264px;
@rail-collapsed-width: 88px;
@surface: #f3f6f4;
@surface-dark: #f3f6f4;
@panel: rgba(255, 255, 255, 0.86);
@rail: linear-gradient(180deg, #eef6f0 0%, #f5faf6 100%);
@ink: #20242a;
@muted: #68707a;
@line: rgba(32, 36, 42, 0.14);
@profit: #0f9f6e;
@accent: #e23d3d;
@accent-soft: #ffd6d6;
@warning: #e23d3d;

.zy-workbench {
  min-height: 100vh;
  display: flex;
  color: @ink;
  background:
    linear-gradient(90deg, rgba(32, 36, 42, 0.045) 1px, transparent 1px),
    linear-gradient(180deg, rgba(32, 36, 42, 0.045) 1px, transparent 1px),
    radial-gradient(circle at 22% 18%, rgba(226, 61, 61, 0.12), transparent 30%),
    radial-gradient(circle at 86% 72%, rgba(15, 159, 110, 0.11), transparent 28%),
    @surface;
  background-size: 32px 32px, 32px 32px, auto, auto, auto;
  overflow: hidden;
}

.zy-rail {
  width: @rail-width;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 18px 14px;
  background: @rail;
  border-right: 1px solid @line;
  color: @ink;
  transition: width 0.24s ease, transform 0.24s ease;
  z-index: 30;
}

.rail-brand {
  width: 100%;
  height: 58px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 10px;
  border: 0;
  border-radius: 14px;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.2s ease;

  &:hover {
    background: rgba(226, 61, 61, 0.10);
  }
}

.brand-mark {
  width: 46px;
  height: 46px;
  flex: 0 0 auto;
  object-fit: contain;
  filter: drop-shadow(0 8px 14px rgba(143, 31, 43, 0.18));
}

.brand-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  line-height: 1.1;

  strong {
    font-size: 18px;
    letter-spacing: 0;
  }

  small {
    margin-top: 5px;
    color: @muted;
    font-size: 11px;
    text-transform: uppercase;
  }
}

.rail-section-label {
  margin: 28px 12px 10px;
  color: @muted;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: uppercase;
}

.rail-menu {
  flex: 1;
  min-height: 0;
  overflow: auto;
  background: transparent;
  border: 0;

  ::v-deep .ant-menu-item {
    height: 46px;
    line-height: 46px;
    margin: 4px 0;
    border-radius: 14px;
    color: #4b5561;
    font-weight: 650;

    &::after {
      display: none;
    }

    .anticon {
      font-size: 17px;
    }

    &:hover {
      color: @ink;
      background: rgba(226, 61, 61, 0.10);
    }
  }

  ::v-deep .ant-menu-item-selected {
    color: #8F1F2B !important;
    background: #ffecec !important;
    box-shadow: 0 14px 30px rgba(143, 31, 43, 0.13);
  }
}

.rail-footer {
  min-height: 74px;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 18px;
  padding: 14px 12px;
  border: 1px solid rgba(32, 36, 42, 0.12);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.62);
}

.runtime-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: @profit;
  box-shadow: 0 0 0 6px rgba(15, 159, 110, 0.13), 0 0 18px rgba(15, 159, 110, 0.42);
}

.runtime-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;

  strong {
    color: @ink;
    font-size: 12px;
  }

  span {
    color: @muted;
    font-size: 11px;
  }
}

.zy-stage {
  min-width: 0;
  flex: 1;
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.zy-topbar {
  height: 72px;
  flex: 0 0 72px;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 0 22px;
  background: rgba(255, 255, 255, 0.88);
  border-bottom: 1px solid @line;
  backdrop-filter: blur(18px);
  z-index: 10;
}

.topbar-left {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.icon-button {
  width: 38px;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid @line;
  border-radius: 12px;
  background: @panel;
  color: @ink;
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease;

  &:hover {
    transform: translateY(-1px);
    border-color: rgba(226, 61, 61, 0.46);
  }
}

.route-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;

  span {
    color: @muted;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0;
    text-transform: uppercase;
  }

  strong {
    color: @ink;
    font-size: 20px;
    line-height: 1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.market-status {
  min-width: 0;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.status-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  max-width: 260px;
  padding: 7px 10px;
  border: 1px solid @line;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.56);
  color: @ink;
  font-size: 12px;
  font-weight: 650;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  i {
    width: 7px;
    height: 7px;
    flex: 0 0 auto;
    border-radius: 50%;
    background: @profit;
  }

  &.muted {
    color: @muted;
    font-weight: 500;
  }
}

.zy-content {
  min-height: 0;
  flex: 1;
  overflow-x: hidden;
  overflow-y: auto;
}

::v-deep .ant-pro-global-header-index-right {
  height: 72px;
  gap: 2px;
}

::v-deep .zy-header-action,
::v-deep .ant-pro-account-avatar {
  min-width: 38px;
  height: 38px !important;
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  padding: 0 10px !important;
  border: 1px solid @line;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.58);
  color: @ink !important;
  line-height: 38px !important;
  transition: all 0.18s ease;

  &:hover {
    color: @ink !important;
    background: #ffffff;
    border-color: rgba(226, 61, 61, 0.46);
    transform: translateY(-1px);
  }
}

.setting-drawer-title {
  margin: 12px 0;
  font-weight: 700;
}

.zy-page-enter-active,
.zy-page-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.zy-page-enter,
.zy-page-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

.collapsed {
  .zy-rail {
    width: @rail-collapsed-width;
  }

  .brand-copy,
  .rail-section-label,
  .runtime-copy {
    display: none;
  }

  .rail-brand,
  .rail-footer {
    justify-content: center;
    padding-left: 0;
    padding-right: 0;
  }
}

.dark,
.realdark {
  background:
    linear-gradient(90deg, rgba(32, 36, 42, 0.045) 1px, transparent 1px),
    linear-gradient(180deg, rgba(32, 36, 42, 0.045) 1px, transparent 1px),
    radial-gradient(circle at 22% 18%, rgba(226, 61, 61, 0.12), transparent 30%),
    radial-gradient(circle at 86% 72%, rgba(15, 159, 110, 0.11), transparent 28%),
    @surface-dark;
  background-size: 32px 32px, 32px 32px, auto, auto, auto;
  color: @ink;

  .zy-rail {
    background: @rail;
  }

  .zy-topbar {
    background: rgba(255, 255, 255, 0.88);
    border-bottom-color: @line;
  }

  .icon-button,
  .status-item,
  ::v-deep .zy-header-action,
  ::v-deep .ant-pro-account-avatar {
    border-color: @line;
    background: @panel;
    color: @ink !important;
  }

  .route-copy strong {
    color: @ink;
  }

  .route-copy span,
  .status-item.muted {
    color: @muted;
  }
}

.mobile-scrim {
  position: fixed;
  inset: 0;
  border: 0;
  background: rgba(44, 38, 31, 0.34);
  z-index: 20;
}

@media (max-width: 1180px) {
  .market-status {
    display: none;
  }
}

@media (max-width: 979px) {
  .zy-workbench {
    display: block;
  }

  .zy-rail {
    position: fixed;
    inset: 0 auto 0 0;
    transform: translateX(-100%);
  }

  .mobile-open .zy-rail {
    transform: translateX(0);
  }

  .zy-stage {
    height: 100vh;
  }

  .zy-topbar {
    height: 64px;
    flex-basis: 64px;
    padding: 0 12px;
  }

  .route-copy strong {
    max-width: 120px;
    font-size: 17px;
  }

  ::v-deep .ant-pro-global-header-index-right {
    height: 64px;
  }

  ::v-deep .zy-header-action,
  ::v-deep .ant-pro-account-avatar {
    min-width: 34px;
    height: 34px !important;
    padding: 0 8px !important;
  }
}
</style>
