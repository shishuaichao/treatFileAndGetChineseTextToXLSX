import fs from 'fs'
import path from 'path'
import { createXLSX, setTopNode } from './single.js'



/**
 * 递归处理文件夹：复刻结构 + 修改文件
 * @param {string} srcPath 源文件夹/文件路径
 * @param {string} destPath 目标文件夹/文件路径
 */
function copyAndModifyFiles(srcPath, destPath) {
  // 1. 读取源路径的状态（文件/目录）
  const stats = fs.statSync(srcPath);

  if (stats.isDirectory()) {
    // 2. 处理目录：创建目标目录 + 递归遍历子项
    if (!fs.existsSync(destPath)) fs.mkdirSync(destPath, { recursive: true });
    // 遍历目录下所有文件/子目录
    fs.readdirSync(srcPath).forEach(item => {
      const srcItemPath = path.join(srcPath, item);
      const destItemPath = path.join(destPath, item);
      copyAndModifyFiles(srcItemPath, destItemPath); // 递归
    });
  } else {
    // 3. 处理文件：读取内容 → 添加文字 → 写入新文件
    try {
      createXLSX(srcPath, destPath)
      console.log(`✅ 处理完成copy：${destPath}`);
    } catch (err) {
      console.error(`❌ 处理失败copy：${srcPath} → ${err.message}`);
    }
  }
}

// 启动执行
// 配置项（修改这里适配你的需求）
export const init = (opt) => {
  const { in: sourceDir, out: outputDir, topNode } = opt;
  setTopNode(topNode);
  copyAndModifyFiles(sourceDir, outputDir);
  console.log('\n📌 所有文件处理完成，输出目录：', path.resolve(outputDir));
}

