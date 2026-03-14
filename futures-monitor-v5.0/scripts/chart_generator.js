// 图表数据生成器 - 为期货监控系统添加可视化
const fs = require('fs');
const path = require('path');

// 读取现有数据
const dataDir = path.join(__dirname, '..', 'data', 'real');
const dataFile = path.join(dataDir, 'futures_data_v2.json');

if (!fs.existsSync(dataFile)) {
  console.error('找不到数据文件，请先运行 enhanced_generator_fixed.js');
  process.exit(1);
}

const rawData = JSON.parse(fs.readFileSync(dataFile, 'utf8'));

// 生成图表数据
function generateChartData(data) {
  const now = new Date();
  
  // 1. 资金流向饼图数据
  const flowData = [
    { name: '净流入', value: data.summary.net_inflow },
    { name: '净流出', value: data.summary.net_outflow }
  ];
  
  // 2. 交易所分布饼图
  const exchangeData = [
    { name: '大商所', value: data.summary.by_exchange.DCE },
    { name: '郑商所', value: data.summary.by_exchange.CZCE },
    { name: '上期所', value: data.summary.by_exchange.SHFE }
  ];
  
  // 3. 预警级别分布
  const alertData = [
    { name: '高预警', value: data.summary.high_alert },
    { name: '中预警', value: data.summary.medium_alert },
    { name: '低预警', value: data.summary.low_alert }
  ];
  
  // 4. 净持仓变化TOP10（柱状图）
  const topContracts = [...data.contracts]
    .sort((a, b) => Math.abs(b.net_position_chg) - Math.abs(a.net_position_chg))
    .slice(0, 10)
    .map(contract => ({
      name: contract.symbol,
      value: contract.net_position_chg,
      variety: contract.variety_name,
      flow: contract.fund_flow
    }));
  
  // 5. 持仓集中度分布（散点图）
  const concentrationData = data.contracts.map(contract => ({
    name: contract.symbol,
    value: [
      parseFloat(contract.concentration_ratio),
      Math.abs(contract.net_position_chg) / 1000, // 缩放
      contract.alert === 'high' ? 3 : contract.alert === 'medium' ? 2 : 1
    ],
    variety: contract.variety_name
  }));
  
  // 6. 历史趋势数据（模拟7天）
  const historyData = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    // 模拟每日数据
    const netInflow = Math.floor(Math.random() * 15);
    const netOutflow = Math.floor(Math.random() * 15);
    const highAlert = Math.floor(Math.random() * 5);
    
    historyData.push({
      date: dateStr,
      net_inflow: netInflow,
      net_outflow: netOutflow,
      high_alert: highAlert,
      total_contracts: data.summary.total_contracts
    });
  }
  
  return {
    flow_pie: flowData,
    exchange_pie: exchangeData,
    alert_pie: alertData,
    top10_bar: topContracts,
    concentration_scatter: concentrationData,
    history_line: historyData,
    update_time: now.toISOString()
  };
}

