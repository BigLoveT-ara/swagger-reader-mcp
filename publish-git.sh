#!/bin/bash

# 发布到 Git 仓库的 Bash 脚本
echo "===================================="
echo "Swagger Reader MCP - Git 发布脚本"
echo "===================================="

# 检查 Node.js 版本
echo "检查 Node.js 版本..."
node -v

# 检查 npm 版本
echo "检查 npm 版本..."
npm -v

# 检查依赖
echo "检查依赖..."
npm install

# 构建项目
echo "构建项目..."
npm run build

# 检查构建结果
echo "检查构建结果..."
ls -la dist/

# 查看 package.json
echo "查看 package.json 配置..."
cat package.json

# 检查 Git 状态
echo "检查 Git 状态..."
git status

# 提交更改
echo "提交更改..."
git add .
git commit -m "Build for release"

# 询问版本号
echo -n "请输入版本号 (例如: 1.0.0): "
read version

# 创建标签
echo "创建标签 v$version..."
git tag -a v$version -m "Version $version"

# 推送更改和标签
echo "推送更改和标签..."
git push
git push --tags

echo "===================================="
echo "发布完成！"
echo ""
echo "从 Git 仓库安装使用："
echo "1. 直接安装：npm install git+https://github.com/your-username/swagger-reader-mcp.git"
echo "2. 安装特定版本：npm install git+https://github.com/your-username/swagger-reader-mcp.git#v$version"
echo "3. 使用 npx 运行：npx git+https://github.com/your-username/swagger-reader-mcp.git"
echo ""
echo "===================================="
