import fs from 'fs'
import path from 'path'
import XLSX from 'xlsx'
import { load } from 'cheerio'

/**
 * 移除文件中所有注释（//、 <!-- -->  /*）
 * @param {string} content 原始代码内容
 * @returns {string} 移除注释后的内容
 */
function removeAllComments(content) {
  // 1. 移除HTML/Vue注释 <!-- ... -->（含跨行）
  content = content.replace(/<!--[\s\S]*?-->/g, '');
  // 2. 移除多行注释 /* ... */（含跨行）
  content = content.replace(/\/\*[\s\S]*?\*\//g, '');
  // 3. 移除单行注释 // ...（排除字符串内的//）
  content = content.replace(
    /('(?:\\.|[^'])*'|"(?:\\.|[^"])*"|`(?:\\.|[^`])*`)|(\s*\/\/.*$)/gm,
    (match, $1, $2) => {
      // console.log('-----$1', $1, '-----$2', $2)
      // 如果匹配到字符串，直接返回（保留）；如果匹配到注释，返回空（移除）
      return $1 || '';
    }
  );
  // 4. 移除打印
  content = content.replace(/console\.log\([\s\S]*?\)/gm, '')
  return content;
}

// 处理标签中的文本
const treatDomNode = (htmlStr) => {
  let arr = []
  const $ = load(htmlStr);
  $('*').contents().each((i, node) => {
    // 只处理文本节点（node.type === 'text'），且清理后非空
    if (node.type === 'text') {
      const text = $(node).text().trim();
      if (text) {
        arr.push(text);
      }
    }
  })
  return arr
}

/**
 * 提取字符串中所有引号包裹的内容
 * @param {string} content 无注释的代码内容
 * @returns {string[]} 所有字符串内容数组
 */
function extractAllStrings(content) {
  const reg = /(['"])(.*?)\1/g;
  // const reg = /'(?:\\.|[^'])*'|"(?:\\.|[^"])*"|`(?:\\.|[^`])*`/gm
  const chineseReg = /[\u4e00-\u9fa5]/;
  const result = [];
  let match;
  while ((match = reg.exec(content)) !== null) {
    console.log('match', match[2])
    // 还原转义引号，避免\"/\'残留
    // chineseReg.test(match[2]) && result.push(match[2].replace(/\\(['"])/g, '$1'));
    chineseReg.test(match[2]) && result.push(match[2]);
    // chineseReg.test(match[0]) && result.push(match[0]);
  }
  // result = [...result, ...treatDomNode(content)]
  
  return [...new Set(result)]; // 去重（可选）
}

/**
 * 处理单个Vue/JS文件：去注释 → 提字符串
 * @param {string} filePath 文件路径
 */
function processFile(filePath) {
  try {
    // 读取文件（兼容Vue/JS的UTF8编码）
    const content = fs.readFileSync(filePath, 'utf8');
    // 核心流程：去注释 → 提字符串
    const noCommentContent = removeAllComments(content);
    const strings = extractAllStrings(noCommentContent);
    
    // 输出结果
    console.log(`✅ 处理完成 [${path.basename(filePath)}]`);
    console.log('提取的字符串：', strings.length ? strings : '无');
    return strings;
  } catch (err) {
    console.error(`❌ 处理失败 [${filePath}]：`, err.message);
    return [];
  }
}


const download = (data, outFilePath) => {
    fs.existsSync(outFilePath) && fs.unlinkSync(outFilePath);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(data), 'Sheet1');
    XLSX.writeFile(workbook, outFilePath);
}

// -------------------------- 调用示例 --------------------------
// 替换为你的Vue/JS文件路径（支持相对/绝对路径）
const inFilePath = './index.js'; // 或 './test.js'
const outFilePath = './output.xls'
let arr = processFile(inFilePath);
download(arr.map(item => [item]), outFilePath)

export const createXLSX = (inPath, outPath) => {
  let arr = processFile(inPath);
  const destDir = path.dirname(outPath);
  const oldFileName = path.basename(inPath);
  const newFileName = oldFileName.split('.')[0]+'.xls' // 核心：替换文件名
  const newDestPath = path.join(destDir, newFileName); // 新文件完整路径
  download(arr.map(item => [item]), newDestPath)
}