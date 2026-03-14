// 预警推送系统 - 模拟微信/邮件通知
const fs = require('fs');
const path = require('path');

// 读取现有数据
const dataDir = path.join(__dirname, '..', 'data', 'real');
const dataFile = path.join(dataDir, 'futures_data_v2.json');

if (!fs.existsSync(dataFile)) {
  console.error('找不到数据文件');
  process.exit(1);
}

const rawData = JSON.parse(fs.readFileSync(dataFile, 'utf8'));

// 预警规则配置
const ALERT_RULES = {
  // 高预警规则
  high: {
    threshold: 20000, // 净持仓变化绝对值阈值
    concentration: 70, // 持仓集中度阈值
    message: '⚠️ 高风险预警',
    color: '#f5222d',
    priority: 3
  },
  // 中预警规则
  medium: {
    threshold: 10000,
    concentration: 60,
    message: '🔔 中风险提醒',
    color: '#faad14',
    priority: 2
  },
  // 低预警规则
  low: {
    threshold: 5000,
    concentration: 50,
    message: '💡 低风险提示',
    color: '#52c41a',
    priority: 1
  }
};

// 检测预警
function detectAlerts(contracts) {
  const alerts = [];
  const now = new Date();
  
  contracts.forEach(contract => {
    const absChange = Math.abs(contract.net_position_chg);
    const concentration = parseFloat(contract.concentration_ratio);
    
    // 检测高预警
    if (absChange >= ALERT_RULES.high.threshold || concentration >= ALERT_RULES.high.concentration) {
      alerts.push({
        type: 'high',
        contract: contract.symbol,
        variety: contract.variety_name,
        net_change: contract.net_position_chg,
        concentration: concentration,
        flow: contract.fund_flow,
        message: `${ALERT_RULES.high.message}: ${contract.symbol} (${contract.variety_name}) 净持仓变化 ${contract.net_position_chg > 0 ? '+' : ''}${contract.net_position_chg}`,
        time: now.toISOString(),
        priority: ALERT_RULES.high.priority
      });
    }
    // 检测中预警
    else if (absChange >= ALERT_RULES.medium.threshold || concentration >= ALERT_RULES.medium.concentration) {
      alerts.push({
        type: 'medium',
        contract: contract.symbol,
        variety: contract.variety_name,
        net_change: contract.net_position_chg,
        concentration: concentration,
        flow: contract.fund_flow,
        message: `${ALERT_RULES.medium.message}: ${contract.symbol} (${contract.variety_name}) 有较大资金动向`,
        time: now.toISOString(),
        priority: ALERT_RULES.medium.priority
      });
    }
    // 检测低预警
    else if (absChange >= ALERT_RULES.low.threshold) {
      alerts.push({
        type: 'low',
        contract: contract.symbol,
        variety: contract.variety_name,
        net_change: contract.net_position_chg,
        concentration: concentration,
        flow: contract.fund_flow,
        message: `${ALERT_RULES.low.message}: ${contract.symbol} (${contract.variety_name}) 资金流向 ${contract.fund_flow}`,
        time: now.toISOString(),
        priority: ALERT_RULES.low.priority
      });
    }
  });
  
  // 按优先级排序
  alerts.sort((a, b) => b.priority - a.priority);
  
  return alerts;
}

