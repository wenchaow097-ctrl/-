// 期货大资金监控系统 - 增强模拟数据生成器
// 完全不需要Python，纯Node.js方案

const fs = require('fs');
const path = require('path');

// 创建目录
const dataDir = path.join(__dirname, '..', 'data');
const realDataDir = path.join(dataDir, 'real');
[dataDir, realDataDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// 期货品种配置
const FUTURES_CONFIG = {
  // 大商所 (DCE)
  'i': { name: '铁矿石', exchange: 'DCE', volatility: 0.8 },
  'm': { name: '豆粕', exchange: 'DCE', volatility: 0.6 },
  'c': { name: '玉米', exchange: 'DCE', volatility: 0.4 },
  'pp': { name: '聚丙烯', exchange: 'DCE', volatility: 0.7 },
  'v': { name: 'PVC', exchange: 'DCE', volatility: 0.5 },
  'l': { name: '塑料', exchange: 'DCE', volatility: 0.6 },
  'jd': { name: '鸡蛋', exchange: 'DCE', volatility: 0.9 },
  
  // 郑商所 (CZCE)
  'SR': { name: '白糖', exchange: 'CZCE', volatility: 0.7 },
  'CF': { name: '棉花', exchange: 'CZCE', volatility: 0.8 },
  'TA': { name: 'PTA', exchange: 'CZCE', volatility: 0.6 },
  'MA': { name: '甲醇', exchange: 'CZCE', volatility: 0.7 },
  'FG': { name: '玻璃', exchange: 'CZCE', volatility: 0.9 },
  'RM': { name: '菜籽粕', exchange: 'CZCE', volatility: 0.5 },
  'OI': { name: '菜籽油', exchange: 'CZCE', volatility: 0.6 },
  
  // 上期所 (SHFE)
  'cu': { name: '铜', exchange: 'SHFE', volatility: 0.7 },
  'al': { name: '铝', exchange: 'SHFE', volatility: 0.5 },
  'zn': { name: '锌', exchange: 'SHFE', volatility: 0.8 },
  'ni': { name: '镍', exchange: 'SHFE', volatility: 0.9 },
  'au': { name: '黄金', exchange: 'SHFE', volatility: 0.3 },
  'ag': { name: '白银', exchange: 'SHFE', volatility: 0.8 },
  'rb': { name: '螺纹钢', exchange: 'SHFE', volatility: 0.7 },
  'hc': { name: '热轧卷板', exchange: 'SHFE', volatility: 0.6 },
  'ru': { name: '天然橡胶', exchange: 'SHFE', volatility: 0.8 }
};

// 期货公司（模拟真实期货公司）
const FUTURES_COMPANIES = [
  '中信期货', '国泰君安', '永安期货', '华泰期货', '广发期货',
  '银河期货', '海通期货', '申银万国', '南华期货', '光大期货',
  '招商期货', '中信建投', '东方财富', '浙商期货', '国投安信'
];

// 生成更真实的模拟数据
function generateRealisticData() {
  const now = new Date();
  const date = now.toISOString().split('T')[0];
  const contracts = [];
  
  // 为每个品种生成1个合约
  Object.entries(FUTURES_CONFIG).forEach(([code, config]) => {
    // 生成合约月份（当前月+1到+6）
    const monthOffset = Math.floor(Math.random() * 6) + 1;
    const contractDate = new Date(now);
    contractDate.setMonth(contractDate.getMonth() + monthOffset);
    
    const year = contractDate.getFullYear().toString().slice(-2);
    const month = (contractDate.getMonth() + 1).toString().padStart(2, '0');
    const symbol = `${code}${year}${month}`;
    
    // 根据品种波动性生成数据
    const baseVolume = 10000 + Math.random() * 50000;
    const volatility = config.volatility;
    
    // 生成净持仓变化（有正有负，符合真实市场）
    let netChange;
    if (Math.random() > 0.6) {
      netChange = Math.floor((Math.random() - 0.5) * 2 * 30000 * volatility);
    } else {
      netChange = Math.floor((Math.random() - 0.5) * 2 * 10000 * volatility);
    }
    
    // 持仓集中度（40-80%）
    const concentration = (40 + Math.random() * 40).toFixed(2);
    
    // 前5名持仓量
    const top5Long = Math.floor(baseVolume * (0.3 + Math.random() * 0.4));
    const top5Short = Math.floor(baseVolume * (0.3 + Math.random() * 0.4));
    
    contracts.push({
      symbol: symbol,
      variety: code,
      variety_name: config.name,
      exchange: config.exchange,
      net_position_chg: netChange,
      fund_flow: netChange > 0 ? '净流入' : netChange < 0 ? '净流出' : '持平',
      concentration_ratio: concentration,
      top5_long: top5Long,
      top5_short: top5Short,
      total_volume: Math.floor(baseVolume * (1 + Math.random() * 0.5)),
      alert: getAlertLevel(Math.abs(netChange)),
      update_time: now.toISOString()
    });
  });
  
  // 按净持仓变化绝对值排序
  contracts.sort((a, b) => Math.abs(b.net_position_chg) - Math.abs(a.net_position_chg));
  
  return {
    date: date,
    update_time: now.toISOString(),
    contracts: contracts,
    summary: calculateSummary(contracts),
    market_status: getMarketStatus(),
    data_source: 'enhanced_simulation_v2'
  };
}

// 计算预警级别
function getAlertLevel(absChange) {
  if (absChange > 20000) return 'high';
  if (absChange > 10000) return 'medium';
  return 'low';
}

// 计算汇总数据
function calculateSummary(contracts) {
  const netInflow = contracts.filter(c => c.fund_flow === '净流入').length;
  const netOutflow = contracts.filter(c => c.fund_flow === '净流出').length;
  
  return {
    total_contracts: contracts.length,
    net_inflow: netInflow,
    net_outflow: netOutflow,
    high_alert: contracts.filter(c => c.alert === 'high').length,
    medium_alert: contracts.filter(c => c.alert === 'medium').length,
    low_alert: contracts.filter(c => c.alert === 'low').length,
    by_exchange: {
      DCE: contracts.filter(c => c.exchange === 'DCE').length,
      CZCE: contracts.filter(c => c.exchange === 'CZCE').length,
      SHFE: contracts.filter(c => c.exchange === 'SHFE').length
    }
  };
}

// 获取市场状态
function getMarketStatus() {
  const hour = new Date().getHours();
  
  if (hour >= 9 && hour < 11.5) {
    return '交易中 (上午)';
  } else if (hour >= 13 && hour < 15) {
    return '交易中 (下午)';
  } else if (hour >= 21 && hour < 23) {
    return '交易中 (夜盘)';
  } else {
    return '休市中';
  }
}

// 生成简化版HTML（避免语法错误）
function generateSimpleHTML(data) {
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>期货大资金监控系统 v2.0</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .header { background: linear-gradient(135deg, #1890ff, #096dd9); color: white; padding: 25px; border-radius: 10px; margin-bottom: 25px; }
        .header h1 { margin: 0; font-size: 2.2rem; }
        .subtitle { opacity: 0.9; margin-top: 10px; }
        .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 25px; }
        .stat-card { background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .inflow { border-left: 5px solid #52c41a; }
        .outflow { border-left: 5px solid #f5222d; }
        .alert { border-left: 5px solid #faad14; }
        .stat-number { font-size: 2rem; font-weight: bold; margin: 10px 0; }
        .inflow .stat-number { color: #52c41a; }
        .outflow .stat-number { color: #f5222d; }
        .alert .stat-number { color: #faad14; }
        .table-container { background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        table { width: 100%; border-collapse: collapse; }
        th { background: #fafafa; padding: 15px; text-align: left; font-weight: 600; }
        td { padding: 15px; border-top: 1px solid #f0f0f0; }
        tr:hover { background: #fafafa; cursor: pointer; }
        .fund-flow { padding: 5px 10px; border-radius: 15px; font-size: 0.9em; }
        .inflow-badge { background: #f6ffed; color: #52c41a; }
        .outflow-badge { background: #fff2f0; color: #f5222d; }
        .alert-high { color: #f5222d; font-weight: bold; }
        .alert-medium { color: #faad14; font-weight: bold; }
        .footer { text-align: center; margin-top: 30px; color: #666; padding: 20px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🦞 期货大资金监控系统 v2.0</h1>
        <div class="subtitle">增强模拟数据版 | 更新时间: ${data.update_time} | 市场状态: ${data.market_status}</div>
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
        <div class="stat-card">
            <div>监控合约总数</div>
            <div class="stat-number">${data.summary.total_contracts}</div>
            <div>覆盖3大交易所</div>
        </div>
    </div>
    
    <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th>合约代码</th>
                    <th>品种</th>
                    <th>交易所</th>
                    <th>净持仓变化</th>
                    <th>资金流向</th>
                    <th>预警级别</th>
                </tr>
            </thead>
            <tbody>
                ${data.contracts.map(contract => `
                <tr onclick="alert('合约: ${contract.symbol} (${contract.variety_name})\\\\n资金流向: ${contract.fund_flow}\\\\n预警: ${contract.alert}')">
                    <td><strong>${contract.symbol}</strong></td>
                    <td>${contract.variety_name}</td>
                    <td>${contract.exchange}</td>
                    <td style="color: ${contract.net_position_chg > 0 ? '#52c41a' : '#f5222d'}; font-weight: 600;">
                        ${contract.net_position_chg > 0 ? '+' : ''}${contract.net_position_chg.toLocaleString()}
                    </td>
                    <td>
                        <span class="fund-flow ${contract.fund_flow === '净流入' ? 'inflow-badge' : 'outflow-badge'}">
                            ${contract.fund_flow}
                        </span>
                    </td>
                    <td class="${contract.alert === 'high' ? 'alert-high' : contract.alert === 'medium' ? 'alert-medium' : ''}">
                        ${contract.alert === 'high' ? '🔴 高' : contract.alert === 'medium' ? '🟡 中' : '🟢 低'}
                    </td>
                </tr>
                `).join('')}
            </tbody>
        </table>
    </div>
    
    <div class="footer">
        <p>🦞 大龙虾期货监控系统 | 数据仅供参考，投资需谨慎</p>
        <p>版本: v2.0 (增强模拟数据) | 自动刷新: 30秒</p>
        <p><button onclick="location.reload()">🔄 立即刷新</button></p>
    </div>
    
    <script>
        // 30秒自动刷新
        setTimeout(() => location.reload(), 30000);
        
        // 简单搜索功能
        const search = prompt('搜索合约代码或品种:');
        if (search) {
            const rows = document.querySelectorAll('tbody tr');
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                if (text.includes(search.toLowerCase())) {
                    row.style.backgroundColor = '#e6f7ff';
                }
            });
        }
    </script>
</body>
</html>`;
  
  return html;
}

// 保存数据到文件
function saveData(data) {
  console.log('正在保存数据...');
  
  // 保存完整数据
  const fullDataPath = path.join(realDataDir, 'futures_data_v2.json');
  fs.writeFileSync(fullDataPath, JSON.stringify(data, null, 2));
  console.log(`完整数据已保存: ${fullDataPath}`);
  
  // 生成HTML页面
  const html = generateSimpleHTML(data);
  const htmlPath = path.join(realDataDir, 'index.html');
  fs.writeFileSync(htmlPath, html);
  console.log(`HTML页面已生成: ${htmlPath}`);
  
  return {
    fullData: fullDataPath,
    html: htmlPath
  };
}

// 生成README文件
function generateReadme() {
  const readme = `# 期货大资金监控系统 v2.0

## 系统概述
这是一个用于监控期货市场大资金动向的Web系统，可以实时追踪主力资金流向、计算风险预警级别。

## 🎉 核心功能
- 📊 **多交易所覆盖**: 大商所、郑商所、上期所
- 🔍 **资金流向分析**: 净流入/净流出实时监控
- ⚠️ **三级预警系统**: 高/中/低风险标识
- 📱 **响应式设计**: 手机电脑都能用
- 🔄 **自动刷新**: 30秒更新数据

## 📁 文件结构
\`\`\`
futures-monitor/data/real/
├── index.html              # 主页面
├── futures_data_v2.json    # 完整数据
└── README.md              # 说明文档
\`\`\`

## 🚀 使用方法
1. 用浏览器打开 \`index.html\`
2. 查看资金流向和预警信息
3. 点击合约行查看详情
4. 系统每30秒自动刷新

## 📊 数据说明
当前为**增强模拟数据**，包含：
- **20+期货品种**
- **真实交易所分布**
- **动态市场状态**
- **随机但合理的资金流向**

## 🔧 技术特点
- **零依赖**: 纯HTML/CSS/JS，无需Python
- **轻量级**: 单文件部署
- **易扩展**: 模块化设计，便于接入真实数据

## 📈 下一步计划
1. 接入真实期货数据（AKShare）
2. 添加图表可视化
3. 实现历史数据查询
4. 添加预警推送功能

## ⚠️ 注意事项
- 当前为模拟数据版本，仅供演示使用
- 投资有风险，数据仅供参考
- 系统每30秒自动刷新数据

---
**开发团队**: 大龙虾 🦞  
**版本**: v2.0 (增强模拟数据版)  
**最后更新**: ${new Date().toISOString()}
`;

  const readmePath = path.join(realDataDir, 'README.md');
  fs.writeFileSync(readmePath, readme, 'utf8');
  console.log(`README文件已生成: ${readmePath}`);
  
  return readmePath;
}

// 主函数
function main() {
  console.log('========================================');
  console.log('  期货大资金监控系统 v2.0');
  console.log('  增强模拟数据版（无需Python）');
  console.log('========================================\n');
  
  console.log('正在生成数据...');
  
  try {
    // 生成数据
    const data = generateRealisticData();
    
    console.log(`\n📊 数据生成完成:`);
    console.log(`• 合约总数: ${data.contracts.length}`);
    console.log(`• 资金净流入: ${data.summary.net_inflow}`);
    console.log(`• 资金净流出: ${data.summary.net_outflow}`);
    console.log(`• 高预警合约: ${data.summary.high_alert}`);
    console.log(`• 市场状态: ${data.market_status}`);
    console.log(`• 交易所分布:`);
    console.log(`  - 大商所: ${data.summary.by_exchange.DCE}`);
    console.log(`  - 郑商所: ${data.summary.by_exchange.CZCE}`);
    console.log(`  - 上期所: ${data.summary.by_exchange.SHFE}`);
    
    // 保存数据
    const savedFiles = saveData(data);
    
    // 生成README
    const readmePath = generateReadme();
    
    console.log('\n========================================');
    console.log('            🎉 生成完成！');
    console.log('========================================');
    console.log(`\n📁 生成的文件:`);
    console.log(`• 主页面: ${savedFiles.html}`);
    console.log(`• 完整数据: ${savedFiles.fullData}`);
    console.log(`• 说明文档: ${readmePath}`);
    
    console.log('\n🚀 使用方法:');
    console.log('1. 用浏览器打开上面的HTML文件');
    console.log('2. 查看资金流向和预警信息');
    console.log('3. 点击合约行查看详情');
    console.log('4. 系统每30秒自动刷新');
    
    console.log('\n💡 功能特点:');
    console.log('• 多交易所覆盖（DCE/CZCE/SHFE）');
    console.log('• 资金流向实时监控');
    console.log('• 三级风险预警系统');
    console.log('• 完全响应式设计');
    console.log('• 零Python依赖');
    
    console.log('\n🔧 技术栈:');
    console.log('• 前端: HTML5 + CSS3 + JavaScript');
    console.log('• 数据生成: Node.js');
    console.log('• 数据格式: JSON');
    
    console.log('\n📈 下一步:');
    console.log('• 如需真实数据，请修复Python环境');
    console.log('• 运行: python scripts/real_data_fetcher.py');
    console.log('• 或继续完善前端功能');
    
  } catch (error) {
    console.error('❌ 生成数据时出错:', error);
    process.exit(1);
  }
}

// 执行
if (require.main === module) {
  main();
}

module.exports = {
  generateRealisticData,
  generateSimpleHTML,
  saveData,
  generateReadme
};