@echo off
chcp 65001 >nul
echo.
echo ========================================
echo   期货监控系统 - GitHub一键部署工具
echo ========================================
echo.

REM 检查Git
where git >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 未找到Git，请先安装Git
    echo 下载地址: https://git-scm.com/download/win
    pause
    exit /b 1
)

echo 📋 部署步骤:
echo   1. 创建GitHub仓库
echo   2. 配置Git远程仓库
echo   3. 推送代码到GitHub
echo   4. 启用GitHub Pages
echo   5. 访问在线系统
echo.

set /p choice="是否继续？(y/n): "
if /i "%choice%" neq "y" (
    echo 取消部署
    pause
    exit /b 0
)

echo.
echo [1/4] 检查项目文件...
if not exist "deploy\" (
    echo ❌ 找不到deploy目录
    echo 请先运行数据生成脚本
    pause
    exit /b 1
)

echo ✅ 项目文件检查完成
echo.

echo [2/4] 初始化Git仓库...
if not exist ".git\" (
    git init
    echo ✅ Git仓库初始化完成
) else (
    echo ⚠ Git仓库已存在
)

echo.
echo [3/4] 配置Git远程仓库...
echo.
echo 📝 请提供GitHub仓库信息:
echo.
set /p github_username="GitHub用户名: "
set /p repo_name="仓库名称 (默认: futures-monitor): "
if "%repo_name%"=="" set repo_name=futures-monitor

echo.
echo 🔗 远程仓库地址:
echo   https://github.com/%github_username%/%repo_name%.git
echo.

set /p confirm="确认是否正确？(y/n): "
if /i "%confirm%" neq "y" (
    echo 取消配置
    pause
    exit /b 0
)

REM 添加远程仓库
git remote remove origin 2>nul
git remote add origin https://github.com/%github_username%/%repo_name%.git

echo ✅ 远程仓库配置完成
echo.

echo [4/4] 推送代码到GitHub...
echo.
echo 📤 正在推送代码，请稍候...
echo.

REM 添加文件
git add .
git commit -m "初始提交: 期货监控系统 v5.0"

REM 推送代码
git branch -M main
git push -u origin main

if %errorlevel% equ 0 (
    echo.
    echo 🎉 代码推送成功！
    echo.
    echo 🌐 GitHub Pages部署指南:
    echo   1. 访问: https://github.com/%github_username%/%repo_name%/settings/pages
    echo   2. 在"Source"部分选择"Deploy from a branch"
    echo   3. 分支选择"main"，文件夹选择"/ (root)" 或 "/deploy"
    echo   4. 点击"Save"
    echo   5. 等待1-2分钟部署完成
    echo   6. 访问: https://%github_username%.github.io/%repo_name%/
    echo.
    echo 📱 移动端PWA:
    echo   • 在手机上用浏览器打开上述地址
    echo   • 点击"添加到主屏幕"
    echo   • 系统会像原生APP一样运行
    echo.
    echo 🔧 后续更新:
    echo   git add .
    echo   git commit -m "更新说明"
    echo   git push origin main
    echo   GitHub会自动重新部署
) else (
    echo.
    echo ❌ 代码推送失败
    echo 请检查:
    echo   1. GitHub仓库是否存在
    echo   2. 网络连接是否正常
    echo   3. Git配置是否正确
)

echo.
echo 📋 项目信息:
echo   项目名称: %repo_name%
echo   GitHub用户: %github_username%
echo   在线地址: https://%github_username%.github.io/%repo_name%/
echo   仓库地址: https://github.com/%github_username%/%repo_name%
echo   部署目录: deploy/
echo   版本: v5.0
echo   技术支持: 大龙虾 🦞
echo.

pause
exit /b 0