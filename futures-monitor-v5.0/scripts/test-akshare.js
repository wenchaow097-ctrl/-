// 期货数据获取测试脚本（Node.js版本）
// 使用AKShare的HTTP API接口

const https = require('https');
const fs = require('fs');
const path = require('path');

// 创建数据目录
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// AKShare API 基础URL（假设有本地服务）
// 如果没有本地AKShare服务，我们可以用模拟数据先开发前端
const AKSHARE_BASE_URL = 'http://127.0.0.1:8080'; // 需要启动AKShare HTTP服务

// 模拟数据生成函数（用于开发测试）
function generateMockData() {
  const date = new Date().toISOString().split('T')[0];
  
  // 模拟大商所持仓排名数据
  const mockPositions = {
    date: date,
    exchange: 'DCE',
    contracts: [
      {
        symbol: 'i2409', // 铁矿石2409
        variety: 'I',
        data: Array.from({ length: 20 }, (_, i) => ({
          rank: i + 1,
          vol_party_name: ['中信期货', '国泰君安', '永安期货', '华泰期货', '广发期货'][i % 5] + (i > 4 ? `分部${Math.floor(i/5)}` : ''),
          vol: Math.floor(Math.random() * 10000) + 5000,
          vol_chg: Math.floor(Math.random() * 2000) - 1000,
          long_party_name: ['中信期货', '国泰君安', '永安期货', '华泰期货', '广发期货'][i % 5] + (i > 4 ? `分部${Math.floor(i/5)}` : ''),
          long_open_interest: Math.floor(Math.random() * 50000) + 20000,
          long_open_interest_chg: Math.floor(Math.random() * 10000) - 5000,
          short_party_name: ['中信期货', '国泰君安', '永安期货', '华泰期货', '广发期货'][(i + 2) % 5] + (i > 4 ? `分部${Math.floor(i/5)}` : ''),
          short_open_interest: Math.floor(Math.random() * 50000) + 20000,
          short_open_interest_chg: Math.floor(Math.random() * 10000) - 5000,
          symbol: 'i2409',
          variety: 'I'
        }))
      },
      {
        symbol: 'm2409', // 豆粕2409
        variety: 'M',
        data: Array.from({ length: 20 }, (_, i) => ({
          rank: i + 1,
          vol_party_name: ['中信期货', '国泰君安', '永安期货', '华泰期货', '广发期货'][i % 5] + (i > 4 ? `分部${Math.floor(i/5)}` : ''),
          vol: Math.floor(Math.random() * 8000) + 4000,
          vol_chg: Math.floor(Math.random() * 1500) - 750,
          long_party_name: ['中信期货', '国泰君安', '永安期货', '华泰期货', '广发期货'][i % 5] + (i > 4 ? `分部${Math.floor(i/5)}` : ''),
          long_open_interest: Math.floor(Math.random() * 40000) + 15000,
          long_open_interest_chg: Math.floor(Math.random() * 8000) - 4000,
          short_party_name: ['中信期货', '国泰君安', '永安期货', '华泰期货', '广发期货'][(i + 2) % 5] + (i > 4 ? `分部${Math.floor(i/5)}` : ''),
          short_open_interest: Math.floor(Math.random() * 40000) + 15000,
          short_open_interest_chg: Math.floor(Math.random() * 8000) - 4000,
          symbol: 'm2409',
          variety: 'M'
        }))
      }
    ],
    summary: {
      total_contracts: 2,
      total_positions: 40,
      update_time: new Date().toISOString(),
      data_source: 'mock'
    }
  };
  
  return mockPositions;
}

