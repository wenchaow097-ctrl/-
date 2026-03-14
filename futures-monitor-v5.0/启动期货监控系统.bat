@echo off
chcp 65001 >nul
echo.
echo ========================================
echo   期货大资金监控系统 - 一键启动
echo ========================================
echo.

REM 检查目录
if not exist "data\real\" (
    echo ❌ 错误：找不到数据目录
    echo 请先运行数据生成脚本
    pause
    exit /b 1
)

echo 📊 选择要启动的版本：
echo.
echo   1. v3.0 图表版（推荐） - 专业图表分析
echo   2. v4.0 预警版 - 风险预警推送
echo   3. v5.0 导出版 - 数据导出中心
echo   4. v2.0 基础版 - 简洁表格展示
echo   5. 打开数据文件夹
echo   6. 重新生成所有数据
echo   7. 退出
echo.

set /p choice="请输入选择 (1-5): "

if "%choice%"=="1" (
    echo 🚀 正在启动图表版...
    start "" "data\real\chart_version.html"
    echo ✅ 图表版已启动！
    echo 💡 功能：6种专业图表 + 交互分析 + 智能建议
) else if "%choice%"=="2" (
    echo 🚀 正在启动预警版...
    start "" "data\real\alert_system.html"
    echo ✅ 预警版已启动！
    echo 💡 功能：三级风险预警 + 实时监控 + 自动刷新
) else if "%choice%"=="3" (
    echo 🚀 正在启动导出版...
    start "" "data\real\export_center.html"
    echo ✅ 导出版已启动！
    echo 💡 功能：JSON/CSV/Excel导出 + 数据统计
) else if "%choice%"=="4" (
    echo 🚀 正在启动基础版...
    start "" "data\real\index.html"
    echo ✅ 基础版已启动！
    echo 💡 功能：简洁表格 + 自动刷新
) else if "%choice%"=="5" (
    echo 📁 打开数据文件夹...
    explorer "data\real"
    echo ✅ 文件夹已打开！
) else if "%choice%"=="6" (
    echo 🔄 重新生成所有数据...
    call :generate_all_data
) else if "%choice%"=="7" (
    echo 👋 再见！
    timeout /t 2 >nul
    exit /b 0
) else (
    echo ❌ 无效选择
)

echo.
echo 📋 系统信息：
echo   数据目录：data\real\
echo   合约数量：23个（3大交易所）
echo   自动刷新：30秒
echo   技术支持：大龙虾 🦞
echo.
pause
exit /b 0

:generate_all_data
echo.
echo 📊 正在重新生成所有期货监控数据...
echo 请稍候...
echo.
echo 🔄 步骤1: 生成基础数据...
node scripts\enhanced_generator_fixed.js
if %errorlevel% neq 0 (
    echo ❌ 基础数据生成失败！
    pause
    exit /b 1
)

echo.
echo 📈 步骤2: 生成图表版...
node scripts\chart_generator.js
if %errorlevel% neq 0 (
    echo ⚠️ 图表生成失败，但继续其他步骤
)

echo.
echo 🔔 步骤3: 生成预警系统...
node scripts\alert_system_simple.js
if %errorlevel% neq 0 (
    echo ⚠️ 预警系统生成失败，但继续
)

echo.
echo 📱 步骤4: 生成PWA移动端支持...
node scripts\pwa_simple.js
if %errorlevel% neq 0 (
    echo ⚠️ PWA生成失败，但继续
)

echo.
echo 📤 步骤5: 生成数据导出系统...
node scripts\export_simple.js
if %errorlevel% neq 0 (
    echo ⚠️ 导出系统生成失败，但继续
)

echo.
echo 🎉 所有数据生成完成！
echo 📁 生成的文件:
echo   • data\real\index.html          - 基础版 (v2.0)
echo   • data\real\chart_version.html  - 图表版 (v3.0)
echo   • data\real\alert_system.html   - 预警版 (v4.0)
echo   • data\real\export_center.html  - 导出版 (v5.0)
echo   • data\real\futures_data_v2.json - 完整数据
echo   • data\real\manifest.json       - PWA应用清单
echo   • data\real\service-worker.js   - 离线缓存
echo.
echo 💡 现在可以启动任意版本使用了！
echo.
pause
exit /b 0