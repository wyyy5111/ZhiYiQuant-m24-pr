<template>
  <div class="desktop-login">
    <div class="login-tape" aria-hidden="true">
      <span>BTC/USDT +2.18%</span>
      <span>NVDA +1.42%</span>
      <span>EUR/USD -0.12%</span>
      <span>CSI300 +0.36%</span>
      <span>XAU/USD +0.74%</span>
    </div>

    <div class="login-shell">
      <div class="brand-panel">
        <div class="brand-pill">LOCAL QUANT DESK</div>
        <div class="brand-lockup">
          <img src="/brand-mark.png" alt="" class="lockup-mark" aria-hidden="true">
          <span class="lockup-copy">
            <strong>智弈量化</strong>
            <small>Competition Quant Workspace</small>
          </span>
        </div>
        <h1>研究、信号和执行集中在一个本地量化桌面。</h1>
        <p class="brand-copy">面向比赛演示和真实调试的量化桌面，数据接入、AI 分析、策略回测和交易执行在同一条工作流里完成。</p>
        <div class="desk-visual" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span>
          <i></i><i></i><i></i><i></i>
        </div>
        <div class="signal-board">
          <div>
            <span>Signals</span>
            <strong>24</strong>
          </div>
          <div>
            <span>Win Rate</span>
            <strong>68.4%</strong>
          </div>
          <div>
            <span>Latency</span>
            <strong>Local</strong>
          </div>
        </div>
      </div>

      <section class="login-card">
        <div class="card-eyebrow">DESKTOP ACCESS</div>
        <div class="card-title">登录智弈量化</div>

        <a-alert
          v-if="!runtimeReady"
          type="info"
          showIcon
          message="本地引擎启动中，请稍候。"
          style="margin-bottom: 16px;"
        />

        <a-alert
          v-if="loginError"
          type="error"
          showIcon
          :message="loginError"
          style="margin-bottom: 16px;"
        />

        <a-form :form="loginForm" @submit="handleLogin">
          <a-form-item>
            <a-input
              size="large"
              placeholder="用户名"
              v-decorator="[
                'username',
                { rules: [{ required: true, message: '请输入用户名' }], initialValue: 'owner' }
              ]"
            >
              <a-icon slot="prefix" type="user" />
            </a-input>
          </a-form-item>

          <a-form-item>
            <a-input-password
              size="large"
              placeholder="密码"
              v-decorator="[
                'password',
                { rules: [{ required: true, message: '请输入密码' }] }
              ]"
            >
              <a-icon slot="prefix" type="lock" />
            </a-input-password>
          </a-form-item>

          <a-form-item style="margin-bottom: 8px;">
            <a-button
              size="large"
              type="primary"
              htmlType="submit"
              class="submit-button"
              :disabled="!runtimeReady"
              :loading="loginLoading"
              block
            >
              进入桌面
            </a-button>
          </a-form-item>
        </a-form>

        <div class="login-hint">默认账户为 owner，请使用你当前设置的本地密码登录。</div>
      </section>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DesktopLogin',
  beforeCreate () {
    this.loginForm = this.$form.createForm(this, { name: 'desktopLogin' })
  },
  data () {
    return {
      loginLoading: false,
      loginError: '',
      runtimeReadyListener: null,
      runtimeReady: typeof window === 'undefined' ? true : window.__ZHIYIQUANT_RUNTIME_READY__ !== false
    }
  },
  mounted () {
    if (typeof window !== 'undefined') {
      this.runtimeReadyListener = (event) => this.handleRuntimeReady(event)
      window.addEventListener('zhiyiquant:runtime-ready', this.runtimeReadyListener)
    }
  },
  beforeDestroy () {
    if (typeof window !== 'undefined' && this.runtimeReadyListener) {
      window.removeEventListener('zhiyiquant:runtime-ready', this.runtimeReadyListener)
    }
  },
  methods: {
    handleRuntimeReady (event) {
      this.runtimeReady = !!(event && event.detail && event.detail.ready)
      if (this.runtimeReady) {
        this.loginError = ''
      }
    },
    handleLogin (e) {
      e.preventDefault()
      this.loginError = ''

      if (!this.runtimeReady) {
        this.loginError = '本地引擎仍在启动，请稍候再试。'
        return
      }

      this.loginForm.validateFields((err, values) => {
        if (err) return

        this.loginLoading = true
        this.$store.dispatch('Login', values)
          .then(() => {
            const redirect = this.$route.query.redirect || '/'
            this.$router.push({ path: redirect })
          })
          .catch(error => {
            const fallback = error?.message === 'Network Error'
              ? '本地引擎尚未就绪或启动失败，请稍候再试。'
              : '登录失败'
            this.loginError = error?.response?.data?.msg || fallback
          })
          .finally(() => {
            this.loginLoading = false
          })
      })
    }
  }
}
</script>

<style lang="less" scoped>
.desktop-login {
  width: 100%;
  min-height: 100%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background:
    linear-gradient(90deg, rgba(32, 36, 42, 0.055) 1px, transparent 1px),
    linear-gradient(180deg, rgba(32, 36, 42, 0.055) 1px, transparent 1px),
    radial-gradient(circle at 18% 18%, rgba(226, 61, 61, 0.16), transparent 28%),
    radial-gradient(circle at 84% 74%, rgba(15, 159, 110, 0.13), transparent 28%),
    #f3f6f4;
  background-size: 34px 34px, 34px 34px, auto, auto, auto;
}

.login-tape {
  position: absolute;
  left: 0;
  right: 0;
  top: 28px;
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 0 20px;

  span {
    padding: 7px 10px;
    border: 1px solid rgba(32, 36, 42, 0.12);
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.72);
    color: #20242a;
    font-size: 12px;
    font-weight: 700;
    backdrop-filter: blur(14px);
  }
}

