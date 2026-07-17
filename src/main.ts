import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
// Official sb-admin-2 template stylesheet (bundles Bootstrap 4.6 + the theme).
import './assets/sb-admin-2.css'
// Font Awesome 5 icons used by the sb-admin-2 sidebar/topbar (no jQuery).
import '@fortawesome/fontawesome-free/css/all.min.css'
// Minimal project-specific overrides layered on top of the template.
import './style.css'

createApp(App).use(router).mount('#app')
