<template>
  <view class="container">
    <!-- 概览卡片 -->
    <view class="overview-card">
      <view class="overview-item">
        <text class="overview-value">{{ totalRecords }}</text>
        <text class="overview-label">总记录数</text>
      </view>
      <view class="overview-divider"></view>
      <view class="overview-item">
        <text class="overview-value" :class="getTempClass(avgTemp)">{{ avgTemp }}℃</text>
        <text class="overview-label">平均体温</text>
      </view>
      <view class="overview-divider"></view>
      <view class="overview-item">
        <text class="overview-value text-red">{{ maxTemp }}℃</text>
        <text class="overview-label">最高体温</text>
      </view>
      <view class="overview-divider"></view>
      <view class="overview-item">
        <text class="overview-value text-blue">{{ minTemp }}℃</text>
        <text class="overview-label">最低体温</text>
      </view>
    </view>

    <!-- 时间范围选择 -->
    <view class="range-selector">
      <view
        v-for="(item, index) in rangeOptions"
        :key="index"
        :class="['range-item', { active: rangeIndex === index }]"
        @click="selectRange(index)"
      >
        {{ item.label }}
      </view>
      <!-- 自定义月份范围 -->
      <picker
        mode="date"
        fields="month"
        :value="customStartMonth"
        :end="currentMonth"
        @change="onCustomMonthChange"
      >
        <view class="range-item" :class="{ active: isCustomRangeActive }">
          {{ customRangeLabel }}
        </view>
      </picker>
    </view>

    <!-- 白天/夜晚对比卡片 -->
    <view class="card day-night-card">
      <view class="card-title">白天/夜晚对比</view>
      <view class="day-night-container">
        <!-- 白天统计 -->
        <view class="day-night-block day-block">
          <view class="day-night-header">
            <text class="day-night-icon">☀️</text>
            <text class="day-night-label">白天 (6:00-18:00)</text>
          </view>
          <view class="day-night-stats">
            <view class="stat-row">
              <text class="stat-mini-label">记录数</text>
              <text class="stat-mini-value">{{ dayStats.count }}次</text>
            </view>
            <view class="stat-row">
              <text class="stat-mini-label">平均体温</text>
              <text class="stat-mini-value" :class="getTempClass(dayStats.avg)">{{ dayStats.avg }}℃</text>
            </view>
            <view class="stat-row">
              <text class="stat-mini-label">最高体温</text>
              <text class="stat-mini-value" :class="getTempClass(dayStats.max)">{{ dayStats.max }}℃</text>
            </view>
            <view class="stat-row">
              <text class="stat-mini-label">最低体温</text>
              <text class="stat-mini-value" :class="getTempClass(dayStats.min)">{{ dayStats.min }}℃</text>
            </view>
          </view>
        </view>

        <!-- 分隔线 -->
        <view class="day-night-divider"></view>

        <!-- 夜晚统计 -->
        <view class="day-night-block night-block">
          <view class="day-night-header">
            <text class="day-night-icon">🌙</text>
            <text class="day-night-label">夜晚 (18:00-6:00)</text>
          </view>
          <view class="day-night-stats">
            <view class="stat-row">
              <text class="stat-mini-label">记录数</text>
              <text class="stat-mini-value">{{ nightStats.count }}次</text>
            </view>
            <view class="stat-row">
              <text class="stat-mini-label">平均体温</text>
              <text class="stat-mini-value" :class="getTempClass(nightStats.avg)">{{ nightStats.avg }}℃</text>
            </view>
            <view class="stat-row">
              <text class="stat-mini-label">最高体温</text>
              <text class="stat-mini-value" :class="getTempClass(nightStats.max)">{{ nightStats.max }}℃</text>
            </view>
            <view class="stat-row">
              <text class="stat-mini-label">最低体温</text>
              <text class="stat-mini-value" :class="getTempClass(nightStats.min)">{{ nightStats.min }}℃</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 体温趋势折线图 -->
    <view class="card chart-card">
      <view class="card-title">体温趋势</view>
      <view class="trend-chart" v-if="lineChartData.length > 0">
        <!-- 图表区域 -->
        <view class="trend-chart-area">
          <!-- Y轴刻度 -->
          <view class="trend-y-axis">
            <text class="trend-y-label">40℃</text>
            <text class="trend-y-label">39℃</text>
            <text class="trend-y-label">38℃</text>
            <text class="trend-y-label">37℃</text>
            <text class="trend-y-label">36℃</text>
            <text class="trend-y-label">35℃</text>
          </view>

          <!-- 可滚动的图表内容区域 -->
          <scroll-view
            class="trend-scroll-container"
            scroll-x="true"
            :show-scrollbar="true"
            scroll-with-animation
          >
            <view class="trend-content" :style="{ width: chartContentWidth + 'rpx' }">
              <!-- 背景网格线 -->
              <view class="trend-grid">
                <view class="grid-line" v-for="i in 5" :key="'grid-' + i" :style="{ bottom: ((i - 1) * 20) + '%' }"></view>
              </view>

              <!-- SVG 折线 -->
              <svg class="trend-svg" :viewBox="`0 0 ${chartContentWidth / 2} 300`" preserveAspectRatio="none">
                <polyline
                  :points="getPolylinePoints()"
                  fill="none"
                  stroke="#07c160"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>

              <!-- 数据点 -->
              <view class="trend-points">
                <view
                  v-for="(point, index) in lineChartData"
                  :key="'point-' + index"
                  class="trend-point-item"
                  :style="{ left: point.percent + '%' }"
                >
                  <!-- 温度值（在数据点上方） -->
                  <view class="trend-temp-value" :style="{ bottom: point.yPercent + '%', color: getPointColor(point.value) }">
                    {{ point.value }}℃
                  </view>
                  <!-- 数据点 -->
                  <view class="trend-dot" :style="{ bottom: point.yPercent + '%', background: getPointColor(point.value) }"></view>
                  <!-- 垂线到X轴 -->
                  <view class="trend-vertical-line" :style="{ height: point.yPercent + '%' }"></view>
                </view>
              </view>

              <!-- X轴时间标签 -->
              <view class="trend-x-labels">
                <view
                  v-for="(point, index) in lineChartData"
                  :key="'label-' + index"
                  class="trend-x-label"
                  :style="{ left: point.percent + '%' }"
                >
                  <text>{{ point.label }}</text>
                </view>
              </view>

              <!-- 滚动条提示 -->
              <view class="scroll-hint" v-if="needScroll">
                <text class="scroll-hint-text">← 左右滑动查看更多 →</text>
              </view>
            </view>
          </scroll-view>
        </view>
      </view>
      <view class="empty-chart" v-else>
        <text>暂无数据</text>
      </view>
    </view>

    <!-- 状态分布 -->
    <view class="card distribution-card">
      <view class="card-title">状态分布</view>
      <view class="distribution-list">
        <view class="distribution-item">
          <view class="dist-header">
            <view class="dist-info">
              <view class="dist-dot status-normal"></view>
              <text class="dist-label">正常</text>
            </view>
            <text class="dist-count">{{ statusCount.normal }}次</text>
          </view>
          <view class="dist-bar">
            <view
              class="dist-progress status-normal"
              :style="{ width: getStatusPercent('normal') + '%' }"
            ></view>
          </view>
        </view>

        <view class="distribution-item">
          <view class="dist-header">
            <view class="dist-info">
              <view class="dist-dot status-low"></view>
              <text class="dist-label">偏低</text>
            </view>
            <text class="dist-count">{{ statusCount.low }}次</text>
          </view>
          <view class="dist-bar">
            <view
              class="dist-progress status-low"
              :style="{ width: getStatusPercent('low') + '%' }"
            ></view>
          </view>
        </view>

        <view class="distribution-item">
          <view class="dist-header">
            <view class="dist-info">
              <view class="dist-dot status-fever"></view>
              <text class="dist-label">发热</text>
            </view>
            <text class="dist-count">{{ statusCount.fever }}次</text>
          </view>
          <view class="dist-bar">
            <view
              class="dist-progress status-fever"
              :style="{ width: getStatusPercent('fever') + '%' }"
            ></view>
          </view>
        </view>
      </view>
    </view>

    <!-- 健康建议 -->
    <view class="card advice-card" v-if="healthAdvice">
      <view class="card-title">健康建议</view>
      <view class="advice-content">
        <text class="advice-text">{{ healthAdvice }}</text>
      </view>
    </view>

    <!-- 数据管理 -->
    <view class="card data-management-card">
      <view class="card-title">数据管理</view>
      <view class="management-desc">
        <text class="desc-text">导出数据可通过微信发送到其他设备导入</text>
      </view>
      <view class="management-buttons">
        <button class="manage-btn export-btn" @click="handleExport">
          <text class="btn-icon">📤</text>
          <text class="btn-text">导出数据</text>
        </button>
        <button class="manage-btn import-btn" @click="handleImport">
          <text class="btn-icon">📥</text>
          <text class="btn-text">导入数据</text>
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getTemperatureRecords, saveTemperatureRecords } from '@/utils/storage.js'
import { exportDataAsText, importDataFromClipboard, mergeData } from '@/utils/backup.js'

