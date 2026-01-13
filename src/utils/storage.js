/**
 * 本地存储工具类
 * 封装微信小程序存储API
 */

const STORAGE_KEY = {
  TEMPERATURE_RECORDS: 'temperature_records'
}

/**
 * 获取所有体温记录
 */
export function getTemperatureRecords() {
  try {
    const data = uni.getStorageSync(STORAGE_KEY.TEMPERATURE_RECORDS)
    return data || []
  } catch (e) {
    console.error('获取记录失败', e)
    return []
  }
}

/**
 * 保存所有体温记录
 */
export function saveTemperatureRecords(records) {
  try {
    uni.setStorageSync(STORAGE_KEY.TEMPERATURE_RECORDS, records)
    return true
  } catch (e) {
    console.error('保存记录失败', e)
    uni.showToast({
      title: '保存失败',
      icon: 'none'
    })
    return false
  }
}

/**
 * 添加单条体温记录
 */
export function addTemperatureRecord(record) {
  const records = getTemperatureRecords()
  records.unshift({
    id: Date.now(),
    ...record,
    createTime: new Date().toISOString()
  })
  return saveTemperatureRecords(records)
}

/**
 * 删除单条体温记录
 */
export function deleteTemperatureRecord(id) {
  const records = getTemperatureRecords()
  const filteredRecords = records.filter(item => item.id !== id)
  return saveTemperatureRecords(filteredRecords)
}

/**
 * 清空所有记录
 */
export function clearAllRecords() {
  try {
    uni.removeStorageSync(STORAGE_KEY.TEMPERATURE_RECORDS)
    return true
  } catch (e) {
    console.error('清空记录失败', e)
    return false
  }
}
