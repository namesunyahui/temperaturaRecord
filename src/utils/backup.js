/**
 * 备份/恢复工具模块
 * 支持将体温记录导出为Base64文本，或从剪贴板导入
 */

import { getTemperatureRecords, saveTemperatureRecords } from './storage.js'

// 备份文件版本
const BACKUP_VERSION = '1.0'
const SUPPORTED_VERSIONS = ['1.0']

/**
 * 生成备份文件名
 * @returns {string} 文件名，格式：体温记录_YYYYMMDD_HHMMSS.json
 */
export function generateBackupFilename() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hour = String(now.getHours()).padStart(2, '0')
  const minute = String(now.getMinutes()).padStart(2, '0')
  const second = String(now.getSeconds()).padStart(2, '0')

  return `体温记录_${year}${month}${day}_${hour}${minute}${second}.json`
}

/**
 * 导出数据为Base64文本
 * @returns {Promise<{success: boolean, recordCount: number, message: string}>}
 */
export async function exportDataAsText() {
  try {
    // 获取所有记录
    const records = getTemperatureRecords()

    if (records.length === 0) {
      return {
        success: false,
        recordCount: 0,
        message: '当前没有可导出的记录'
      }
    }

    // 计算时间范围
    const dates = records.map(r => r.date).sort()
    const dateRange = {
      start: dates[0] || '',
      end: dates[dates.length - 1] || ''
    }

    // 构建备份数据对象
    const backupData = {
      version: BACKUP_VERSION,
      exportTime: new Date().toISOString(),
      appVersion: '1.0.0',
      deviceInfo: {
        platform: getPlatform(),
        system: 'WeChat'
      },
      data: records,
      statistics: {
        totalRecords: records.length,
        dateRange
      }
    }

    // 转为JSON字符串
    const jsonString = JSON.stringify(backupData, null, 2)

    // 转为Base64编码（处理中文）
    const base64Data = await encodeToBase64(jsonString)

    // 复制到剪贴板
    await new Promise((resolve, reject) => {
      uni.setClipboardData({
        data: base64Data,
        success: () => resolve(),
        fail: (err) => reject(err)
      })
    })

    return {
      success: true,
      recordCount: records.length,
      message: '导出成功'
    }

  } catch (error) {
    console.error('导出失败:', error)
    return {
      success: false,
      recordCount: 0,
      message: '导出失败：' + (error.message || '未知错误')
    }
  }
}

/**
 * 从剪贴板导入数据
 * @returns {Promise<{success: boolean, data: Array, message: string, stats: object}>}
 */
export async function importDataFromClipboard() {
  try {
    // 读取剪贴板
    const clipboardData = await new Promise((resolve, reject) => {
      uni.getClipboardData({
        success: (res) => resolve(res.data),
        fail: (err) => reject(err)
      })
    })

    if (!clipboardData || clipboardData.trim() === '') {
      return {
        success: false,
        data: [],
        message: '剪贴板为空，请先复制备份文本'
      }
    }

    // Base64解码
    const jsonString = await decodeFromBase64(clipboardData)

    // 解析JSON
    let backupData
    try {
      backupData = JSON.parse(jsonString)
    } catch (parseError) {
      return {
        success: false,
        data: [],
        message: '备份文件格式错误，请检查文件完整性'
      }
    }

    // 验证数据
    const validation = validateBackupData(backupData)
    if (!validation.valid) {
      return {
        success: false,
        data: [],
        message: validation.error
      }
    }

    // 返回成功结果
    return {
      success: true,
      data: backupData.data,
      message: '导入数据解析成功',
      stats: {
        recordCount: backupData.data.length,
        dateRange: backupData.statistics?.dateRange || { start: '', end: '' },
        version: backupData.version
      }
    }

  } catch (error) {
    console.error('导入失败:', error)
    return {
      success: false,
      data: [],
      message: '导入失败：' + (error.message || '未知错误')
    }
  }
}

/**
 * 验证备份数据
 * @param {object} data - 备份数据对象
 * @returns {{valid: boolean, error: string, invalidCount: number}}
 */