.login-shell {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 1080px;
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(320px, 386px);
  gap: 12px;
  align-items: center;
  padding: 24px;
}

.brand-panel,
.login-card {
  min-width: 0;
  border-radius: 8px;
  border: 1px solid rgba(32, 36, 42, 0.14);
  box-shadow: 0 26px 72px rgba(20, 32, 42, 0.13);
  backdrop-filter: blur(18px);
}

.brand-panel {
  min-height: 520px;
  padding: clamp(28px, 4vw, 58px);
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
  background:
    linear-gradient(135deg, rgba(226, 61, 61, 0.13), transparent 35%),
    linear-gradient(315deg, rgba(15, 159, 110, 0.11), transparent 34%),
    rgba(255, 255, 255, 0.86);
  color: #20242a;
}

.brand-pill {
  display: inline-flex;
  align-self: flex-start;
  padding: 8px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0;
  color: #7a1422;
  background: rgba(226, 61, 61, 0.12);
  border: 1px solid rgba(226, 61, 61, 0.18);
}

.brand-copy {
  margin: 14px 0 0;
  max-width: 560px;
  font-size: 15px;
  line-height: 1.65;
  color: #68707a;
}

.brand-lockup {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 30px;
}

.lockup-mark {
  width: 72px;
  height: 72px;
  object-fit: contain;
  filter: drop-shadow(0 12px 18px rgba(143, 31, 43, 0.22));
}

.lockup-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;

  strong {
    color: #20242a;
    font-size: 25px;
    line-height: 1.15;
  }

  small {
    margin-top: 5px;
    color: #68707a;
    font-size: 12px;
    letter-spacing: 0;
  }
}

.brand-panel h1 {
  max-width: 590px;
  margin: 28px 0 0;
  color: #20242a;
  font-size: 46px;
  line-height: 1.08;
  font-weight: 850;
  letter-spacing: 0;
}

.desk-visual {
  position: relative;
  height: 122px;
  margin-top: 30px;
  border: 1px solid rgba(32, 36, 42, 0.13);
  border-radius: 8px;
  background:
    linear-gradient(90deg, rgba(32, 36, 42, 0.055) 1px, transparent 1px),
    linear-gradient(180deg, rgba(32, 36, 42, 0.055) 1px, transparent 1px),
    rgba(255, 255, 255, 0.46);
  background-size: 30px 30px;
  overflow: hidden;

  span {
    position: absolute;
    bottom: 22px;
    width: 11%;
    border-radius: 6px 6px 0 0;
    background: linear-gradient(180deg, #ff7a70, #e23d3d);
  }

  span:nth-child(1) { left: 6%; height: 34px; }
  span:nth-child(2) { left: 23%; height: 72px; background: linear-gradient(180deg, #5ad39f, #0f9f6e); }
  span:nth-child(3) { left: 40%; height: 48px; }
  span:nth-child(4) { left: 57%; height: 86px; background: linear-gradient(180deg, #5ad39f, #0f9f6e); }
  span:nth-child(5) { left: 74%; height: 56px; }

  i {
    position: absolute;
    left: 6%;
    right: 7%;
    height: 1px;
    background: rgba(32, 36, 42, 0.14);
  }

  i:nth-of-type(1) { bottom: 36px; }
  i:nth-of-type(2) { bottom: 56px; }
  i:nth-of-type(3) { bottom: 76px; }
  i:nth-of-type(4) { bottom: 96px; }
}

.signal-board {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 34px;

  div {
    padding: 14px;
    border: 1px solid rgba(32, 36, 42, 0.12);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.48);
  }

  span {
    display: block;
    color: #68707a;
    font-size: 11px;
    font-weight: 750;
    letter-spacing: 0;
    text-transform: uppercase;
  }

  strong {
    display: block;
    margin-top: 8px;
    color: #7a1422;
    font-size: 20px;
    font-weight: 840;
  }
}

.login-card {
  padding: 30px 26px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background: rgba(255, 255, 255, 0.86);
}

.card-eyebrow {
  margin-bottom: 10px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0;
  color: #7a1422;
}

.card-title {
  margin-bottom: 22px;
  font-size: 24px;
  font-weight: 820;
  color: #20242a;
}

.submit-button {
  height: 46px;
  border: none;
  border-radius: 8px;
  background: linear-gradient(135deg, #a51d2a, #e23d3d);
  color: #fff;
  box-shadow: 0 18px 34px rgba(143, 31, 43, 0.18);

  &:hover,
  &:focus {
    background: linear-gradient(135deg, #0f9f6e, #087a55);
    color: #ffffff;
  }
}

.login-hint {
  margin-top: 12px;
  font-size: 12px;
  line-height: 1.6;
  color: #68707a;
}

@media (max-height: 860px) {
  .brand-panel,
  .login-card {
    padding: 22px 20px;
  }

  .brand-copy {
    margin-top: 12px;
    font-size: 14px;
  }

  .brand-panel h1 {
    font-size: 36px;
  }

  .signal-board {
    display: none;
  }

  .card-title {
    font-size: 22px;
  }

  .submit-button {
    height: 44px;
  }
}

@media (max-height: 600px) and (min-width: 861px) {
  .login-shell {
    max-width: 420px;
    grid-template-columns: 1fr;
  }

  .brand-panel {
    display: none;
  }
}

@media (max-width: 860px) {
  .login-tape {
    display: none;
  }

  .desktop-login {
    align-items: stretch;
  }

  .login-shell {
    grid-template-columns: 1fr;
    padding: 14px;
  }

  .brand-panel {
    display: none;
  }
}
</style>
