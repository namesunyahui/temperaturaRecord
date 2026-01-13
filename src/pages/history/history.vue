<template>
  <view class="page">
    <!-- 筛选栏 -->
    <view class="filter-bar">
      <!-- 第一行：日期范围 -->
      <view class="filter-row filter-row-top">
        <view class="filter-item filter-date-range">
          <picker
            mode="date"
            :value="startDate"
            :end="endDate || currentDate"
            @change="onStartDateChange"
          >
            <view class="filter-btn">
              <text>{{ startDate || '开始日期' }}</text>
            </view>
          </picker>
          <text class="date-separator">至</text>
          <picker
            mode="date"
            :value="endDate"
            :end="currentDate"
            @change="onEndDateChange"
          >
            <view class="filter-btn">
              <text>{{ endDate || '结束日期' }}</text>
            </view>
          </picker>
        </view>
      </view>

      <!-- 第二行：状态和时间段筛选 -->
      <view class="filter-row filter-row-bottom">
        <view class="filter-item">
          <picker mode="selector" :range="statusOptions" :value="statusIndex" @change="onStatusChange">
            <view class="filter-btn">
              <text>{{ statusOptions[statusIndex] }}</text>
            </view>
          </picker>
        </view>
        <view class="filter-item">
          <picker mode="selector" :range="timePeriodOptions" :value="timePeriodIndex" @change="onTimePeriodChange">
            <view class="filter-btn">
              <text>{{ timePeriodOptions[timePeriodIndex] }}</text>
            </view>
          </picker>
        </view>
      </view>
    </view>

    <!-- 记录列表容器 -->
    <view class="container">
      <view class="record-list" v-if="filteredList.length > 0">
        <view
          v-for="record in filteredList"
          :key="record.id"
          :class="['record-card', getTimePeriodClass(record.time)]"
          @longpress="onDelete(record)"
        >
          <view class="record-header">
            <view class="record-temp">
              <text class="temp-value">{{ record.temperature }}</text>
              <text class="temp-unit">℃</text>
            </view>
            <view class="header-right">
              <view :class="['time-badge', getTimePeriodClass(record.time)]">
                {{ getTimePeriodText(record.time) }}
              </view>
              <view :class="['status-badge', getStatusClass(record.temperature)]">
                {{ getStatusText(record.temperature) }}
              </view>
            </view>
          </view>

          <view class="record-info">
            <view class="info-row">
              <text class="info-label">测量时间</text>
              <text class="info-value">{{ record.date }} {{ record.time }}</text>
            </view>
            <view class="info-row" v-if="record.remark">
              <text class="info-label">备注</text>
              <text class="info-value">{{ record.remark }}</text>
            </view>
          </view>

          <view class="record-footer">
            <text class="delete-tip">长按删除</text>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view class="empty-state" v-else>
        <text class="empty-icon">📋</text>
        <text class="empty-text">暂无记录</text>
        <text class="empty-hint">快去登记第一条体温记录吧</text>
      </view>
    </view>

    <!-- 统计信息 -->
    <view class="statistics-bar" v-if="filteredList.length > 0">
      <view class="stat-item">
        <text class="stat-value">{{ filteredList.length }}</text>
        <text class="stat-label">记录数</text>
      </view>
      <view class="stat-item">
        <text class="stat-value">{{ avgTemp }}</text>
        <text class="stat-label">平均体温</text>
      </view>
      <view class="stat-item">
        <text class="stat-value" :class="getTempClass(maxTemp)">{{ maxTemp }}</text>
        <text class="stat-label">最高</text>
      </view>
      <view class="stat-item">
        <text class="stat-value" :class="getTempClass(minTemp)">{{ minTemp }}</text>
        <text class="stat-label">最低</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getTemperatureRecords, deleteTemperatureRecord } from '@/utils/storage.js'

// 筛选条件
const startDate = ref('')
const endDate = ref('')
const currentDate = ref('')

// 状态筛选
const statusOptions = ['全部状态', '偏低', '正常', '低热', '中热', '高热']
const statusIndex = ref(0)

// 时间段筛选
const timePeriodOptions = ['全天', '白天', '晚上']
const timePeriodIndex = ref(0)

// 记录列表
const records = ref([])

onMounted(() => {
  initCurrentDate()
  loadRecords()
})

// 使用简单的 onShow，添加延时避免冲突
onShow(() => {
  setTimeout(() => {
    loadRecords()
  }, 50)
})