export function validateBackupData(data) {
  // 检查必需字段
  if (!data.version || !data.data || !Array.isArray(data.data)) {
    return {
      valid: false,
      error: '备份文件格式错误：缺少必需字段',
      invalidCount: 0
    }
  }

  // 检查版本兼容性
  if (!SUPPORTED_VERSIONS.includes(data.version)) {
    return {
      valid: false,
      error: `不支持的备份版本：${data.version}，当前支持版本：${SUPPORTED_VERSIONS.join(', ')}`,
      invalidCount: 0
    }
  }

  // 验证每条记录
  const invalidRecords = []
  data.data.forEach((record, index) => {
    // 检查必需字段
    if (!record.id || !record.temperature || !record.date || !record.time) {
      invalidRecords.push({ index, error: '缺少必需字段' })
      return
    }

    // 验证体温范围
    const temp = parseFloat(record.temperature)
    if (isNaN(temp) || temp < 30 || temp > 45) {
      invalidRecords.push({ index, error: '体温值超出范围(30-45℃)' })
    }

    // 验证日期格式
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/
    if (!dateRegex.test(record.date)) {
      invalidRecords.push({ index, error: '日期格式错误' })
    }

    // 验证时间格式
    const timeRegex = /^\d{2}:\d{2}$/
    if (!timeRegex.test(record.time)) {
      invalidRecords.push({ index, error: '时间格式错误' })
    }
  })

  if (invalidRecords.length > 0) {
    return {
      valid: false,
      error: `发现 ${invalidRecords.length} 条无效记录`,
      invalidCount: invalidRecords.length
    }
  }

  return {
    valid: true,
    error: '',
    invalidCount: 0
  }
}

/**
 * 合并数据
 * @param {Array} existingRecords - 现有记录
 * @param {Array} newRecords - 新记录
 * @param {string} mode - 合并模式: 'overwrite' | 'merge' | 'append'
 * @returns {{records: Array, stats: {added: number, merged: number, skipped: number}}}
 */
export function mergeData(existingRecords, newRecords, mode) {
  let result = []
  let stats = {
    added: 0,
    merged: 0,
    skipped: 0
  }

  switch (mode) {
    case 'overwrite':
      // 覆盖模式：直接使用新数据
      result = newRecords
      stats.added = newRecords.length
      break

    case 'append':
      // 追加模式：保留所有记录（包括重复）
      result = [...existingRecords, ...newRecords]
      stats.added = newRecords.length
      break

    case 'merge':
    default:
      // 合并模式：去重合并（按id）
      const existingMap = new Map(
        existingRecords.map(r => [r.id, r])
      )

      newRecords.forEach(record => {
        if (existingMap.has(record.id)) {
          // 已存在：跳过（或可以更新）
          stats.merged++
        } else {
          // 不存在：添加
          existingMap.set(record.id, record)
          stats.added++
        }
      })

      result = Array.from(existingMap.values())
      // 按创建时间倒序排序
      result.sort((a, b) => {
        const timeA = new Date(a.createTime || a.date + ' ' + a.time).getTime()
        const timeB = new Date(b.createTime || b.date + ' ' + b.time).getTime()
        return timeB - timeA
      })
      break
  }

  return {
    records: result,
    stats
  }
}

/**
 * 字符串转Base64（处理中文）
 * @param {string} str - 要编码的字符串
 * @returns {Promise<string>}
 */
function encodeToBase64(str) {
  return new Promise((resolve, reject) => {
    try {
      // 使用TextEncoder将字符串转为Uint8Array
      const encoder = new TextEncoder()
      const uint8Array = encoder.encode(str)

      // 转为base64
      const base64 = uni.arrayBufferToBase64(uint8Array)
      resolve(base64)
    } catch (error) {
      reject(error)
    }
  })
}

/**
 * Base64转字符串（处理中文）
 * @param {string} base64 - Base64编码的字符串
 * @returns {Promise<string>}
 */
function decodeFromBase64(base64) {
  return new Promise((resolve, reject) => {
    try {
      // 从base64转为Uint8Array
      const uint8Array = uni.base64ToArrayBuffer(base64)

      // 使用TextDecoder将Uint8Array转为字符串
      const decoder = new TextDecoder()
      const str = decoder.decode(uint8Array)
      resolve(str)
    } catch (error) {
      reject(error)
    }
  })
}

/**
 * 获取平台信息
 * @returns {string}
 */
function getPlatform() {
  // #ifdef MP-WEIXIN
  const systemInfo = uni.getSystemInfoSync()
  return systemInfo.platform || 'unknown'
  // #endif

  // #ifdef H5
  return 'h5'
  // #endif

  // #ifdef APP-PLUS
  return 'app'
  // #endif

  return 'unknown'
}
