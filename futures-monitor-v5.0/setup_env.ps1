# 期货监控项目环境设置脚本

Write-Host "=== 期货监控项目环境设置 ===" -ForegroundColor Cyan

# 检查 Python
Write-Host "检查 Python 环境..." -ForegroundColor Yellow
try {
    $pythonPath = (Get-Command python -ErrorAction SilentlyContinue).Source
    if ($pythonPath) {
        Write-Host "✓ 找到 Python: $pythonPath" -ForegroundColor Green
        python --version
    } else {
        Write-Host "✗ 未找到 Python，请先安装 Python 3.8+ " -ForegroundColor Red
        Write-Host "下载地址: https://www.python.org/downloads/" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "✗ Python 检查失败: $_" -ForegroundColor Red
}

# 检查 pip
Write-Host "`n检查 pip..." -ForegroundColor Yellow
try {
    pip --version
    Write-Host "✓ pip 可用" -ForegroundColor Green
} catch {
    Write-Host "✗ pip 不可用，尝试修复..." -ForegroundColor Red
    python -m ensurepip --upgrade
}

# 安装必要包
Write-Host "`n安装 Python 包..." -ForegroundColor Yellow
$packages = @(
    "requests",
    "beautifulsoup4",
    "pandas",
    "lxml"
)

foreach ($package in $packages) {
    Write-Host "安装 $package..." -ForegroundColor Gray
    pip install $package --quiet
    Write-Host "✓ $package 安装完成" -ForegroundColor Green
}

# 创建项目结构
Write-Host "`n创建项目结构..." -ForegroundColor Yellow
$folders = @(
    "data/raw",
    "data/processed",
    "crawlers",
    "frontend",
    "scripts",
    "docs"
)

foreach ($folder in $folders) {
    $fullPath = Join-Path $PSScriptRoot $folder
    if (-not (Test-Path $fullPath)) {
        New-Item -ItemType Directory -Path $fullPath -Force | Out-Null
        Write-Host "创建: $folder" -ForegroundColor Gray
    }
}

# 测试脚本
Write-Host "`n测试爬虫脚本..." -ForegroundColor Yellow
try {
    python .\crawlers\shfe_test.py
    Write-Host "`n✓ 环境设置完成！" -ForegroundColor Green
} catch {
    Write-Host "✗ 测试失败: $_" -ForegroundColor Red
    Write-Host "请手动运行: python .\crawlers\shfe_test.py" -ForegroundColor Yellow
}

Write-Host "`n=== 环境设置完成 ===" -ForegroundColor Cyan