// 初始化当前日期
function initCurrentDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  currentDate.value = `${year}-${month}-${day}`

  // 默认设置结束日期为今天，开始日期为30天前
  endDate.value = currentDate.value
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  const startYear = thirtyDaysAgo.getFullYear()
  const startMonth = String(thirtyDaysAgo.getMonth() + 1).padStart(2, '0')
  const startDay = String(thirtyDaysAgo.getDate()).padStart(2, '0')
  startDate.value = `${startYear}-${startMonth}-${startDay}`
}

// 加载记录
function loadRecords() {
  records.value = getTemperatureRecords()
}

// 开始日期筛选
function onStartDateChange(e) {
  startDate.value = e.detail.value
}

// 结束日期筛选
function onEndDateChange(e) {
  endDate.value = e.detail.value
}

// 状态筛选
function onStatusChange(e) {
  statusIndex.value = e.detail.value
}

// 时间段筛选
function onTimePeriodChange(e) {
  timePeriodIndex.value = e.detail.value
}

// 判断是否为白天时间
function isDayTime(time) {
  const [hour] = time.split(':').map(Number)
  return hour >= 6 && hour < 18
}

// 筛选后的列表
const filteredList = computed(() => {
  let list = records.value

  // 按日期范围筛选
  if (startDate.value) {
    list = list.filter(item => item.date >= startDate.value)
  }
  if (endDate.value) {
    list = list.filter(item => item.date <= endDate.value)
  }

  // 按状态筛选
  if (statusIndex.value > 0) {
    const statusText = statusOptions[statusIndex.value]
    list = list.filter(item => getStatusText(item.temperature) === statusText)
  }

  // 按时间段筛选
  if (timePeriodIndex.value > 0) {
    const periodText = timePeriodOptions[timePeriodIndex.value]
    list = list.filter(item => {
      const [hour] = item.time.split(':').map(Number)
      if (periodText === '白天') {
        return hour >= 6 && hour < 18
      } else if (periodText === '晚上') {
        return hour < 6 || hour >= 18
      }
      return true
    })
  }

  return list
})

// 获取时间段文本（白天：6:00-18:00，晚上：18:00-6:00）
function getTimePeriodText(time) {
  const [hour] = time.split(':').map(Number)
  if (hour >= 6 && hour < 18) {
    return '☀️ 白天'
  }
  return '🌙 晚上'
}

// 获取时间段样式类
function getTimePeriodClass(time) {
  const [hour] = time.split(':').map(Number)
  if (hour >= 6 && hour < 18) {
    return 'period-day'
  }
  return 'period-night'
}

// 平均体温
const avgTemp = computed(() => {
  if (filteredList.value.length === 0) return '--'
  const total = filteredList.value.reduce((sum, item) => sum + parseFloat(item.temperature), 0)
  return (total / filteredList.value.length).toFixed(1)
})

// 最高体温
const maxTemp = computed(() => {
  if (filteredList.value.length === 0) return '--'
  return Math.max(...filteredList.value.map(item => parseFloat(item.temperature))).toFixed(1)
})

// 最低体温
const minTemp = computed(() => {
  if (filteredList.value.length === 0) return '--'
  return Math.min(...filteredList.value.map(item => parseFloat(item.temperature))).toFixed(1)
})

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

// 获取体温颜色类
function getTempClass(temp) {
  if (temp === '--') return ''
  const num = parseFloat(temp)
  if (num < 36) return 'text-blue'
  if (num <= 37.3) return 'text-green'
  return 'text-red'
}

