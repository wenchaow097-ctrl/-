#!/usr/bin/env python3
"""
上海期货交易所持仓数据爬虫测试
目标：获取主力合约持仓排名数据
"""

import requests
import pandas as pd
from bs4 import BeautifulSoup
import json
import time
from datetime import datetime
import os

# 创建数据目录
os.makedirs('../data/raw', exist_ok=True)
os.makedirs('../data/processed', exist_ok=True)

def get_shfe_position(date=None):
    """
    获取上期所持仓排名数据
    
    参数：
        date: 日期字符串，格式 YYYY-MM-DD，默认为最新数据
    """
    if date is None:
        date = datetime.now().strftime('%Y-%m-%d')
    
    print(f"正在获取上期所 {date} 持仓数据...")
    
    # 上期所持仓排名页面（示例URL，需要根据实际情况调整）
    # 实际URL可能需要从官网查找
    base_url = "http://www.shfe.com.cn/data/dailydata/"
    
    # 尝试几种可能的URL格式
    test_urls = [
        f"http://www.shfe.com.cn/data/dailydata/kx/kx{date.replace('-', '')}.dat",
        f"http://www.shfe.com.cn/data/dailydata/{date[:4]}/{date[5:7]}/dailystock{date.replace('-', '')}.dat",
    ]
    
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        'Referer': 'http://www.shfe.com.cn/',
    }
    
    for url in test_urls:
        try:
            print(f"尝试 URL: {url}")
            response = requests.get(url, headers=headers, timeout=10)
            
            if response.status_code == 200:
                # 尝试解析JSON
                try:
                    data = response.json()
                    print(f"成功获取JSON数据，数据长度: {len(str(data))}")
                    
                    # 保存原始数据
                    raw_file = f"../data/raw/shfe_{date}.json"
                    with open(raw_file, 'w', encoding='utf-8') as f:
                        json.dump(data, f, ensure_ascii=False, indent=2)
                    print(f"原始数据已保存: {raw_file}")
                    
                    return data
                    
                except json.JSONDecodeError:
                    # 可能是HTML页面
                    print("响应不是JSON，尝试解析HTML...")
                    soup = BeautifulSoup(response.text, 'html.parser')
                    
                    # 保存HTML用于分析
                    html_file = f"../data/raw/shfe_{date}.html"
                    with open(html_file, 'w', encoding='utf-8') as f:
                        f.write(response.text)
                    print(f"HTML已保存: {html_file}")
                    
                    # 简单分析页面结构
                    print("页面标题:", soup.title.string if soup.title else "无标题")
                    print("表格数量:", len(soup.find_all('table')))
                    
                    return {"html": True, "tables": len(soup.find_all('table'))}
            
            else:
                print(f"HTTP {response.status_code}: {url}")
                
        except Exception as e:
            print(f"请求失败 {url}: {e}")
    
    print("所有URL尝试失败，开始分析上期所网站结构...")
    return analyze_shfe_structure()

def analyze_shfe_structure():
    """分析上期所网站结构，寻找数据接口"""
    print("分析上期所网站结构...")
    
    # 访问主页，查找数据相关链接
    try:
        response = requests.get("http://www.shfe.com.cn/", timeout=10)
        soup = BeautifulSoup(response.text, 'html.parser')
        
        # 查找可能包含数据链接的菜单
        data_links = []
        for link in soup.find_all('a', href=True):
            href = link['href']
            text = link.get_text(strip=True)
            
            # 关键词匹配
            keywords = ['数据', '统计', '持仓', '排名', 'daily', 'report', 'stock']
            if any(keyword in text.lower() or keyword in href.lower() for keyword in keywords):
                data_links.append({
                    'text': text,
                    'href': href if href.startswith('http') else f"http://www.shfe.com.cn{href}",
                    'full_url': href if href.startswith('http') else f"http://www.shfe.com.cn{href}"
                })
        
        print(f"找到 {len(data_links)} 个可能的数据链接")
        for i, link in enumerate(data_links[:10], 1):
            print(f"{i}. {link['text']} -> {link['href']}")
        
        return {"status": "structure_analyzed", "links": data_links[:20]}
        
    except Exception as e:
        print(f"分析网站结构失败: {e}")
        return {"status": "error", "message": str(e)}

def test_alternative_sources():
    """测试替代数据源"""
    print("\n测试替代数据源...")
    
    # 东方财富期货持仓（示例）
    sources = [
        {
            'name': '东方财富-期货持仓',
            'url': 'http://data.eastmoney.com/futures/shfe.html',
            'type': 'html'
        },
        {
            'name': '新浪财经-期货数据',
            'url': 'https://finance.sina.com.cn/futures/quotes/CL.shtml',
            'type': 'html'
        }
    ]
    
    results = []
    for source in sources:
        try:
            response = requests.get(source['url'], timeout=10)
            if response.status_code == 200:
                results.append({
                    'name': source['name'],
                    'status': 'success',
                    'size': len(response.text)
                })
                print(f"✓ {source['name']}: 可访问 ({len(response.text)} 字节)")
            else:
                results.append({
                    'name': source['name'],
                    'status': f'HTTP {response.status_code}',
                    'size': 0
                })
                print(f"✗ {source['name']}: HTTP {response.status_code}")
        except Exception as e:
            results.append({
                'name': source['name'],
                'status': f'error: {e}',
                'size': 0
            })
            print(f"✗ {source['name']}: {e}")
    
    return results

def main():
    """主函数"""
    print("=" * 60)
    print("期货数据源测试开始")
    print("=" * 60)
    
    # 1. 测试上期所官方数据
    shfe_data = get_shfe_position()
    
    # 2. 测试替代数据源
    alt_sources = test_alternative_sources()
    
    # 3. 生成测试报告
    report = {
        'timestamp': datetime.now().isoformat(),
        'shfe_status': 'success' if shfe_data else 'failed',
        'shfe_data_type': type(shfe_data).__name__,
        'alternative_sources': alt_sources,
        'recommendation': ''
    }
    
    # 根据结果给出建议
    if isinstance(shfe_data, dict) and shfe_data.get('html'):
        report['recommendation'] = '上期所提供HTML页面，需要解析表格'
    elif isinstance(shfe_data, dict) and 'status' in shfe_data:
        report['recommendation'] = '需要进一步分析网站结构'
    else:
        report['recommendation'] = '上期所可能提供JSON接口，需要验证数据结构'
    
    # 保存测试报告
    report_file = "../data/test_report.json"
    with open(report_file, 'w', encoding='utf-8') as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
    
    print("\n" + "=" * 60)
    print("测试完成")
    print(f"报告已保存: {report_file}")
    print("=" * 60)
    
    # 打印关键发现
    print("\n关键发现:")
    print(f"1. 上期所数据获取: {report['shfe_status']}")
    print(f"2. 数据类型: {report['shfe_data_type']}")
    print(f"3. 替代数据源: {len([s for s in alt_sources if s['status'] == 'success'])} 个可用")
    print(f"4. 建议: {report['recommendation']}")

if __name__ == "__main__":
    main()