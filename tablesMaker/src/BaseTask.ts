import fs from 'fs';
import _ from 'lodash';
import FileTool from './FileTool';
import KotlinConfigPoolTemplate from './KotlinTemplate/KotlinConfigPoolTemplate';
import ScalaConfigPoolTemplate from './ScalaTemplate/ScalaConfigPoolTemplate';
import TabelParser from './TabelParser';
import TsConfigPoolTemplate from './TsTemplate/TsConfigPoolTemplate';
import { CodeResult, TableData } from './Types';

export const parseTable = (sourcePath: string[]) => {
    console.log(`获取文件目录`);
    const files = _.chain(sourcePath)
        .map(path => FileTool.getAllFileByPostfix(path, ".xlsx").map(f => path + f))
        .reduce((a, b) => a.concat(b))
        .value();
    files.forEach(f => console.log(f));
    console.log(`读取到${files.length}个文件`);

    console.log(`开始解析表格`);
    const datas = files
        .map(f => TabelParser.parseTable(f))
        .reduce((a, b) => a.concat(b));
    console.log(`表格数据解析完成,共${datas.length}个表格`);
    // 完成关键词冲突替换
    return datas.map(data => {
        data.fields = data.fields.map(f => f == "type" ? "kind" : f).map(f => f == "package" ? "packageId" : f)
        return data;
    })
}

export const copyTable = (datas: TableData[], tableTargetPath: string[]) => {
    console.log("拷贝表文件");

    const tableMap: any = {};
    tableMap["tableSchema"] = datas.map(data => {
        return { name: data.name + "Tbl", fields: data.fields, types: data.types };
    });
    datas.forEach(data => {
        tableMap[data.name + "Tbl"] = data.datas.map(row => row.join("\t")).join("\n");
    })
    const tableStr = JSON.stringify(tableMap);
    tableTargetPath.forEach(path => {
        fs.writeFileSync(path + "table.json", tableStr);
    })
    console.log("写入表文件", "table.json");
}

export const copyCode = (langType: "kotlin" | "scala" | "typescript", datas: TableData[], targetCodePath: string[]) => {
    const code = (() => {
        switch (langType) {
            case "kotlin": return [KotlinConfigPoolTemplate.generateCode(datas)]
            case "scala": return [ScalaConfigPoolTemplate.generateCode(datas)]
            case "typescript": return [TsConfigPoolTemplate.generateCode(datas)]
            default: throw "不支持该语言"
        }
    })()
    console.log("对比代码文件");
    targetCodePath.forEach(path => {
        const oldCodefiles = fs.readdirSync(path);
        code.forEach((codeData, i) => {
            const oldfilePath = path + codeData.name;
            if (oldCodefiles.indexOf(codeData.name) === -1) {
                console.log("新增代码文件", codeData.name);
                fs.writeFileSync(oldfilePath, codeData.code);
            } else {
                const oldcontent = fs.readFileSync(oldfilePath, "utf-8");
                if (oldcontent !== codeData.code) {
                    fs.writeFileSync(oldfilePath, codeData.code);
                    console.log("更新代码文件", codeData.name);
                }
            }
        });
    })
}

const getVersionName = () => {
    const date = new Date()
    const Y = date.getFullYear()
    const M = date.getMonth()
    const D = date.getDate()
    const h = date.getHours()
    const m = date.getMinutes()
    const s = date.getSeconds()
    const ms = date.getTime() % 1000
    return `${Y}_${M}_${D}_${padZero(h, 2)}_${padZero(m, 2)}_${padZero(s, 2)}_${padZero(ms, 3)}`
}

const padZero = (num: number, digit: number) => {
    const s = num.toString()
    const needPad = digit - s.length
    if (needPad > 0) {
        return "0".repeat(needPad) + s
    } else {
        return s
    }
}

export const baseUpload = async (sourcePath: string, baseURL: string, path: string) => {
    console.log(`上传: sourcePath ${sourcePath} baseURL ${baseURL} path ${path}`)
    const data = fs.readFileSync(sourcePath, "utf-8")
    const axios = require('axios').default;
    const instance = axios.create({
        baseURL: baseURL,
        timeout: 30000,
        headers: { 'Content-Type': 'application/json' }
    });
    const res = await instance.post(path, { data, version: getVersionName(), secret: " " })
    console.log("上传结果", res.data);
}