// 记录数据
const records = ref([])

// 导入相关状态
const importMode = ref('merge')
const pendingImportData = ref(null)

// 时间范围选项
const rangeOptions = [
  { label: '近7天', value: 7 },
  { label: '近14天', value: 14 },
  { label: '近30天', value: 30 }
]

const rangeIndex = ref(0)

// 自定义月份范围
const customStartMonth = ref('')
const currentMonth = ref('')
const isCustomRangeActive = ref(false)

// 初始化当前月份
function initCurrentMonth() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  currentMonth.value = `${year}-${month}`

  // 默认设置自定义月份为上个月
  const lastMonth = new Date(now.getFullYear(), now.getMonth(), 0)
  const lastMonthYear = lastMonth.getFullYear()
  const lastMonthMonth = String(lastMonth.getMonth() + 1).padStart(2, '0')
  customStartMonth.value = `${lastMonthYear}-${lastMonthMonth}`
}

// 页面加载时初始化
onShow(() => {
  initCurrentMonth()
  loadData()
})

// 选择时间范围
function selectRange(index) {
  rangeIndex.value = index
  isCustomRangeActive.value = false
}

// 自定义月份选择
function onCustomMonthChange(e) {
  // picker 返回的值已经是 YYYY-MM 格式
  customStartMonth.value = e.detail.value
  rangeIndex.value = -1 // 取消预设范围的选择
  isCustomRangeActive.value = true
}

