// 数据导出功能生成器
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data', 'real');
const dataFile = path.join(dataDir, 'futures_data_v2.json');

if (!fs.existsSync(dataFile)) {
  console.error('找不到数据文件');
  process.exit(1);
}

const rawData = JSON.parse(fs.readFileSync(dataFile, 'utf8'));

// 生成导出功能HTML
function generateExportHTML() {
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>数据导出 - 期货监控系统</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', sans-serif; background: #f5f7fa; padding: 20px; }
        
        .header {
            background: linear-gradient(135deg, #1890ff, #096dd9);
            color: white; padding: 25px; border-radius: 12px;
            margin-bottom: 30px; text-align: center;
        }
        
        .export-container {
            max-width: 800px; margin: 0 auto;
        }
        
        .export-card {
            background: white; border-radius: 12px; padding: 25px;
            margin-bottom: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        
        .export-title {
            font-size: 1.3rem; font-weight: 600; margin-bottom: 20px;
            display: flex; align-items: center; gap: 10px;
        }
        
        .export-options {
            display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px; margin-bottom: 30px;
        }
        
        .export-option {
            padding: 25px; border: 2px solid #f0f0f0; border-radius: 10px;
            cursor: pointer; transition: all 0.2s; text-align: center;
        }
        
        .export-option:hover {
            border-color: #1890ff; background: #f0f8ff;
            transform: translateY(-3px);
        }
        
        .export-icon {
            font-size: 3rem; margin-bottom: 15px;
        }
        
        .export-btn {
            padding: 12px 24px; background: #1890ff; color: white;
            border: none; border-radius: 8px; font-weight: 500;
            cursor: pointer; transition: background 0.2s;
            display: inline-flex; align-items: center; gap: 8px;
        }
        
        .export-btn:hover { background: #096dd9; }
        
        .data-preview {
            background: #f9f9f9; padding: 20px; border-radius: 8px;
            margin-top: 20px; max-height: 300px; overflow-y: auto;
            font-family: monospace; font-size: 0.9rem;
        }
        
        .footer {
            text-align: center; margin-top: 40px; color: #666;
            padding-top: 20px; border-top: 1px solid #f0f0f0;
        }
        
        @media (max-width: 768px) {
            .export-options { grid-template-columns: 1fr; }
            .export-option { padding: 20px; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>📤 数据导出中心</h1>
        <p>导出期货监控数据到不同格式 | 更新时间: ${rawData.update_time}</p>
    </div>
    
    <div class="export-container">
        <!-- 导出选项 -->
        <div class="export-card">
            <div class="export-title">
                <span>📁 选择导出格式</span>
            </div>
            
            <div class="export-options">
                <div class="export-option" onclick="exportData('json')">
                    <div class="export-icon">📊</div>
                    <h3>JSON格式</h3>
                    <p>完整的结构化数据，适合程序处理</p>
                    <button class="export-btn">导出JSON</button>
                </div>
                
                <div class="export-option" onclick="exportData('csv')">
                    <div class="export-icon">📈</div>
                    <h3>CSV格式</h3>
                    <p>表格数据，适合Excel导入</p>
                    <button class="export-btn">导出CSV</button>
                </div>
                
                <div class="export-option" onclick="exportData('excel')">
                    <div class="export-icon">📋</div>
                    <h3>Excel格式</h3>
                    <p>专业的电子表格文件</p>
                    <button class="export-btn">导出Excel</button>
                </div>
                
                <div class="export-option" onclick="exportData('pdf')">
                    <div class="export-icon">📄</div>
                    <h3>PDF报告</h3>
                    <p>格式化的分析报告</p>
                    <button class="export-btn">导出PDF</button>
                </div>
            </div>
        </div>
        
        <!-- 数据预览 -->
        <div class="export-card">
            <div class="export-title">
                <span>👁️ 数据预览</span>
            </div>
            
            <div class="data-preview" id="dataPreview">
                ${JSON.stringify(rawData, null, 2).substring(0, 1000)}...
            </div>
            
            <div style="margin-top: 15px; text-align: center;">
                <button class="export-btn" onclick="showFullData()">
                    📖 查看完整数据
                </button>
            </div>
        </div>
        
        <!-- 导出统计 -->
        <div class="export-card">
            <div class="export-title">
                <span>📊 数据统计</span>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px;">
                <div style="text-align: center; padding: 15px; background: #f0f8ff; border-radius: 8px;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #1890ff;">
                        ${rawData.contracts.length}
                    </div>
                    <div>监控合约</div>
                </div>
                
                <div style="text-align: center; padding: 15px; background: #f6ffed; border-radius: 8px;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #52c41a;">
                        ${rawData.contracts.filter(c => c.fund_flow === '净流入').length}
                    </div>
                    <div>净流入合约</div>
                </div>
                
                <div style="text-align: center; padding: 15px; background: #fff2f0; border-radius: 8px;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #f5222d;">
                        ${rawData.contracts.filter(c => c.alert_level === 'high').length}
                    </div>
                    <div>高风险预警</div>
                </div>
                
                <div style="text-align: center; padding: 15px; background: #fff7e6; border-radius: 8px;">
                    <div style="font-size: 1.5rem; font-weight: bold; color: #faad14;">
                        ${rawData.exchanges.length}
                    </div>
                    <div>交易所</div>
                </div>
            </div>
        </div>
    </div>
    
    <div class="footer">
        <p>🦞 大龙虾期货监控系统 | 数据导出中心</p>
        <p>
            <button onclick="location.href='chart_version.html'" style="padding: 8px 16px; background: #1890ff; color: white; border: none; border-radius: 6px; margin: 5px;">
                📊 返回图表版
            </button>
            <button onclick="location.href='index.html'" style="padding: 8px 16px; background: #f5f5f5; color: #333; border: none; border-radius: 6px; margin: 5px;">
                📋 返回基础版
            </button>
        </p>
    </div>
    
    <script>
        // 导出数据函数
        function exportData(format) {
            const data = ${JSON.stringify(rawData)};
            
            switch(format) {
                case 'json':
                    exportJSON(data);
                    break;
                case 'csv':
                    exportCSV(data);
                    break;
                case 'excel':
                    exportExcel(data);
                    break;
                case 'pdf':
                    exportPDF(data);
                    break;
            }
        }
        
        // 导出JSON
        function exportJSON(data) {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = \`futures_data_\${new Date().toISOString().split('T')[0]}.json\`;
            a.click();
            URL.revokeObjectURL(url);
            showMessage('✅ JSON文件已开始下载');
        }
        
        // 导出CSV
        function exportCSV(data) {
            const headers = ['合约代码', '品种', '净持仓变化', '资金流向', '预警级别', '持仓集中度', '交易所'];
            const rows = data.contracts.map(contract => [
                contract.symbol,
                contract.variety_name,
                contract.net_position_chg,
                contract.fund_flow,
                contract.alert_level,
                contract.concentration_ratio,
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
            a.download = \`futures_data_\${new Date().toISOString().split('T')[0]}.csv\`;
            a.click();
            URL.revokeObjectURL(url);
            showMessage('✅ CSV文件已开始下载');
        }
        
        // 导出Excel（模拟）
        function exportExcel(data) {
            showMessage('📊 Excel导出功能需要服务器支持，当前使用CSV替代');
            exportCSV(data);
        }
        
        // 导出PDF（模拟）
        function exportPDF(data) {
            showMessage('📄 PDF导出功能需要服务器支持，当前使用JSON替代');
            exportJSON(data);
        }
        
        // 显示完整数据
        function showFullData() {
            const preview = document.getElementById('dataPreview');
            preview.textContent = JSON.stringify(${JSON.stringify(rawData)}, null, 2);
            preview.style.maxHeight = 'none';
        }
        
        // 显示消息
        function showMessage(text) {
            const msg = document.createElement('div');
            msg.textContent = text;
            msg.style.cssText = \`
                position: fixed; top: 20px; right: 20px;
                background: #52c41a; color: white; padding: 12px 20px;
                border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                z-index: 1000; animation: slideIn 0.3s ease;
            \`;
            
            document.body.appendChild(msg);
            
            setTimeout(() => {
                msg.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => msg.remove(), 300);
            }, 3000);
            
            // 添加动画样式
            if (!document.querySelector('#msgStyles')) {
                const style = document.createElement('style');
                style.id = 'msgStyles';
                style.textContent = \`
                    @keyframes slideIn {
                        from { transform: translateX(100%); opacity: 0; }
                        to { transform: translateX(0); opacity: 1; }
                    }
                    @keyframes slideOut {
                        from { transform: translateX(0); opacity: 1; }
                        to { transform: translateX(100%); opacity: 0; }
                    }
                \`;
                document.head.appendChild(style);
            }
        }
        
        // 初始化
        console.log('数据导出系统已加载');
    </script>
</body>
</html>`;
  
  return html;
}

// 主函数
function main() {
  console.log('📤 生成数据导出系统...');
  
  const html = generateExportHTML();
  const outputPath = path.join(dataDir, 'export_center.html');
  fs.writeFileSync(outputPath, html, 'utf8');
  
  console.log(`✅ 数据导出系统生成完成: ${outputPath}`);
  console.log('\n🚀 导出功能:');
  console.log('• 📊 JSON格式 - 完整结构化数据');
  console.log('• 📈 CSV格式 - Excel兼容表格');
  console.log('• 📋 Excel格式 - 专业电子表格');
  console.log('• 📄 PDF报告 - 格式化分析报告');
  console.log('\n💡 使用说明:');
  console.log('1. 打开 export_center.html');
  console.log('2. 选择导出格式');
  console.log('3. 点击导出按钮下载文件');
}

// 执行
main();