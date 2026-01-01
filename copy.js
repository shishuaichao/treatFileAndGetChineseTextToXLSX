import fs from 'fs'
import path from 'path'
import { createXLSX } from './index.js'

// 配置项（修改这里适配你的需求）
const SOURCE_DIR = './src'; // 源文件夹路径
const TARGET_DIR = './srcOut'; // 新文件夹路径
const ADD_TEXT = '// 新增的一行文字'; // 要添加的内容（可改）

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
    //   // 读取源文件内容（UTF8编码，兼容大部分文件）
    //   let content = fs.readFileSync(srcPath, 'utf8');
    //   // 末尾添加指定文字（可改：如开头添加则 content = ADD_TEXT + '\n' + content）
    //   content += '\n' + ADD_TEXT;
    //   // 写入目标文件（自动创建文件）
    //   fs.writeFileSync(destPath, content, 'utf8');
    createXLSX(srcPath, destPath)
      console.log(`✅ 处理完成copy：${destPath}`);
    } catch (err) {
      console.error(`❌ 处理失败copy：${srcPath} → ${err.message}`);
    }
  }
}

// 启动执行
copyAndModifyFiles(SOURCE_DIR, TARGET_DIR);
console.log('\n📌 所有文件处理完成，输出目录：', path.resolve(TARGET_DIR));