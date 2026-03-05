# 发布到 Git 仓库的 PowerShell 脚本

Write-Host "===================================="
Write-Host "Swagger Reader MCP - Git 发布脚本"
Write-Host "===================================="

# 检查 Node.js 版本
Write-Host "检查 Node.js 版本..."
node -v

# 检查 npm 版本
Write-Host "检查 npm 版本..."
npm -v

# 检查依赖
Write-Host "检查依赖..."
npm install

# 构建项目
Write-Host "构建项目..."
npm run build

# 检查构建结果
Write-Host "检查构建结果..."
Get-ChildItem dist/

# 查看 package.json
Write-Host "查看 package.json 配置..."
Get-Content package.json

# 检查 Git 状态
Write-Host "检查 Git 状态..."
git status

# 提交更改
Write-Host "提交更改..."
git add .
git commit -m "Build for release"

# 询问版本号
$version = Read-Host "请输入版本号 (例如: 1.0.0)"

# 创建标签
Write-Host "创建标签 v$version..."
git tag -a v$version -m "Version $version"

# 推送更改和标签
Write-Host "推送更改和标签..."
git push
git push --tags

Write-Host "===================================="
Write-Host "发布完成！"
Write-Host ""
Write-Host "从 Git 仓库安装使用："
Write-Host "1. 直接安装：npm install git+https://github.com/your-username/swagger-reader-mcp.git"
Write-Host "2. 安装特定版本：npm install git+https://github.com/your-username/swagger-reader-mcp.git#v$version"
Write-Host "3. 使用 npx 运行：npx git+https://github.com/your-username/swagger-reader-mcp.git"
Write-Host ""
Write-Host "===================================="
