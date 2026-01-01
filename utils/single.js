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
const hasChinese = (char) => /[\u4e00-\u9fa5]/.test(char);
const hasQuotes = (str) => /['"`]/.test(str);

// 处理标签中的文本
let topNode = 'template'
export const setTopNode = (nodeName) => {
  topNode = nodeName
}
const treatDomNode = (htmlStr) => {
  let arr = []
  const $ = load(htmlStr);
  let text = $(topNode).text().trim();
  text = text.replace(/{{\s*[^}]*\s*}}/g, '');
  // console.log('text', text)
  arr = text.split(/\n+/)
    .filter(item => hasChinese(item))
    .map(item => {
      if (hasQuotes(item)) {
        const innerStrings = extractAllStrings(item);
        return innerStrings;
      }
      return item.trim();
    })
    .flat(Infinity);
  // console.log('模版中的：', arr);
  // dom节点可能乱，去重
  return arr
}

const treatEnterAndTemplateString = (str) => {
  let arr = []
  str.split(/\n|\${\s*[^}]*\s*}/).forEach(item => {
    hasChinese(item) && arr.push(item.trim());
  });
  return arr;
}

/**
 * 提取字符串中所有引号包裹的内容
 * @param {string} content 无注释的代码内容
 * @returns {string[]} 所有字符串内容数组
 */
function extractAllStrings(content) {
  const reg = /(['"`])([\s\S]*?)\1/g;
  let result = [];
  let match;
  while ((match = reg.exec(content)) !== null) {
    // 兼容 'message ? `有${message}条未读消息` : `消息中心`'  
    // 需要提取两遍
    /*
    兼容 
    `
    啊发顺丰${sss} sdfsdf老实交代发了
    老师的就发了
    `
     *  */ 
    
    if (hasChinese(match[2])) { 
      if (hasQuotes(match[2])) { 
        // console.log('-----', match[2])
        const innerStrings = extractAllStrings(match[2]);
        // console.log('-----', innerStrings)
        result = result.concat(innerStrings);
        
      } else {
        result = result.concat(treatEnterAndTemplateString(match[2]));
      }
    }
    // if (hasChinese(match[2])) {
    //   match[2].split(/\n|\${\s*[^}]*\s*}/).forEach(item => {
    //     hasChinese(item) && result.push(item.trim());
    //   });
    // }
  }
  // 处理换行
  
  result = [...result, ...treatDomNode(content)]

  return [... new Set(result)]; // 去重（可选）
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

export const init = (opt) => {
  const { in: inFilePath, out: outFilePath, topNode } = opt;
  setTopNode(topNode);
  let arr = processFile(inFilePath);
  download(arr.map(item => [item]), outFilePath)
}


export const createXLSX = (inPath, outPath) => {
  let arr = processFile(inPath);
  const destDir = path.dirname(outPath);
  const oldFileName = path.basename(inPath);
  const newFileName = oldFileName.split('.')[0] + '.xlsx' // 核心：替换文件名
  const newDestPath = path.join(destDir, newFileName); // 新文件完整路径
  download(arr.map(item => [item]), newDestPath)
}