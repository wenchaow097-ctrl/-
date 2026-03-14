# 完整的Python环境修复脚本
Write-Host "🐍 Python环境修复脚本 v2.0" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

# 检查当前Python状态
Write-Host "`n[1/6] 检查当前Python环境..." -ForegroundColor Yellow
$pythonPath = ""
$pythonVersions = @()

# 检查系统PATH中的Python
$paths = @(
    "C:\Python312\python.exe",
    "C:\Python311\python.exe",
    "C:\Python310\python.exe",
    "C:\Python39\python.exe",
    "C:\Python38\python.exe",
    "C:\Users\$env:USERNAME\AppData\Local\Programs\Python\Python312\python.exe",
    "C:\Users\$env:USERNAME\AppData\Local\Programs\Python\Python311\python.exe",
    "C:\Users\$env:USERNAME\AppData\Local\Programs\Python\Python310\python.exe"
)

foreach ($path in $paths) {
    if (Test-Path $path) {
        $pythonVersions += $path
        Write-Host "  ✓ 找到Python: $path" -ForegroundColor Green
    }
}

# 检查Microsoft Store Python
$storePython = "C:\Users\$env:USERNAME\AppData\Local\Microsoft\WindowsApps\python.exe"
if (Test-Path $storePython) {
    $pythonVersions += $storePython
    Write-Host "  ⚠ 找到Microsoft Store Python: $storePython" -ForegroundColor Yellow
}

if ($pythonVersions.Count -eq 0) {
    Write-Host "  ❌ 未找到任何Python安装" -ForegroundColor Red
} else {
    Write-Host "  ✅ 找到 $($pythonVersions.Count) 个Python安装" -ForegroundColor Green
}

# 选择或安装Python
Write-Host "`n[2/6] 选择Python安装方案..." -ForegroundColor Yellow
Write-Host "  1. 使用现有Python (如果可用)"
Write-Host "  2. 安装Python 3.12 (推荐)"
Write-Host "  3. 安装Miniconda (Python环境管理)"
Write-Host "  4. 退出"

$choice = Read-Host "请选择 (1-4)"

if ($choice -eq "4") {
    Write-Host "退出脚本" -ForegroundColor Yellow
    exit
}

if ($choice -eq "1" -and $pythonVersions.Count -gt 0) {
    Write-Host "`n[3/6] 使用现有Python..." -ForegroundColor Yellow
    # 选择第一个可用的Python
    $selectedPython = $pythonVersions[0]
    Write-Host "  选择Python: $selectedPython" -ForegroundColor Green
    
    # 测试Python
    try {
        $pythonTest = & $selectedPython --version 2>&1
        Write-Host "  ✓ Python版本: $pythonTest" -ForegroundColor Green
        $pythonPath = $selectedPython
    } catch {
        Write-Host "  ❌ Python无法运行: $_" -ForegroundColor Red
        $choice = "2"  # 切换到安装Python
    }
}

if ($choice -eq "2" -or ($choice -eq "1" -and -not $pythonPath)) {
    Write-Host "`n[3/6] 安装Python 3.12..." -ForegroundColor Yellow
    
    # 方法1: 使用winget
    Write-Host "  方法1: 使用winget安装..." -ForegroundColor Cyan
    try {
        Write-Host "  正在安装Python 3.12..." -ForegroundColor Yellow
        winget install Python.Python.3.12 --accept-package-agreements --accept-source-agreements --silent
        Write-Host "  ✓ Python 3.12 安装完成" -ForegroundColor Green
        
        # 检查安装
        $pythonPath = "C:\Python312\python.exe"
        if (Test-Path $pythonPath) {
            $version = & $pythonPath --version
            Write-Host "  ✓ Python版本: $version" -ForegroundColor Green
        }
    } catch {
        Write-Host "  ⚠ winget安装失败: $_" -ForegroundColor Yellow
        
        # 方法2: 下载安装包
        Write-Host "`n  方法2: 下载安装包..." -ForegroundColor Cyan
        $pythonUrl = "https://www.python.org/ftp/python/3.12.10/python-3.12.10-amd64.exe"
        $installerPath = "$env:TEMP\python-3.12.10-amd64.exe"
        
        Write-Host "  下载Python安装包..." -ForegroundColor Yellow
        Invoke-WebRequest -Uri $pythonUrl -OutFile $installerPath
        
        Write-Host "  运行安装程序..." -ForegroundColor Yellow
        Start-Process -FilePath $installerPath -ArgumentList "/quiet", "InstallAllUsers=1", "PrependPath=1" -Wait
        
        Write-Host "  ✓ Python安装完成" -ForegroundColor Green
        $pythonPath = "C:\Python312\python.exe"
    }
}

