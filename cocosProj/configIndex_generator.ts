// @ts-ignore
import fs = require("fs")

const path = "./assets/resources/Table/GameConfig.json.txt"
const desPath = "./assets/Scripts/TableIndex/ConfigIndex.ts"
const txt: string = fs.readFileSync(path, 'utf-8')

const pathList = txt.split("\n").slice(3)
    .map(r => r.split("\t")[3].trim()).map(p => p.split("/"))
const noteList = txt.split("\n").slice(3)
    .map(r => r.split("\t")[1].trim())
const typeList = txt.split("\n").slice(3)
    .map(r => r.split("\t")[4].trim())
console.log("已读取表格")
pathList.forEach(x => console.log(x))
console.log(`开始生成代码，一共${pathList.length}项配置`)
const template = `
import { Item } from "../Entity/Item"
import { GameConfigTbl } from "../tblDataManager/GameConfigTbl";
import ArrayTool from "../Utils/ArrayTool"

//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ConfigIndex {

    config: CommonConfig = (() => {
        const res: any = {}
        const arr: GameConfigTbl[] = ArrayTool.ObjectToArray(GTable.getAllGameConfigTbl());
        arr.forEach(t => {
            const [p1, p2] = t.configPath.split("/")
            if (!res[p1]) res[p1] = {}
            res[p1][p2] = adaptorMap[t.adaptor](t.config)
        })
        return res
    })()

}

export type CommonConfig = {
【config】
}

/**
* aInt:转化为int
* aIntArr:转化为int数组
* aLong:转化为long
* aLongArr:转化为long数组
* aDouble:转化为double
* aDoubleArr:转化为double数组
* aString:转化为string
* aStringArr:转化为string数组
* aItem:转化为Item
* aItemArr:转化为Item数组
*/
const adaptorMap = {
    aInt: (origin: string[]) => origin.map(x => Number(x))[0],
    aIntArr: (origin: string[]) => origin.map(x => Number(x)),
    aLong: (origin: string[]) => origin.map(x => Number(x))[0],
    aLongArr: (origin: string[]) => origin.map(x => Number(x)),
    aDouble: (origin: string[]) => origin.map(x => Number(x))[0],
    aDoubleArr: (origin: string[]) => origin.map(x => Number(x)),
    aString: (origin: string[]) => origin[0],
    aStringArr: (origin: string[]) => origin,
    aItem: (origin: string[]) => Item.fromItemArray(origin.map(x => Number(x)))[0],
    aItemArr: (origin: string[]) => Item.fromItemArray(origin.map(x => Number(x))),
}

`

const Template1 = `    【p1】: {
【fieldList】
    }`

const Template2 = `        /** 【note】 */
        【p2】: 【type】,`
const typeMap = {
    aInt: "number",
    aIntArr: "number[]",
    aLong: "number",
    aLongArr: "number[]",
    aDouble: "number",
    aDoubleArr: "number[]",
    aString: "string",
    aStringArr: "string[]",
    aItem: "Item",
    aItemArr: "Item[]",
}
let res = []
const p1Set = new Set(pathList.map(s => s[0]))
p1Set.forEach(p => {
    let temp = []
    pathList.forEach((s, index) => {
        if (s[0] === p) {
            temp.push(Template2.replace("【note】", noteList[index])
                .replace("【p2】", s[1])
                .replace("【type】", typeMap[typeList[index]]))
        }
    })
    res.push(Template1.replace("【p1】", p)
        .replace("【fieldList】", temp.join("\n")))
})
const code = template.replace("【config】", res.join("\n"))
console.log(code)
fs.writeFileSync(desPath, code)
console.log("代码生成完毕")