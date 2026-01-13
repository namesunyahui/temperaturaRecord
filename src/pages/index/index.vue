<template>
  <view class="container">
    <view class="card">
      <view class="header">
        <text class="title">体温登记</text>
      </view>

      <!-- 体温输入 -->
      <view class="form-item">
        <text class="label">体温（℃）</text>
        <input
          class="input"
          type="digit"
          v-model="temperature"
          placeholder="请输入体温"
          :maxlength="5"
        />
      </view>

      <!-- 测量时间 -->
      <view class="form-item">
        <text class="label">测量时间</text>
        <picker
          mode="time"
          :value="measureTime"
          @change="onTimeChange"
        >
          <view class="picker">
            {{ measureTime || '请选择时间' }}
          </view>
        </picker>
      </view>

      <!-- 测量日期 -->
      <view class="form-item">
        <text class="label">测量日期</text>
        <picker
          mode="date"
          :value="measureDate"
          :end="currentDate"
          @change="onDateChange"
        >
          <view class="picker">
            {{ measureDate || '请选择日期' }}
          </view>
        </picker>
      </view>

      <!-- 备注 -->
      <view class="form-item">
        <text class="label">备注（可选）</text>
        <textarea
          class="textarea"
          v-model="remark"
          placeholder="请输入备注信息"
          :maxlength="100"
        />
      </view>

      <!-- 提交按钮 -->
      <button class="btn-primary" @click="handleSubmit">保存记录</button>

      <!-- 批量生成数据按钮（测试用） - 已隐藏 -->
      <!-- <button class="btn-debug" @click="generateMockData">🔧 批量生成测试数据</button> -->

      <!-- 快捷输入 -->
      <view class="quick-input">
        <text class="quick-label">快捷输入：</text>
        <view
          v-for="temp in quickTemps"
          :key="temp"
          class="quick-tag"
          @click="setTemperature(temp)"
        >
          {{ temp }}℃
        </view>
      </view>
    </view>

    <!-- 最近记录 -->
    <view class="card" v-if="recentRecords.length > 0">
      <view class="section-title">最近记录</view>
      <view class="record-list">
        <view
          v-for="record in recentRecords"
          :key="record.id"
          class="record-item"
        >
          <view class="record-main">
            <text class="record-temp">{{ record.temperature }}℃</text>
            <text class="record-date">{{ record.date }} {{ record.time }}</text>
          </view>
          <view
            :class="['record-status', getStatusClass(record.temperature)]"
          >
            {{ getStatusText(record.temperature) }}
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getTemperatureRecords, addTemperatureRecord } from '@/utils/storage.js'

// 表单数据
const temperature = ref('')
const measureTime = ref('')
const measureDate = ref('')
const remark = ref('')
const currentDate = ref('')

// 快捷体温选项
const quickTemps = [36.5, 36.6, 36.7, 37.0, 37.3, 37.5]

// 最近记录
const recentRecords = ref([])

// 获取当前日期时间
onMounted(() => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hour = String(now.getHours()).padStart(2, '0')
  const minute = String(now.getMinutes()).padStart(2, '0')

  currentDate.value = `${year}-${month}-${day}`
  measureDate.value = currentDate.value
  measureTime.value = `${hour}:${minute}`

  // 加载最近记录
  loadRecentRecords()
})

// 加载最近3条记录
function loadRecentRecords() {
  const records = getTemperatureRecords()
  recentRecords.value = records.slice(0, 3)
}

// 时间选择
function onTimeChange(e) {
  measureTime.value = e.detail.value
}

// 日期选择
function onDateChange(e) {
  measureDate.value = e.detail.value
}

// 设置快捷体温
function setTemperature(temp) {
  temperature.value = temp.toString()
}

// 获取状态文本
function getStatusText(temp) {
  const num = parseFloat(temp)
  if (num < 36) return '偏低'
  if (num <= 37.3) return '正常'
  if (num <= 38) return '低热'
  if (num <= 39) return '中热'
  return '高热'
}

// 获取状态样式类
function getStatusClass(temp) {
  const num = parseFloat(temp)
  if (num < 36) return 'status-low'
  if (num <= 37.3) return 'status-normal'
  if (num <= 38) return 'status-low-fever'
  if (num <= 39) return 'status-medium-fever'
  return 'status-high-fever'
}

// 提交表单
function handleSubmit() {
  // 验证体温
  if (!temperature.value) {
    uni.showToast({
      title: '请输入体温',
      icon: 'none'
    })
    return
  }

  const tempNum = parseFloat(temperature.value)
  if (isNaN(tempNum) || tempNum < 30 || tempNum > 45) {
    uni.showToast({
      title: '请输入有效的体温（30-45℃）',
      icon: 'none'
    })
    return
  }

  // 验证日期和时间
  if (!measureDate.value || !measureTime.value) {
    uni.showToast({
      title: '请选择测量日期和时间',
      icon: 'none'
    })
    return
  }

  // 保存记录
  const success = addTemperatureRecord({
    temperature: temperature.value,
    date: measureDate.value,
    time: measureTime.value,
    remark: remark.value
  })

  if (success) {
    uni.showToast({
      title: '保存成功',
      icon: 'success'
    })

    // 清空表单
    temperature.value = ''
    remark.value = ''

    // 重置为当前时间
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    const hour = String(now.getHours()).padStart(2, '0')
    const minute = String(now.getMinutes()).padStart(2, '0')

    measureDate.value = `${year}-${month}-${day}`
    measureTime.value = `${hour}:${minute}`

    // 刷新最近记录
    loadRecentRecords()
  }
}

