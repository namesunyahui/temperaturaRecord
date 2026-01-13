<!-- 临时页面：用于生成和调试数据 -->
<template>
  <view class="debug-page">
    <view class="header">
      <text class="title">🔧 数据调试工具</text>
    </view>

    <view class="section">
      <text class="section-title">当前数据状态</text>
      <view class="info-card">
        <text class="info-item">总记录数: {{ recordCount }}</text>
        <text class="info-item">存储键: {{ storageKey }}</text>
      </view>
    </view>

    <view class="section">
      <text class="section-title">生成模拟数据</text>
      <view class="info-text">
        <text>• 时间范围: 最近61天</text>
        <text>• 每日记录: 早上9点 + 晚上8点</text>
        <text>• 总记录数: 122条</text>
      </view>
      <button class="btn btn-primary" @click="generateData">生成数据</button>
    </view>

    <view class="section">
      <text class="section-title">数据操作</text>
      <button class="btn btn-secondary" @click="viewData">查看所有数据</button>
      <button class="btn btn-danger" @click="clearData">清空所有数据</button>
    </view>

    <view class="section" v-if="showPreview">
      <text class="section-title">数据预览 (前10条)</text>
      <scroll-view class="preview-list" scroll-y>
        <view class="preview-item" v-for="(item, index) in previewData" :key="index">
          <text class="preview-text">{{ item.date }} {{ item.time}} - {{ item.temperature }}℃</text>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getTemperatureRecords } from '@/utils/storage.js'

const recordCount = ref(0)
const storageKey = ref('temperature_records')
const showPreview = ref(false)
const previewData = ref([])

onMounted(() => {
  checkData()
})

function checkData() {
  try {
    const data = uni.getStorageSync('temperature_records')
    recordCount.value = data ? data.length : 0
    console.log('当前数据:', data)
  } catch (e) {
    console.error('读取数据失败:', e)
  }
}

function generateRandomTemp() {
  const rand = Math.random()
  if (rand < 0.6) return (36.1 + Math.random() * 1.2).toFixed(1)
  else if (rand < 0.75) return (35.5 + Math.random() * 0.4).toFixed(1)
  else if (rand < 0.88) return (37.4 + Math.random() * 0.6).toFixed(1)
  else if (rand < 0.96) return (38.1 + Math.random() * 0.9).toFixed(1)
  else return (39.1 + Math.random() * 0.4).toFixed(1)
}

function generateData() {
  uni.showModal({
    title: '确认操作',
    content: '将生成122条模拟数据（最近61天，每天2次），是否继续？',
    success: (res) => {
      if (res.confirm) {
        try {
          const records = []
          const today = new Date()

          for (let i = 60; i >= 0; i--) {
            const date = new Date(today)
            date.setDate(date.getDate() - i)

            const year = date.getFullYear()
            const month = String(date.getMonth() + 1).padStart(2, '0')
            const day = String(date.getDate()).padStart(2, '0')
            const dateStr = `${year}-${month}-${day}`

            // 早上9点
            records.push({
              id: Date.now() - i * 2000,
              temperature: generateRandomTemp(),
              date: dateStr,
              time: '09:00',
              remark: '',
              createTime: new Date(`${dateStr} 09:00:00`).toISOString()
            })

            // 晚上8点
            records.push({
              id: Date.now() - i * 2000 + 1,
              temperature: generateRandomTemp(),
              date: dateStr,
              time: '20:00',
              remark: '',
              createTime: new Date(`${dateStr} 20:00:00`).toISOString()
            })
          }

          // 获取现有数据
          const existingData = uni.getStorageSync('temperature_records') || []
          const combinedData = [...existingData, ...records]

          // 保存到 uni 存储
          uni.setStorageSync('temperature_records', combinedData)

          uni.showToast({
            title: `成功生成 ${records.length} 条数据`,
            icon: 'success',
            duration: 2000
          })

          // 更新计数
          recordCount.value = combinedData.length

          console.log('✅ 数据生成成功:', combinedData.length, '条')

          setTimeout(() => {
            uni.navigateBack()
          }, 2000)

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

function viewData() {
  try {
    const data = uni.getStorageSync('temperature_records') || []
    previewData.value = data.slice(0, 10)
    showPreview.value = true

    console.log('所有数据:', data)
    uni.showToast({
      title: `共 ${data.length} 条记录`,
      icon: 'none'
    })
  } catch (e) {
    console.error('读取数据失败:', e)
    uni.showToast({
      title: '读取失败',
      icon: 'none'
    })
  }
}

function clearData() {
  uni.showModal({
    title: '警告',
    content: '确定要清空所有数据吗？此操作不可恢复！',
    confirmColor: '#f44336',
    success: (res) => {
      if (res.confirm) {
        uni.removeStorageSync('temperature_records')
        recordCount.value = 0
        showPreview.value = false
        uni.showToast({
          title: '已清空所有数据',
          icon: 'success'
        })
      }
    }
  })
}
</script>

<style scoped>
.debug-page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 20rpx;
}

.header {
  background: #fff;
  padding: 30rpx;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
  text-align: center;
}

.title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

.section {
  background: #fff;
  padding: 30rpx;
  border-radius: 16rpx;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
  display: block;
}

.info-card {
  background: #f5f5f5;
  padding: 20rpx;
  border-radius: 8rpx;
}

.info-item {
  font-size: 28rpx;
  color: #666;
  display: block;
  margin-bottom: 10rpx;
}

.info-item:last-child {
  margin-bottom: 0;
}

.info-text {
  font-size: 26rpx;
  color: #666;
  line-height: 2;
  display: block;
  margin-bottom: 20rpx;
}

.btn {
  width: 100%;
  height: 88rpx;
  border-radius: 8rpx;
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 20rpx;
  border: none;
}

.btn:last-child {
  margin-bottom: 0;
}

.btn-primary {
  background: #07c160;
  color: #fff;
}

.btn-secondary {
  background: #2196f3;
  color: #fff;
}

.btn-danger {
  background: #f44336;
  color: #fff;
}

.preview-list {
  max-height: 600rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  padding: 20rpx;
}

.preview-item {
  background: #fff;
  padding: 20rpx;
  border-radius: 8rpx;
  margin-bottom: 10rpx;
}

.preview-item:last-child {
  margin-bottom: 0;
}

.preview-text {
  font-size: 26rpx;
  color: #333;
}
</style>
