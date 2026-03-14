// 简化的数据导出系统
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data', 'real');
const dataFile = path.join(dataDir, 'futures_data_v2.json');

if (!fs.existsSync(dataFile)) {
  console.error('找不到数据文件');
  process.exit(1);
}

const rawData = JSON.parse(fs.readFileSync(dataFile, 'utf8'));

// 生成导出页面
function generateExportPage() {
  const contracts = rawData.contracts || [];
  const netInflow = contracts.filter(c => c.fund_flow === '净流入').length;
  const highAlert = contracts.filter(c => c.alert === 'high').length;
  
  // 获取交易所列表
  const exchanges = [...new Set(contracts.map(c => c.exchange))];
  
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>数据导出 - 期货监控</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .header { background: #1890ff; color: white; padding: 20px; border-radius: 10px; margin-bottom: 20px; }
        .export-card { background: white; padding: 20px; border-radius: 10px; margin-bottom: 15px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .export-btn { background: #1890ff; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; margin: 5px; }
        .export-btn:hover { background: #096dd9; }
        .stats { display: flex; gap: 15px; margin: 20px 0; flex-wrap: wrap; }
        .stat-box { flex: 1; min-width: 120px; background: white; padding: 15px; border-radius: 8px; text-align: center; }
    </style>
</head>
<body>
    <div class="header">
        <h1>📤 数据导出中心</h1>
        <p>导出期货监控数据 | 更新时间: ${rawData.update_time}</p>
    </div>
    
    <div class="export-card">
        <h2>导出格式选择</h2>
        <div>
            <button class="export-btn" onclick="exportJSON()">📊 导出JSON</button>
            <button class="export-btn" onclick="exportCSV()">📈 导出CSV</button>
            <button class="export-btn" onclick="exportExcel()">📋 导出Excel</button>
        </div>
    </div>
    
    <div class="export-card">
        <h2>数据统计</h2>
        <div class="stats">
            <div class="stat-box">
                <div style="font-size: 1.5rem; font-weight: bold; color: #1890ff;">${contracts.length}</div>
                <div>监控合约</div>
            </div>
            <div class="stat-box">
                <div style="font-size: 1.5rem; font-weight: bold; color: #52c41a;">${netInflow}</div>
                <div>净流入合约</div>
            </div>
            <div class="stat-box">
                <div style="font-size: 1.5rem; font-weight: bold; color: #f5222d;">${highAlert}</div>
                <div>高风险预警</div>
            </div>
            <div class="stat-box">
                <div style="font-size: 1.5rem; font-weight: bold; color: #faad14;">${exchanges.length}</div>
                <div>交易所</div>
            </div>
        </div>
    </div>
    
    <div class="export-card">
        <h2>数据预览</h2>
        <div style="background: #f9f9f9; padding: 15px; border-radius: 8px; max-height: 200px; overflow-y: auto;">
            <pre>${JSON.stringify(rawData, null, 2).substring(0, 500)}...</pre>
        </div>
    </div>
    
    <div style="text-align: center; margin-top: 30px;">
        <button onclick="location.href='chart_version.html'" style="padding: 10px 20px; background: #1890ff; color: white; border: none; border-radius: 5px; margin: 5px;">
            📊 返回图表版
        </button>
        <button onclick="location.href='index.html'" style="padding: 10px 20px; background: #f5f5f5; color: #333; border: none; border-radius: 5px; margin: 5px;">
            📋 返回基础版
        </button>
    </div>
    
    <script>
        const data = ${JSON.stringify(rawData)};
        
        function exportJSON() {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'futures_data.json';
            a.click();
            URL.revokeObjectURL(url);
            alert('✅ JSON文件已开始下载');
        }
        
        function exportCSV() {
            const contracts = data.contracts || [];
            const headers = ['合约代码', '品种', '净持仓变化', '资金流向', '预警级别', '交易所'];
            const rows = contracts.map(contract => [
                contract.symbol,
                contract.variety_name,
                contract.net_position_chg,
                contract.fund_flow,
                contract.alert || 'normal',
                contract.exchange
            ]);
            
            const csvContent = [
                headers.join(','),
                ...rows.map(row => row.map(cell => \`"\${cell}"\`).join(','))
            ].join('\\n');
            
            const blob = new Blob(['\\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'futures_data.csv';
            a.click();
            URL.revokeObjectURL(url);
            alert('✅ CSV文件已开始下载');
        }
        
        function exportExcel() {
            alert('📊 Excel导出功能需要服务器支持，当前使用CSV替代');
            exportCSV();
        }
    </script>
</body>
</html>`;
  
  return html;
}

// 主函数
function main() {
  console.log('📤 生成数据导出系统...');
  
  const html = generateExportPage();
  const outputPath = path.join(dataDir, 'export_center.html');
  fs.writeFileSync(outputPath, html, 'utf8');
  
  console.log(`✅ 数据导出系统生成完成: ${outputPath}`);
  console.log('\n🚀 导出功能:');
  console.log('• 📊 JSON格式 - 完整数据');
  console.log('• 📈 CSV格式 - Excel兼容');
  console.log('• 📋 Excel格式 - 专业表格');
}

// 执行
main();