# Quickstart 验证指南:Demo 接口联调页面

**Feature**: `001-demo-api-console` | **Date**: 2026-07-14

> 端到端可运行验证场景,证明特性可用。实现细节见 `tasks.md` 与实现阶段。

## 前置条件

- Node.js 18+(含 npm)
- 一个可达的 greeting 后端(默认 `http://localhost:1323`),提供 demo 模块端点
- 已安装依赖:`npm install`

## 设置与启动

```bash
# 可选:指定后端基址(默认 http://localhost:1323)
cp .env.example .env.local
# 编辑 .env.local: VITE_API_BASE_URL=http://localhost:1323

npm run dev          # 启动 Vite
# 打开 http://localhost:5173/  (自动跳转 /demo)
```

## 验证场景

### 场景 A:选接口 → 发送 → 看请求与响应(对应 P1 / SC-001)

1. 页面加载后,左侧出现中文端点列表(标签搜索 / 回显 / 用户 / SHA256)。
2. 点击"标签搜索",左侧 URL 自动填充 `/demo/search`,方法 GET。
3. 点击"发送"。
4. **预期**:左侧展示完整请求(方法/URL/请求头/请求体);右侧状态条变绿,展示状态码(200)、耗时、响应头与响应体(JSON 美化)。

### 场景 B:错误直接在右侧显示(对应 P2 / SC-002)

1. 在 URL 输入一个不存在的路径(如 `/demo/not-exist`),方法 GET,点击"发送"。
2. **预期**:右侧状态条变红,错误区展示错误类型(http)、状态码(404)、消息与原始响应;左侧请求保持不变,可立即修改重发。
3. 若后端不可达(停掉后端或改错 `VITE_API_BASE_URL`):**预期**:右侧错误区显示网络错误,左侧仍可编辑。

### 场景 C:手动构造任意请求(对应 P3 / SC-005)

1. 清空端点选择,方法选 POST,URL 填 `/demo/echo`,请求体填 `{"msg":"hi"}`,点击"发送"。
2. **预期**:左侧为手动构造的请求,右侧展示对应响应或错误(后端若无该路由则显示 404 错误区)。

### 场景 D:保存并复用请求(对应 P4 / SC-006)

1. 构造一条请求后点击"保存",命名为"我的回显请求"。
2. 刷新页面,从"已保存请求"列表载入该条。
3. **预期**:请求编辑区被回填,点击"发送"可成功联调。

### 场景 E:非 JSON / 大响应体(对应 Edge Cases)

1. 调用返回纯文本的端点或超大 JSON。
2. **预期**:非 JSON 以原始文本展示;大响应体区域可滚动,布局不破。

## 质量门(命令)

```bash
npm run type-check   # vue-tsc --noEmit,strict 通过
npm run lint         # eslint 通过
npm run test         # vitest:请求执行器/存储/视图组件测试通过
npm run build        # 生产构建通过
```

## 关联文档

- 数据模型:`data-model.md`
- 后端契约:`contracts/demo-api-contract.md`
- UI 契约:`contracts/ui-contract.md`
