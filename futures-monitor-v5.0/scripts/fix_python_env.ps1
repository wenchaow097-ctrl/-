# Python环境修复脚本
Write-Host "=== Python环境修复脚本 ===" -ForegroundColor Cyan

# 1. 检查当前Python状态
Write-Host "`n1. 检查Python状态..." -ForegroundColor Yellow
$pythonPath = Get-Command python -ErrorAction SilentlyContinue
if ($pythonPath) {
    Write-Host "找到Python: $($pythonPath.Source)" -ForegroundColor Green
    try {
        $version = python --version 2>&1
        Write-Host "Python版本: $version" -ForegroundColor Green
    } catch {
        Write-Host "Python无法执行，需要修复..." -ForegroundColor Red
    }
} else {
    Write-Host "未找到Python，需要安装..." -ForegroundColor Red
}

# 2. 检查pip状态
Write-Host "`n2. 检查pip状态..." -ForegroundColor Yellow
$pipPath = Get-Command pip -ErrorAction SilentlyContinue
if ($pipPath) {
    Write-Host "找到pip: $($pipPath.Source)" -ForegroundColor Green
    try {
        $pipVersion = pip --version 2>&1
        Write-Host "pip版本: $pipVersion" -ForegroundColor Green
    } catch {
        Write-Host "pip无法执行..." -ForegroundColor Red
    }
} else {
    Write-Host "未找到pip..." -ForegroundColor Red
}

# 3. 检查Python安装选项
Write-Host "`n3. 检查安装选项..." -ForegroundColor Yellow
Write-Host "选项1: 使用winget安装Python 3.12" -ForegroundColor Cyan
Write-Host "选项2: 下载Python安装包手动安装" -ForegroundColor Cyan
Write-Host "选项3: 使用Microsoft Store安装" -ForegroundColor Cyan

# 4. 推荐方案
Write-Host "`n4. 推荐方案：" -ForegroundColor Green
Write-Host "建议使用winget安装，最稳定可靠" -ForegroundColor Green

# 5. 检查AKShare依赖
Write-Host "`n5. 检查AKShare依赖..." -ForegroundColor Yellow
$requiredPackages = @(
    "akshare",
    "pandas",
    "requests",
    "beautifulsoup4",
    "lxml"
)

Write-Host "需要安装的包:" -ForegroundColor Cyan
$requiredPackages | ForEach-Object { Write-Host "  - $_" }

# 6. 创建一键安装脚本
Write-Host "`n6. 创建一键安装脚本..." -ForegroundColor Yellow
$installScript = @'
# Python环境一键安装脚本
# 保存为 install_python.bat 并右键"以管理员身份运行"

@echo off
echo === Python环境安装脚本 ===
echo.

echo 1. 安装Python 3.12...
winget install Python.Python.3.12 --silent --accept-package-agreements --accept-source-agreements
if %errorlevel% neq 0 (
    echo Python安装失败，请手动下载安装
    echo 下载地址: https://www.python.org/downloads/
    pause
    exit /b 1
)

echo.
echo 2. 添加Python到系统PATH...
setx PATH "%PATH%;C:\Program Files\Python312;C:\Program Files\Python312\Scripts" /M
if %errorlevel% neq 0 (
    echo 警告：需要管理员权限添加PATH
)

echo.
echo 3. 安装pip包...
echo 安装AKShare及相关依赖...
pip install akshare pandas requests beautifulsoup4 lxml --user
if %errorlevel% neq 0 (
    echo 尝试使用管理员权限安装...
    pip install akshare pandas requests beautifulsoup4 lxml
)

echo.
echo 4. 验证安装...
python --version
pip --version
python -c "import akshare; print('AKShare版本:', akshare.__version__)"

echo.
echo === 安装完成 ===
echo 请重新打开命令行窗口使PATH生效
pause
'@

$installScriptPath = Join-Path $PSScriptRoot "install_python.bat"
$installScript | Out-File -FilePath $installScriptPath -Encoding UTF8
Write-Host "已创建安装脚本: $installScriptPath" -ForegroundColor Green

# 7. 备用方案：使用conda
Write-Host "`n7. 备用方案：使用Miniconda..." -ForegroundColor Yellow
$condaScript = @'
# Miniconda安装脚本（如果Python安装失败）
# 下载地址: https://docs.conda.io/en/latest/miniconda.html

@echo off
echo === Miniconda安装方案 ===
echo.
echo 1. 下载Miniconda安装包
echo 2. 运行安装程序（勾选"Add to PATH"）
echo 3. 打开Anaconda Prompt
echo 4. 创建环境并安装包:
echo    conda create -n futures python=3.10
echo    conda activate futures
echo    pip install akshare pandas
echo.
pause
'@

$condaScriptPath = Join-Path $PSScriptRoot "install_miniconda.txt"
$condaScript | Out-File -FilePath $condaScriptPath -Encoding UTF8
Write-Host "已创建Miniconda指南: $condaScriptPath" -ForegroundColor Green

# 8. 临时解决方案：使用Node.js继续开发
Write-Host "`n8. 临时解决方案..." -ForegroundColor Cyan
Write-Host "在修复Python环境期间，可以：" -ForegroundColor Green
Write-Host "  - 继续使用Node.js模拟数据开发前端" -ForegroundColor Green
Write-Host "  - 完善UI/UX设计" -ForegroundColor Green
Write-Host "  - 添加更多功能（图表、历史数据等）" -ForegroundColor Green

Write-Host "`n=== 修复指南 ===" -ForegroundColor Cyan
Write-Host "1. 运行 install_python.bat (需要管理员权限)" -ForegroundColor Yellow
Write-Host "2. 如果失败，参考 install_miniconda.txt" -ForegroundColor Yellow
Write-Host "3. 安装成功后运行: python scripts/real_data_fetcher.py" -ForegroundColor Yellow

Write-Host "`n当前项目状态：" -ForegroundColor Green
Write-Host "✅ MVP前端已完成（模拟数据）" -ForegroundColor Green
Write-Host "✅ 真实数据脚本已准备" -ForegroundColor Green
Write-Host "🔄 等待Python环境修复" -ForegroundColor Yellow