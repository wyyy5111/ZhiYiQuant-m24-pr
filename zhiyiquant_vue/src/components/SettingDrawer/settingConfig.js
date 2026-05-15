import message from 'ant-design-vue/es/message'
// import defaultSettings from '../defaultSettings';
import themeColor from './themeColor.js'
import i18n from '@/locales'

// let lessNodesAppended
const getColorList = () => {
  return [
    {
      key: '行情红', color: '#E23D3D'
    },
    {
      key: '上涨红', color: '#FF5B55'
    },
    {
      key: '深盘红', color: '#A51D2A'
    },
    {
      key: '下跌绿', color: '#0F9F6E'
    },
    {
      key: '盘口绿', color: '#16A873'
    },
    {
      key: '风控橙', color: '#F59E0B'
    },
    {
      key: '盘口灰', color: '#475569'
    },
    {
      key: '夜盘黑', color: '#111827'
    }
  ]
}

const updateTheme = (newPrimaryColor, silent = false) => {
  const hideMessage = silent ? null : message.loading(i18n.t('app.setting.theme.switching'), 0)
  themeColor.changeColor(newPrimaryColor).finally(() => {
    if (hideMessage) {
      setTimeout(() => {
        hideMessage()
      }, 10)
    }
  })
}

const updateColorWeak = colorWeak => {
  // document.body.className = colorWeak ? 'colorWeak' : '';
  const app = document.body.querySelector('#app')
  colorWeak ? app.classList.add('colorWeak') : app.classList.remove('colorWeak')
}

export { updateTheme, getColorList, updateColorWeak }
