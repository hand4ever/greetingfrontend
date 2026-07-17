import type { EndpointDef } from '@/types/api'

// Default demo endpoints exposed by the greeting backend.
// Path params use `:name` placeholders (e.g. /demo/err/debug/:str).
export const demoEndpoints: EndpointDef[] = [
  {
    id: 'welcome',
    name: '欢迎',
    method: 'GET',
    path: '/',
    description: '进入 Demo 联调的欢迎语',
    kind: 'welcome',
    welcomeMessage:
      '欢迎使用 Greeting 管理后台 Demo 联调模块。\n左侧选择接口或手动构造请求，点击「发送」即可联调后端服务。',
  },
  {
    id: 'demo-search',
    name: '标签搜索',
    method: 'GET',
    path: '/demo/search',
    description: '按标签回显搜索结果(多值参数 tag)',
    defaultParams: { tag: ['go', 'web', 'api'] },
  },
  {
    id: 'demo-echo',
    name: '错误调试回显',
    method: 'GET',
    path: '/demo/err/debug/:str',
    description: '回显路径参数,可用于触发业务错误演示',
    defaultParams: { str: 'hello' },
  },
  {
    id: 'demo-user',
    name: '用户查询',
    method: 'GET',
    path: '/demo/user/phone',
    description: '返回固定测试用户记录',
  },
  {
    id: 'demo-sha256',
    name: 'SHA256 计算',
    method: 'GET',
    path: '/demo/sha256',
    description: '计算文本的 SHA256 摘要',
    defaultParams: { text: 'greeting' },
  },
]
