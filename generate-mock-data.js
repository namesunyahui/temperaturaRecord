/**
 * 生成模拟体温数据脚本
 * 在浏览器控制台或微信开发者工具控制台运行此脚本
 */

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

// 生成最近两个月的模拟数据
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

    // 随机备注（30%概率有备注）
    const remarks = [
      '感觉良好',
      '有点头晕',
      '正常测量',
      '运动后测量',
      '刚睡醒',
      '感觉有点发热',
      '服药后',
      '',
      '',
      ''
    ]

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

// 保存到本地存储
function saveMockData() {
  // 获取现有数据
  uni.getStorage({
    key: 'temperature_records',
    success: (res) => {
      const existingData = res.data || []
      console.log('现有数据条数:', existingData.length)

      uni.showModal({
        title: '确认操作',
        content: `现有 ${existingData.length} 条记录，是否要追加61天的模拟数据（122条）？`,
        success: (modalRes) => {
          if (modalRes.confirm) {
            const mockData = generateMockData()
            const combinedData = [...existingData, ...mockData]

            uni.setStorage({
              key: 'temperature_records',
              data: combinedData,
              success: () => {
                uni.showToast({
                  title: `成功生成 ${mockData.length} 条数据`,
                  icon: 'success',
                  duration: 2000
                })
                console.log('数据生成成功！总记录数:', combinedData.length)

                // 刷新页面
                setTimeout(() => {
                  location.reload()
                }, 1500)
              }
            })
          }
        }
      })
    },
    fail: () => {
      // 没有现有数据，直接创建
      const mockData = generateMockData()

      uni.setStorage({
        key: 'temperature_records',
        data: mockData,
        success: () => {
          uni.showToast({
            title: `成功生成 ${mockData.length} 条数据`,
            icon: 'success',
            duration: 2000
          })
          console.log('数据生成成功！总记录数:', mockData.length)

          // 刷新页面
          setTimeout(() => {
            location.reload()
          }, 1500)
        }
      })
    }
  })
}

// 执行生成
saveMockData()
