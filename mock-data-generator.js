/**
 * uni-app H5 环境下的数据生成脚本
 * 在 H5 应用的浏览器控制台中运行此脚本
 */

(function() {
  console.log('🌡️ 开始生成模拟体温数据...')

  // 生成随机体温（包含各种状态）
  function generateRandomTemp() {
    const rand = Math.random()
    if (rand < 0.6) {
      // 60% 正常体温：36.1 - 37.3
      return (36.1 + Math.random() * 1.2).toFixed(1)
    } else if (rand < 0.75) {
      // 15% 偏低：35.5 - 35.9
      return (35.5 + Math.random() * 0.4).toFixed(1)
    } else if (rand < 0.88) {
      // 13% 低热：37.4 - 38.0
      return (37.4 + Math.random() * 0.6).toFixed(1)
    } else if (rand < 0.96) {
      // 8% 中热：38.1 - 39.0
      return (38.1 + Math.random() * 0.9).toFixed(1)
    } else {
      // 4% 高热：39.1 - 39.5
      return (39.1 + Math.random() * 0.4).toFixed(1)
    }
  }

  // 生成模拟数据
  function generateMockData() {
    const records = []
    const today = new Date()

    // 从60天前开始
    for (let i = 60; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)

      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const dateStr = `${year}-${month}-${day}`

      const remarks = ['感觉良好', '有点头晕', '正常测量', '运动后测量', '刚睡醒', '感觉有点发热', '服药后', '', '', '']

      // 早上9点记录
      const morningTemp = generateRandomTemp()
      records.push({
        id: Date.now() - i * 2000,
        temperature: morningTemp,
        date: dateStr,
        time: '09:00',
        remark: remarks[Math.floor(Math.random() * remarks.length)],
        createTime: new Date(`${dateStr} 09:00:00`).toISOString()
      })

      // 晚上8点记录
      const eveningTemp = generateRandomTemp()
      records.push({
        id: Date.now() - i * 2000 + 1,
        temperature: eveningTemp,
        date: dateStr,
        time: '20:00',
        remark: remarks[Math.floor(Math.random() * remarks.length)],
        createTime: new Date(`${dateStr} 20:00:00`).toISOString()
      })
    }

    return records
  }

  // 保存数据到 uni-app 存储
  try {
    // 获取现有数据
    const existingData = uni.getStorageSync('temperature_records') || []
    console.log(`📊 现有数据条数: ${existingData.length}`)

    // 生成新数据
    const mockData = generateMockData()
    console.log(`📝 生成新数据条数: ${mockData.length}`)

    // 合并数据
    const combinedData = [...existingData, ...mockData]

    // 保存到 uni-app 存储
    uni.setStorageSync('temperature_records', combinedData)

    console.log('✅ 数据生成成功！')
    console.log(`📈 总记录数: ${combinedData.length}`)
    console.log('📅 数据范围: 最近61天')
    console.log('⏰ 每日记录: 早上9点 + 晚上8点')

    // 显示统计信息
    const normalCount = combinedData.filter(r => parseFloat(r.temperature) >= 36 && parseFloat(r.temperature) <= 37.3).length
    const lowCount = combinedData.filter(r => parseFloat(r.temperature) < 36).length
    const feverCount = combinedData.filter(r => parseFloat(r.temperature) > 37.3).length

    console.log(`\n📊 体温统计:`)
    console.log(`   - 正常: ${normalCount} 条`)
    console.log(`   - 偏低: ${lowCount} 条`)
    console.log(`   - 发热: ${feverCount} 条`)

    alert(`✅ 成功生成 ${mockData.length} 条模拟数据！\n\n总记录数: ${combinedData.length}\n数据范围: 最近61天\n\n请刷新页面查看数据。`)

    // 自动刷新页面
    setTimeout(() => {
      location.reload()
    }, 2000)

  } catch (error) {
    console.error('❌ 生成数据失败:', error)
    alert(`生成数据失败: ${error.message}`)
  }
})()
