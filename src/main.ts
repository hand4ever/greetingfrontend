import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
// Official sb-admin-2 template stylesheet (bundles Bootstrap 4.6 + the theme).
import './assets/sb-admin-2.css'
// Font Awesome 5 icons used by the sb-admin-2 sidebar/topbar (no jQuery).
import '@fortawesome/fontawesome-free/css/all.min.css'
// Minimal project-specific overrides layered on top of the template.
import './style.css'
// Content inspection feature styles (站点管理 / 巡检结果 / 运营看板 / 风险词库 / 通知中心).
import './style-inspect.css'

createApp(App).use(router).mount('#app')

// Output project debug info to the browser console (US7 / FR-011).
// Async load of deploy-info.json so it never blocks app rendering.
;(async () => {
  try {
    const res = await fetch('/deploy-info.json')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const info: Record<string, string> = await res.json()
    console.group('Greeting 管理后台')
    for (const [key, value] of Object.entries(info)) {
      if (value !== undefined && value !== null) {
        console.log(`${key}: ${value}`)
      }
    }
    console.groupEnd()
  } catch {
    // Degrade gracefully: show whatever we can get.
    console.group('Greeting 管理后台')
    console.log('deploy-info.json 加载失败')
    console.groupEnd()
  }
})()
