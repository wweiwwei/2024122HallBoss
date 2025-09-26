// import XLSX from 'xlsx'
import XLSX from 'node-xlsx'
import fs from 'fs'
import path from 'path'
import child_process from 'child_process'
const Path = path


let desTSdir = `..\\cocosProj\\assets\\Scripts\\tblDataManager\\`
let desTXTdir = `..\\cocosProj\\assets\\resources\\Table\\`

let srcXlsxdir = `..\\策划\\`

let tempOutTXTdir = `.\\temptxt\\`;
let tempOutTSdir = `.\\tempTS\\`;

let excludePrefixs = ['不处理'];
child_process.execSync(`chcp 65001`)
console.log('生产开始');

function delDir(path) {
    if (fs.existsSync(path)) {
        child_process.execSync(`rd /s/q ${path}`)
    }
}
function clearDir(path) {
    if (fs.existsSync(path)) {
        child_process.execSync(`rd /s/q ${path}`)
    }
    child_process.execSync(`mkdir ${path}`)
}
clearDir(tempOutTXTdir)
clearDir(desTXTdir)
clearDir(desTSdir)

function listFiles(path) {
    let list = fs.readdirSync(path)
    for (let i in list) {
        let holePath = Path.join(path, list[i])
        if (fs.lstatSync(holePath).isFile()) {
            console.log(`tbl: ${holePath}`)
            doxlsx(holePath)
        } else {
            listFiles(holePath)
        }
    }
}
function isExclude(path) {
    for (let i in excludePrefixs) {
        if (path.includes(excludePrefixs[i])) {
            return true
        }
    }
    return false
}
function doxlsx(path) {
    if (isExclude(path)) {
        return
    }
    if (!path.endsWith(".xlsx")) {
        return
    }
    if (Path.basename(path).startsWith('~$')) {
        return
    }
    let workbook = XLSX.parse(path)

    workbook.forEach(sheet => {
        if (!(sheet.name.startsWith('(') && sheet.name.endsWith(')'))) {
            // console.log(`${sheet.name} 表跳过`)
            return
        }
        let newFileName = sheet.name.slice(sheet.name.indexOf('(') + 1, sheet.name.indexOf(')')) + '.json.txt'
        let outputFilePath = tempOutTXTdir + newFileName;
        let idsets = new Set()
        let nrows = sheet.data.length
        let ncols = sheet.data[0].length
        let curTableResult = []
        for (let index in sheet.data) {
            let id = sheet.data[index][0]
            if (Number(index) === 0) {
                if (String(sheet.data[0][0]).toUpperCase() !== 'ID') {
                    throw new Error(`${path} 的 ${sheet.name} 第一行属性不是id`)
                }
            }
            if (Number(index) > 2) {
                if (idsets.has(id)) {
                    throw new Error(`${path} 的 ${sheet.name} 第${index}行id重复`)
                }
                if (isNaN(Number(id))) {
                    continue
                }
                idsets.add(id)
            }
            let curRowResult = []
            let curRowData = sheet.data[index]
            for (let j = 0; j < ncols; j++) {
                let cell = curRowData[j] == undefined ? '' : String(curRowData[j])
                if (cell.includes('\t') || cell.includes('\n')) {
                    //\t \n是控制字符，用来分割单元格
                    cell = cell.replace(/\t/g, '')
                    cell = cell.replace(/\n/g, '')
                }
                curRowResult.push(cell)
            }
            console.log(curRowResult)
            curTableResult.push(curRowResult.join("\t"))
        }
        let ret = curTableResult.join('\n');
        fs.writeFileSync(outputFilePath, ret)
    })
}
try {
    listFiles(srcXlsxdir)

    clearDir(tempOutTSdir)
    try {
        child_process.execSync(`TableTool.exe ${tempOutTXTdir}  ${tempOutTSdir}`)

        child_process.execSync(`del ${desTXTdir}*.txt`)
        child_process.execSync(`copy /y ${tempOutTXTdir}*.txt ${desTXTdir}*.txt`)
        child_process.execSync(`copy /y ${tempOutTSdir}*.ts ${desTSdir}*.ts`)
        delDir(tempOutTSdir)
        console.log('Generated success!!')
    }
    catch (e) {
        throw e
    }
}
catch (e) {
    console.log('Generated 失败!!')
    console.log(e)
}
