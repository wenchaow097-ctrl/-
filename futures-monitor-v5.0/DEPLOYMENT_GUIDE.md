# 🚀 期货监控系统部署指南

## 📋 部署选项

### 选项1：GitHub Pages（推荐，免费）
**适合**: 个人用户、小型团队、演示展示  
**优点**: 免费、自动部署、全球CDN、无需服务器  
**地址**: `https://你的用户名.github.io/futures-monitor`

### 选项2：Vercel / Netlify
**适合**: 需要更高级功能的用户  
**优点**: 自动部署、自定义域名、服务器端函数  
**地址**: `https://你的项目名.vercel.app`

### 选项3：自有服务器
**适合**: 企业用户、需要完全控制的场景  
**优点**: 完全控制、数据安全、高性能  
**地址**: `https://你的域名.com`

### 选项4：Docker容器
**适合**: 技术团队、需要环境隔离的场景  
**优点**: 环境一致、易于扩展、便于迁移  
**地址**: 自定义

## 🌐 GitHub Pages 部署步骤

### 步骤1：创建GitHub仓库
1. 登录GitHub
2. 点击右上角 "+" → "New repository"
3. 填写仓库信息：
   - Repository name: `futures-monitor`
   - Description: `期货大资金监控系统`
   - Public (公开)
   - 不初始化README（已有文件）

### 步骤2：上传代码
```bash
# 1. 初始化Git仓库
cd futures-monitor
git init

# 2. 添加文件
git add .
git commit -m "初始提交: 期货监控系统 v5.0"

# 3. 添加远程仓库
git remote add origin https://github.com/你的用户名/futures-monitor.git

# 4. 推送代码
git branch -M main
git push -u origin main
```

### 步骤3：启用GitHub Pages
1. 进入仓库设置: Settings → Pages
2. 配置部署:
   - Source: Deploy from a branch
   - Branch: main
   - Folder: / (根目录) 或 /deploy
3. 点击 Save
4. 等待部署完成（约1-2分钟）
5. 访问你的地址: `https://你的用户名.github.io/futures-monitor`

### 步骤4：自定义域名（可选）
1. 在域名注册商处添加CNAME记录:
   ```
   Type: CNAME
   Name: www (或 @)
   Value: 你的用户名.github.io
   ```
2. 在GitHub Pages设置中添加自定义域名
3. 在项目根目录创建 `CNAME` 文件:
   ```
   www.你的域名.com
   ```

## 🔧 自动化部署配置

### GitHub Actions 工作流
项目已包含 `.github/workflows/deploy.yml`，会自动：
- 监听 main 分支的推送
- 构建静态文件
- 部署到 GitHub Pages
- 发送部署状态通知

### 手动触发部署
```bash
# 本地修改后
git add .
git commit -m "更新: 添加新功能"
git push origin main
# GitHub Actions会自动部署
```

## 📱 移动端PWA配置

### 安装到手机桌面
1. 在手机上用Chrome/Safari打开部署地址
2. 点击浏览器菜单 → "添加到主屏幕"
3. 系统会像原生APP一样运行

### PWA功能验证
```javascript
// 检查PWA支持
if ('serviceWorker' in navigator) {
  // PWA功能可用
}
```

## 🐍 Python环境配置（真实数据）

### 本地Python环境
```bash
# 1. 安装Python 3.8+
# 2. 安装依赖包
pip install akshare pandas requests beautifulsoup4 lxml openpyxl

# 3. 运行数据抓取
python scripts/real_data_fetcher_final.py

# 4. 数据会自动保存到 data/real/
```

### 服务器端Python
```bash
# 使用crontab定时任务
crontab -e
# 添加以下行（每30分钟运行一次）
*/30 * * * * cd /path/to/futures-monitor && python scripts/real_data_fetcher_final.py
```

## 🔒 安全配置

### HTTPS强制
GitHub Pages自动提供HTTPS，无需额外配置。

