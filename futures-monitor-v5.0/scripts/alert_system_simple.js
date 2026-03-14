// 期货预警推送系统 - 简化版
const fs = require('fs');
const path = require('path');

// 读取数据
const dataDir = path.join(__dirname, '..', 'data', 'real');
const dataFile = path.join(dataDir, 'futures_data_v2.json');

if (!fs.existsSync(dataFile)) {
  console.error('找不到数据文件');
  process.exit(1);
}

const rawData = JSON.parse(fs.readFileSync(dataFile, 'utf8'));

// 预警检测
function detectAlerts(contracts) {
  const alerts = [];
  const now = new Date();
  
  contracts.forEach(contract => {
    const absChange = Math.abs(contract.net_position_chg);
    
    if (absChange >= 20000) {
      alerts.push({
        type: 'high',
        contract: contract.symbol,
        variety: contract.variety_name,
        net_change: contract.net_position_chg,
        flow: contract.fund_flow,
        time: now.toISOString()
      });
    } else if (absChange >= 10000) {
      alerts.push({
        type: 'medium',
        contract: contract.symbol,
        variety: contract.variety_name,
        net_change: contract.net_position_chg,
        flow: contract.fund_flow,
        time: now.toISOString()
      });
    } else if (absChange >= 5000) {
      alerts.push({
        type: 'low',
        contract: contract.symbol,
        variety: contract.variety_name,
        net_change: contract.net_position_chg,
        flow: contract.fund_flow,
        time: now.toISOString()
      });
    }
  });
  
  return alerts;
}

// 主函数
function main() {
  console.log('🔔 生成期货预警系统...');
  
  const alerts = detectAlerts(rawData.contracts);
  
  // 生成简单HTML
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>期货预警系统</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .header { background: linear-gradient(135deg, #1890ff, #096dd9); color: white; padding: 25px; border-radius: 10px; margin-bottom: 25px; }
        .alert-card { background: white; padding: 20px; border-radius: 10px; margin-bottom: 15px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .high { border-left: 5px solid #f5222d; }
        .medium { border-left: 5px solid #faad14; }
        .low { border-left: 5px solid #52c41a; }
        .footer { text-align: center; margin-top: 30px; color: #666; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🔔 期货预警系统</h1>
        <p>检测到 ${alerts.length} 个预警 | 更新时间: ${rawData.update_time}</p>
    </div>
    
    ${alerts.length === 0 ? `
    <div class="alert-card">
        <h3>✅ 当前无预警</h3>
        <p>所有合约均在正常范围内，市场相对平稳。</p>
    </div>
    ` : alerts.map(alert => `
    <div class="alert-card ${alert.type}">
        <h3>${alert.type === 'high' ? '⚠️ 高风险预警' : alert.type === 'medium' ? '🔔 中风险提醒' : '💡 低风险提示'}</h3>
        <p><strong>合约:</strong> ${alert.contract} (${alert.variety})</p>
        <p><strong>净持仓变化:</strong> <span style="color: ${alert.net_change > 0 ? '#52c41a' : '#f5222d'}">
            ${alert.net_change > 0 ? '+' : ''}${alert.net_change.toLocaleString()}
        </span></p>
        <p><strong>资金流向:</strong> ${alert.flow}</p>
        <p><strong>检测时间:</strong> ${new Date(alert.time).toLocaleTimeString('zh-CN')}</p>
    </div>
    `).join('')}
    
    <div class="footer">
        <p>🦞 大龙虾期货预警系统 | 数据仅供参考</p>
        <p><button onclick="location.href='chart_version.html'">📊 查看图表版</button></p>
    </div>
    
    <script>
        // 30秒自动刷新
        setTimeout(() => location.reload(), 30000);
    </script>
</body>
</html>`;
  
  // 保存文件
  const outputPath = path.join(dataDir, 'alert_system.html');
  fs.writeFileSync(outputPath, html, 'utf8');
  
  console.log(`✅ 预警系统生成完成: ${outputPath}`);
  console.log(`📊 预警统计: ${alerts.length}个（高:${alerts.filter(a => a.type === 'high').length} 中:${alerts.filter(a => a.type === 'medium').length} 低:${alerts.filter(a => a.type === 'low').length})`);
}

// 执行
main();