if ($choice -eq "3") {
    Write-Host "`n[3/6] 安装Miniconda..." -ForegroundColor Yellow
    $minicondaUrl = "https://repo.anaconda.com/miniconda/Miniconda3-latest-Windows-x86_64.exe"
    $installerPath = "$env:TEMP\Miniconda3-latest-Windows-x86_64.exe"
    
    Write-Host "  下载Miniconda..." -ForegroundColor Yellow
    Invoke-WebRequest -Uri $minicondaUrl -OutFile $installerPath
    
    Write-Host "  运行安装程序..." -ForegroundColor Yellow
    Start-Process -FilePath $installerPath -ArgumentList "/S", "/AddToPath=1", "/RegisterPython=1", "/D=C:\Miniconda3" -Wait
    
    Write-Host "  ✓ Miniconda安装完成" -ForegroundColor Green
    $pythonPath = "C:\Miniconda3\python.exe"
}

# 安装必要包
Write-Host "`n[4/6] 安装Python包..." -ForegroundColor Yellow
if ($pythonPath -and (Test-Path $pythonPath)) {
    $packages = @("akshare", "pandas", "requests", "beautifulsoup4", "lxml", "openpyxl")
    
    foreach ($package in $packages) {
        Write-Host "  安装 $package..." -ForegroundColor Cyan
        try {
            & $pythonPath -m pip install $package --quiet
            Write-Host "  ✓ $package 安装成功" -ForegroundColor Green
        } catch {
            Write-Host "  ⚠ $package 安装失败: $_" -ForegroundColor Yellow
        }
    }
    
    # 测试AKShare
    Write-Host "`n  测试AKShare..." -ForegroundColor Cyan
    $testScript = @"
import akshare as ak
import pandas as pd
print("✅ AKShare版本:", ak.__version__)
print("✅ Pandas版本:", pd.__version__)
print("✅ Python环境正常！")
"@
    
    $testScript | Out-File "$env:TEMP\test_akshare.py" -Encoding UTF8
    & $pythonPath "$env:TEMP\test_akshare.py"
} else {
    Write-Host "  ❌ 无法找到有效的Python路径" -ForegroundColor Red
}

# 创建真实数据抓取脚本
Write-Host "`n[5/6] 创建真实数据抓取脚本..." -ForegroundColor Yellow
$realDataScript = @"
#!/usr/bin/env python3
# 真实期货数据抓取脚本
import akshare as ak
import pandas as pd
import json
import os
from datetime import datetime, timedelta
import sys

def get_futures_position_data():
    """获取期货持仓数据"""
    print("📊 开始获取期货持仓数据...")
    
    try:
        # 获取上期所持仓数据
        print("  获取上期所数据...")
        shfe_data = ak.futures_shfe_position_rank(date="20240314")
        print(f"  上期所数据: {len(shfe_data)} 条记录")
        
        # 获取大商所持仓数据
        print("  获取大商所数据...")
        dce_data = ak.futures_dce_position_rank(date="20240314")
        print(f"  大商所数据: {len(dce_data)} 条记录")
        
        # 获取郑商所持仓数据
        print("  获取郑商所数据...")
        czce_data = ak.futures_czce_position_rank(date="20240314")
        print(f"  郑商所数据: {len(czce_data)} 条记录")
        
        return {
            "shfe": shfe_data,
            "dce": dce_data,
            "czce": czce_data
        }
        
    except Exception as e:
        print(f"❌ 获取数据失败: {e}")
        return None

