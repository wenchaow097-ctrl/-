# 🦞 期货大资金监控系统

> 专业的企业级期货市场资金监控与分析平台 | 开源免费 | 零依赖

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-在线访问-blue)](https://yourusername.github.io/futures-monitor)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)
[![Version](https://img.shields.io/badge/Version-5.0-orange)](https://github.com/yourusername/futures-monitor/releases)
[![Python](https://img.shields.io/badge/Python-3.8+-blue)](https://python.org)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow)](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript)

## 🎯 项目简介

这是一个完整的、企业级的期货市场资金监控系统，可以：

- 📊 **实时监控**主力资金流向
- ⚠️ **智能预警**市场风险
- 📈 **专业分析**持仓变化
- 📱 **移动端**随时随地访问
- 📤 **数据导出**多格式支持
- 🐍 **真实数据**AKShare接入

## 🚀 在线演示

### 🌐 GitHub Pages 部署
访问地址：https://yourusername.github.io/futures-monitor

### 📱 各版本功能

| 版本 | 功能 | 访问链接 |
|------|------|----------|
| **v3.0 图表版** | 6种专业图表，交互分析 | [chart_version.html](chart_version.html) |
| **v4.0 预警版** | 三级风险预警，推送模拟 | [alert_system.html](alert_system.html) |
| **v5.0 导出版** | 数据导出中心，统计分析 | [export_center.html](export_center.html) |
| **v2.0 基础版** | 简洁表格，快速查看 | [index.html](index.html) |
| **PWA移动版** | 可安装到手机桌面 | [index.html](index.html) |

## 📊 系统架构

```
期货监控系统 v5.0
├── 前端展示层 (HTML/CSS/JS)
│   ├── 图表版 - ECharts可视化
│   ├── 预警版 - 风险监控
│   ├── 导出版 - 数据导出
│   └── 基础版 - 快速查看
├── 数据处理层 (Python/Node.js)
│   ├── 真实数据抓取 (AKShare)
│   ├── 数据清洗处理
│   └── 定时任务更新
├── 部署层 (GitHub Pages)
│   ├── 静态文件托管
│   ├── 自动化部署
│   └── CDN加速
└── 移动端层 (PWA)
    ├── 离线使用
    ├── 推送通知
    └── 原生体验
```

## 🛠️ 技术栈

### 前端技术
- **HTML5** + **CSS3** + **JavaScript (ES6+)**
- **ECharts 5.4.3** - 专业图表库
- **PWA** - 渐进式Web应用
- **响应式设计** - 适配所有设备
- **模块化开发** - 易于维护扩展

### 后端技术
- **Python 3.8+** - 数据处理
- **AKShare** - 期货数据接口
- **Pandas** - 数据分析
- **Node.js** - 数据生成脚本

### 部署技术
- **GitHub Pages** - 静态网站托管
- **GitHub Actions** - 自动化部署
- **CDN加速** - 全球访问加速

## 📁 项目结构

```
futures-monitor/
├── deploy/                    # GitHub Pages部署目录
│   ├── index.html            # 主页面
│   ├── chart_version.html    # 图表版
│   ├── alert_system.html     # 预警版
│   ├── export_center.html    # 导出版
│   ├── manifest.json         # PWA应用清单
│   └── service-worker.js     # 离线缓存
├── scripts/                  # 数据处理脚本
│   ├── real_data_fetcher_final.py  # 真实数据抓取
│   ├── chart_generator.js    # 图表生成
│   ├── alert_system_simple.js # 预警系统
│   └── export_simple.js      # 数据导出
├── .github/workflows/        # GitHub Actions
│   └── deploy.yml            # 部署配置
├── _config.yml               # GitHub Pages配置
├── README_GITHUB.md          # 本文件
├── 启动期货监控系统.bat      # Windows启动脚本
├── 使用说明.md               # 详细使用指南
└── LICENSE                   # MIT许可证
```

## 🚀 快速开始

### 方法一：在线使用（推荐）
1. 访问 https://yourusername.github.io/futures-monitor
2. 选择需要的版本
3. 开始使用

### 方法二：本地部署
```bash
# 1. 克隆仓库
git clone https://github.com/yourusername/futures-monitor.git
cd futures-monitor

# 2. 启动本地服务器（Python）
python -m http.server 8000

# 3. 浏览器访问
# 打开 http://localhost:8000/deploy/
```

### 方法三：Windows一键启动
1. 下载项目文件
2. 双击 `启动期货监控系统.bat`
3. 选择版本启动

## 🔧 开发指南

### 环境要求
- **Node.js** 14+ (用于数据生成脚本)
- **Python** 3.8+ (用于真实数据抓取)
- **现代浏览器** Chrome 80+ / Firefox 75+ / Edge 80+

### 安装依赖
```bash
# Python依赖
pip install akshare pandas requests beautifulsoup4 lxml openpyxl

# Node.js依赖 (可选)
npm install  # 如果有package.json
```

### 运行数据抓取
```bash
# 运行真实数据抓取
python scripts/real_data_fetcher_final.py

# 生成图表数据
node scripts/chart_generator.js

# 生成预警系统
node scripts/alert_system_simple.js
```

### 部署到GitHub Pages
1. Fork本仓库
2. 修改 `_config.yml` 中的URL
3. 推送代码到GitHub
4. 在仓库设置中启用GitHub Pages
5. 访问你的专属地址

## 📈 功能详情

### 1. 图表版 (v3.0)
- **资金流向分布图** - 市场情绪分析
- **净持仓TOP10柱状图** - 主力合约识别
- **持仓集中度散点图** - 风险分布分析
- **7日历史趋势图** - 市场变化追踪
- **交易所分布图** - 各交易所活跃度
- **预警级别分布图** - 风险评估

### 2. 预警版 (v4.0)
- **三级预警系统** - 高/中/低风险
- **实时监控** - 30秒自动刷新
- **推送模拟** - 微信/邮件/短信/APP
- **智能规则** - 可配置预警阈值
- **操作建议** - 基于数据的投资建议

### 3. 导出版 (v5.0)
- **多格式导出** - JSON/CSV/Excel/PDF
- **数据统计** - 实时数据面板
- **批量导出** - 支持多合约导出
- **数据预览** - 实时数据查看

### 4. PWA移动版
- **可安装到手机桌面**
- **离线使用支持**
- **推送通知**
- **原生应用体验**
- **深色模式支持**

## 🤝 贡献指南

欢迎贡献代码！请遵循以下步骤：

1. Fork本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

### 开发规范
- 代码遵循ES6+标准
- 使用有意义的变量名
- 添加必要的注释
- 更新相关文档
- 测试功能完整性

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 📞 支持与反馈

- **问题反馈**: [GitHub Issues](https://github.com/yourusername/futures-monitor/issues)
- **功能建议**: 开启Issue或Pull Request
- **技术讨论**: GitHub Discussions

## 🙏 致谢

- [AKShare](https://akshare.akfamily.xyz) - 提供期货数据接口
- [ECharts](https://echarts.apache.org) - 强大的图表库
- [GitHub Pages](https://pages.github.com) - 免费的静态网站托管
- 所有贡献者和用户

---

**最后更新**: 2026-03-14  
**当前版本**: v5.0  
**在线地址**: https://yourusername.github.io/futures-monitor  
**仓库地址**: https://github.com/yourusername/futures-monitor  

⭐ **如果这个项目对你有帮助，请给个Star！** ⭐