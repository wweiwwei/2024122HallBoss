import XLSX from 'node-xlsx'
import fs from 'fs'

let xlsxPath = "./多语言转换表.xlsx" //文档路径
let codePath = "../cocosProj/assets/Scripts/Multilingual/MultilingualAllCodeTemplate.ts" //需要翻译的代码路径
let outPath = "../cocosProj/assets/Scripts/Multilingual/MultilingualAllCode.ts" //翻译完后输出路径


let workbook = XLSX.parse(xlsxPath)
let sheet = workbook[0]
let fileStr = String(fs.readFileSync(codePath))

//修改模板代码的部分配置避免代码上的冲突
let reg1 = new RegExp("////", "g")
let reg2 = new RegExp("MultilingualAllCodeTemplate", "g")
let reg3 = new RegExp("//export", "g")

fileStr = fileStr.replace(reg1, "")
fileStr = fileStr.replace(reg2, 'MultilingualAllCode')
fileStr = fileStr.replace(reg3, 'export')

//开始查找及替换
for (let idx in sheet.data) {
    if (idx != 0) {
        let zh_CN = sheet.data[idx][3]
        let code = sheet.data[idx][1]
        fileStr = fileStr.replace(`"${zh_CN}"`, `"${code}"`)
    }
}
fs.writeFileSync(outPath, fileStr)
console.log('转换完成')