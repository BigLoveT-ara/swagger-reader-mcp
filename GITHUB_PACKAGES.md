# GitHub Packages 发布与使用指南

## 📦 发布到 GitHub Packages

### 前置准备

1. **修改 package.json**
   - 将 `@your-github-username` 替换为你的 GitHub 用户名
   - 将 `repository.url` 替换为你的仓库地址
   - 将 `author` 替换为你的名字

2. **初始化 Git 仓库**（如果还没有）
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```

3. **关联 GitHub 仓库**
   ```bash
   git remote add origin https://github.com/your-github-username/swagger-reader-mcp.git
   ```

### 发布步骤

#### 方式 1：通过 GitHub Release 自动发布（推荐）

1. 推送到 GitHub：
   ```bash
   git push -u origin main
   ```

2. 在 GitHub 上创建 Release：
   - 访问你的仓库页面
   - 点击 "Releases" → "Create a new release"
   - 创建一个新的 tag（如 v1.0.0）
   - 发布后，GitHub Actions 会自动构建并发布到 GitHub Packages

#### 方式 2：手动发布

1. **登录到 GitHub Packages**
   ```bash
   npm login --registry=https://npm.pkg.github.com
   ```
   使用你的 GitHub Personal Access Token（需要 `read:packages` 和 `write:packages` 权限）

2. **发布包**
   ```bash
   npm run build
   npm publish --registry=https://npm.pkg.github.com
   ```

## 🚀 使用方式

### 方式 1：通过 npx 直接运行（推荐）

```bash
npx @your-github-username/swagger-reader-mcp@latest
```

或者指定版本：

```bash
npx @your-github-username/swagger-reader-mcp@1.0.0
```

### 方式 2：在 MCP 客户端中使用

**Claude Desktop 配置** (`claude_desktop_config.json`)：

```json
{
  "mcpServers": {
    "swagger-reader": {
      "command": "npx",
      "args": ["@your-github-username/swagger-reader-mcp@latest"]
    }
  }
}
```

**注意**：首次运行时，npx 会自动下载并缓存包。

### 方式 3：全局安装后使用

```bash
# 安装
npm install -g @your-github-username/swagger-reader-mcp

# 使用
swagger-reader-mcp
```

在 MCP 客户端中：

```json
{
  "mcpServers": {
    "swagger-reader": {
      "command": "swagger-reader-mcp"
    }
  }
}
```

## 🔐 权限配置

### 读取 GitHub Packages 的权限

如果你想在其他项目或机器上使用这个包，需要配置认证：

**方式 1：使用 .npmrc 文件**

在项目根目录或用户主目录创建 `.npmrc` 文件：

```
@your-github-username:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=YOUR_GITHUB_TOKEN
```

**方式 2：在 CI/CD 中使用**

在 GitHub Actions 中，使用 `GITHUB_TOKEN` 自动认证：

```yaml
- run: npx @your-github-username/swagger-reader-mcp
  env:
    NODE_AUTH_TOKEN: ${{secrets.GITHUB_TOKEN}}
```

## 📝 版本管理

### 更新版本

1. 修改 `package.json` 中的 `version` 字段
2. 提交并推送
3. 创建新的 GitHub Release

### 版本规则

- `1.0.0` → `1.0.1` - 补丁版本（bug 修复）
- `1.0.0` → `1.1.0` - 次要版本（新功能，向后兼容）
- `1.0.0` → `2.0.0` - 主要版本（不兼容的变更）

## 🌐 公开包 vs 私有包

### 公开包（Public）
- 任何人可以读取和使用
- 需要设置仓库为 Public
- 在 package.json 中设置 `"publishConfig": { "access": "public" }`

### 私有包（Private）
- 只有授权用户可以访问
- 仓库可以是 Private 或 Public
- 默认情况下，GitHub Packages 是私有的

## ⚠️ 常见问题

### 1. 401 Unauthorized 错误

**原因**：认证失败

**解决方法**：
```bash
npm logout --registry=https://npm.pkg.github.com
npm login --registry=https://npm.pkg.github.com
```

### 2. 404 Not Found 错误

**原因**：包名错误或包不存在

**解决方法**：
- 检查包名是否正确（包括 @ 作用域）
- 确认包已发布
- 检查是否有访问权限

### 3. npx 找不到命令

**原因**：bin 配置错误或编译失败

**解决方法**：
- 确保 `package.json` 中的 `bin` 字段正确
- 确保 `dist/index.js` 存在
- 运行 `npm run build` 重新编译

## 🎯 最佳实践

1. **使用语义化版本** - 遵循 SemVer 规范
2. **自动化发布** - 使用 GitHub Actions 自动构建和发布
3. **添加测试** - 确保代码质量
4. **文档完善** - 提供清晰的使用说明
5. **定期更新** - 保持依赖更新

## 📚 相关资源

- [GitHub Packages 文档](https://docs.github.com/en/packages)
- [npm publish 文档](https://docs.npmjs.com/cli/v10/commands/npm-publish)
- [npx 文档](https://docs.npmjs.com/cli/v10/commands/npx)
