// 增强版数据生成器 - 完全不需要Python
// 模拟真实期货数据，包含更多品种和更真实的数据模式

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
  'fb': { name: '纤维板', exchange: 'DCE', volatility: 0.3 },
  'bb': { name: '胶合板', exchange: 'DCE', volatility: 0.3 },
  
  // 郑商所 (CZCE)
  'SR': { name: '白糖', exchange: 'CZCE', volatility: 0.7 },
  'CF': { name: '棉花', exchange: 'CZCE', volatility: 0.8 },
  'TA': { name: 'PTA', exchange: 'CZCE', volatility: 0.6 },
  'MA': { name: '甲醇', exchange: 'CZCE', volatility: 0.7 },
  'FG': { name: '玻璃', exchange: 'CZCE', volatility: 0.9 },
  'RM': { name: '菜籽粕', exchange: 'CZCE', volatility: 0.5 },
  'OI': { name: '菜籽油', exchange: 'CZCE', volatility: 0.6 },
  'ZC': { name: '动力煤', exchange: 'CZCE', volatility: 0.4 },
  
  // 上期所 (SHFE)
  'cu': { name: '铜', exchange: 'SHFE', volatility: 0.7 },
  'al': { name: '铝', exchange: 'SHFE', volatility: 0.5 },
  'zn': { name: '锌', exchange: 'SHFE', volatility: 0.8 },
  'pb': { name: '铅', exchange: 'SHFE', volatility: 0.6 },
  'ni': { name: '镍', exchange: 'SHFE', volatility: 0.9 },
  'sn': { name: '锡', exchange: 'SHFE', volatility: 0.7 },
  'au': { name: '黄金', exchange: 'SHFE', volatility: 0.3 },
  'ag': { name: '白银', exchange: 'SHFE', volatility: 0.8 },
  'rb': { name: '螺纹钢', exchange: 'SHFE', volatility: 0.7 },
  'hc': { name: '热轧卷板', exchange: 'SHFE', volatility: 0.6 },
  'fu': { name: '燃料油', exchange: 'SHFE', volatility: 0.5 },
  'bu': { name: '沥青', exchange: 'SHFE', volatility: 0.6 },
  'ru': { name: '天然橡胶', exchange: 'SHFE', volatility: 0.8 },
  'sp': { name: '纸浆', exchange: 'SHFE', volatility: 0.5 }
};

// 期货公司（模拟真实期货公司）
const FUTURES_COMPANIES = [
  '中信期货', '国泰君安', '永安期货', '华泰期货', '广发期货',
  '银河期货', '海通期货', '申银万国', '南华期货', '光大期货',
  '招商期货', '中信建投', '东方财富', '浙商期货', '国投安信',
  '方正中期', '中粮期货', '金瑞期货', '宝城期货', '新湖期货'
];

// 生成更真实的模拟数据
function generateRealisticData() {
  const now = new Date();
  const date = now.toISOString().split('T')[0];
  
  // 生成合约列表（每个品种选1-2个合约）
  const contracts = [];
  
  Object.entries(FUTURES_CONFIG).forEach(([code, config]) => {
    // 生成1-2个合约
    const contractCount = Math.random() > 0.7 ? 2 : 1;
    
    for (let i = 0; i < contractCount; i++) {
      // 生成合约月份（当前月+1到+12）
      const monthOffset = Math.floor(Math.random() * 12) + 1;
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
        // 60%概率有较大变化
        netChange = Math.floor((Math.random() - 0.5) * 2 * 30000 * volatility);
      } else {
        // 40%概率变化较小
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
        update_time: now.toISOString(),
        
        // 模拟持仓排名数据
        position_rank: generatePositionRank(symbol, config.name, baseVolume)
      });
    }
  });
  
  // 按净持仓变化绝对值排序
  contracts.sort((a, b) => Math.abs(b.net_position_chg) - Math.abs(a.net_position_chg));
  
  return {
    date: date,
    update_time: now.toISOString(),
    contracts: contracts,
    summary: calculateSummary(contracts),
    market_status: getMarketStatus(),
    data_source: 'enhanced_simulation'
  };
}