// 自定义范围标签
const customRangeLabel = computed(() => {
  if (!customStartMonth.value) return '按月筛选'
  const [year, month] = customStartMonth.value.split('-')
  return `${year}年${parseInt(month)}月`
})

// 加载数据
function loadData() {
  records.value = getTemperatureRecords()
}

// 获取筛选后的记录
const filteredRecords = computed(() => {
  if (records.value.length === 0) return []

  // 如果是自定义月份范围
  if (isCustomRangeActive.value && customStartMonth.value) {
    const [year, month] = customStartMonth.value.split('-')
    const startDate = new Date(parseInt(year), parseInt(month) - 1, 1)
    // 月份的最后一天
    const endDate = new Date(parseInt(year), parseInt(month), 0, 23, 59, 59)

    return records.value.filter(item => {
      const recordDate = new Date(item.date)
      return recordDate >= startDate && recordDate <= endDate
    })
  }

  // 使用预设的天数范围
  if (rangeIndex.value >= 0) {
    const days = rangeOptions[rangeIndex.value].value
    const now = new Date()
    const cutoffDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)

    return records.value.filter(item => {
      const recordDate = new Date(item.date)
      return recordDate >= cutoffDate
    })
  }

  return records.value
})

// 总记录数
const totalRecords = computed(() => filteredRecords.value.length)