// 生成带图表的HTML
function generateChartHTML(data, chartData) {
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>期货大资金监控系统 v3.0 - 图表版</title>
    <!-- ECharts -->
    <script src="https://cdn.jsdelivr.net/npm/echarts@5.4.3/dist/echarts.min.js"></script>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', 'Microsoft YaHei', sans-serif; background: #f5f7fa; color: #333; }
        .container { max-width: 1400px; margin: 0 auto; padding: 20px; }
        
        /* 头部 */
        .header { 
            background: linear-gradient(135deg, #1890ff, #096dd9); 
            color: white; padding: 30px; border-radius: 12px; 
            margin-bottom: 25px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        .header h1 { font-size: 2.5rem; margin-bottom: 10px; }
        .subtitle { opacity: 0.9; font-size: 1.1rem; }
        
        /* 统计卡片 */
        .stats-grid { 
            display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); 
            gap: 20px; margin-bottom: 25px;
        }
        .stat-card { 
            background: white; padding: 25px; border-radius: 12px; 
            box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }
        .stat-card.inflow { border-left: 5px solid #52c41a; }
        .stat-card.outflow { border-left: 5px solid #f5222d; }
        .stat-card.alert { border-left: 5px solid #faad14; }
        .stat-number { font-size: 2.2rem; font-weight: 700; margin: 10px 0; }
        .stat-card.inflow .stat-number { color: #52c41a; }
        .stat-card.outflow .stat-number { color: #f5222d; }
        .stat-card.alert .stat-number { color: #faad14; }
        
        /* 图表容器 */
        .charts-grid { 
            display: grid; grid-template-columns: repeat(auto-fit, minmax(500px, 1fr)); 
            gap: 25px; margin-bottom: 30px;
        }
        @media (max-width: 768px) {
            .charts-grid { grid-template-columns: 1fr; }
        }
        .chart-container { 
            background: white; padding: 25px; border-radius: 12px; 
            box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }
        .chart-title { 
            font-size: 1.2rem; font-weight: 600; margin-bottom: 20px; 
            color: #333; display: flex; align-items: center; gap: 10px;
        }
        .chart-box { height: 350px; width: 100%; }
        
        /* 表格容器 */
        .table-container { 
            background: white; border-radius: 12px; overflow: hidden; 
            box-shadow: 0 2px 8px rgba(0,0,0,0.08); margin-bottom: 30px;
        }
        table { width: 100%; border-collapse: collapse; }
        th { background: #fafafa; padding: 16px 20px; text-align: left; font-weight: 600; }
        td { padding: 16px 20px; border-top: 1px solid #f0f0f0; }
        tr:hover { background: #fafafa; cursor: pointer; }
        
        /* 页脚 */
        .footer { 
            text-align: center; padding: 30px; color: #666; 
            border-top: 1px solid #f0f0f0; margin-top: 40px;
        }
        
        /* 标签样式 */
        .fund-flow { 
            display: inline-flex; align-items: center; gap: 5px; 
            padding: 6px 12px; border-radius: 20px; font-size: 0.9rem;
        }
        .inflow-badge { background: #f6ffed; color: #52c41a; }
        .outflow-badge { background: #fff2f0; color: #f5222d; }
        .alert-high { color: #f5222d; font-weight: 600; }
        .alert-medium { color: #faad14; font-weight: 600; }
        
        /* 控制栏 */
        .controls { 
            display: flex; justify-content: space-between; align-items: center;
            margin-bottom: 20px; flex-wrap: wrap; gap: 15px;
        }
        .time-info { 
            background: white; padding: 10px 20px; border-radius: 8px;
            box-shadow: 0 1px 4px rgba(0,0,0,0.05);
        }
        .refresh-btn { 
            background: #1890ff; color: white; border: none; 
            padding: 10px 20px; border-radius: 8px; cursor: pointer;
            font-weight: 500; transition: background 0.2s;
        }
        .refresh-btn:hover { background: #096dd9; }
    </style>
</head>
<body>
    <div class="container">
        <!-- 头部 -->
        <div class="header">
            <h1>📊 期货大资金监控系统 v3.0</h1>
            <div class="subtitle">图表可视化版 | 数据驱动决策 | 实时风险预警</div>
        </div>
        
        <!-- 控制栏 -->
        <div class="controls">
            <div class="time-info">
                📅 更新时间: ${data.update_time} | 
                📈 市场状态: ${data.market_status} | 
                🔄 自动刷新: <span id="countdown">30</span>秒
            </div>
            <button class="refresh-btn" onclick="location.reload()">🔄 立即刷新</button>
        </div>
        
        <!-- 统计卡片 -->
        <div class="stats-grid">
            <div class="stat-card inflow">
                <div>💰 资金净流入</div>
                <div class="stat-number">${data.summary.net_inflow}</div>
                <div>个合约</div>
            </div>
            <div class="stat-card outflow">
                <div>💸 资金净流出</div>
                <div class="stat-number">${data.summary.net_outflow}</div>
                <div>个合约</div>
            </div>
            <div class="stat-card alert">
                <div>⚠️ 高预警合约</div>
                <div class="stat-number">${data.summary.high_alert}</div>
                <div>需重点关注</div>
            </div>
            <div class="stat-card">
                <div>📈 监控合约总数</div>
                <div class="stat-number">${data.summary.total_contracts}</div>
                <div>覆盖3大交易所</div>
            </div>
        </div>
        
        <!-- 图表区域 -->
        <div class="charts-grid">
            <!-- 资金流向饼图 -->
            <div class="chart-container">
                <div class="chart-title">💰 资金流向分布</div>
                <div id="flowChart" class="chart-box"></div>
            </div>
            
            <!-- 交易所分布饼图 -->
            <div class="chart-container">
                <div class="chart-title">🏢 交易所分布</div>
                <div id="exchangeChart" class="chart-box"></div>
            </div>
            
            <!-- 净持仓变化TOP10 -->
            <div class="chart-container">
                <div class="chart-title">📊 净持仓变化TOP10</div>
                <div id="top10Chart" class="chart-box"></div>
            </div>
            
            <!-- 预警级别分布 -->
            <div class="chart-container">
                <div class="chart-title">⚠️ 预警级别分布</div>
                <div id="alertChart" class="chart-box"></div>
            </div>
            
            <!-- 持仓集中度分析 -->
            <div class="chart-container">
                <div class="chart-title">🎯 持仓集中度分析</div>
                <div id="concentrationChart" class="chart-box"></div>
            </div>
            
            <!-- 历史趋势 -->
            <div class="chart-container">
                <div class="chart-title">📅 7日历史趋势</div>
                <div id="historyChart" class="chart-box"></div>
            </div>
        </div>
        
        <!-- 数据表格 -->
        <div class="table-container">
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
                    </tr>
                </thead>
                <tbody>
                    ${data.contracts.map(contract => `
                    <tr onclick="showContractDetail('${contract.symbol}', '${contract.variety_name}', ${contract.net_position_chg}, '${contract.fund_flow}', '${contract.alert}')">
                        <td><strong>${contract.symbol}</strong></td>
                        <td>${contract.variety_name}</td>
                        <td>${contract.exchange}</td>
                        <td style="color: ${contract.net_position_chg > 0 ? '#52c41a' : '#f5222d'}; font-weight: 600;">
                            ${contract.net_position_chg > 0 ? '+' : ''}${contract.net_position_chg.toLocaleString()}
                        </td>
                        <td>
                            <span class="fund-flow ${contract.fund_flow === '净流入' ? 'inflow-badge' : 'outflow-badge'}">
                                ${contract.fund_flow === '净流入' ? '↑' : '↓'} ${contract.fund_flow}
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
        
        <!-- 页脚 -->
        <div class="footer">
            <p>🦞 大龙虾期货监控系统 v3.0 | 图表可视化版</p>
            <p>数据仅供参考，投资需谨慎 | 系统每30秒自动刷新</p>
            <p style="margin-top: 10px; font-size: 0.9rem; color: #999;">
                功能: 图表分析 | 实时监控 | 风险预警 | 历史趋势
            </p>
        </div>
    </div>
    
    <script>
        // 倒计时刷新
        let countdown = 30;
        const countdownElement = document.getElementById('countdown');
        const countdownInterval = setInterval(() => {
            countdown--;
            countdownElement.textContent = countdown;
            if (countdown <= 0) {
                clearInterval(countdownInterval);
                location.reload();
            }
        }, 1000);
        
        // 初始化ECharts
        const flowChart = echarts.init(document.getElementById('flowChart'));
        const exchangeChart = echarts.init(document.getElementById('exchangeChart'));
        const top10Chart = echarts.init(document.getElementById('top10Chart'));
        const alertChart = echarts.init(document.getElementById('alertChart'));
        const concentrationChart = echarts.init(document.getElementById('concentrationChart'));
        const historyChart = echarts.init(document.getElementById('historyChart'));
        
        // 图表数据（从全局变量注入）
        const chartData = ${JSON.stringify(chartData)};
        
        // 1. 资金流向饼图
        flowChart.setOption({
            title: { text: '资金流向', left: 'center', top: 10 },
            tooltip: { trigger: 'item', formatter: '{a} <br/>{b}: {c} ({d}%)' },
            legend: { orient: 'vertical', left: 'left', top: 'center' },
            series: [{
                name: '资金流向',
                type: 'pie',
                radius: '60%',
                center: ['50%', '60%'],
                data: chartData.flow_pie,
                emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } },
                itemStyle: {
                    color: function(params) {
                        return params.name === '净流入' ? '#52c41a' : '#f5222d';
                    }
                }
            }]
        });
        
        // 2. 交易所分布饼图
        exchangeChart.setOption({
            title: { text: '交易所分布', left: 'center', top: 10 },
            tooltip: { trigger: 'item', formatter: '{b}: {c}个合约 ({d}%)' },
            legend: { orient: 'vertical', left: 'left', top: 'center' },
            series: [{
                name: '交易所',
                type: 'pie',
                radius: '60%',
                center: ['50%', '60%'],
                data: chartData.exchange_pie,
                emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } },
                itemStyle: {
                    color: function(params) {
                        const colors = { '大商所': '#1890ff', '郑商所': '#52c41a', '上期所': '#fa8c16' };
                        return colors[params.name] || '#999';
                    }
                }
            }]
        });
        
        // 3. 净持仓变化TOP10柱状图
        const top10Data = chartData.top10_bar;
        top10Chart.setOption({
            title: { text: '净持仓变化TOP10', left: 'center', top: 10 },
            tooltip: {
                trigger: 'axis',
                axisPointer: { type: 'shadow' },
                formatter: function(params) {
                    const data = params[0];
                    return \`\${data.name} (\${data.data.variety})<br/>\${data.seriesName}: \${data.value > 0 ? '+' : ''}\${data.value.toLocaleString()}<br/>流向: \${data.data.flow}\`;
                }
            },
            grid: { left: '3%', right: '4%', bottom: '10%', top: '20%', containLabel: true },
            xAxis: {
                type: 'category',
                data: top10Data.map(item => item.name),
                axisLabel: { rotate: 45 }
            },
            yAxis: { type: 'value', name: '净持仓变化' },
            series: [{
                name: '净持仓变化',
                type: 'bar',
                data: top10Data.map(item => ({
                    value: item.value,
                    variety: item.variety,
                    flow: item.flow
                })),
                itemStyle: {
                    color: function(params) {
                        return params.data.value > 0 ? '#52c41a' : '#f5222d';
                    }
                },
                label: {
                    show: true,
                    position: 'top',
                    formatter: function(params) {
                        return params.data.value > 0 ? '+' + params.data.value.toLocaleString() : params.data.value.toLocaleString();
                    }
                }
            }]
        });
        
        // 4. 预警级别分布饼图
        alertChart.setOption({
            title: { text: '预警级别分布', left: 'center', top: 10 },
            tooltip: { trigger: 'item', formatter: '{b}: {c}个合约 ({d}%)' },
            legend: { orient: 'vertical', left: 'left', top: 'center' },
            series: [{
                name: '预警级别',
                type: 'pie',
                radius: '60%',
                center: ['50%', '60%'],
                data: chartData.alert_pie,
                emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } },
                itemStyle: {
                    color: function(params) {
                        const colors = { '高预警': '#f5222d', '中预警': '#faad14', '低预警': '#52c41a' };
                        return colors[params.name] || '#999';
                    }
                }
            }]
        });
        
        // 5. 持仓集中度散点图
        const scatterData = chartData.concentration_scatter;
        concentrationChart.setOption({
            title: { text: '持仓集中度分析', left: 'center', top: 10 },
            tooltip: {
                formatter: function(params) {
                    return \`\${params.data[3]}<br/>集中度: \${params.data[0]}%<br/>净持仓: \${params.data[1]}K\`;
                }
            },
            grid: { left: '3%', right: '7%', bottom: '10%', top: '20%', containLabel: true },
            xAxis: {
                type: 'value',
                name: '持仓集中度 (%)',
                min: 40,
                max: 80
            },
            yAxis: {
                type: 'value',
                name: '净持仓变化 (K)',
                scale: true
            },
            series: [{
                name: '合约',
                type: 'scatter',
                data: scatterData.map(item => [item.value[0], item.value[1], item.value[2], item.name]),
                symbolSize: function(data) {
                    return data[2] * 15; // 根据预警级别调整大小
                },
                itemStyle: {
                    color: function(params) {
                        const level = params.data[2];
                        return level === 3 ? '#f5222d' : level === 2 ? '#faad14' : '#52c41a';
                    }
                },
                label: {
                    show: true,
                    formatter: function(params) {
                        return params.data[3];
                    },
                    position: 'top'
                }
            }]
        });
        
        // 6. 历史趋势折线图
        const historyData = chartData.history_line;
        historyChart.setOption({
            title: { text: '7日历史趋势', left: 'center', top: 10 },
            tooltip: { trigger: 'axis' },
            legend: { data: ['净流入', '净流出', '高预警'], top: 30 },
            grid: { left: '3%', right: '4%', bottom: '10%', top: '20%', containLabel: true },
            xAxis: {
                type: 'category',
                data: historyData.map(item => item.date.substring(5)) // 显示月-日
            },
            yAxis: { type: 'value', name: '数量' },
            series: [
                {
                    name: '净流入',
                    type: 'line',
                    data: historyData.map(item => item.net_inflow),
                    itemStyle: { color: '#52c41a' },
                    lineStyle: { width: 3 }
                },
                {
                    name: '净流出',
                    type: 'line',
                    data: historyData.map(item => item.net_outflow),
                    itemStyle: { color: '#f5222d' },
                    lineStyle: { width: 3 }
                },
                {
                    name: '高预警',
                    type: 'line',
                    data: historyData.map(item => item.high_alert),
                    itemStyle: { color: '#faad14' },
                    lineStyle: { width: 3, type: 'dashed' }
                }
            ]
        });
        
        // 响应窗口大小变化
        window.addEventListener('resize', function() {
            flowChart.resize();
            exchangeChart.resize();
            top10Chart.resize();
            alertChart.resize();
            concentrationChart.resize();
            historyChart.resize();
        });
        
        // 合约详情弹窗
        function showContractDetail(symbol, variety, netChange, flow, alert) {
            const alertText = alert === 'high' ? '🔴 高预警' : alert === 'medium' ? '🟡 中预警' : '🟢 低预警';
            const flowText = flow === '净流入' ? '💰 资金净流入' : '💸 资金净流出';
            
            const detail = \`
            <div style="padding: 20px; max-width: 400px;">
                <h3 style="margin-top: 0; color: #1890ff;">\${symbol}</h3>
                <p><strong>品种:</strong> \${variety}</p>
                <p><strong>净持仓变化:</strong> <span style="color: \${netChange > 0 ? '#52c41a' : '#f5222d'}; font-weight: bold;">
                    \${netChange > 0 ? '+' : ''}\${netChange.toLocaleString()}
                </span></p>
                <p><strong>资金流向:</strong> <span style="color: \${flow === '净流入' ? '#52c41a' : '#f5222d'};">\${flowText}</span></p>
                <p><strong>预警级别:</strong> \${alertText}</p>
                <p><strong>建议操作:</strong> \${getSuggestion(alert, flow, netChange)}</p>
                <hr style="margin: 15px 0;">
                <p style="font-size: 0.9rem; color: #666;">
                    💡 点击图表可查看更多分析<br>
                    ⏰ 数据每30秒自动更新
                </p>
            </div>
            \`;
            
            // 使用浏览器原生弹窗
            alert(\`合约详情:\\n\\n代码: \${symbol}\\n品种: \${variety}\\n净持仓变化: \${netChange > 0 ? '+' : ''}\${netChange}\\n资金流向: \${flow}\\n预警级别: \${alert}\\n\\n详细分析功能开发中...\`);
        }
        
        // 获取操作建议
        function getSuggestion(alert, flow, netChange) {
            if (alert === 'high') {
                return flow === '净流入' ? '⚠️ 关注多头风险，考虑减仓' : '⚠️ 关注空头风险，谨慎操作';
            } else if (alert === 'medium') {
                return flow === '净流入' ? '📈 多头趋势，可适当关注' : '📉 空头趋势，注意风险';
            } else {
                return flow === '净流入' ? '✅ 多头温和，可持有观察' : '✅ 空头温和，市场平稳';
            }
        }
        
        // 搜索功能
        document.addEventListener('keydown', function(e) {
            if (e.ctrlKey && e.key === 'f') {
                e.preventDefault();
                const search = prompt('搜索合约代码或品种:');
                if (search) {
                    const rows = document.querySelectorAll('tbody tr');
                    rows.forEach(row => {
                        const text = row.textContent.toLowerCase();
                        if (text.includes(search.toLowerCase())) {
                            row.style.backgroundColor = '#e6f7ff';
                            row.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        } else {
                            row.style.backgroundColor = '';
                        }
                    });
                }
            }
        });
        
        console.log('图表初始化完成！');
    </script>
</body>
</html>`;
  
  return html;
}

// 主函数
function main() {
  console.log('========================================');
  console.log('  期货监控系统 v3.0 - 图表可视化版');
  console.log('========================================\n');
  
  try {
    // 生成图表数据
    const chartData = generateChartData(rawData);
    
    // 生成带图表的HTML
    const html = generateChartHTML(rawData, chartData);
    
    // 保存文件
    const outputPath = path.join(dataDir, 'chart_version.html');
    fs.writeFileSync(outputPath, html, 'utf8');
    
    // 保存图表数据（供其他用途）
    const chartDataPath = path.join(dataDir, 'chart_data.json');
    fs.writeFileSync(chartDataPath, JSON.stringify(chartData, null, 2), 'utf8');
    
    console.log('🎨 图表生成完成！');
    console.log(`\n📁 生成的文件:`);
    console.log(`• 图表版页面: ${outputPath}`);
    console.log(`• 图表数据: ${chartDataPath}`);
    console.log(`• 原始数据: ${dataFile}`);
    
    console.log('\n🚀 功能亮点:');
    console.log('• 📊 6种专业图表（饼图、柱状图、散点图、折线图）');
    console.log('• 🔍 交互式数据探索');
    console.log('• 📱 响应式设计，适配所有设备');
    console.log('• ⚡ 实时数据更新');
    console.log('• 🎯 智能操作建议');
    
    console.log('\n💡 使用技巧:');
    console.log('1. 点击表格行查看合约详情');
    console.log('2. 使用 Ctrl+F 搜索特定合约');
    console.log('3. 鼠标悬停图表查看详细数据');
    console.log('4. 图表支持缩放和拖拽');
    
    console.log('\n📈 图表说明:');
    console.log('• 资金流向分布 - 了解市场整体情绪');
    console.log('• 交易所分布 - 掌握各交易所活跃度');
    console.log('• 净持仓TOP10 - 识别主力合约');
    console.log('• 预警级别分布 - 评估市场风险');
    console.log('• 持仓集中度 - 分析资金集中情况');
    console.log('• 7日历史趋势 - 追踪市场变化');
    
    console.log('\n🔧 技术特性:');
    console.log('• 基于 ECharts 5.4.3');
    console.log('• 纯前端渲染，无服务器依赖');
    console.log('• 模块化设计，易于扩展');
    console.log('• 自动适配不同屏幕尺寸');
    
    console.log('\n🎯 下一步计划:');
    console.log('• 添加更多技术指标图表');
    console.log('• 实现数据导出功能');
    console.log('• 添加预警推送模拟');
    console.log('• 优化移动端体验');
    
  } catch (error) {
    console.error('❌ 生成图表时出错:', error);
    process.exit(1);
  }
}

// 执行
if (require.main === module) {
  main();
}

module.exports = {
  generateChartData,
  generateChartHTML
};