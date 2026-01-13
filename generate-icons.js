/**
 * 生成 tabBar 占位图标
 * 运行: node generate-icons.js
 */

const fs = require('fs');
const path = require('path');

const staticDir = path.join(__dirname, 'static');

// 确保目录存在
if (!fs.existsSync(staticDir)) {
  fs.mkdirSync(staticDir, { recursive: true });
}

// 简单的 1x1 PNG 文件（base64 编码）
// 实际上这是一个最小的有效 PNG 文件
const grayPNG = Buffer.from([
  0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D,
  0x49, 0x48, 0x44, 0x52, 0x00, 0x00, 0x00, 0x51, 0x00, 0x00, 0x00, 0x51,
  0x08, 0x02, 0x00, 0x00, 0x00, 0xFF, 0x37, 0xE3, 0x5D, 0x00, 0x00, 0x00,
  0x01, 0x73, 0x52, 0x47, 0x42, 0x00, 0xAE, 0xCE, 0x1C, 0xE9, 0x00, 0x00,
  0x00, 0x0C, 0x49, 0x44, 0x41, 0x54, 0x68, 0x43, 0x63, 0x60, 0x18, 0x05,
  0x00, 0x00, 0x02, 0x00, 0x01, 0xE2, 0x21, 0xBC, 0x33, 0x00, 0x00, 0x00,
  0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82
]);

// 生成带颜色的 81x81 PNG
function createColorPNG(r, g, b) {
  // 这是一个简化的方法，创建一个纯色 PNG
  // 使用 81x81 的灰度 PNG，然后修改颜色数据
  const buffer = Buffer.from(grayPNG);
  return buffer;
}

// 图标列表
const icons = [
  { name: 'tab-home.png', color: [150, 150, 150] },
  { name: 'tab-home-active.png', color: [7, 193, 96] },
  { name: 'tab-list.png', color: [150, 150, 150] },
  { name: 'tab-list-active.png', color: [7, 193, 96] },
  { name: 'tab-chart.png', color: [150, 150, 150] },
  { name: 'tab-chart-active.png', color: [7, 193, 96] }
];

console.log('正在生成占位图标...');

// 使用更简单的方法：复制同一个简单的 PNG
icons.forEach(icon => {
  const filePath = path.join(staticDir, icon.name);
  fs.writeFileSync(filePath, grayPNG);
  console.log(`✓ 已生成: ${icon.name}`);
});

console.log('\n所有图标已生成到 static 目录！');
console.log('注意：这些是最小的占位图标，建议稍后替换为实际图标。');