// 平均体温
const avgTemp = computed(() => {
  if (filteredRecords.value.length === 0) return '--'
  const total = filteredRecords.value.reduce((sum, item) => sum + parseFloat(item.temperature), 0)
  return (total / filteredRecords.value.length).toFixed(1)
})

// 最高体温
const maxTemp = computed(() => {
  if (filteredRecords.value.length === 0) return '--'
  return Math.max(...filteredRecords.value.map(item => parseFloat(item.temperature))).toFixed(1)
})

// 最低体温
const minTemp = computed(() => {
  if (filteredRecords.value.length === 0) return '--'
  return Math.min(...filteredRecords.value.map(item => parseFloat(item.temperature))).toFixed(1)
})

// 状态统计
const statusCount = computed(() => {
  const normal = filteredRecords.value.filter(item => {
    const temp = parseFloat(item.temperature)
    return temp >= 36 && temp <= 37.3
  }).length

  const low = filteredRecords.value.filter(item => {
    const temp = parseFloat(item.temperature)
    return temp < 36
  }).length

  const fever = filteredRecords.value.filter(item => {
    const temp = parseFloat(item.temperature)
    return temp > 37.3
  }).length

  return { normal, low, fever }
})

// 获取状态百分比
function getStatusPercent(status) {
  if (totalRecords.value === 0) return 0
  return (statusCount.value[status] / totalRecords.value) * 100
}

// 折线图数据
const lineChartData = computed(() => {
  if (filteredRecords.value.length === 0) return []

  // 按时间排序
  const sortedRecords = [...filteredRecords.value].sort((a, b) => {
    return new Date(a.date + ' ' + a.time) - new Date(b.date + ' ' + b.time)
  })

  // 不再限制数据点数量，显示所有数据
  const displayRecords = sortedRecords

  // 计算每个数据点的位置，保留一定的左右边距
  const padding = 2 // 左右各留2%的边距
  const usableWidth = 100 - padding * 2

  return displayRecords.map((record, index) => {
    const temp = parseFloat(record.temperature)
    // 计算Y坐标百分比（35-41℃范围）
    const yPercent = ((temp - 35) / 6) * 100
    // 计算X坐标百分比，加上边距
    const percent = padding + (index / (displayRecords.length - 1 || 1)) * usableWidth

    // 格式化标签：日期+小时
    const [year, month, day] = record.date.split('-')
    const [hour, minute] = record.time.split(':')
    const label = `${parseInt(month)}/${parseInt(day)} ${hour}时`

    return {
      value: temp.toFixed(1),
      yPercent: Math.min(Math.max(yPercent, 0), 100),
      percent,
      label,
      // SVG 坐标 - 使用相同的百分比映射到 viewBox
      x: (percent / 100) * 1000, // viewBox 宽度是 1000
      y: 300 - (yPercent / 100 * 300) // viewBox 高度是 300
    }
  })
})

// 计算图表内容宽度（每个数据点占用一定宽度）
const chartContentWidth = computed(() => {
  const pointWidth = 120 // 每个数据点占用120rpx
  const minContentWidth = 600 // 最小内容宽度
  const dataPoints = lineChartData.value.length
  const calculatedWidth = dataPoints * pointWidth
  return Math.max(calculatedWidth, minContentWidth)
})

// 判断是否需要滚动
const needScroll = computed(() => {
  return chartContentWidth.value > 600
})