// 计算资金动向指标
function calculateFundFlow(data) {
  const result = {
    date: data.date,
    exchange: data.exchange,
    contracts: []
  };
  
  data.contracts.forEach(contract => {
    const contractData = {
      symbol: contract.symbol,
      variety: contract.variety,
      top5_long: 0,
      top5_short: 0,
      top5_long_chg: 0,
      top5_short_chg: 0,
      net_position: 0,
      net_position_chg: 0,
      concentration_ratio: 0, // 持仓集中度
      fund_flow: '' // 资金流向：净流入/净流出
    };
    
    // 计算前5名持仓
    const top5 = contract.data.slice(0, 5);
    contractData.top5_long = top5.reduce((sum, item) => sum + item.long_open_interest, 0);
    contractData.top5_short = top5.reduce((sum, item) => sum + item.short_open_interest, 0);
    contractData.top5_long_chg = top5.reduce((sum, item) => sum + item.long_open_interest_chg, 0);
    contractData.top5_short_chg = top5.reduce((sum, item) => sum + item.short_open_interest_chg, 0);
    
    // 计算净持仓
    const totalLong = contract.data.reduce((sum, item) => sum + item.long_open_interest, 0);
    const totalShort = contract.data.reduce((sum, item) => sum + item.short_open_interest, 0);
    contractData.net_position = totalLong - totalShort;
    
    // 计算持仓变化
    const totalLongChg = contract.data.reduce((sum, item) => sum + item.long_open_interest_chg, 0);
    const totalShortChg = contract.data.reduce((sum, item) => sum + item.short_open_interest_chg, 0);
    contractData.net_position_chg = totalLongChg - totalShortChg;
    
    // 计算持仓集中度（前5名占比）
    contractData.concentration_ratio = ((contractData.top5_long + contractData.top5_short) / (totalLong + totalShort) * 100).toFixed(2);
    
    // 判断资金流向
    if (contractData.net_position_chg > 0) {
      contractData.fund_flow = '净流入';
    } else if (contractData.net_position_chg < 0) {
      contractData.fund_flow = '净流出';
    } else {
      contractData.fund_flow = '持平';
    }
    
    // 添加预警标志
    contractData.alert = Math.abs(contractData.net_position_chg) > 10000 ? 'high' : 
                        Math.abs(contractData.net_position_chg) > 5000 ? 'medium' : 'low';
    
    result.contracts.push(contractData);
  });
  
  // 按净持仓变化排序（资金流入最多的排前面）
  result.contracts.sort((a, b) => Math.abs(b.net_position_chg) - Math.abs(a.net_position_chg));
  
  return result;
}

