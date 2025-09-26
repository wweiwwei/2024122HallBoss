import fs from 'fs'
import path from 'path'
import XLSX from 'node-xlsx'
let readPath = "../cocosProj/assets" //文档路径
let xlsxPath = "./多语言转换表.xlsx" //文档路径



let prefabCNList = {}
let reg = /[\u4e00-\u9fa5]/
let val
let trim
let regClear=/\\/g
function process_prefab(filepath) {
    let ctx = JSON.parse(fs.readFileSync(filepath))
    ctx.forEach((obj) => {
        if (obj["__type__"] == 'cc.Label') {//标签组件
            val = obj["_string"]
            trim = val.trim()
            if (obj["_string"] && obj["_string"] != obj["_N$string"]) {
                console.log('这俩不相等', filepath, obj["_string"], obj["_N$string"])
            }
            if (trim !== '' && trim.match(reg)) {//至少含一个中文吧
                if (!prefabCNList[trim]) {
                    prefabCNList[trim]=[]
                }
                if(prefabCNList[trim].indexOf(filepath.replace(regClear,'/'))===-1){
                    prefabCNList[trim].push(filepath.replace(regClear,'/'))
                }
            }
        }
    })
    // console.log('xxx')
}
function fileDisplay(filePath) {
    let files = fs.readdirSync(filePath)
    files.forEach(function (filename) {
        let filedir = path.join(filePath, filename);
        let stats = fs.statSync(filedir)
        let isFile = stats.isFile();
        let isDir = stats.isDirectory();
        if (isFile && (filedir.endsWith('.prefab') || filedir.endsWith('.fire'))) {
            // console.log(filedir);
            process_prefab(filedir)
        }
        if (isDir) {
            fileDisplay(filedir); //递归，如果是文件夹，就继续遍历该文件夹下面的文件
        }
    });
}

fileDisplay(readPath);
console.log('遍历完毕,prefab中共有词条:',Object.keys(prefabCNList).length)
// fs.writeFileSync('./prefab.json',JSON.stringify(prefabCNList))
// console.log('文件生成完毕')


let workbook = XLSX.parse(xlsxPath)
let sheet = workbook[0]
let transCNList = []
let zh_CN
for (let idx in sheet.data) {
    if (idx != 0) {
        zh_CN = sheet.data[idx][3]
        transCNList.push(zh_CN)
    }
}

let unTransCNList={}
Object.keys(prefabCNList).forEach((CN)=>{
    if(transCNList.indexOf(CN)===-1){
        unTransCNList[CN]=prefabCNList[CN]
    }
})

let out=[]
let out2=[]
Object.keys(unTransCNList).forEach((CN)=>{
    let item=[CN,...unTransCNList[CN]];
    out.push(item)
    out2.push(CN)
})
fs.writeFileSync('./未匹配词条.json',JSON.stringify(out,null,'\t'))
fs.writeFileSync('./未匹配词条无定位.json',JSON.stringify(out2,null,'\t'))
console.log('文件生成完毕->','未匹配词条.json,未匹配词条无定位.json')