### 数据安全
- 所有数据存储在浏览器本地
- 无用户数据上传
- 使用安全的API调用

### 访问控制
```nginx
# Nginx配置示例（自有服务器）
location / {
    # 添加基本认证
    auth_basic "Restricted";
    auth_basic_user_file /etc/nginx/.htpasswd;
    
    # 限制IP访问
    allow 192.168.1.0/24;
    deny all;
}
```

## 📊 监控与维护

### 访问统计
- GitHub Pages提供基本访问统计
- 可集成Google Analytics
- 使用自定义监控脚本

### 性能监控
```javascript
// 前端性能监控
window.addEventListener('load', function() {
    const timing = performance.timing;
    const loadTime = timing.loadEventEnd - timing.navigationStart;
    console.log(`页面加载时间: ${loadTime}ms`);
});
```

### 错误监控
```javascript
// 前端错误监控
window.addEventListener('error', function(event) {
    console.error('页面错误:', event.error);
    // 可发送到错误监控服务
});
```

## 🔄 更新与升级

### 版本更新
1. 修改版本号
2. 更新CHANGELOG.md
3. 提交并推送
4. 创建GitHub Release

### 数据更新
```bash
# 手动更新数据
python scripts/real_data_fetcher_final.py

# 自动更新（使用cron）
0 */2 * * * cd /path/to/project && python scripts/real_data_fetcher_final.py
```

### 依赖更新
```bash
# 更新Python包
pip install --upgrade akshare pandas

# 更新前端依赖
npm update
```

## 🚨 故障排除

### 常见问题

#### Q1: GitHub Pages部署失败
**原因**: 文件路径错误或配置问题  
**解决**:
1. 检查 `.github/workflows/deploy.yml` 配置
2. 确保 `deploy/` 目录存在
3. 查看GitHub Actions日志

#### Q2: PWA无法安装
**原因**: Service Worker注册失败  
**解决**:
1. 检查 `manifest.json` 配置
2. 确保HTTPS访问
3. 清除浏览器缓存

#### Q3: 真实数据无法获取
**原因**: AKShare API限制或网络问题  
**解决**:
1. 检查网络连接
2. 更新AKShare版本
3. 使用模拟数据临时替代

#### Q4: 移动端显示异常
**原因**: 响应式设计问题  
**解决**:
1. 检查CSS媒体查询
2. 测试不同设备尺寸
3. 使用Chrome DevTools模拟

### 调试工具
```bash
# 检查GitHub Actions状态
gh run list --workflow=deploy.yml

# 检查网站可用性
curl -I https://你的用户名.github.io/futures-monitor

# 检查PWA配置
npx lighthouse https://你的用户名.github.io/futures-monitor --view
```

## 📈 性能优化

### 前端优化
- 使用CDN加载ECharts
- 压缩静态资源
- 启用浏览器缓存
- 懒加载图片和组件

### 后端优化
- 数据缓存机制
- 批量数据请求
- 异步数据处理
- 数据库索引优化

### 网络优化
- 启用Gzip压缩
- 使用HTTP/2
- 配置CDN缓存
- 优化图片格式

## 🔗 相关链接

- [GitHub Pages文档](https://docs.github.com/cn/pages)
- [ECharts文档](https://echarts.apache.org/zh/index.html)
- [AKShare文档](https://akshare.akfamily.xyz/)
- [PWA开发指南](https://web.dev/progressive-web-apps/)
- [Vercel部署指南](https://vercel.com/docs)

## 📞 技术支持

- **GitHub Issues**: 报告问题和功能请求
- **邮件支持**: your-email@example.com
- **文档**: 查看项目文档和指南
- **社区**: 加入技术讨论群

---

**最后更新**: 2026-03-14  
**部署状态**: ✅ 可正常部署  
**支持版本**: v5.0+  

💡 **提示**: 部署前请测试所有功能，确保数据安全和系统稳定。