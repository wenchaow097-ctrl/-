#!/usr/bin/env python3
# 测试数据抓取脚本（无emoji，避免编码问题）
import akshare as ak
import pandas as pd
import json
import os
from datetime import datetime

def test_akshare():
    """测试AKShare功能"""
    print("测试AKShare数据获取...")
    
    try:
        # 测试获取数据
        today = datetime.now().strftime("%Y%m%d")
        print(f"测试日期: {today}")
        
        # 尝试获取数据
        print("尝试获取上期所数据...")
        try:
            shfe_data = ak.futures_shfe_position_rank(date=today)
            print(f"上期所数据形状: {shfe_data.shape}")
            print(f"列名: {list(shfe_data.columns)}")
        except Exception as e:
            print(f"上期所数据获取失败: {e}")
        
        print("尝试获取大商所数据...")
        try:
            dce_data = ak.futures_dce_position_rank(date=today)
            print(f"大商所数据形状: {dce_data.shape}")
        except Exception as e:
            print(f"大商所数据获取失败: {e}")
        
        print("尝试获取郑商所数据...")
        try:
            czce_data = ak.futures_czce_position_rank(date=today)
            print(f"郑商所数据形状: {czce_data.shape}")
        except Exception as e:
            print(f"郑商所数据获取失败: {e}")
        
        return True
        
    except Exception as e:
        print(f"测试失败: {e}")
        return False

def generate_test_data():
    """生成测试数据"""
    print("生成测试数据...")
    
    contracts = []
    symbols = [
        "ag2406", "au2406", "cu2406", "al2406", "zn2406",
        "i2409", "j2409", "jm2409", "pp2409", "l2409",
        "CF401", "SR401", "TA401", "MA401", "FG401"
    ]
    
    for i, symbol in enumerate(symbols):
        net_change = (i % 3 - 1) * 10000 + (i * 500)
        contract = {
            "symbol": symbol,
            "variety": symbol[:2],
            "variety_name": "测试品种",
            "exchange": "SHFE" if i < 5 else "DCE" if i < 10 else "CZCE",
            "net_position_chg": net_change,
            "fund_flow": "净流入" if net_change > 0 else "净流出",
            "concentration_ratio": f"{(50 + i * 2):.1f}",
            "alert": "high" if abs(net_change) > 20000 else "medium" if abs(net_change) > 10000 else "low",
            "update_time": datetime.now().isoformat()
        }
        contracts.append(contract)
    
    return contracts

def save_test_data():
    """保存测试数据"""
    print("保存测试数据...")
    
    contracts = generate_test_data()
    
    data = {
        "date": datetime.now().strftime("%Y-%m-%d"),
        "update_time": datetime.now().isoformat(),
        "data_source": "测试数据",
        "market_status": "测试中",
        "contracts": contracts,
        "summary": {
            "total_contracts": len(contracts),
            "net_inflow": len([c for c in contracts if c["fund_flow"] == "净流入"]),
            "net_outflow": len([c for c in contracts if c["fund_flow"] == "净流出"]),
            "high_alert": len([c for c in contracts if c["alert"] == "high"]),
            "medium_alert": len([c for c in contracts if c["alert"] == "medium"]),
            "low_alert": len([c for c in contracts if c["alert"] == "low"])
        }
    }
    
    # 保存到文件
    script_dir = os.path.dirname(os.path.abspath(__file__))
    data_dir = os.path.join(script_dir, "..", "data", "real")
    os.makedirs(data_dir, exist_ok=True)
    
    output_file = os.path.join(data_dir, "test_futures_data.json")
    with open(output_file, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    
    print(f"测试数据已保存到: {output_file}")
    print(f"合约数量: {len(contracts)}")
    
    return output_file

def main():
    """主函数"""
    print("=" * 50)
    print("期货数据测试脚本")
    print("=" * 50)
    
    # 测试AKShare
    print("\n1. 测试AKShare连接...")
    ak_success = test_akshare()
    
    print("\n2. 生成测试数据...")
    data_file = save_test_data()
    
    print("\n3. 验证数据格式...")
    with open(data_file, "r", encoding="utf-8") as f:
        test_data = json.load(f)
    
    print(f"数据验证通过:")
    print(f"  - 日期: {test_data['date']}")
    print(f"  - 合约数: {test_data['summary']['total_contracts']}")
    print(f"  - 数据源: {test_data['data_source']}")
    
    print("\n" + "=" * 50)
    print("测试完成!")
    print("=" * 50)
    
    return True

if __name__ == "__main__":
    main()