// 获取折线图的点坐标字符串
function getPolylinePoints() {
  if (lineChartData.value.length === 0) return ''
  // 使用动态宽度计算SVG坐标
  const svgWidth = chartContentWidth.value / 2 // rpx转px（大约）
  return lineChartData.value.map(point => {
    const x = (point.percent / 100) * svgWidth
    return `${x},${point.y}`
  }).join(' ')
}

// 获取数据点颜色
function getPointColor(temp) {
  if (typeof temp === 'string') {
    temp = parseFloat(temp)
  }
  if (temp < 36) return '#2196f3'
  if (temp <= 37.3) return '#4caf50'
  if (temp <= 38) return '#ff9800'
  return '#f44336'
}

// 获取体温颜色
function getTempColor(temp) {
  return getPointColor(temp)
}

// 格式化日期
function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 格式化图表标签
function formatChartLabel(dateStr) {
  const date = new Date(dateStr)
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${month}/${day}`
}

// 获取体温颜色类
function getTempClass(temp) {
  if (temp === '--') return ''
  const num = parseFloat(temp)
  if (num < 36) return 'text-blue'
  if (num <= 37.3) return 'text-green'
  return 'text-red'
}

// 健康建议
const healthAdvice = computed(() => {
  if (filteredRecords.value.length === 0) return ''

  const latest = filteredRecords.value[0]
  const temp = parseFloat(latest.temperature)

  if (temp > 38) {
    return '您的体温偏高，建议及时就医，多休息，多喝水。'
  } else if (temp > 37.3) {
    return '您的体温略高，建议密切观察，注意休息，适当补充水分。'
  } else if (temp < 36) {
    return '您的体温偏低，注意保暖，适当增加衣物。'
  } else if (statusCount.value.fever > 0) {
    return '近期有发热记录，建议继续监测体温变化。'
  } else {
    return '您的体温正常，请继续保持良好的生活习惯。'
  }
})

// 判断是否为白天时间
function isDayTime(time) {
  const [hour] = time.split(':').map(Number)
  return hour >= 6 && hour < 18
}

// 白天统计数据
const dayStats = computed(() => {
  const dayRecords = filteredRecords.value.filter(item => isDayTime(item.time))
  const count = dayRecords.length

  if (count === 0) {
    return { count: 0, avg: '--', max: '--', min: '--' }
  }

  const temps = dayRecords.map(item => parseFloat(item.temperature))
  const avg = (temps.reduce((sum, temp) => sum + temp, 0) / count).toFixed(1)
  const max = Math.max(...temps).toFixed(1)
  const min = Math.min(...temps).toFixed(1)

  return { count, avg, max, min }
})

// 夜晚统计数据
const nightStats = computed(() => {
  const nightRecords = filteredRecords.value.filter(item => !isDayTime(item.time))
  const count = nightRecords.length

  if (count === 0) {
    return { count: 0, avg: '--', max: '--', min: '--' }
  }

  const temps = nightRecords.map(item => parseFloat(item.temperature))
  const avg = (temps.reduce((sum, temp) => sum + temp, 0) / count).toFixed(1)
  const max = Math.max(...temps).toFixed(1)
  const min = Math.min(...temps).toFixed(1)

  return { count, avg, max, min }
})

// ==================== 数据管理功能 ====================

/**
 * 处理导出数据
 */
async function handleExport() {
  const allRecords = getTemperatureRecords()

  if (allRecords.length === 0) {
    uni.showToast({
      title: '暂无数据可导出',
      icon: 'none'
    })
    return
  }

  uni.showLoading({
    title: '导出中...',
    mask: true
  })

  const result = await exportDataAsText()

  uni.hideLoading()

  if (result.success) {
    uni.showModal({
      title: '导出成功',
      content: `已复制 ${result.recordCount} 条记录到剪贴板\n\n您可以打开微信聊天，长按粘贴发送给自己或他人`,
      showCancel: false,
      confirmText: '我知道了'
    })
  } else {
    uni.showToast({
      title: result.message,
      icon: 'none',
      duration: 3000
    })
  }
}

/**
 * 处理导入数据
 */
async function handleImport() {
  uni.showLoading({
    title: '读取中...',
    mask: true
  })

  const result = await importDataFromClipboard()

  uni.hideLoading()

  if (!result.success) {
    uni.showToast({
      title: result.message,
      icon: 'none',
      duration: 3000
    })
    return
  }

  // 显示预览和模式选择
  pendingImportData.value = result.data
  const { start, end } = result.stats.dateRange

  uni.showModal({
    title: '导入数据',
    content: `找到 ${result.stats.recordCount} 条记录\n时间范围：${start} 至 ${end}\n\n请选择导入方式：`,
    confirmText: '下一步',
    cancelText: '取消',
    success: (res) => {
      if (res.confirm) {
        showImportModeSelection(result.stats)
      } else {
        pendingImportData.value = null
      }
    }
  })
}

/**
 * 显示导入模式选择
 */
function showImportModeSelection(stats) {
  uni.showActionSheet({
    itemList: [
      '合并去重（推荐）- 保留现有数据，合并新数据',
      '覆盖现有数据 - 清空当前所有数据',
      '追加全部记录 - 保留所有数据包括重复'
    ],
    success: (res) => {
      let mode = ''
      let modeText = ''

      switch (res.tapIndex) {
        case 0:
          mode = 'merge'
          modeText = '合并去重'
          break
        case 1:
          mode = 'overwrite'
          modeText = '覆盖'
          break
        case 2:
          mode = 'append'
          modeText = '追加'
          break
      }

      // 确认导入
      if (mode === 'overwrite') {
        uni.showModal({
          title: '确认覆盖',
          content: '覆盖模式将清空当前所有数据，此操作不可恢复！\n\n确定要继续吗？',
          confirmText: '确定覆盖',
          confirmColor: '#f44336',
          success: (confirmRes) => {
            if (confirmRes.confirm) {
              executeImport(mode, modeText)
            } else {
              pendingImportData.value = null
            }
          }
        })
      } else {
        executeImport(mode, modeText)
      }
    },
    fail: () => {
      pendingImportData.value = null
    }
  })
}

/**
 * 执行导入
 */
function executeImport(mode, modeText) {
  uni.showLoading({
    title: '导入中...',
    mask: true
  })

  // 延迟执行以显示loading
  setTimeout(() => {
    const existing = getTemperatureRecords()
    const result = mergeData(existing, pendingImportData.value, mode)

    if (saveTemperatureRecords(result.records)) {
      loadData()

      uni.hideLoading()

      let message = `${modeText}成功\n`
      if (mode === 'merge') {
        message += `新增 ${result.stats.added} 条，已存在 ${result.stats.merged} 条`
      } else {
        message += `共 ${result.stats.added} 条记录`
      }

      uni.showModal({
        title: '导入完成',
        content: message,
        showCancel: false,
        confirmText: '我知道了',
        success: () => {
          pendingImportData.value = null
        }
      })
    } else {
      uni.hideLoading()
      uni.showToast({
        title: '保存失败',
        icon: 'none'
      })
      pendingImportData.value = null
    }
  }, 100)
}
</script>

<style scoped lang="scss">
.container {
  padding: 20rpx;
}

.overview-card {
  display: flex;
  background: #fff;
  border-radius: 16rpx;
  padding: 40rpx 20rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);

  .overview-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;

    .overview-value {
      font-size: 40rpx;
      font-weight: bold;
      color: #333;
      margin-bottom: 12rpx;

      &.text-green {
        color: #4caf50;
      }

      &.text-blue {
        color: #2196f3;
      }

      &.text-red {
        color: #f44336;
      }
    }

    .overview-label {
      font-size: 24rpx;
      color: #999;
    }
  }

  .overview-divider {
    width: 1rpx;
    background: #f0f0f0;
  }
}

.range-selector {
  display: flex;
  background: #fff;
  border-radius: 12rpx;
  padding: 8rpx;
  margin-bottom: 20rpx;

  picker {
    flex: 1;
    display: block;
  }

  .range-item {
    flex: 1;
    height: 80rpx;
    line-height: 80rpx;
    text-align: center;
    font-size: 30rpx;
    color: #666;
    border-radius: 8rpx;
    font-weight: 500;

    &.active {
      background: #07c160;
      color: #fff;
      font-weight: bold;
    }
  }
}

.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);

  .card-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 30rpx;
  }
}

.day-night-card {
  .day-night-container {
    display: flex;
    align-items: stretch;
    gap: 0;
  }

  .day-night-block {
    flex: 1;
    padding: 24rpx;
    border-radius: 12rpx;

    &.day-block {
      background: linear-gradient(135deg, #fff9e6 0%, #fff 100%);
      border: 2rpx solid #ffe0b2;
    }

    &.night-block {
      background: linear-gradient(135deg, #ede7f6 0%, #fff 100%);
      border: 2rpx solid #d1c4e9;
    }

    .day-night-header {
      display: flex;
      align-items: center;
      margin-bottom: 24rpx;
      padding-bottom: 16rpx;
      border-bottom: 1rpx solid rgba(0, 0, 0, 0.06);

      .day-night-icon {
        font-size: 32rpx;
        margin-right: 12rpx;
      }

      .day-night-label {
        font-size: 28rpx;
        font-weight: bold;
        color: #333;
      }
    }

    .day-night-stats {
      .stat-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16rpx;

        &:last-child {
          margin-bottom: 0;
        }

        .stat-mini-label {
          font-size: 26rpx;
          color: #666;
        }

        .stat-mini-value {
          font-size: 30rpx;
          font-weight: bold;
          color: #333;

          &.text-green {
            color: #4caf50;
          }

          &.text-blue {
            color: #2196f3;
          }

          &.text-red {
            color: #f44336;
          }
        }
      }
    }
  }

  .day-night-divider {
    width: 1rpx;
    background: linear-gradient(to bottom, transparent, #e0e0e0 20%, #e0e0e0 80%, transparent);
    margin: 0 10rpx;
  }
}

.chart-card {
  .trend-chart {
    height: 500rpx;
  }

  .trend-chart-area {
    display: flex;
    height: 100%;
    position: relative;
  }

  .trend-y-axis {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 0 10rpx 0 0;
    width: 70rpx;
    flex-shrink: 0;
    height: calc(100% - 90rpx);

    .trend-y-label {
      font-size: 20rpx;
      color: #999;
      text-align: right;
      height: 50rpx;
      line-height: 50rpx;
    }
  }

  .trend-scroll-container {
    flex: 1;
    height: 100%;
    overflow-x: auto;
    overflow-y: hidden;
  }

  .trend-content {
    position: relative;
    height: 100%;
    min-width: 100%;
  }

  .trend-grid {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 90rpx;
    z-index: 0;
    height: calc(100% - 90rpx);

    .grid-line {
      position: absolute;
      left: 0;
      right: 0;
      height: 1rpx;
      background: #f0f0f0;
    }
  }

  .trend-svg {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 90rpx;
    z-index: 1;
    height: calc(100% - 90rpx);
  }

  .trend-points {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 90rpx;
    z-index: 2;
    height: calc(100% - 90rpx);
  }

  .trend-point-item {
    position: absolute;
    width: 0;
    height: 100%;
  }

  .trend-temp-value {
    position: absolute;
    font-size: 24rpx;
    font-weight: bold;
    white-space: nowrap;
    transform: translateX(-50%);
    z-index: 10;
    line-height: 1;
  }

  .trend-dot {
    position: absolute;
    width: 18rpx;
    height: 18rpx;
    border-radius: 50%;
    border: 4rpx solid #fff;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.15);
    transform: translate(-50%, 50%);
    z-index: 5;
  }

  .trend-vertical-line {
    position: absolute;
    bottom: 0;
    left: 50%;
    width: 1rpx;
    background: rgba(7, 193, 96, 0.2);
    transform: translateX(-50%);
    z-index: 3;
  }

  .trend-x-labels {
    position: absolute;
    bottom: 30rpx;
    left: 0;
    right: 0;
    height: 60rpx;
    display: flex;
    align-items: flex-end;
    padding-bottom: 8rpx;
  }

  .trend-x-label {
    position: absolute;
    transform: translateX(-50%);
    width: 120rpx;
    text-align: center;

    text {
      font-size: 20rpx;
      color: #999;
      white-space: nowrap;
      display: block;
      line-height: 1.4;
      transform: rotate(-35deg);
    }
  }

  .scroll-hint {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 30rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(to right, rgba(7, 193, 96, 0.05), rgba(7, 193, 96, 0.1), rgba(7, 193, 96, 0.05));

    .scroll-hint-text {
      font-size: 20rpx;
      color: #07c160;
      opacity: 0.6;
      white-space: nowrap;
    }
  }

  .empty-chart {
    height: 400rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ccc;
    font-size: 28rpx;
  }
}

.distribution-card {
  .distribution-list {
    .distribution-item {
      margin-bottom: 30rpx;

      &:last-child {
        margin-bottom: 0;
      }

      .dist-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12rpx;

        .dist-info {
          display: flex;
          align-items: center;

          .dist-dot {
            width: 24rpx;
            height: 24rpx;
            border-radius: 4rpx;
            margin-right: 12rpx;

            &.status-normal {
              background: #4caf50;
            }

            &.status-low {
              background: #2196f3;
            }

            &.status-fever {
              background: #f44336;
            }
          }

          .dist-label {
            font-size: 28rpx;
            color: #333;
          }
        }

        .dist-count {
          font-size: 28rpx;
          color: #666;
        }
      }

      .dist-bar {
        height: 16rpx;
        background: #f5f5f5;
        border-radius: 8rpx;
        overflow: hidden;

        .dist-progress {
          height: 100%;
          border-radius: 8rpx;
          transition: width 0.3s;

          &.status-normal {
            background: #4caf50;
          }

          &.status-low {
            background: #2196f3;
          }

          &.status-fever {
            background: #f44336;
          }
        }
      }
    }
  }
}

.advice-card {
  .advice-content {
    padding: 24rpx;
    background: #f8f9fa;
    border-radius: 12rpx;
    border-left: 4rpx solid #07c160;

    .advice-text {
      font-size: 28rpx;
      line-height: 1.8;
      color: #666;
    }
  }
}

.data-management-card {
  .management-desc {
    margin-bottom: 24rpx;
    padding: 16rpx 20rpx;
    background: #f8f9fa;
    border-radius: 8rpx;

    .desc-text {
      font-size: 26rpx;
      color: #666;
      line-height: 1.5;
    }
  }

  .management-buttons {
    display: flex;
    gap: 20rpx;

    .manage-btn {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12rpx;
      height: 120rpx;
      border-radius: 12rpx;
      font-size: 28rpx;
      border: none;
      padding: 0;
      margin: 0;
      line-height: 1.4;

      &::after {
        border: none;
      }

      .btn-icon {
        font-size: 36rpx;
      }

      .btn-text {
        font-size: 26rpx;
        font-weight: 500;
      }

      &.export-btn {
        background: linear-gradient(135deg, #07c160 0%, #06ad56 100%);
        color: #fff;

        &:active {
          opacity: 0.8;
        }
      }

      &.import-btn {
        background: linear-gradient(135deg, #2196f3 0%, #1976d2 100%);
        color: #fff;

        &:active {
          opacity: 0.8;
        }
      }
    }
  }
}
</style>