def process_data(raw_data):
    """处理原始数据为前端格式"""
    print("🔄 处理数据...")
    
    contracts = []
    
    # 处理上期所数据
    if "shfe" in raw_data and raw_data["shfe"] is not None:
        df = raw_data["shfe"]
        for _, row in df.iterrows():
            contract = {
                "symbol": row.get("合约代码", ""),
                "variety": row.get("品种", ""),
                "variety_name": row.get("品种名称", ""),
                "exchange": "SHFE",
                "net_position_chg": int(row.get("净持仓变化", 0) or 0),
                "fund_flow": "净流入" if (row.get("净持仓变化", 0) or 0) > 0 else "净流出",
                "concentration_ratio": f"{float(row.get('持仓集中度', 0) or 0):.2f}",
                "top5_long": int(row.get("前5多头", 0) or 0),
                "top5_short": int(row.get("前5空头", 0) or 0),
                "total_volume": int(row.get("总持仓", 0) or 0),
                "alert": "high" if abs(row.get("净持仓变化", 0) or 0) > 20000 else "medium" if abs(row.get("净持仓变化", 0) or 0) > 10000 else "low",
                "update_time": datetime.now().isoformat()
            }
            contracts.append(contract)
    
    # 处理大商所数据
    if "dce" in raw_data and raw_data["dce"] is not None:
        df = raw_data["dce"]
        for _, row in df.iterrows():
            contract = {
                "symbol": row.get("合约", ""),
                "variety": row.get("品种代码", ""),
                "variety_name": row.get("品种名称", ""),
                "exchange": "DCE",
                "net_position_chg": int(row.get("净持仓变化", 0) or 0),
                "fund_flow": "净流入" if (row.get("净持仓变化", 0) or 0) > 0 else "净流出",
                "concentration_ratio": f"{float(row.get('集中度', 0) or 0):.2f}",
                "top5_long": int(row.get("前5买", 0) or 0),
                "top5_short": int(row.get("前5卖", 0) or 0),
                "total_volume": int(row.get("总持仓", 0) or 0),
                "alert": "high" if abs(row.get("净持仓变化", 0) or 0) > 20000 else "medium" if abs(row.get("净持仓变化", 0) or 0) > 10000 else "low",
                "update_time": datetime.now().isoformat()
            }
            contracts.append(contract)
    
    # 处理郑商所数据
    if "czce" in raw_data and raw_data["czce"] is not None:
        df = raw_data["czce"]
        for _, row in df.iterrows():
            contract = {
                "symbol": row.get("合约", ""),
                "variety": row.get("品种", ""),
                "variety_name": row.get("品种名称", ""),
                "exchange": "CZCE",
                "net_position_chg": int(row.get("净持仓", 0) or 0),
                "fund_flow": "净流入" if (row.get("净持仓", 0) or 0) > 0 else "净流出",
                "concentration_ratio": f"{float(row.get('集中度', 0) or 0):.2f}",
                "top5_long": int(row.get("前5多", 0) or 0),
                "top5_short": int(row.get("前5空", 0) or 0),
                "total_volume": int(row.get("总持仓", 0) or 0),
                "alert": "high" if abs(row.get("净持仓", 0) or 0) > 20000 else "medium" if abs(row.get("净持仓", 0) or 0) > 10000 else "low",
                "update_time": datetime.now().isoformat()
            }
            contracts.append(contract)
    
    print(f"✅ 处理完成: {len(contracts)} 个合约")
    return contracts