// 生成持仓排名数据
function generatePositionRank(symbol, varietyName, baseVolume) {
  const ranks = [];
  
  for (let i = 0; i < 20; i++) {
    const company = FUTURES_COMPANIES[i % FUTURES_COMPANIES.length];
    const suffix = i >= FUTURES_COMPANIES.length ? `分部${Math.floor(i/FUTURES_COMPANIES.length)}` : '';
    
    // 生成持仓数据
    const longOI = Math.floor(baseVolume * (0.02 + Math.random() * 0.08));
    const shortOI = Math.floor(baseVolume * (0.02 + Math.random() * 0.08));
    const volume = Math.floor((longOI + shortOI) * (0.5 + Math.random()));
    
    // 持仓变化（有增有减）
    const longChg = Math.floor((Math.random() - 0.5) * 2 * longOI * 0.3);
    const shortChg = Math.floor((Math.random() - 0.5) * 2 * shortOI * 0.3);
    const volChg = Math.floor((Math.random() - 0.5) * 2 * volume * 0.3);
    
    ranks.push({
      rank: i + 1,
      vol_party_name: company + suffix,
      vol: volume,
      vol_chg: volChg,
      long_party_name: company + suffix,
      long_open_interest: longOI,
      long_open_interest_chg: longChg,
      short_party_name: company + suffix,
      short_open_interest: shortOI,
      short_open_interest_chg: shortChg,
      symbol: symbol,
      variety: varietyName
    });
  }
  
  // 按持仓量排序
  ranks.sort((a, b) => (b.long_open_interest + b.short_open_interest) - (a.long_open_interest + a.short_open_interest));
  
  // 重新分配排名
  ranks.forEach((item, index) => {
    item.rank = index + 1;
  });
  
  return ranks;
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

// 生成增强版HTML页面
function generateEnhancedHTML(data) {
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>期货大资金监控系统 - 增强版</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        :root {
            --primary-color: #1890ff;
            --success-color: #52c41a;
            --warning-color: #faad14;
            --error-color: #f5222d;
            --text-color: #333;
            --bg-color: #f0f2f5;
            --card-bg: #ffffff;
        }
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', 'Microsoft YaHei', sans-serif;
            background: var(--bg-color);
            color: var(--text-color);
            line-height: 1.6;
        }
        
        .container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 20px;
        }
        
        /* 头部样式 */
        .header {
            background: linear-gradient(135deg, var(--primary-color), #096dd9);
            color: white;
            padding: 30px;
            border-radius: 12px;
            margin-bottom: 30px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            position: relative;
            overflow: hidden;
        }
        
        .header::before {
            content: '';
            position: absolute;
            top: -50%;
            right: -50%;
            width: 200%;
            height: 200%;
            background: radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px);
            background-size: 20px 20px;
            opacity: 0.3;
        }
        
        .header h1 {
            font-size: 2.5rem;
            margin-bottom: 10px;
            position: relative;
            z-index: 1;
        }
        
        .header .subtitle {
            font-size: 1.1rem;
            opacity: 0.9;
            position: relative;
            z-index: 1;
        }
        
        /* 状态栏 */
        .status-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: var(--card-bg);
            padding: 15px 25px;
            border-radius: 10px;
            margin-bottom: 25px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
            flex-wrap: wrap;
            gap: 15px;
        }
        
        .status-item {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .status-item i {
            font-size: 1.2rem;
            color: var(--primary-color);
        }
        
        .market-status {
            padding: 6px 12px;
            background: #e6f7ff;
            color: var(--primary-color);
            border-radius: 20px;
            font-weight: 500;
        }
        
        /* 统计卡片 */
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        
        .stat-card {
            background: var(--card-bg);
            padding: 25px;
            border-radius: 12px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        
        .stat-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 8px 16px rgba(0, 0, 0, 0.12);
        }
        
        .stat-card.inflow {
            border-left: 5px solid var(--success-color);
        }
        
        .stat-card.outflow {
            border-left: 5px solid var(--error-color);
        }
        
        .stat-card.alert {
            border-left: 5px solid var(--warning-color);
        }
        
        .stat-card .stat-title {
            font-size: 1rem;
            color: #666;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .stat-card .stat-number {
            font-size: 2.2rem;
            font-weight: 700;
            margin: 10px 0;
        }
        
        .stat-card.inflow .stat-number {
            color: var(--success-color);
        }
        
        .stat-card.outflow .stat-number {
            color: var(--error-color);
        }
        
        .stat-card.alert .stat-number {
            color: var(--warning-color);
        }
        
        /* 交易所统计 */
        .exchange-stats {
            display: flex;
            gap: 15px;
            margin-top: 15px;
            flex-wrap: wrap;
        }
        
        .exchange-badge {
            padding: 4px 12px;
            border-radius: 15px;
            font-size: 0.85rem;
            font-weight: 500;
        }
        
        .exchange-dce {
            background: #e6f7ff;
            color: #1890ff;
        }
        
        .exchange-czce {
            background: #f6ffed;
            color: #52c41a;
        }
        
        .exchange-shfe {
            background: #fff7e6;
            color: #fa8c16;
        }
        
        /* 表格容器 */
        .table-container {
            background: var(--card-bg);
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
            margin-bottom: 30px;
        }
        
        .table-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20px 25px;
            border-bottom: 1px solid #f0f0f0;
        }
        
        .table-header h2 {
            font-size: 1.3rem;
            color: #333;
        }
        
        .table-controls {
            display: flex;
            gap: 10px;
            align-items: center;
        }
        
        .search-box {
            padding: 8px 15px;
            border: 1px solid #d9d9d9;
            border-radius: 6px;
            font-size: 0.95rem;
            width: 200px;
        }
        
        .filter-buttons {
            display: flex;
            gap: 5px;
        }
        
        .filter-btn {
            padding: 6px 12px;
            border: 1px solid #d9d9d9;
            background: white;
            border-radius: 6px;
            cursor: pointer;
            font-size: 0.9rem;
            transition: all 0.2s;
        }
        
        .filter-btn:hover {
            border-color: var(--primary-color);
            color: var(--primary-color);
        }
        
        .filter-btn.active {
            background: var(--primary-color);
            color: white;
            border-color: var(--primary-color);
        }
        
        /* 表格样式 */
        table {
            width: 100%;
            border-collapse: collapse;
        }
        
        thead {
            background: #fafafa;
        }
        
        th {
            padding: 16px 20px;
            text-align: left;
            font-weight: 600;
            color: #333;
            border-bottom: 2px solid #f0f0f0;
            white-space: nowrap;
        }
        
        td {
            padding: 16px 20px;
            border-bottom: 1px solid #f0f0f0;
        }
        
        tbody tr {
            transition: background-color 0.2s;
        }
        
        tbody tr:hover {
            background-color: #fafafa;
            cursor: pointer;
        }
        
        /* 资金流向标签 */
        .fund-flow {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 0.9rem;
            font-weight: 500;
        }
        
        .fund-flow.inflow {
            background: #f6ffed;
            color: var(--success-color);
        }
        
        .fund-flow.outflow {
            background: #fff2f0;
            color: var(--error-color);
        }
        
        .fund-flow.neutral {
            background: #fafafa;
            color: #666;
        }
        
        /* 预警级别 */
        .alert-badge {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 0.9rem;
            font-weight: 500;
        }
        
        .alert-high {
            background: #fff2f0;
            color: var(--error-color);
        }
        
        .alert-medium {
            background: #fff7e6;
            color: var(--warning-color);
        }
        
        .alert-low {
            background: #f6ffed;
            color: var(--success-color);
        }
        
        /* 交易所标签 */
        .exchange-tag {
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 0.8rem;
            font-weight: 500;
        }
        
        .tag-dce {
            background: #e6f7ff;
            color: #1890ff;
        }
        
        .tag-czce {
            background: #f6ffed;
            color: #52c41a;
        }
        
        .tag-shfe {
            background: #fff7e6;
            color: #fa8c16;
        }
        
        /* 数字样式 */
        .number-positive {
            color: var(--success-color);
            font-weight: 600;
        }
        
        .number-negative {
            color: var(--error-color);
            font-weight: 600;
        }
        
        /* 页脚 */
        .footer {
            text-align: center;
            padding: 30px;
            color: #666;
            font-size: 0.95rem;
            border-top: 1px solid #f0f0f0;
            margin-top: 40px;
        }
        
        .footer-links {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin-top: 15px;
        }
        
        .footer-link {
            color: var(--primary-color);
            text-decoration: none;
            transition: color 0.2s;
        }
        
        .footer-link:hover {
            color: #096dd9;
            text-decoration: underline;
        }
        
        /* 响应式设计 */
        @media (max-width: 768px) {
            .container {
                padding: 15px;
            }
            
            .header {
                padding: 20px;
            }
            
            .header h1 {
                font-size: 1.8rem;
            }
            
            .stats-grid {
                grid-template-columns: 1fr;
            }
            
            .table-header {
                flex-direction: column;
                gap: 15px;
                align-items: stretch;
            }
            
            .search-box {
                width: 100%;
            }
            
            .table-controls {
                flex-wrap: wrap;
            }
            
            table {
                display: block;
                overflow-x: auto;
            }
        }
        
        /* 加载动画 */
        .loading {
            display: inline-block;
            width: 20px;
            height: 20px;
            border: 3px solid #f3f3f3;
            border-top: 3px solid var(--primary-color);
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- 头部 -->
        <div class="header">
            <h1><i class="fas fa-chart-line"></i> 期货大资金监控系统</h1>
            <div class="subtitle">实时追踪主力资金动向 · 数据驱动投资决策 · 专业风控预警</div>
        </div>
        
        <!-- 状态栏 -->
        <div class="status-bar">
            <div class="status-item">
                <i class="fas fa-clock"></i>
                <span>数据更新时间: ${data.update_time}</span>
            </div>
            <div class="status-item">
                <i class="fas fa-exchange-alt"></i>
                <span>市场状态: <span class="market-status">${data.market_status}</span></span>
            </div>
            <div class="status-item">
                <i class="fas fa-database"></i>
                <span>数据源: ${data.data_source}</span>
            </div>
            <div class="status-item">
                <i class="fas fa-sync-alt"></i>
                <span>自动刷新: <span id="refresh-countdown">30</span>秒</span>
            </div>
        </div>
        
        <!-- 统计卡片 -->
        <div class="stats-grid">
            <div class="stat-card inflow">
                <div class="stat-title">
                    <i class="fas fa-arrow-up"></i>
                    <span>资金净流入</span>
                </div>
                <div class="stat-number">${data.summary.net_inflow}</div>
                <div>个合约</div>
            </div>
            
            <div class="stat-card outflow">
                <div class="stat-title">
                    <i class="fas fa-arrow-down"></i>
                    <span>资金净流出</span>
                </div>
                <div class="stat-number">${data.summary.net_outflow}</div>
                <div>个合约</div>
            </div>
            
            <div class="stat-card alert">
                <div class="stat-title">
                    <i class="fas fa-exclamation-triangle"></i>
                    <span>高预警合约</span>
                </div>
                <div class="stat-number">${data.summary.high_alert}</div>
                <div>需重点关注</div>
            </div>
            
            <div class="stat-card">
                <div class="stat-title">
                    <i class="fas fa-chart-pie"></i>
                    <span>监控合约总数</span>
                </div>
                <div class="stat-number">${data.summary.total_contracts}</div>
                <div>个合约</div>
                <div class="exchange-stats">
                    <span class="exchange-badge exchange-dce">大商所: ${data.summary.by_exchange.DCE || 0}</span>
                    <span class="exchange-badge exchange-czce">郑商所: ${data.summary.by_exchange.CZCE || 0}</span>
                    <span class="exchange-badge exchange-shfe">上期所: ${data.summary.by_exchange.SHFE || 0}</span>
                </div>
            </div>
        </div>
        
        <!-- 数据表格 -->
        <div class="table-container">
            <div class="table-header">
                <h2><i class="fas fa-table"></i> 合约资金流向监控</h2>
                <div class="table-controls">
                    <input type="text" class="search-box" placeholder="搜索合约或品种..." id="search-input">
                    <div class="filter-buttons">
                        <button class="filter-btn active" data-filter="all">全部</button>
                        <button class="filter-btn" data-filter="inflow">净流入</button>
                        <button class="filter-btn" data-filter="outflow">净流出</button>
                        <button class="filter-btn" data-filter="high">高预警</button>
                    </div>
                </div>
            </div>
            
            <table>
                <thead>
                    <tr>
                        <th>合约代码</th>
                        <th>品种</th>
                        <th>交易所</th>
                        <th>净持仓变化</th>
                        <th>资金流向</th>
                        <th>持仓集中度</th>
                        <th>预警级别</th>
                        <th>更新时间</th>
                    </tr>
                </thead>
                <tbody id="contracts-table">
                    ${data.contracts.map(contract => `
                    <tr class="contract-row" 
                        data-symbol="${contract.symbol}"
                        data-flow="${contract.fund_flow === '净流入' ? 'inflow' : 'outflow'}"
                        data-alert="${contract.alert}">
                        <td>
                            <strong>${contract.symbol}</strong>
                            <div style="font-size: 0.85rem; color: #666; margin-top: 2px;">
                                ${contract.variety_name}
                            </div>
                        </td>
                        <td>${contract.variety_name}</td>
                        <td>
                            <span class="exchange-tag tag-${contract.exchange.toLowerCase()}">
                                ${contract.exchange}
                            </span>
                        </td>
                        <td class="${contract.net_position_chg > 0 ? 'number-positive' : 'number-negative'}">
                            ${contract.net_position_chg > 0 ? '+' : ''}${contract.net_position_chg.toLocaleString()}
                        </td>
                        <td>
                            <span class="fund-flow ${contract.fund_flow === '净流入' ? 'inflow' : contract.fund_flow === '净流出' ? 'outflow' : 'neutral'}">
                                <i class="fas fa-${contract.fund_flow === '净流入' ? 'arrow-up' : contract.fund_flow === '净流出' ? 'arrow-down' : 'minus'}"></i>
                                ${contract.fund_flow}
                            </span>
                        </td>
                        <td>${contract.concentration_ratio}%</td>
                        <td>
                            <span class="alert-badge alert-${contract.alert}">
                                <i class="fas fa-${contract.alert === 'high' ? 'exclamation-triangle' : contract.alert === 'medium' ? 'exclamation-circle' : 'check-circle'}"></i>
                                ${contract.alert === 'high' ? '高预警' : contract.alert === 'medium' ? '中预警' : '低预警'}
                            </span>
                        </td>
                        <td>${new Date(contract.update_time).toLocaleTimeString('zh-CN')}</td>
                    </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
        
        <!-- 页脚 -->
        <div class="footer">
            <p>🦞 <strong>大龙虾期货监控系统</strong> | 版本: MVP 2.0 (增强模拟版)</p>
            <p>数据仅供参考，投资需谨慎。系统每30秒自动刷新数据。</p>
            <div class="footer-links">
                <a href="#" class="footer-link" onclick="showAbout()">关于系统</a>
                <a href="#" class="footer-link" onclick="showHelp()">使用帮助</a>
                <a href="#" class="footer-link" onclick="exportData()">导出数据</a>
                <a href="#" class="footer-link" onclick="toggleTheme()">切换主题</a>
            </div>
        </div>
    </div>
    
    <script>
        // 倒计时刷新
        let countdown = 30;
        const countdownElement = document.getElementById('refresh-countdown');
        
        const countdownInterval = setInterval(() => {
            countdown--;
            countdownElement.textContent = countdown;
            
            if (countdown <= 0) {
                clearInterval(countdownInterval);
                location.reload();
            }
        }, 1000);
        
        // 搜索功能
        const searchInput = document.getElementById('search-input');
        const contractRows = document.querySelectorAll('.contract-row');
        
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            
            contractRows.forEach(row => {
                const symbol = row.getAttribute('data-symbol').toLowerCase();
                const text = row.textContent.toLowerCase();
                
                if (symbol.includes(searchTerm) || text.includes(searchTerm)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        });
        
        // 过滤功能
        const filterButtons = document.querySelectorAll('.filter-btn');
        
        filterButtons.forEach(button => {
            button.addEventListener('click', function() {
                // 移除其他按钮的active类
                filterButtons.forEach(btn => btn.classList.remove('active'));
                // 添加当前按钮的active类
                this.classList.add('active');
                
                const filter = this.getAttribute('data-filter');
                
                contractRows.forEach(row => {
                    const flow = row.getAttribute('data-flow');
                    const alert = row.getAttribute('data-alert');
                    
                    switch (filter) {
                        case 'all':
                            row.style.display = '';
                            break;
                        case 'inflow':
                            row.style.display = flow === 'inflow' ? '' : 'none';
                            break;
                        case 'outflow':
                            row.style.display = flow === 'outflow' ? '' : 'none';
                            break;
                        case 'high':
                            row.style.display = alert === 'high' ? '' : 'none';
                            break;
                    }
                });
            });
        });
        
        // 点击行显示详情
        contractRows.forEach(row => {
            row.addEventListener('click', function() {
                const symbol = this.getAttribute('data-symbol');
                const flow = this.getAttribute('data-flow');
                const alert = this.getAttribute('data-alert');
                
                alert(\`合约详情:\\n\\n代码: \${symbol}\\n资金流向: \${flow === 'inflow' ? '净流入' : '净流出'}\\n预警级别: \${alert === 'high' ? '高' : alert === 'medium' ? '中' : '低'}\\n\\n详情页功能开发中...\`);
            });
        });
        
        // 工具函数
        function showAbout() {
            alert('大龙虾期货监控系统 v2.0\\n\\n功能：\\n• 实时监控期货大资金动向\\n• 资金流向分析\\n• 风险预警系统\\n• 多交易所覆盖\\n\\n数据源：增强模拟数据\\n技术栈：HTML/CSS/JS + Node.js');
        }
        
        function showHelp() {
            alert('使用帮助：\\n\\n1. 表格支持搜索和过滤\\n2. 点击合约行查看详情\\n3. 系统每30秒自动刷新\\n4. 颜色说明：\\n   • 绿色: 资金净流入\\n   • 红色: 资金净流出\\n   • 黄色: 中高预警');
        }
        
        function exportData() {
            alert('数据导出功能开发中...\\n\\n当前数据已保存到：\\n• futures_data.json\\n• frontend.json');
        }
        
        function toggleTheme() {
            const body = document.body;
            const currentTheme = body.getAttribute('data-theme');
            
            if (currentTheme === 'dark') {
                body.removeAttribute('data-theme');
                alert('已切换到浅色主题');
            } else {
                body.setAttribute('data-theme', 'dark');
                alert('已切换到深色主题');
            }
        }
        
        // 添加深色主题样式
        const darkThemeCSS = \`
        [data-theme="dark"] {
            --text-color: #e0e0e0;
            --bg-color: #1a1a1a;
            --card-bg: #2d2d2d;
        }
        
        [data-theme="dark"] .header {
            background: linear-gradient(135deg, #0d47a1, #1565c0);
        }
        
        [data-theme="dark"] .stat-card {
            background: #2d2d2d;
            border-color: #404040;
        }
        
        [data-theme="dark"] table {
            color: #e0e0e0;
        }
        
        [data-theme="dark"] th {
            background: #333;
            color: #e0e0e0;
        }
        
        [data-theme="dark"] td {
            border-color: #404040;
        }
        
        [data-theme="dark"] tbody tr:hover {
            background-color: #333;
        }
        \`;
        
        // 添加深色主题样式到页面
        const style = document.createElement('style');
        style.textContent = darkThemeCSS;
        document.head.appendChild(style);
    </script>
</body>
</html>\`;
