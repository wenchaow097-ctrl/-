// 简化的PWA生成器
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data', 'real');

// 生成基本文件
function generatePWAFiles() {
  console.log('📱 生成PWA移动端支持...');
  
  // 1. manifest.json
  const manifest = {
    name: "期货大资金监控",
    short_name: "期货监控",
    description: "专业期货市场资金监控与分析系统",
    start_url: "index.html",
    display: "standalone",
    background_color: "#1890ff",
    theme_color: "#1890ff",
    icons: [
      {
        src: "icon-192x192.png",
        sizes: "192x192",
        type: "image/png"
      },
      {
        src: "icon-512x512.png",
        sizes: "512x512",
        type: "image/png"
      }
    ]
  };
  
  fs.writeFileSync(
    path.join(dataDir, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8'
  );
  
  // 2. service-worker.js
  const serviceWorker = `// 期货监控系统Service Worker
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open('futures-v1').then(cache => {
      return cache.addAll([
        './',
        './index.html',
        './chart_version.html',
        './alert_system.html'
      ]);
    })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});`;
  
  fs.writeFileSync(
    path.join(dataDir, 'service-worker.js'),
    serviceWorker,
    'utf8'
  );
  
  // 3. 移动端优化CSS
  const mobileCSS = `/* 移动端优化 */
@media (max-width: 768px) {
  body { font-size: 14px; }
  .chart-container { height: 300px !important; }
  button { min-height: 44px; min-width: 44px; }
}`;
  
  fs.writeFileSync(
    path.join(dataDir, 'mobile.css'),
    mobileCSS,
    'utf8'
  );
  
  // 4. 更新HTML文件
  const htmlFiles = ['index.html', 'chart_version.html', 'alert_system.html'];
  
  htmlFiles.forEach(filename => {
    const filePath = path.join(dataDir, filename);
    if (fs.existsSync(filePath)) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // 添加manifest
      if (!content.includes('manifest.json')) {
        content = content.replace(
          '</head>',
          '<link rel="manifest" href="manifest.json">\n<link rel="stylesheet" href="mobile.css">\n</head>'
        );
      }
      
      // 添加service worker注册
      if (!content.includes('service-worker.js')) {
        const swScript = `
<script>
// 注册Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js');
  });
}
</script>`;
        content = content.replace('</body>', swScript + '\n</body>');
      }
      
      fs.writeFileSync(filePath, content, 'utf8');
    }
  });
  
  console.log('✅ PWA移动端支持生成完成！');
  console.log('\n📁 生成的文件:');
  console.log('• manifest.json - PWA应用清单');
  console.log('• service-worker.js - 离线缓存');
  console.log('• mobile.css - 移动端样式');
  console.log('\n🚀 功能:');
  console.log('• 📱 可安装到手机桌面');
  console.log('• 📴 支持离线使用');
  console.log('• 📲 移动端优化');
}

// 执行
generatePWAFiles();