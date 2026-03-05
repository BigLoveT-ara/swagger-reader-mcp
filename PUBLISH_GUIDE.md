# 🚀 快速发布指南

## 方案对比

| 方案 | 优点 | 缺点 | 使用命令 |
|------|------|------|----------|
| **npm 公开** | 全球可用，无需认证 | 包名可能被占用 | `npx swagger-reader-mcp` |
| **GitHub Packages** | 与 GitHub 集成好 | 需要认证才能使用 | `npx @username/swagger-reader-mcp` |
| **本地链接** | 开发最快 | 仅本地可用 | `npx .` |

---

## 方案 A：发布到 npm（最简单，推荐新手）

### 1. 准备 package.json

使用我准备好的 `package.npm.json`：

```bash
# 备份当前配置
cp package.json package.github.json

# 使用 npm 配置
cp package.npm.json package.json
```

### 2. 注册 npm 账号

访问 https://www.npmjs.com/signup 注册账号

### 3. 登录 npm

```bash
npm login
```

### 4. 发布

```bash
npm run build
npm publish
```

如果提示包名已存在，修改 `package.json` 中的 `name` 字段，例如：
```json
{
  "name": "your-username-swagger-reader-mcp"
}
```

### 5. 使用

```bash
# 任何人都可以直接运行
npx swagger-reader-mcp

# 或在 MCP 客户端中配置
{
  "mcpServers": {
    "swagger-reader": {
      "command": "npx",
      "args": ["swagger-reader-mcp"]
    }
  }
}
```

---

## 方案 B：发布到 GitHub Packages

### 1. 修改 package.json

将 `@your-github-username` 替换为你的 GitHub 用户名：

```json
{
  "name": "@你的用户名/swagger-reader-mcp"
}
```

### 2. 推送到 GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/你的用户名/swagger-reader-mcp.git
git push -u origin main
```

### 3. 创建 Release

1. 访问你的 GitHub 仓库
2. 点击 **Releases** → **Create a new release**
3. 创建 tag（如 `v1.0.0`）
4. 点击 **Publish release**

GitHub Actions 会自动构建并发布到 GitHub Packages！

### 4. 配置认证（首次使用）

```bash
# 生成 Personal Access Token
# 访问：https://github.com/settings/tokens
# 勾选：read:packages, write:packages

# 登录
npm login --registry=https://npm.pkg.github.com
```

### 5. 使用

```bash
npx @你的用户名/swagger-reader-mcp@latest
```

在 MCP 客户端中：

```json
{
  "mcpServers": {
    "swagger-reader": {
      "command": "npx",
      "args": ["@你的用户名/swagger-reader-mcp@latest"]
    }
  }
}
```

---

## 方案 C：本地开发测试（不发布）

### 方式 1：使用 npm link

```bash
# 在项目目录
npm link

# 在任何地方运行
swagger-reader-mcp
```

MCP 客户端配置：

```json
{
  "mcpServers": {
    "swagger-reader": {
      "command": "swagger-reader-mcp"
    }
  }
}
```

### 方式 2：使用 npx 直接运行本地包

```bash
npx .
```

MCP 客户端配置：

```json
{
  "mcpServers": {
    "swagger-reader": {
      "command": "npx",
      "args": ["."],
      "cwd": "d:\\WorkSpace\\StudyWorkSpace\\swagger-reader-mcp"
    }
  }
}
```

### 方式 3：使用 tsx 开发模式

```bash
npx tsx src/index.ts
```

MCP 客户端配置：

```json
{
  "mcpServers": {
    "swagger-reader": {
      "command": "npx",
      "args": ["tsx", "src/index.ts"],
      "cwd": "d:\\WorkSpace\\StudyWorkSpace\\swagger-reader-mcp"
    }
  }
}
```

---

## 🎯 推荐方案

### 新手推荐：npm 公开
- ✅ 最简单
- ✅ 无需处理认证
- ✅ 任何人都能用

### 企业/团队：GitHub Packages
- ✅ 私有包支持
- ✅ 与 GitHub 深度集成
- ✅ 权限控制

### 开发阶段：本地链接
- ✅ 快速迭代
- ✅ 无需发布

---

## ⚠️ 常见问题

### Q: 包名被占用怎么办？

**A:** 在包名前加上你的用户名，例如：
- `@username/swagger-reader-mcp` (npm scoped package)
- `username-swagger-reader-mcp` (npm)

### Q: 如何更新版本？

**A:** 修改 `package.json` 中的 `version`，然后重新发布：
```bash
# 修改 version
npm version patch  # 1.0.0 -> 1.0.1
npm version minor  # 1.0.0 -> 1.1.0
npm version major  # 1.0.0 -> 2.0.0

# 重新发布
npm publish
```

### Q: 如何删除已发布的包？

**A:** 
- **npm**: `npm unpublish swagger-reader-mcp --force`
- **GitHub Packages**: 在仓库的 Packages 页面删除

---

## 📞 需要帮助？

如果遇到问题，可以：
1. 查看 npm 文档：https://docs.npmjs.com/
2. 查看 GitHub Packages 文档：https://docs.github.com/en/packages
3. 检查包的配置是否正确