// 生成预警推送HTML
function generateAlertHTML(alerts, data) {
  const hasHighAlert = alerts.some(a => a.type === 'high');
  const hasMediumAlert = alerts.some(a => a.type === 'medium');
  
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>期货预警推送系统</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', 'Microsoft YaHei', sans-serif; background: #f5f7fa; }
        
        /* 预警头部 */
        .alert-header {
            background: ${hasHighAlert ? 'linear-gradient(135deg, #f5222d, #cf1322)' : 
                         hasMediumAlert ? 'linear-gradient(135deg, #faad14, #d48806)' : 
                         'linear-gradient(135deg, #52c41a, #389e0d)'};
            color: white; padding: 25px; text-align: center;
        }
        .alert-header h1 { font-size: 2rem; margin-bottom: 10px; }
        .alert-count { font-size: 1.2rem; opacity: 0.9; }
        
        /* 预警卡片 */
        .alert-container { max-width: 800px; margin: 30px auto; padding: 0 20px; }
        .alert-card {
            background: white; border-radius: 12px; padding: 25px;
            margin-bottom: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            border-left: 6px solid #1890ff;
            transition: transform 0.2s;
        }
        .alert-card:hover { transform: translateY(-3px); }
        
        .alert-card.high { border-left-color: #f5222d; }
        .alert-card.medium { border-left-color: #faad14; }
        .alert-card.low { border-left-color: #52c41a; }
        
        .alert-title {
            display: flex; align-items: center; gap: 12px;
            font-size: 1.3rem; font-weight: 600; margin-bottom: 15px;
        }
        .alert-icon {
            width: 40px; height: 40px; border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            font-size: 1.2rem;
        }
        .high .alert-icon { background: #fff2f0; color: #f5222d; }
        .medium .alert-icon { background: #fff7e6; color: #faad14; }
        .low .alert-icon { background: #f6ffed; color: #52c41a; }
        
        .alert-content { margin-bottom: 20px; }
        .alert-item {
            display: flex; justify-content: space-between;
            padding: 10px 0; border-bottom: 1px solid #f0f0f0;
        }
        .alert-item:last-child { border-bottom: none; }
        .alert-label { color: #666; min-width: 120px; }
        .alert-value { font-weight: 500; }
        
        .positive { color: #52c41a; }
        .negative { color: #f5222d; }
        
        /* 操作按钮 */
        .action-buttons {
            display: flex; gap: 15px; margin-top: 20px;
            flex-wrap: wrap;
        }
        .action-btn {
            padding: 10px 20px; border: none; border-radius: 8px;
            font-weight: 500; cursor: pointer; transition: all 0.2s;
            display: flex; align-items: center; gap: 8px;
        }
        .primary-btn { background: #1890ff; color: white; }
        .primary-btn:hover { background: #096dd9; }
        .secondary-btn { background: #f5f5f5; color: #333; }
        .secondary-btn:hover { background: #e8e8e8; }
        
        /* 推送模拟 */
        .push-simulator {
            background: white; border-radius: 12px; padding: 25px;
            margin: 30px auto; max-width: 800px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        .push-title { font-size: 1.3rem; font-weight: 600; margin-bottom: 20px; }
        .push-options {
            display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px; margin-bottom: 25px;
        }
        .push-option {
            padding: 20px; border: 2px solid #f0f0f0; border-radius: 10px;
            cursor: pointer; transition: all 0.2s;
        }
        .push-option:hover { border-color: #1890ff; background: #f0f8ff; }
        .push-option.selected { border-color: #1890ff; background: #e6f7ff; }
        .push-icon { font-size: 2rem; margin-bottom: 10px; }
        
        /* 页脚 */
        .footer {
            text-align: center; padding: 30px; color: #666;
            margin-top: 40px; border-top: 1px solid #f0f0f0;
        }
        
        /* 响应式 */
        @media (max-width: 768px) {
            .alert-container { padding: 0 15px; }
            .alert-card { padding: 20px; }
            .action-buttons { flex-direction: column; }
            .action-btn { width: 100%; justify-content: center; }
        }
    </style>
</head>
<body>
    <!-- 预警头部 -->
    <div class="alert-header">
        <h1>🔔 期货预警推送系统</h1>
        <div class="alert-count">
            检测到 ${alerts.length} 个预警 | 更新时间: ${data.update_time}
        </div>
    </div>
    
    <!-- 预警列表 -->
    <div class="alert-container">
        ${alerts.length === 0 ? `
        <div class="alert-card">
            <div class="alert-title">
                <div class="alert-icon">✅</div>
                <div>当前无预警</div>
            </div>
            <div class="alert-content">
                <p>所有合约均在正常范围内，市场相对平稳。</p>
                <p style="margin-top: 10px; color: #666;">建议继续监控，系统每30秒自动检测。</p>
            </div>
        </div>
        ` : alerts.map(alert => `
        <div class="alert-card ${alert.type}">
            <div class="alert-title">
                <div class="alert-icon">
                    ${alert.type === 'high' ? '⚠️' : alert.type === 'medium' ? '🔔' : '💡'}
                </div>
                <div>${alert.type === 'high' ? '高风险预警' : alert.type === 'medium' ? '中风险提醒' : '低风险提示'}</div>
            </div>
            
            <div class="alert-content">
                <div class="alert-item">
                    <div class="alert-label">合约代码</div>
                    <div class="alert-value"><strong>${alert.contract}</strong></div>
                </div>
                <div class="alert-item">
                    <div class="alert-label">品种</div>
                    <div class="alert-value">${alert.variety}</div>
                </div>
                <div class="alert-item">
                    <div class="alert-label">净持仓变化</div>
                    <div class="alert-value ${alert.net_change > 0 ? 'positive' : 'negative'}">
                        ${alert.net_change > 0 ? '+' : ''}${alert.net_change.toLocaleString()}
                    </div>
                </div>
                <div class="alert-item">
                    <div class="alert-label">资金流向</div>
                    <div class="alert-value">${alert.flow}</div>
                </div>
                <div class="alert-item">
                    <div class="alert-label">持仓集中度</div>
                    <div class="alert-value">${alert.concentration}%</div>
                </div>
                <div class="alert-item">
                    <div class="alert-label">检测时间</div>
                    <div class="alert-value">${new Date(alert.time).toLocaleTimeString('zh-CN')}</div>
                </div>
            </div>
            
            <div class="action-buttons">
                <button class="action-btn primary-btn" onclick="viewContractDetail('${alert.contract}')">
                    📊 查看详情
                </button>
                <button class="action-btn secondary-btn" onclick="ignoreAlert('${alert.contract}')">
                    🙈 忽略此预警
                </button>
                <button class="action-btn secondary-btn" onclick="setReminder('${alert.contract}')">
                    ⏰ 设置提醒
                </button>
            </div>
        </div>
        `).join('')}
    </div>
    
    <!-- 推送模拟 -->
    <div class="push-simulator">
        <div class="push-title">📱 预警推送模拟</div>
        <div class="push-options">
            <div class="push-option" onclick="simulatePush('wechat')">
                <div class="push-icon">💬</div>
                <div><strong>微信推送</strong></div>
                <div style="font-size: 0.9rem; color: #666; margin-top: 5px;">模拟微信消息通知</div>
            </div>
            <div class="push-option" onclick="simulatePush('email')">
                <div class="push-icon">📧</div>
                <div><strong>邮件通知</strong></div>
                <div style="font-size: 0.9rem; color: #666; margin-top: 5px;">模拟邮件预警通知</div>
            </div>
            <div class="push-option" onclick="simulatePush('sms')">
                <div class="push-icon">📱</div>
                <div><strong>短信提醒</strong></div>
                <div style="font-size: 0.9rem; color: #666; margin-top: 5px;">模拟短信紧急通知</div>
            </div>
            <div class="push-option" onclick="simulatePush('app')">
                <div class="push-icon">📲</div>
                <div><strong>APP推送</strong></div>
                <div style="font-size: 0.9rem; color: #666; margin-top: 5px;">模拟手机APP推送</div>
            </div>
        </div>
        
        <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin-top: 20px;">
            <div style="font-weight: 600; margin-bottom: 10px;">推送设置</div>
            <div style="display: flex; gap: 20px; flex-wrap: wrap;">
                <label style="display: flex; align-items: center; gap: 8px;">
                    <input type="checkbox" checked> 高预警实时推送
                </label>
                <label style="display: flex; align-items: center; gap: 8px;">
                    <input type="checkbox" checked> 中预警每日汇总
                </label>
                <label style="display: flex; align-items: center; gap: 8px;">
                    <input type="checkbox"> 低预警仅记录
                </label>
                <label style="display: flex; align-items: center; gap: 8px;">
                    <input type="checkbox" checked> 非交易时段静默
                </label>
            </div>
        </div>
    </div>
    
    <!-- 页脚 -->
    <div class="footer">
        <p>🦞 大龙虾期货预警系统 | 数据仅供参考，投资需谨慎</p>
        <p>系统每30秒自动检测预警 | 最后更新: ${data.update_time}</p>
        <div style="margin-top: 15px;">
            <button onclick="location.href='chart_version.html'" style="padding: 8px 16px; background: #1890ff; color: white; border: none; border-radius: 6px; margin-right: 10px;">
                📊 返回图表版
            </button>
            <button onclick="location.href='index.html'" style="padding: 8px 16px; background: #f5f5f5; color: #333; border: none; border-radius: 6px;">
                📋 返回基础版
            </button>
        </div>
    </div>
    
    <script>
        // 预警操作函数
        function viewContractDetail(contract) {
            alert(\`正在跳转到合约 \${contract} 的详细分析页面...\\n\\n详细分析功能开发中，请使用图表版查看。\`);
            // 实际应用中这里会跳转到详细页面
        }
        
        function ignoreAlert(contract) {
            if (confirm(\`确定要忽略合约 \${contract} 的预警吗？\\n\\n忽略后，24小时内不再提醒此合约的同类预警。\`)) {
                alert(\`已忽略合约 \${contract} 的预警\\n\\n您可以在设置中恢复提醒。\`);
                // 实际应用中这里会调用API标记忽略
            }
        }
        
        function setReminder(contract) {
            const time = prompt(\`为合约 \${contract} 设置提醒时间（分钟）:\\n\\n例如：30（30分钟后提醒）\`, "60");
            if (time && !isNaN(time)) {
                alert(\`已设置提醒：\${time}分钟后提醒您查看合约 \${contract}\`);
                // 实际应用中这里会设置定时提醒
            }
        }
        