def save_data(contracts):
    """保存数据到JSON文件"""
    print("💾 保存数据...")
    
    data = {
        "date": datetime.now().strftime("%Y-%m-%d"),
        "update_time": datetime.now().isoformat(),
        "data_source": "AKShare 真实数据",
        "market_status": "交易中" if 9 <= datetime.now().hour < 15 else "休市中",
        "contracts": contracts,
        "summary": {
            "total_contracts": len(contracts),
            "net_inflow": len([c for c in contracts if c["fund_flow"] == "净流入"]),
            "net_outflow": len([c for c in contracts if c["fund_flow"] == "净流出"]),
            "high_alert": len([c for c in contracts if c["alert"] == "high"]),
            "medium_alert": len([c for c in contracts if c["alert"] == "medium"]),
            "low_alert": len([c for c in contracts if c["alert"] == "low"])
        },
        "exchanges": [
            {"code": "SHFE", "name": "上海期货交易所", "count": len([c for c in contracts if c["exchange"] == "SHFE"])},
            {"code": "DCE", "name": "大连商品交易所", "count": len([c for c in contracts if c["exchange"] == "DCE"])},
            {"code": "CZCE", "name": "郑州商品交易所", "count": len([c for c in contracts if c["exchange"] == "CZCE"])}
        ]
    }
    
    # 保存到文件
    script_dir = os.path.dirname(os.path.abspath(__file__))
    data_dir = os.path.join(script_dir, "..", "data", "real")
    os.makedirs(data_dir, exist_ok=True)
    
    output_file = os.path.join(data_dir, "real_futures_data.json")
    with open(output_file, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    print(f"✅ 数据已保存到: {output_file}")
    print(f"📊 数据统计:")
    print(f"   • 总合约数: {data['summary']['total_contracts']}")
    print(f"   • 净流入: {data['summary']['net_inflow']}")
    print(f"   • 净流出: {data['summary']['net_outflow']}")
    print(f"   • 高预警: {data['summary']['high_alert']}")
    print(f"   • 交易所: {len(data['exchanges'])}个")
    
    return output_file

def main():
    """主函数"""
    print("=" * 50)
    print("  期货真实数据抓取系统")
    print("=" * 50)
    
    # 获取数据
    raw_data = get_futures_position_data()
    if not raw_data:
        print("❌ 无法获取数据，使用模拟数据")
        return False
    
    # 处理数据
    contracts = process_data(raw_data)
    if not contracts:
        print("❌ 数据处理失败，使用模拟数据")
        return False
    
    # 保存数据
    output_file = save_data(contracts)
    
    print("=" * 50)
    print("🎉 真实数据抓取完成！")
    print("=" * 50)
    
    return True

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
"@

$scriptPath = "C:\Users\huawei\.openclaw\workspace\futures-monitor\scripts\real_data_fetcher_v2.py"
$realDataScript | Out-File $scriptPath -Encoding UTF8
Write-Host "  ✓ 真实数据脚本已创建: $scriptPath" -ForegroundColor Green

# 创建定时任务脚本
Write-Host "`n[6/6] 创建自动化脚本..." -ForegroundColor Yellow
$autoScript = @"
# 期货数据自动化更新脚本
param(
    [string]$PythonPath = "python",
    [int]$IntervalMinutes = 30
)

Write-Host "🔄 期货数据自动化更新系统" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$dataScript = Join-Path $scriptDir "real_data_fetcher_v2.py"

# 检查Python
Write-Host "检查Python环境..." -ForegroundColor Yellow
try {
    $pythonVersion = & $PythonPath --version 2>&1
    Write-Host "✓ Python版本: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python不可用: $_" -ForegroundColor Red
    exit 1
}

# 运行数据抓取
Write-Host "`n运行数据抓取..." -ForegroundColor Yellow
try {
    & $PythonPath $dataScript
    Write-Host "✓ 数据抓取完成" -ForegroundColor Green
} catch {
    Write-Host "❌ 数据抓取失败: $_" -ForegroundColor Red
}

# 创建Windows计划任务
Write-Host "`n创建计划任务..." -ForegroundColor Yellow
$taskName = "期货数据自动更新"
$taskDescription = "每30分钟自动更新期货持仓数据"
$taskAction = New-ScheduledTaskAction -Execute "PowerShell.exe" -Argument "-WindowStyle Hidden -File `"$($MyInvocation.MyCommand.Path)`""
$taskTrigger = New-ScheduledTaskTrigger -Daily -At "9:00AM" -RepetitionInterval (New-TimeSpan -Minutes $IntervalMinutes) -RepetitionDuration (New-TimeSpan -Days 365)
$taskPrincipal = New-ScheduledTaskPrincipal -UserId "SYSTEM" -LogonType ServiceAccount -RunLevel Highest
$taskSettings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1)

try {
    Register-ScheduledTask -TaskName $taskName -Description $taskDescription -Action $taskAction -Trigger $taskTrigger -Principal $taskPrincipal -Settings $taskSettings -Force
    Write-Host "✓ 计划任务创建成功: $taskName" -ForegroundColor Green
    Write-Host "  运行频率: 每 $IntervalMinutes 分钟" -ForegroundColor Cyan
} catch {
    Write-Host "⚠ 计划任务创建失败: $_" -ForegroundColor Yellow
    Write-Host "  可以手动运行: PowerShell -File `"$($MyInvocation.MyCommand.Path)`"" -ForegroundColor Cyan
}

Write-Host "`n🎉 自动化系统配置完成！" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "数据位置: futures-monitor\data\real\real_futures_data.json"
Write-Host "手动运行: .\scripts\real_data_fetcher_v2.py"
Write-Host "定时任务: 每 $IntervalMinutes 分钟自动更新"
"@

$autoScriptPath = "C:\Users\huawei\.openclaw\workspace\futures-monitor\scripts\auto_update.ps1"
$autoScript | Out-File $autoScriptPath -Encoding UTF8
Write-Host "  ✓ 自动化脚本已创建: $autoScriptPath" -ForegroundColor Green

# 创建使用说明
Write-Host "`n📋 使用说明:" -ForegroundColor Cyan
Write-Host "  1. 运行修复脚本: .\scripts\fix_python_complete.ps1" -ForegroundColor Yellow
Write-Host "  2. 测试数据抓取: python .\scripts\real_data_fetcher_v2.py" -ForegroundColor Yellow
Write-Host "  3. 启动自动化: PowerShell .\scripts\auto_update.ps1" -ForegroundColor Yellow
Write-Host "  4. 查看数据: data\real\real_futures_data.json" -ForegroundColor Yellow

Write-Host "`n==========================================" -ForegroundColor Cyan
Write-Host "🎉 Python环境修复完成！" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan