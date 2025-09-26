import { TableData, ValidTypes } from "./Types";

// 在区间内
const between = (min: number, max: number) => {
    return (type: ValidTypes, col: string[]) => {
        col.forEach(value => {
            if (type === "int") {
                const valid = Number(value) >= min && Number(value) <= max;
                if (!valid) throw `范围校验未通过，${value}不在${min}和${max}之间`;
            } else if (type === "int[]") {
                const values = value.split("|").map(v => Number(v));
                values.forEach(v => {
                    const valid = v >= min && v <= max;
                    if (!valid) throw `范围校验未通过，${v}不在${min}和${max}之间`;
                })
            } else {
                throw `范围校验未通过，${type}类型不能进行范围校验`;
            }
        })
    }
}

// 非空校验，无参，直接使用
const notEmpty = (type: ValidTypes, col: string[]) => {
    col.forEach(value => {
        const valid = value !== "?";
        if (!valid) throw `非空校验未通过，请检查是否含有空单元格`;
    })
}

// 获取匹配列的有效值集合
const _getValidSet = (target: string, tableDatas: TableData[]) => {
    const [tblName, field] = target.split(".");
    const tbl = tableDatas.filter(data => data.name === tblName)[0];
    if (!tbl) throw `匹配失败，未找到表${tblName}`;
    const fieldIndex = tbl.fields.indexOf(field[0].toLowerCase() + field.slice(1));
    if (fieldIndex === -1) throw `匹配失败，未找到表${tblName}的${field}字段`;
    if (tbl.types[fieldIndex] !== "int" && tbl.types[fieldIndex] !== "string") throw `匹配失败，${tblName}的${field}字段并非int或者string类型，不能用于匹配`;
    return new Set(tbl.datas.map(r => r[fieldIndex]));
}

// 匹配列，其中一列含匹配值即可
const matchSome = (targetFields: string[]) => {
    return (type: ValidTypes, col: string[], tableDatas: TableData[]) => {
        const validSets: Set<string>[] = targetFields.map(target => _getValidSet(target, tableDatas));
        if (type === "int" || type === "string") {
            col.forEach(v => {
                if (!validSets.some(s => s.has(v))) throw `匹配校验未通过，${v}为无效值`
            })
        } else if (type === "int[]" || type === "string[]") {
            col.forEach(value => {
                const values = value.split("|");
                values.forEach(v => {
                    if (!validSets.some(s => s.has(v))) throw `匹配校验未通过，${v}为无效值`
                })
            })
        } else {
            throw `匹配校验未通过，${type}类型不能进行匹配校验`;
        }
    }
}

// 匹配列，所有列都必须匹配
const matchEvery = (targetFields: string[]) => {
    return (type: ValidTypes, col: string[], tableDatas: TableData[]) => {
        const validSets: Set<string>[] = targetFields.map(target => _getValidSet(target, tableDatas));
        if (type === "int" || type === "string") {
            col.forEach(v => {
                if (!validSets.every(s => s.has(v))) throw `匹配校验未通过，${v}为无效值`
            })
        } else if (type === "int[]" || type === "string[]") {
            col.forEach(value => {
                const values = value.split("|");
                values.forEach(v => {
                    if (!validSets.every(s => s.has(v))) throw `匹配校验未通过，${v}为无效值`
                })
            })
        } else {
            throw `匹配校验未通过，${type}类型不能进行匹配校验`;
        }
    }
}

// 匹配列，参数为字段，格式为：表名.字段名
const match = (target: string) => {
    return (type: ValidTypes, col: string[], tableDatas: TableData[]) => {
        const validSet = _getValidSet(target, tableDatas);
        if (type === "int" || type === "string") {
            col.forEach(v => {
                if (!validSet.has(v)) throw `匹配校验未通过，${v}为无效值`
            })
        } else if (type === "int[]" || type === "string[]") {
            col.forEach(value => {
                const values = value.split("|");
                values.forEach(v => {
                    if (!validSet.has(v)) throw `匹配校验未通过，${v}为无效值`
                })
            })
        } else {
            throw `匹配校验未通过，${type}类型不能进行匹配校验`;
        }
    }
}

// 对单个单元格自定义校验，参数为校验函数
const checkCell = (checkFunc: (cell: string) => boolean) => {
    "cd,1000".split
    return (type: ValidTypes, col: string[]) => {
        if (type === "int" || type === "string") {
            col.forEach(v => {
                try {
                    if (!checkFunc(v)) throw `单元格自定义校验未通过，${v}为无效值`
                } catch (e) {
                    console.log(e)
                    throw `单元格自定义校验未通过，${v}为无效值`
                }
            })
        } else if (type === "int[]" || type === "string[]") {
            col.forEach(value => {
                const values = value.split("|");
                values.forEach(v => {
                    try {
                        if (!checkFunc(v)) throw `自定义校验未通过，${v}为无效值`
                    } catch (e) {
                        console.log(e)
                        throw `单元格自定义校验未通过，${v}为无效值`
                    }
                })
            })
        } else {
            throw `单元格自定义校验未通过，${type}类型不能进行匹配校验`;
        }
    }
}

// 枚举，参数为字符串数组，注意字符串的双引号
const Enum = (valid: string[]) => {
    const validSet = new Set(valid);
    return (type: ValidTypes, col: string[]) => {
        if (type === "int" || type === "string") {
            col.forEach(v => {
                if (!validSet.has(v)) throw `自定义校验未通过，${v}为无效值`
            })
        } else if (type === "int[]" || type === "string[]") {
            col.forEach(value => {
                const values = value.split("|");
                values.forEach(v => {
                    if (!validSet.has(v)) throw `自定义校验未通过，${v}为无效值`
                })
            })
        } else {
            throw `自定义校验未通过，${type}类型不能进行匹配校验`;
        }
    }
}

// 唯一，无参，直接使用
const unique = (type: ValidTypes, col: string[]) => {
    if (type === "int" || type === "string") {
        // col.forEach(value => {
        //     const valid = value !== "?";
        //     if (!valid) throw `唯一性校验未通过，请检查是否含有空单元格`;
        // })
        const colNotEmpty = col.filter(cell => cell !== "?");
        if (new Set(colNotEmpty).size !== col.length) throw `唯一性校验未通过，请检查是否含有重复元素`;
    } else {
        throw `唯一性校验未通过，${type}类型不能进行唯一性校验`;
    }
}

const IdRange = (range: number) => {
    return between(range * 10000, range * 10000 + 9999);
}

export const getConstraintFunc = (constraints: string[][]): Function[][] => {
    return constraints.map(r => r.map(s => s.length > 0 ? eval(s) : () => { }))
}