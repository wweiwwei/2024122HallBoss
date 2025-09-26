
import xlsx from "node-xlsx";
import { TableData } from "./Types";
import { getConstraintFunc } from "./ConstraintCheck";

const fieldTransformAndCheck = (fields: string[], name: string) => {
    const checkS = (str: string) => {
        // 判断字符串是否为数字和字母组合  
        if (str.length === 0) return false;
        const zg = /^[0-9a-zA-Z_]*$/;

        if (!zg.test(str)) {
            return false;
        } else {
            return true;
        }
    }
    if (!fields.every(checkS)) {
        throw `${name}需要保证所有字段名由字母、数字或者下划线组成`;
    }
    const result = fields.map(f => f.trim()).map(f => f[0].toLowerCase() + f.slice(1));
    // id一词需要完全小写
    result[0] = result[0].toLowerCase();
    if (result[0] !== "id") {
        throw `${name}第一个字段不是id`;
    }
    if (result.length !== Array.from(new Set(result)).length) {
        throw `${name}含有重名字段`;
    }
    return result;
}

const parseTable = (tablePath: string): TableData[] => {
    const validTypes = new Set(["int", "int[]", "string", "string[]", "long", "long[]"]);
    // 解析流程
    const res = xlsx.parse(tablePath)
        .filter(s => s.name.startsWith("(") && s.name.endsWith(")"))
        .map(s => {
            const name = s.name.slice(1, -1);
            console.log(`解析${name}`);
            const cells = s.data as string[][];
            const fields = fieldTransformAndCheck(cells[0], name)
            const notes = cells[1].slice(0, fields.length).map(s => s.trim());
            const types = cells[2].slice(0, fields.length).map(s => s.toLowerCase().trim());
            if (types.some(t => !validTypes.has(t))) {
                throw `${name}含有不合法类型字段`;
            }
            // for (let i = 0; i <= fields.length; i++) {
            //     cells[3][i] = cells[3][i] ? cells[3][i] : "";
            // }
            // const constraints = cells[3].slice(0, fields.length).map(s => s.trim().split("|"));
            // const constraintFuncs: Function[][] = getConstraintFunc(constraints);
            const datas = cells
                .slice(3)
                .map(r => r.slice(0, fields.length).map(s => s.toString().trim().replace(/\n/g, "")))
                .map(r => {
                    const res: string[] = [];
                    for (let i = 0; i < fields.length; i++) {
                        res[i] = r[i] ? r[i] : "?";
                    }
                    return res;
                }).filter(r => r[0] !== "?");
            const idSet = new Set<string>()
            datas.forEach(r => {
                if (r[0] === "?") {
                    console.log(datas);
                    throw `${name}有空行，请确保空行被删除`
                }
                if (idSet.has(r[0])) {
                    console.log(datas);
                    throw `${name}含有重复id${r[0]}`;
                } else {
                    idSet.add(r[0]);
                }
            })
            return { name, fields, notes, types, datas }
        })

    // 校验流程
    // res.forEach((tbl) => {
    //     console.log(`校验${tbl.name}`)
    //     const cols = tbl.datas[0].map((v, i) => {
    //         const c: string[] = [];
    //         tbl.datas.forEach(r => c.push(r[i]));
    //         return c;
    //     })
    //     cols.forEach((col, i) => {
    //         console.log(`校验${tbl.fields[i]}字段`);
    //         tbl.constraintFuncs[i].forEach(f => f(tbl.types[i], col, res))
    //     })
    // })

    return res;
}

export default { parseTable }