/*
// 批量生成模拟数据 - 已隐藏
function generateMockData() {
  uni.showModal({
    title: '生成测试数据',
    content: '将生成最近61天的模拟数据（每天2次，共122条），是否继续？',
    success: (res) => {
      if (res.confirm) {
        try {
          const records = []
          const today = new Date()

          // 生成随机体温
          function generateRandomTemp() {
            const rand = Math.random()
            if (rand < 0.6) return (36.1 + Math.random() * 1.2).toFixed(1)
            else if (rand < 0.75) return (35.5 + Math.random() * 0.4).toFixed(1)
            else if (rand < 0.88) return (37.4 + Math.random() * 0.6).toFixed(1)
            else if (rand < 0.96) return (38.1 + Math.random() * 0.9).toFixed(1)
            else return (39.1 + Math.random() * 0.4).toFixed(1)
          }

          // 从60天前开始
          for (let i = 60; i >= 0; i--) {
            const date = new Date(today)
            date.setDate(date.getDate() - i)

            const year = date.getFullYear()
            const month = String(date.getMonth() + 1).padStart(2, '0')
            const day = String(date.getDate()).padStart(2, '0')
            const dateStr = `${year}-${month}-${day}`

            // 早上9点记录
            records.push({
              id: Date.now() - i * 2000,
              temperature: generateRandomTemp(),
              date: dateStr,
              time: '09:00',
              remark: '',
              createTime: new Date(`${dateStr} 09:00:00`).toISOString()
            })

            // 晚上8点记录
            records.push({
              id: Date.now() - i * 2000 + 1,
              temperature: generateRandomTemp(),
              date: dateStr,
              time: '20:00',
              remark: '',
              createTime: new Date(`${dateStr} 20:00:00`).toISOString()
            })
          }

          // 获取现有数据并合并
          const existingData = uni.getStorageSync('temperature_records') || []
          const allData = [...existingData, ...records]

          // 保存到本地存储
          uni.setStorageSync('temperature_records', allData)

          // 刷新最近记录
          loadRecentRecords()

          uni.showToast({
            title: `成功生成 ${records.length} 条数据！`,
            icon: 'success',
            duration: 2000
          })

          console.log(`✅ 成功生成 ${records.length} 条模拟数据，总计 ${allData.length} 条`)
        } catch (error) {
          console.error('❌ 生成数据失败:', error)
          uni.showToast({
            title: '生成失败: ' + error.message,
            icon: 'none',
            duration: 3000
          })
        }
      }
    }
  })
}
*/
</script>

<style scoped lang="scss">
.container {
  padding: 20rpx;
}

.header {
  margin-bottom: 40rpx;
  text-align: center;

  .title {
    font-size: 40rpx;
    font-weight: bold;
    color: #333;
  }
}

.form-item {
  margin-bottom: 30rpx;

  .label {
    display: block;
    font-size: 28rpx;
    color: #666;
    margin-bottom: 16rpx;
  }

  .input {
    width: 100%;
    height: 88rpx;
    padding: 0 24rpx;
    background: #f5f5f5;
    border-radius: 8rpx;
    font-size: 32rpx;
  }

  .picker {
    height: 88rpx;
    line-height: 88rpx;
    padding: 0 24rpx;
    background: #f5f5f5;
    border-radius: 8rpx;
    font-size: 32rpx;
    color: #333;
  }

  .textarea {
    width: 100%;
    min-height: 160rpx;
    padding: 20rpx 24rpx;
    background: #f5f5f5;
    border-radius: 8rpx;
    font-size: 28rpx;
    box-sizing: border-box;
  }
}

button {
  padding: 0;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;

  &.btn-primary {
    width: 100%;
    height: 88rpx;
    background: #07c160;
    color: #fff;
    font-size: 32rpx;
    font-weight: bold;
    border-radius: 8rpx;
    margin-bottom: 20rpx;

    &::after {
      border: none;
    }
  }

  /*
  &.btn-debug {
    width: 100%;
    height: 88rpx;
    background: #ff9800;
    color: #fff;
    font-size: 28rpx;
    font-weight: bold;
    border-radius: 8rpx;
    margin-bottom: 30rpx;
  }
  */
}

.quick-input {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  margin-top: 40rpx;
  padding-top: 30rpx;
  border-top: 1rpx solid #eee;

  .quick-label {
    font-size: 28rpx;
    color: #666;
    margin-right: 20rpx;
  }

  .quick-tag {
    padding: 12rpx 24rpx;
    background: #f0f0f0;
    border-radius: 8rpx;
    font-size: 28rpx;
    color: #333;
    margin-right: 16rpx;
    margin-bottom: 16rpx;
  }
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.record-list {
  .record-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx 0;
    border-bottom: 1rpx solid #f0f0f0;

    &:last-child {
      border-bottom: none;
    }

    .record-main {
      flex: 1;

      .record-temp {
        display: block;
        font-size: 36rpx;
        font-weight: bold;
        color: #333;
        margin-bottom: 8rpx;
      }

      .record-date {
        font-size: 24rpx;
        color: #999;
      }
    }

    .record-status {
      padding: 8rpx 20rpx;
      border-radius: 8rpx;
      font-size: 24rpx;
      font-weight: bold;
      line-height: 1.4;
      display: inline-block;

      &.status-normal {
        background: #e8f5e9;
        color: #4caf50;
      }

      &.status-low {
        background: #e3f2fd;
        color: #2196f3;
      }

      &.status-low-fever {
        background: #fff3e0;
        color: #ff9800;
      }

      &.status-medium-fever {
        background: #ffebee;
        color: #f44336;
      }

      &.status-high-fever {
        background: #ffebee;
        color: #d32f2f;
      }
    }
  }
}
</style>
