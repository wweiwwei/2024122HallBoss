import FileTool from "./src/FileTool";
import TabelParser from "./src/TabelParser";
import TsConfigPoolTemplate from "./src/TsTemplate/TsConfigPoolTemplate";
import fs from 'fs';
import Secure from "./src/Secure/Secure";

const sourcePath = "../客户端表格/";

console.log(`获取文件目录`);
const files = FileTool.getAllFileByPostfix(sourcePath, ".xlsx");
files.forEach(f => console.log(f));
console.log(`读取到${files.length}个文件`)


console.log(`开始解析表格`);
const datas = files
    .map(f => TabelParser.parseTable(sourcePath + f))
    .reduce((a, b) => a.concat(b));
console.log(`表格数据解析完成,共${datas.length}个表格`);
console.log(`开始生成ts文件`);
const code = TsConfigPoolTemplate.generateCode(datas);

// 移动到目标文件夹
const targetCodePath = "../cocosProj/assets/script/TableSchema/";
const targetTablePath = "../tableServer/tables/";
const tableRemotePath = "http://localhost:16688/";

const copyTable = (splitCount: number) => {
    console.log("拷贝表文件");

    let urls = [];
    for (let i = 0; i < splitCount; i++) {
        urls.push(tableRemotePath + i + ".json");
    }

    const tableMap: any = {};
    tableMap["tableSchema"] = datas.map(data => {
        return { name: data.name + "Tbl", fields: data.fields, types: data.types };
    });
    datas.forEach(data => {
        tableMap[data.name + "Tbl"] = data.datas.map(row => row.join("\t")).join("\n");
    })
    const tableStr = JSON.stringify(tableMap);

    // todo 加密文件
    const enc = tableStr;
    const encs = [];
    for (let i = 0; i < splitCount; i++) {
        const begin = (enc.length - (enc.length % splitCount)) * i / splitCount;
        let length = (enc.length - (enc.length % splitCount)) / splitCount;
        if (i == splitCount - 1) {
            length = enc.length;
        }
        encs.push(enc.substring(begin, begin + length));
    }
    console.log("完成数据切分");
    if (encs.join("") == enc) {
        console.log("一致性校验通过")
    } else {
        console.log("一致性校验未通过")
        encs.forEach(e => console.log(e.length))
        console.log(encs.join("").length)
        console.log(enc.length)
    }
    fs.writeFileSync(targetTablePath + "table.json", JSON.stringify({ "urls": urls }));
    console.log("写入表文件", "table.json");
    urls.forEach((url, index) => {
        fs.writeFileSync(targetTablePath + index + ".json", JSON.stringify({ "data": encs[index], "size": encs[index].length, "md5": Secure.MD5(encs[index]) }));
        console.log("写入表文件", index + ".json");
    })
}

const copyCode = () => {
    console.log("对比代码文件");
    const newCodefiles = [code.name];
    const oldCodefiles = fs.readdirSync(targetCodePath);
    newCodefiles.forEach(f => {
        const oldfilePath = targetCodePath + "/" + f;
        if (oldCodefiles.indexOf(f) === -1) {
            console.log("新增代码文件", f);
            fs.writeFileSync(oldfilePath, code.code);
        } else {
            const oldcontent = fs.readFileSync(oldfilePath, "utf-8");
            if (oldcontent !== code.code) {
                fs.writeFileSync(oldfilePath, code.code);
                console.log("更新代码文件", f);
            }
        }
    });
}

copyTable(3);
copyCode();
