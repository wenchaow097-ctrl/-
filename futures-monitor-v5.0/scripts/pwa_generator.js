// PWA生成器 - 让期货监控系统可安装到手机桌面
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data', 'real');

// 生成manifest.json
const manifest = {
  "name": "期货大资金监控",
  "short_name": "期货监控",
  "description": "专业期货市场资金监控与分析系统",
  "start_url": "index.html",
  "display": "standalone",
  "background_color": "#1890ff",
  "theme_color": "#1890ff",
  "orientation": "portrait",
  "icons": [
    {
      "src": "icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png"
    },
    {
      "src": "icon-96x96.png",
      "sizes": "96x96",
      "type": "image/png"
    },
    {
      "src": "icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png"
    },
    {
      "src": "icon-144x144.png",
      "sizes": "144x144",
      "type": "image/png"
    },
    {
      "src": "icon-152x152.png",
      "sizes": "152x152",
      "type": "image/png"
    },
    {
      "src": "icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "icon-384x384.png",
      "sizes": "384x384",
      "type": "image/png"
    },
    {
      "src": "icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ],
  "categories": ["finance", "business", "productivity"],
  "lang": "zh-CN",
  "dir": "ltr"
};

// 生成service-worker.js
const serviceWorker = `// 期货监控系统Service Worker
const CACHE_NAME = 'futures-monitor-v1';
const urlsToCache = [
  './',
  './index.html',
  './chart_version.html',
  './alert_system.html',
  './futures_data_v2.json',
  './chart_data.json',
  './alert_data.json'
];

// 安装事件
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('缓存文件:', urlsToCache);
        return cache.addAll(urlsToCache);
      })
      .then(() => self.skipWaiting())
  );
});

// 激活事件
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('删除旧缓存:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 请求拦截
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // 返回缓存或网络请求
        return response || fetch(event.request);
      })
      .catch(() => {
        // 网络失败时返回离线页面
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      })
  );
});

// 推送通知
self.addEventListener('push', event => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || '期货预警通知';
  const options = {
    body: data.body || '检测到新的预警信息',
    icon: './icon-192x192.png',
    badge: './icon-96x96.png',
    vibrate: [200, 100, 200],
    data: {
      url: data.url || './alert_system.html'
    }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// 通知点击
self.addEventListener('notificationclick', event => {
  event.notification.close();
  
  event.waitUntil(
    clients.matchAll({ type: 'window' })
      .then(clientList => {
        // 如果已经有打开的窗口，聚焦它
        for (const client of clientList) {
          if (client.url === event.notification.data.url && 'focus' in client) {
            return client.focus();
          }
        }
        // 否则打开新窗口
        if (clients.openWindow) {
          return clients.openWindow(event.notification.data.url);
        }
      })
  );
});`;

// 生成PWA安装引导脚本
const installScript = `// PWA安装引导
let deferredPrompt;

// 检测是否支持PWA
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js')
    .then(registration => {
      console.log('Service Worker 注册成功:', registration);
    })
    .catch(error => {
      console.log('Service Worker 注册失败:', error);
    });
}

// 监听安装提示
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  showInstallPromotion();
});

// 显示安装提示
function showInstallPromotion() {
  const installBtn = document.createElement('button');
  installBtn.id = 'install-btn';
  installBtn.innerHTML = '📱 安装到手机桌面';
  installBtn.style.cssText = \`
    position: fixed; bottom: 20px; right: 20px;
    background: linear-gradient(135deg, #1890ff, #096dd9);
    color: white; border: none; padding: 12px 20px;
    border-radius: 25px; font-weight: bold; cursor: pointer;
    box-shadow: 0 4px 12px rgba(24, 144, 255, 0.4);
    z-index: 1000; display: flex; align-items: center; gap: 8px;
    animation: pulse 2s infinite;
  \`;
  
  installBtn.onclick = installPWA;
  document.body.appendChild(installBtn);
  
  // 添加动画
  const style = document.createElement('style');
  style.textContent = \`
    @keyframes pulse {
      0% { transform: scale(1); }
      50% { transform: scale(1.05); }
      100% { transform: scale(1); }
    }
  \`;
  document.head.appendChild(style);
}

// 安装PWA
async function installPWA() {
  if (!deferredPrompt) return;
  
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice;
  
  if (outcome === 'accepted') {
    console.log('用户接受了安装');
    const installBtn = document.getElementById('install-btn');
    if (installBtn) {
      installBtn.innerHTML = '✅ 已安装';
      installBtn.style.background = '#52c41a';
      setTimeout(() => installBtn.remove(), 3000);
    }
  }
  
  deferredPrompt = null;
}

// 检查是否已安装
window.addEventListener('appinstalled', () => {
  console.log('PWA已安装');
  const installBtn = document.getElementById('install-btn');
  if (installBtn) installBtn.remove();
});

// 添加到主屏幕检测
if (window.matchMedia('(display-mode: standalone)').matches) {
  console.log('当前以独立应用模式运行');
  document.documentElement.classList.add('standalone');
}`;

// 生成移动端优化CSS
const mobileCSS = `/* 移动端优化样式 */
@media (max-width: 768px) {
  /* 通用优化 */
  body {
    font-size: 14px;
    -webkit-text-size-adjust: 100%;
    -webkit-tap-highlight-color: transparent;
  }
  
  /* 表格优化 */
  .data-table {
    font-size: 12px;
  }
  
  .data-table th,
  .data-table td {
    padding: 8px 4px;
  }
  
  /* 图表容器 */
  .chart-container {
    height: 300px !important;
  }
  
  /* 预警卡片 */
  .alert-card {
    padding: 15px;
    margin-bottom: 10px;
  }
  
  /* 按钮优化 */
  button, .btn {
    min-height: 44px;
    min-width: 44px;
    padding: 12px 16px;
    font-size: 16px;
  }
  
  /* 导航优化 */
  .nav-menu {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: white;
    border-top: 1px solid #f0f0f0;
    display: flex;
    justify-content: space-around;
    padding: 10px 0;
    z-index: 1000;
  }
  
  .nav-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-decoration: none;
    color: #666;
    font-size: 12px;
  }
  
  .nav-icon {
    font-size: 20px;
    margin-bottom: 4px;
  }
  
  /* 移动端专用组件 */
  .mobile-only {
    display: block;
  }
  
  .desktop-only {
    display: none;
  }
  
  /* 触摸优化 */
  .touch-target {
    min-height: 44px;
    min-width: 44px;
  }
  
  /* 滚动优化 */
  .scroll-container {
    -webkit-overflow-scrolling: touch;
    overflow-scrolling: touch;
  }
}

/* 独立应用模式 */
.standalone {
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
}

/* 深色模式支持 */
@media (prefers-color-scheme: dark) {
  body {
    background: #1a1a1a;
    color: #f0f0f0;
  }
  
  .alert-card,
  .push-simulator {
    background: #2a2a2a;
    color: #f0f0f0;
  }
}`;

// 生成移动端导航HTML
const mobileNavHTML = `<!-- 移动端底部导航 -->
<div class="nav-menu mobile-only">
  <a href="index.html" class="nav-item">
    <span class="nav-icon">📋</span>
    <span>基础版</span>
  </a>
  <a href="chart_version.html" class="nav-item">
    <span class="nav-icon">📊</span>
    <span>图表版</span>
  </a>
  <a href="alert_system.html" class="nav-item">
    <span class="nav-icon">🔔</span>
    <span>预警版</span>
  </a>
  <button class="nav-item" onclick="showMobileMenu()">
    <span class="nav-icon">⚙️</span>
    <span>设置</span>
  </button>
</div>

<!-- 移动端菜单 -->
<div id="mobile-menu" style="display: none; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); z-index: 2000;">
  <div style="position: absolute; bottom: 70px; left: 0; right: 0; background: white; border-radius: 20px 20px 0 0; padding: 20px;">
    <h3 style="margin-top: 0;">设置</h3>
    <div style="display: flex; flex-direction: column; gap: 15px;">
      <button onclick="toggleDarkMode()" style="padding: 15px; background: #f5f5f5; border: none; border-radius: 10px; text-align: left;">
        🌙 切换深色模式
      </button>
      <button onclick="exportData('json')" style="padding: 15px; background: #f5f5f5; border: none; border-radius: 10px; text-align: left;">
        📤 导出数据 (JSON)
      </button>
      <button onclick="clearCache()" style="padding: 15px; background: #f5f5f5; border: none; border-radius: 10px; text-align: left;">
        🗑️ 清除缓存
      </button>
      <button onclick="hideMobileMenu()" style="padding: 15px; background: #1890ff; color: white; border: none; border-radius: 10px;">
        关闭
      </button>
    </div>
  </div>
</div>

<script>
// 移动端菜单控制
function showMobileMenu() {
  document.getElementById('mobile-menu').style.display = 'block';
}

function hideMobileMenu() {
  document.getElementById('mobile-menu').style.display = 'none';
}

// 深色模式切换
function toggleDarkMode() {
  document.body.classList.toggle('dark-mode');
  localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
}

// 导出数据
function exportData(format) {
  if (format === 'json') {
    const data = ${JSON.stringify(manifest, null, 2)};
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'futures_data.json';
    a.click();
    URL.revokeObjectURL(url);
  }
}

// 清除缓存
function clearCache() {
  if ('caches' in window) {
    caches.keys().then(cacheNames => {
      cacheNames.forEach(cacheName => {
        caches.delete(cacheName);
      });
      alert('缓存已清除');
    });
  }
}

// 初始化深色模式
if (localStorage.getItem('darkMode') === 'true') {
  document.body.classList.add('dark-mode');
}
</script>`;

// 主函数
function main() {
  console.log('📱 生成PWA移动端优化...');
  
  try {
    // 生成manifest.json
    fs.writeFileSync(
      path.join(dataDir, 'manifest.json'),
      JSON.stringify(manifest, null, 2),
      'utf8'
    );
    
    // 生成service-worker.js
    fs.writeFileSync(
      path.join(dataDir, 'service-worker.js'),
      serviceWorker,
      'utf8'
    );
    
    // 生成PWA安装脚本
    fs.writeFileSync(
      path.join(dataDir, 'pwa-install.js'),
      installScript,
      'utf8'
    );
    
    // 生成移动端CSS
    fs.writeFileSync(
      path.join(dataDir, 'mobile.css'),
      mobileCSS,
      'utf8'
    );
    
    // 生成移动端导航
    fs.writeFileSync(
      path.join(dataDir, 'mobile-nav.html'),
      mobileNavHTML,
      'utf8'
    );
    
    // 更新现有HTML文件，添加PWA支持
    const htmlFiles = ['index.html', 'chart_version.html', 'alert_system.html'];
    
    htmlFiles.forEach(filename => {
      const filePath = path.join(dataDir, filename);
      if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // 添加manifest链接
        if (!content.includes('manifest.json')) {
          content = content.replace(
            '</head>',
            '<link rel="manifest" href="manifest.json">\n<link rel="stylesheet" href="mobile.css">\n</head>'
          );
        }
        
        // 添加PWA安装脚本
        if (!content.includes('pwa-install.js')) {
          content = content.replace(
            '</body>',
            '<script src="pwa-install.js"></script>\n</body>'
          );
        }
        
        // 添加移动端导航（如果是图表版或预警版）
        if (filename !== 'index.html' && !content.includes('mobile-nav.html')) {
          content = content.replace(
            '</body>',
            '<!--#include virtual="mobile-nav.html" -->\n</body>'
          );
        }
        
        fs.writeFileSync(filePath, content, 'utf8');
      }
    });
    
    console.log('✅ PWA移动端优化完成！');
    console.log('\n📁 生成的文件:');
    console.log('• manifest.json - PWA应用清单');
    console.log('• service-worker.js - 离线缓存服务');
    console.log('• pwa-install.js - 安装引导脚本');
    console.log('• mobile.css - 移动端优化样式');
    console.log('• mobile-nav.html - 移动端导航');
    
    console.log('\n🚀 PWA功能亮点:');
    console.log('• 📱 可安装到手机桌面');
    console.log('• 📴 支持离线使用');
    console.log('• 🔔 支持推送通知');
    console.log('• 📲 原生应用体验');
    console.log('• 🌙 深色模式支持');
    
    console.log('\n💡 使用说明:');
    console.log('1. 在手机上用Chrome/Safari打开系统');
    console.log('2. 点击"添加到主屏幕"或"安装应用"');
    console.log('3. 系统会像原生APP一样运行