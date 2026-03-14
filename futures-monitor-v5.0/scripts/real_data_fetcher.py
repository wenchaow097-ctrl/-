#!/usr/bin/env python3
"""
期货真实数据获取脚本
使用AKShare获取大商所持仓排名数据
"""

import akshare as ak
import pandas as pd
import json
import os
from datetime import datetime, timedelta
import sys

def get_dce_position_rank(date=None):
    """
    获取大商所持仓排名数据
    
    Args:
        date: 日期字符串，格式 "YYYYMMDD"，默认为昨天
    
    Returns:
        DataFrame: 持仓排名数据
    """
    if date is None:
        # 默认获取昨天的数据（因为今天的数据可能还没更新）
        yesterday = datetime.now() - timedelta(days=1)
        date = yesterday.strftime("%Y%m%d")
    
    print(f"正在获取大商所 {date} 持仓排名数据...")
    
    try:
        # 获取大商所持仓排名
        df = ak.futures_dce_position_rank(date=date)
        
        if df.empty:
            print(f"警告：{date} 没有数据，可能不是交易日")
            return None
        
        print(f"成功获取 {len(df)} 条数据")
        return df
        
    except Exception as e:
        print(f"获取数据失败: {e}")
        return None

def process_position_data(df):
    """
    处理持仓数据，计算关键指标
    
    Args:
        df: 原始持仓数据DataFrame
    
    Returns:
        dict: 处理后的数据
    """
    if df is None or df.empty:
        return None
    
    # 按合约分组
    contracts = {}
    
    for symbol in df['symbol'].unique():
        contract_df = df[df['symbol'] == symbol]
        
        # 获取品种代码（去掉数字）
        variety = ''.join(filter(str.isalpha, symbol))
        
        # 计算前5名持仓
        top5 = contract_df.head(5)
        
        contracts[symbol] = {
            'symbol': symbol,
            'variety': variety,
            'total_long': contract_df['long_open_interest'].sum(),
            'total_short': contract_df['short_open_interest'].sum(),
            'top5_long': top5['long_open_interest'].sum(),
            'top5_short': top5['short_open_interest'].sum(),
            'top5_long_chg': top5['long_open_interest_chg'].sum(),
            'top5_short_chg': top5['short_open_interest_chg'].sum(),
            'positions': contract_df.to_dict('records')
        }
    
    return contracts

def calculate_fund_flow(contracts):
    """
    计算资金流向指标
    
    Args:
        contracts: 合约数据字典
    
    Returns:
        dict: 资金流向数据
    """
    result = {
        'update_time': datetime.now().isoformat(),
        'contracts': [],
        'summary': {
            'total_contracts': 0,
            'net_inflow': 0,
            'net_outflow': 0,
            'high_alert': 0,
            'medium_alert': 0
        }
    }
    
    for symbol, data in contracts.items():
        # 计算净持仓变化（多头变化 - 空头变化）
        net_change = data['top5_long_chg'] - data['top5_short_chg']
        
        # 判断资金流向
        if net_change > 0:
            fund_flow = '净流入'
            result['summary']['net_inflow'] += 1
        elif net_change < 0:
            fund_flow = '净流出'
            result['summary']['net_outflow'] += 1
        else:
            fund_flow = '持平'
        
        # 计算持仓集中度
        total_position = data['total_long'] + data['total_short']
        if total_position > 0:
            concentration = ((data['top5_long'] + data['top5_short']) / total_position * 100)
        else:
            concentration = 0
        
        # 判断预警级别
        abs_change = abs(net_change)
        if abs_change > 20000:
            alert = 'high'
            result['summary']['high_alert'] += 1
        elif abs_change > 10000:
            alert = 'medium'
            result['summary']['medium_alert'] += 1
        else:
            alert = 'low'
        
        result['contracts'].append({
            'symbol': data['symbol'],
            'variety': data['variety'],
            'net_position_chg': int(net_change),
            'fund_flow': fund_flow,
            'concentration_ratio': round(concentration, 2),
            'top5_long': int(data['top5_long']),
            'top5_short': int(data['top5_short']),
            'alert': alert,
            'update_time': datetime.now().isoformat()
        })
    
    result['summary']['total_contracts'] = len(result['contracts'])
    
    # 按净持仓变化绝对值排序
    result['contracts'].sort(key=lambda x: abs(x['net_position_chg']), reverse=True)
    
    return result

def save_data(data, output_dir):
    """
    保存数据到文件
    
    Args:
        data: 要保存的数据
        output_dir: 输出目录
    """
    os.makedirs(output_dir, exist_ok=True)
    
    # 保存完整数据
    full_path = os.path.join(output_dir, 'real_futures_data.json')
    with open(full_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"完整数据已保存: {full_path}")
    
    # 保存前端数据（精简版）
    frontend_data = {
        'update_time': data['update_time'],
        'contracts': [
            {
                'symbol': c['symbol'],
                'variety': c['variety'],
                'net_change': c['net_position_chg'],
                'flow': c['fund_flow'],
                'alert': c['alert'],
                'concentration': c['concentration_ratio']
            }
            for c in data['contracts']
        ],
        'summary': data['summary']
    }
    
    frontend_path = os.path.join(output_dir, 'real_frontend.json')
    with open(frontend_path, 'w', encoding='utf-8') as f:
        json.dump(frontend_data, f, ensure_ascii=False, indent=2)
    print(f"前端数据已保存: {frontend_path}")
    
    return full_path, frontend_path

def main():
    """主函数"""
    print("=== 期货真实数据获取系统 ===")
    
    # 设置输出目录
    script_dir = os.path.dirname(os.path.abspath(__file__))
    project_dir = os.path.dirname(script_dir)
    output_dir = os.path.join(project_dir, 'data', 'real')
    
    # 获取数据
    try:
        # 尝试获取昨天的数据
        df = get_dce_position_rank()
        
        if df is None:
            print("无法获取真实数据，使用模拟数据...")
            # 这里可以调用模拟数据生成函数
            # 暂时返回错误
            sys.exit(1)
        
        # 处理数据
        contracts = process_position_data(df)
        
        if contracts is None:
            print("数据处理失败")
            sys.exit(1)
        
        # 计算资金流向
        fund_flow_data = calculate_fund_flow(contracts)
        
        # 保存数据
        save_data(fund_flow_data, output_dir)
        
        print(f"\n=== 数据获取完成 ===")
        print(f"监控合约数: {fund_flow_data['summary']['total_contracts']}")
        print(f"资金净流入: {fund_flow_data['summary']['net_inflow']}")
        print(f"资金净流出: {fund_flow_data['summary']['net_outflow']}")
        print(f"高预警合约: {fund_flow_data['summary']['high_alert']}")
        
    except Exception as e:
        print(f"程序执行出错: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()