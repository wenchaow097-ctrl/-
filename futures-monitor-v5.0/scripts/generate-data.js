// 期货监控数据生成脚本（简化版）
const fs = require('fs');
const path = require('path');

// 创建目录
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// 生成模拟数据
function generateMockData() {
  const date = new Date().toISOString().split('T')[0];
  
  const contracts = [
    { symbol: 'i2409', variety: '铁矿石', name: '铁矿石2409' },
    { symbol: 'm2409', variety: '豆粕', name: '豆粕2409' },
    { symbol: 'c2409', variety: '玉米', name: '玉米2409' },
    { symbol: 'pp2409', variety: '聚丙烯', name: 'PP2409' },
    { symbol: 'v2409', variety: 'PVC', name: 'PVC2409' },
    { symbol: 'SR409', variety: '白糖', name: '白糖409' },
    { symbol: 'CF409', variety: '棉花', name: '棉花409' },
    { symbol: 'TA409', variety: 'PTA', name: 'PTA409' },
    { symbol: 'MA409', variety: '甲醇', name: '甲醇409' },
    { symbol: 'FG409', variety: '玻璃', name: '玻璃409' }
  ];

  // 为每个合约生成数据
  const positions = contracts.map(contract => {
    const netChange = Math.floor(Math.random() * 30000) - 15000;
    const concentration = (Math.random() * 30 + 40).toFixed(2); // 40-70%
    
    return {
      ...contract,
      net_position_chg: netChange,
      fund_flow: netChange > 0 ? '净流入' : netChange < 0 ? '净流出' : '持平',
      concentration_ratio: concentration,
      top5_long: Math.floor(Math.random() * 50000) + 20000,
      top5_short: Math.floor(Math.random() * 50000) + 20000,
      alert: Math.abs(netChange) > 20000 ? 'high' : 
             Math.abs(netChange) > 10000 ? 'medium' : 'low',
      update_time: new Date().toISOString()
    };
  });

  // 按净持仓变化绝对值排序
  positions.sort((a, b) => Math.abs(b.net_position_chg) - Math.abs(a.net_position_chg));

  return {
    date: date,
    update_time: new Date().toISOString(),
    contracts: positions,
    summary: {
      total_contracts: positions.length,
      net_inflow: positions.filter(p => p.fund_flow === '净流入').length,
      net_outflow: positions.filter(p => p.fund_flow === '净流出').length,
      high_alert: positions.filter(p => p.alert === 'high').length,
      medium_alert: positions.filter(p => p.alert === 'medium').length
    }
  };
}

// 生成HTML页面
function generateHTML(data) {
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>期货大资金监控</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f0f2f5; }
        .header { background: #1890ff; color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
        .stats { display: flex; gap: 20px; margin-bottom: 20px; flex-wrap: wrap; }
        .stat-card { background: white; padding: 15px; border-radius: 8px; flex: 1; min-width: 150px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .inflow { border-left: 4px solid #52c41a; }
        .outflow { border-left: 4px solid #f5222d; }
        .alert { border-left: 4px solid #faad14; }
        .stat-number { font-size: 24px; font-weight: bold; margin: 5px 0; }
        .table-container { background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        table { width: 100%; border-collapse: collapse; }
        th { background: #fafafa; padding: 12px; text-align: left; font-weight: 600; }
        td { padding: 12px; border-top: 1px solid #f0f0f0; }
        tr:hover { background: #fafafa; }
        .fund-flow { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
        .inflow-badge { background: #f6ffed; color: #52c41a; border: 1px solid #b7eb8f; }
        .outflow-badge { background: #fff2f0; color: #f5222d; border: 1px solid #ffccc7; }
        .alert-high { color: #f5222d; font-weight: bold; }
        .alert-medium { color: #faad14; font-weight: bold; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🦞 期货大资金监控系统</h1>
        <p>数据更新时间: ${data.update_time}</p>
    </div>
    
    <div class="stats">
        <div class="stat-card inflow">
            <div>资金净流入</div>
            <div class="stat-number">${data.summary.net_inflow}</div>
            <div>个合约</div>
        </div>
        <div class="stat-card outflow">
            <div>资金净流出</div>
            <div class="stat-number">${data.summary.net_outflow}</div>
            <div>个合约</div>
        </div>
        <div class="stat-card alert">
            <div>高预警合约</div>
            <div class="stat-number">${data.summary.high_alert}</div>
            <div>需重点关注</div>
        </div>
    </div>
    
    <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th>合约</th>
                    <th>品种</th>
                    <th>净持仓变化</th>
                    <th>资金流向</th>
                    <th>持仓集中度</th>
                    <th>预警级别</th>
                </tr>
            </thead>
            <tbody>
                ${data.contracts.map(contract => `
                <tr>
                    <td><strong>${contract.symbol}</strong></td>
                    <td>${contract.variety}</td>
                    <td>${contract.net_position_chg.toLocaleString()}</td>
                    <td>
                        <span class="fund-flow ${contract.fund_flow === '净流入' ? 'inflow-badge' : 'outflow-badge'}">
                            ${contract.fund_flow}
                        </span>
                    </td>
                    <td>${contract.concentration_ratio}%</td>
                    <td class="${contract.alert === 'high' ? 'alert-high' : contract.alert === 'medium' ? 'alert-medium' : ''}">
                        ${contract.alert === 'high' ? '🔴 高' : contract.alert === 'medium' ? '🟡 中' : '🟢 低'}
                    </td>
                </tr>
                `).join('')}
            </tbody>
        </table>
    </div>
    
    <div class="footer">
        <p>大龙虾期货监控系统 | 数据仅供参考，投资需谨慎</p>
        <p>版本: MVP 1.0 | 更新时间: ${data.update_time}</p>
    </div>
    
    <script>
        // 30秒自动刷新
        setTimeout(() => location.reload(), 30000);
        
        // 点击行显示详情
        document.querySelectorAll('tbody tr').forEach(row => {
            row.style.cursor = 'pointer';
            row.addEventListener('click', function() {
                const symbol = this.cells[0].textContent.trim();
                const variety = this.cells[1].textContent.trim();
                const flow = this.cells[3].textContent.trim();
                alert(\`合约: \${symbol} (\${variety})\\n资金流向: \${flow}\`);
            });
        });
    </script>
</body>
</html>`;
  
  return html;
}

// 主函数
function main() {
  console.log('生成期货监控数据...');
  
  // 生成数据
  const data = generateMockData();
  
  // 保存JSON数据
  const jsonFile = path.join(dataDir, 'futures_data.json');
  fs.writeFileSync(jsonFile, JSON.stringify(data, null, 2));
  console.log(`数据已保存: ${jsonFile}`);
  
  // 生成HTML页面
  const html = generateHTML(data);
  const htmlFile = path.join(dataDir, 'index.html');
  fs.writeFileSync(htmlFile, html);
  console.log(`HTML页面已生成: ${htmlFile}`);
  
  // 生成简化的前端数据
  const frontendData = {
    update_time: data.update_time,
    contracts: data.contracts.map(c => ({
      symbol: c.symbol,
      variety: c.variety,
      net_change: c.net_position_chg,
      flow: c.fund_flow,
      alert: c.alert
    }))
  };
  
  const frontendFile = path.join(dataDir, 'frontend.json');
  fs.writeFileSync(frontendFile, JSON.stringify(frontendData, null, 2));
  console.log(`前端数据已保存: ${frontendFile}`);
  
  console.log('\n完成！');
  console.log(`打开 ${htmlFile} 在浏览器中查看`);
}

// 执行
main();