// 删除记录
function onDelete(record) {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除 ${record.date} ${record.time} 的记录吗？`,
    success: (res) => {
      if (res.confirm) {
        const success = deleteTemperatureRecord(record.id)
        if (success) {
          uni.showToast({
            title: '删除成功',
            icon: 'success'
          })
          loadRecords()
        }
      }
    }
  })
}
</script>

<style scoped>
.page {
  width: 100%;
  min-height: 100vh;
  background: #f5f5f5;
}

.filter-bar {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  padding: 20rpx 20rpx 0 20rpx;
  background: #f5f5f5;
}

.filter-bar .filter-row {
  display: flex;
  gap: 20rpx;
  width: 100%;
}

.filter-bar .filter-item {
  flex: 1;
}

.filter-bar .filter-item.filter-date-range {
  display: flex;
  align-items: center;
  gap: 10rpx;
  width: 100%;
}

.filter-bar .filter-item.filter-date-range picker {
  flex: 1;
  display: block;
}

.filter-bar .filter-item.filter-date-range .filter-btn {
  width: 100%;
  height: 70rpx;
  padding: 0 16rpx;
  background: #fff;
  border-radius: 8rpx;
  font-size: 24rpx;
  color: #333;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.filter-bar .filter-item.filter-date-range .date-separator {
  font-size: 24rpx;
  color: #999;
}

/* 第二行筛选栏样式 */
.filter-bar .filter-row-bottom .filter-item {
  flex: 1;
}

.filter-bar .filter-row-bottom .filter-item picker {
  width: 100%;
}

.filter-bar .filter-row-bottom .filter-item .filter-btn {
  width: 100%;
  height: 70rpx;
  padding: 0 16rpx;
  background: #fff;
  border-radius: 8rpx;
  font-size: 24rpx;
  color: #333;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.record-list {
  width: 100%;
}

.record-list .record-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
  border-left: 6rpx solid transparent;
  transition: all 0.3s;
}

/* 白天记录 */
.record-list .record-card.period-day {
  border-left-color: #ffb74d;
  background: linear-gradient(to right, #fff9e6 0%, #fff 50rpx);
}

/* 晚上记录 */
.record-list .record-card.period-night {
  border-left-color: #7e57c2;
  background: linear-gradient(to right, #ede7f6 0%, #fff 50rpx);
}

.record-list .record-card .record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.record-list .record-card .record-header .record-temp {
  display: flex;
  align-items: baseline;
}

.record-list .record-card .record-header .record-temp .temp-value {
  font-size: 56rpx;
  font-weight: bold;
  color: #333;
}

.record-list .record-card .record-header .record-temp .temp-unit {
  font-size: 28rpx;
  color: #999;
  margin-left: 8rpx;
}

.record-list .record-card .record-header .header-right {
  display: flex;
  gap: 12rpx;
  align-items: center;
}

.record-list .record-card .record-header .time-badge {
  padding: 6rpx 16rpx;
  border-radius: 20rpx;
  font-size: 22rpx;
  font-weight: bold;
}

.record-list .record-card .record-header .time-badge.period-day {
  background: #fff3e0;
  color: #f57c00;
}

.record-list .record-card .record-header .time-badge.period-night {
  background: #e1bee7;
  color: #7b1fa2;
}

.record-list .record-card .record-header .status-badge {
  padding: 8rpx 24rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
  font-weight: bold;
}

.record-list .record-card .record-header .status-badge.status-normal {
  background: #e8f5e9;
  color: #4caf50;
}

.record-list .record-card .record-header .status-badge.status-low {
  background: #e3f2fd;
  color: #2196f3;
}

.record-list .record-card .record-header .status-badge.status-low-fever {
  background: #fff3e0;
  color: #ff9800;
}

.record-list .record-card .record-header .status-badge.status-medium-fever {
  background: #ffebee;
  color: #f44336;
}

.record-list .record-card .record-header .status-badge.status-high-fever {
  background: #ffebee;
  color: #d32f2f;
}

.record-list .record-card .record-info {
  width: 100%;
}

.record-list .record-card .record-info .info-row {
  display: flex;
  margin-bottom: 12rpx;
}

.record-list .record-card .record-info .info-row:last-child {
  margin-bottom: 0;
}

.record-list .record-card .record-info .info-row .info-label {
  width: 120rpx;
  font-size: 26rpx;
  color: #999;
}

.record-list .record-card .record-info .info-row .info-value {
  flex: 1;
  font-size: 26rpx;
  color: #333;
}

.record-list .record-card .record-footer {
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid #f0f0f0;
  text-align: right;
}

.record-list .record-card .record-footer .delete-tip {
  font-size: 22rpx;
  color: #ccc;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;
}

.empty-state .empty-icon {
  font-size: 120rpx;
  margin-bottom: 20rpx;
}

.empty-state .empty-text {
  font-size: 32rpx;
  color: #333;
  margin-bottom: 16rpx;
}

.empty-state .empty-hint {
  font-size: 26rpx;
  color: #999;
}

.statistics-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  background: #fff;
  padding: 24rpx 20rpx;
  box-shadow: 0 -2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.statistics-bar .stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.statistics-bar .stat-item .stat-value {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
}

.statistics-bar .stat-item .stat-value.text-green {
  color: #4caf50;
}

.statistics-bar .stat-item .stat-value.text-blue {
  color: #2196f3;
}

.statistics-bar .stat-item .stat-value.text-red {
  color: #f44336;
}

.statistics-bar .stat-item .stat-label {
  font-size: 22rpx;
  color: #999;
}
</style>