// 保存数据到文件
function saveData(data, filename) {
  const filePath = path.join(dataDir, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  console.log(`数据已保存: ${filePath}`);
  return filePath;
}

// 主函数
async function main() {
  console.log('=== 期货大资金监控数据生成 ===');
  console.log(`时间: ${new Date().toISOString()}`);
  console.log('数据目录:', dataDir);
  
  try {
    // 1. 生成模拟数据
    console.log('\n1. 生成模拟持仓数据...');
    const mockData = generateMockData();
    const rawFile = saveData(mockData, 'raw_positions.json');
    
    // 2. 计算资金动向
    console.log('\n2. 计算资金动向指标...');
    const fundFlowData = calculateFundFlow(mockData);
    const processedFile = saveData(fundFlowData, 'fund_flow.json');
    
    // 3. 生成前端使用的精简数据
    console.log('\n3. 生成前端展示数据...');
    const frontendData = {
      update_time: fundFlowData.date,
      contracts: fundFlowData.contracts.map(contract => ({
        symbol: contract.symbol,
        variety: contract.variety,
        net_position_chg: contract.net_position_chg,
        fund_flow: contract.fund_flow,
        concentration_ratio: contract.concentration_ratio,
        alert: contract.alert,
        top5_long: contract.top5_long,
        top5_short: contract.top5_short
      })),
      summary: {
        total_contracts: fundFlowData.contracts.length,
        net_inflow: fundFlowData.contracts.filter(c => c.fund_flow === '净流入').length,
        net_outflow: fundFlowData.contracts.filter(c => c.fund_flow === '净流出').length,
        high_alert: fundFlowData.contracts.filter(c => c.alert === 'high').length
      }
    };
    
    const frontendFile = saveData(frontendData, 'frontend_data.json');
    
    // 4. 生成HTML测试页面
    console.log('\n4. 生成测试页面...');
    generateTestPage(frontendData);
    
    console.log('\n=== 数据生成完成 ===');
    console.log(`原始数据: ${rawFile}`);
    console.log(`处理数据: ${processedFile}`);
    console.log(`前端数据: ${frontendFile}`);
    console.log(`测试页面: ${path.join(dataDir, 'test.html')}`);
    
  } catch (error) {
    console.error('错误:', error);
  }
}

// 生成测试HTML页面
function generateTestPage(data) {
  const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>期货大资金监控 - 测试页面</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 10px;
            margin-bottom: 30px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .header h1 {
            margin: 0;
            font-size: 2.5em;
        }
        .header .subtitle {
            opacity: 0.9;
            margin-top: 10px;
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .stat-card {
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            text-align: center;
        }
        .stat-card .number {
            font-size: 2em;
            font-weight: bold;
            margin: 10px 0;
        }
        .stat-card.inflow .number {
            color: #10b981;
        }
        .stat-card.outflow .number {
            color: #ef4444;
        }
        .stat-card.alert .number {
            color: #f59e0b;
        }
        .contracts-table {
            background: white;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        table {
            width: 100%;
            border-collapse: collapse;
        }
        th {
            background-color: #f8fafc;
            padding: 15px;
            text-align: left;
            font-weight: 600;
            color: #475569;
            border-bottom: 2px solid #e2e8f0;
        }
        td {
            padding: 15px;
            border-bottom: 1px solid #e2e8f0;
        }
        tr:hover {
            background-color: #f8fafc;
        }
        .fund-flow {
            display: inline-block;
            padding: 5px 10px;
            border-radius: 20px;
            font-size: 0.9em;
            font-weight: 500;
        }
        .fund-flow.inflow {
            background-color: #d1fae5;
            color: #065f46;
        }
        .fund-flow.outflow {
            background-color: #fee2e2;
            color: #991b1b;
        }
        .alert-high {
            color: #dc2626;
            font-weight: bold;
        }
        .alert-medium {
            color: #f59e0b;
            font-weight: bold;
        }
        .footer {
            text-align: center;
            margin-top: 40px;
            color: #64748b;
            font-size: 0.9em;
        }
        .update-time {
            background: white;
            padding: 15px;
            border-radius: 10px;
            margin-bottom: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            text-align: center;
            color: #475569;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🦞 期货大资金监控系统</h1>
        <div class="subtitle">实时追踪主力资金动向 · 数据驱动投资决策</div>
    </div>
    
    <div class="update-time">
        📅 数据更新时间: ${data.update_time} | 📊 监控合约数: ${data.summary.total_contracts}
    </div>
    
    <div class="stats">
        <div class="stat-card inflow">
            <div>资金净流入</div>
            <div class="number">${data.summary.net_inflow}</div>
            <div>个合约</div>
        </div>
        <div class="stat-card outflow">
            <div>资金净流出</div>
            <div class="number">${data.summary.net_outflow}</div>
            <div>个合约</div>
        </div>
        <div class="stat-card alert">
            <div>高预警合约</div>
            <div class="number">${data.summary.high_alert}</div>
            <div>需重点关注</div>
        </div>
        <div class="stat-card">
            <div>持仓集中度</div>
            <div class="number">${data.contracts.length > 0 ? data.contracts[0].concentration_ratio + '%' : 'N/A'}</div>
            <div>最高合约</div>
        </div>
    </div>
    
    <div class="contracts-table">
        <table>
            <thead>
                <tr>
                    <th>合约代码</th>
                    <th>品种</th>
                    <th>净持仓变化</th>
                    <th>资金流向</th>
                    <th>持仓集中度</th>
                    <th>前5名多头</th>
                    <th>前5名空头</th>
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
                        <span class="fund-flow ${contract.fund_flow === '净流入' ? 'inflow' : 'outflow'}">
                            ${contract.fund_flow}
                        </span>
                    </td>
                    <td>${contract.concentration_ratio}%</td>
                    <td>${contract.top5_long.toLocaleString()}</td>
                    <td>${contract.top5_short.toLocaleString()}</td>
                    <td class="alert-${contract.alert}">
                        ${contract.alert === 'high' ? '🔴 高' : contract.alert === 'medium' ? '🟡 中' : '🟢 低'}
                    </td>
                </tr>
                `).join('')}
            </tbody>
        </table>
    </div>
    
    <div class="footer">
        <p>🦞 大龙虾期货监控系统 | 数据仅供参考，投资需谨慎</p>
        <p>更新时间: ${new Date().toISOString()} | 版本: MVP 1.0</p>
    </div>
    
    <script>
        // 自动刷新数据（每30秒）
        setTimeout(() => {
            location.reload();
        }, 30000);
        
        // 点击合约行跳转到详情页（预留）
        document.querySelectorAll('tbody tr').forEach(row => {
            row.addEventListener('click', function() {
                const symbol = this.cells[0].textContent.trim();
                alert('点击了合约: ' + symbol + '\\n详情页功能开发中...');
            });
        });
    </script>
</body>
</html>`