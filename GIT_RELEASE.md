# Git 仓库发布与使用指南

## 📦 发布到 Git 仓库

### 前置准备

1. **修改 package.json**
   - 将 `https://github.com/your-username/swagger-reader-mcp.git` 替换为你的 Git 仓库地址
   - 将 `author` 替换为你的名字

2. **初始化 Git 仓库**（如果还没有）
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```

3. **关联 Git 仓库**
   ```bash
   git remote add origin https://github.com/your-username/swagger-reader-mcp.git
   ```

### 发布步骤

#### 方式 1：使用发布脚本（推荐）

1. **Windows 系统**：
   ```powershell
   .\publish-git.ps1
   ```

2. **Linux/Mac 系统**：
   ```bash
   chmod +x publish-git.sh
   ./publish-git.sh
   ```

3. 按照提示输入版本号，脚本会自动：
   - 安装依赖
   - 构建项目
   - 提交更改
   - 创建标签
   - 推送到 Git 仓库

#### 方式 2：手动发布

1. **构建项目**
   ```bash
   npm install
   npm run build
   ```

2. **提交更改**
   ```bash
   git add .
   git commit -m "Build for release"
   ```

3. **创建标签**
   ```bash
   git tag -a v1.0.0 -m "Version 1.0.0"
   ```

4. **推送更改和标签**
   ```bash
   git push
   git push --tags
   ```

## 🚀 使用方式

### 方式 1：通过 npx 直接运行

```bash
npx git+https://github.com/your-username/swagger-reader-mcp.git
```

或者指定版本：

```bash
npx git+https://github.com/your-username/swagger-reader-mcp.git#v1.0.0
```

### 方式 2：本地安装后使用

```bash
# 安装
npm install git+https://github.com/your-username/swagger-reader-mcp.git

# 使用
npx swagger-reader-mcp
```

### 方式 3：在项目中作为依赖使用

在你的项目的 package.json 中添加：

```json
"dependencies": {
  "swagger-reader-mcp": "git+https://github.com/your-username/swagger-reader-mcp.git"
}
```

然后安装：

```bash
npm install
```

### 方式 4：在 MCP 客户端中使用

**Claude Desktop 配置** (`claude_desktop_config.json`)：

```json
{
  "mcpServers": {
    "swagger-reader": {
      "command": "npx",
      "args": ["git+https://github.com/your-username/swagger-reader-mcp.git"]
    }
  }
}
```

## 🔐 权限配置

### 私有 Git 仓库

如果你的 Git 仓库是私有的，需要配置认证：

**方式 1：使用 HTTPS 链接和访问令牌**

```bash
# 安装时使用访问令牌
npm install git+https://<your-token>@github.com/your-username/swagger-reader-mcp.git

# 或者在 .npmrc 文件中配置
//github.com/:_authToken=<your-token>
```

**方式 2：使用 SSH**

```bash
# 安装时使用 SSH 链接
npm install git+ssh://git@github.com/your-username/swagger-reader-mcp.git
```

## 📝 版本管理

### 更新版本

1. 运行发布脚本或手动执行发布步骤
2. 输入新的版本号
3. 脚本会自动创建并推送新的标签

### 版本规则

- `1.0.0` → `1.0.1` - 补丁版本（bug 修复）
- `1.0.0` → `1.1.0` - 次要版本（新功能，向后兼容）
- `1.0.0` → `2.0.0` - 主要版本（不兼容的变更）

## 🌐 公开仓库 vs 私有仓库

### 公开仓库
- 任何人可以克隆和使用
- 不需要认证
- 适合开源项目

### 私有仓库
- 只有授权用户可以访问
- 需要配置认证
- 适合内部项目

## ⚠️ 常见问题

### 1. Git 推送失败

**原因**：认证失败或网络问题

**解决方法**：
- 检查 Git 凭证是否正确
- 检查网络连接
- 确保仓库地址正确

### 2. 安装失败

**原因**：权限不足或仓库不存在

**解决方法**：
- 确保有仓库的访问权限
- 检查仓库地址是否正确
- 对于私有仓库，确保配置了正确的认证

### 3. 运行时错误

**原因**：构建失败或依赖问题

**解决方法**：
- 确保项目已正确构建
- 检查依赖是否安装正确
- 运行 `npm run build` 重新构建

## 🎯 最佳实践

1. **使用语义化版本** - 遵循 SemVer 规范
2. **创建详细的标签** - 为每个版本创建有意义的标签
3. **保持构建清洁** - 确保每次发布都有干净的构建
4. **文档完善** - 提供清晰的使用说明
5. **定期更新** - 保持依赖更新

## 📚 相关资源

- [npm install 文档](https://docs.npmjs.com/cli/v10/commands/npm-install)
- [Git 标签文档](https://git-scm.com/book/en/v2/Git-Basics-Tagging)
- [npx 文档](https://docs.npmjs.com/cli/v10/commands/npx)
