# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **temperature tracking mini-program** built with **uni-app + Vue 3**. It's a client-side only application that uses WeChat mini-program's local storage (`wx.setStorage`/`wx.getStorage` via `uni` APIs) - no backend server required.

The app targets WeChat mini-program primarily, but can also build for H5 using uni-app's cross-platform capabilities.

## Development Commands

```bash
# Install dependencies
npm install

# Development - WeChat Mini Program
npm run dev:mp-weixin
# Output: dist/dev/mp-weixin/

# Production Build - WeChat Mini Program
npm run build:mp-weixin
# Output: dist/build/mp-weixin/
```

**To test/debug:**
1. Run `npm run dev:mp-weixin`
2. Open [WeChat Developer Tools](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
3. Import project pointing to `dist/dev/mp-weixin` directory

## Architecture

### Data Layer: Local Storage (`utils/storage.js`)

All data persistence uses WeChat's local storage through uni-app's wrapped APIs. The storage module (`utils/storage.js`) exports these functions:

- `getTemperatureRecords()` - Fetch all records from storage
- `addTemperatureRecord(record)` - Add new record (auto-generates `id` and `createTime`)
- `deleteTemperatureRecord(id)` - Delete by record ID
- `saveTemperatureRecords(records)` - Replace entire dataset
- `clearAllRecords()` - Clear all data

**Storage key:** `temperature_records` (array of objects)

**Record structure:**
```javascript
{
  id: Number,        // Timestamp-based unique ID
  temperature: String, // User input
  date: String,      // YYYY-MM-DD format
  time: String,      // HH:MM format
  remark: String,    // Optional user notes
  createTime: String // ISO timestamp
}
```

### Pages & Navigation

Routing is configured in `pages.json` with a 3-tab structure:

| Page | Path | Purpose |
|------|------|---------|
| 登记 | `pages/index/index.vue` | Temperature entry form |
| 记录 | `pages/history/history.vue` | History list with filters |
| 统计 | `pages/statistics/statistics.vue` | Charts and analytics |

The tab bar requires 6 icon files in `static/` directory (see `static/README.md`).

### Component Pattern

All pages use **Vue 3 Composition API** with `<script setup>`:
- Reactive state using `ref()` and `computed()`
- Lifecycle hooks (`onMounted`)
- Direct imports from storage utilities

**Temperature status classification** (duplicated across pages):
- `< 36℃`: 偏低 (low)
- `36 - 37.3℃`: 正常
- `37.4 - 38℃`: 低热
- `38.1 - 39℃`: 中热
- `> 39℃`: 高热

## Important Configuration Files

- `manifest.json` - Contains WeChat mini-program `appid` (must be configured before deployment)
- `pages.json` - Page routes and tab bar configuration
- `vite.config.js` - Build configuration with uni-app plugin

## Styling

- Uses `rpx` units (responsive pixels, uni-app standard)
- SCSS with `scoped` styles
- Global styles defined in `App.vue`
- Color scheme:
  - Primary: `#07c160` (WeChat green)
  - Status normal: `#4caf50`
  - Status low: `#2196f3`
  - Status fever: `#f44336` / `#ff9800`

## Key Constraints & Notes

1. **No server** - All data is local only (clearing cache/delete app = data loss)
2. **Temperature validation** - Only accepts 30-45℃ range
3. **Date/time pickers** use uni-app's `<picker>` component with `mode="date"` and `mode="time"`
4. **Charts are custom** - No external chart library; uses CSS-based bar charts in statistics page
