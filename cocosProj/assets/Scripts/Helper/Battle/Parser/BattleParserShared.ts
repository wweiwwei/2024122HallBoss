import CalculateTool, { FormulaAst } from "../../../Utils/CalculateTool"
import { BattleAction } from "../BattleActions/BattleAction"
import BattleBuff from "../BattleBuff"
import BattleObject from "../BattleObject"
import BattleSkill from "../BattleSkill"

const test = (str: string, key: string) => {
    const s = str.slice(0, key.length)
    return s === key
}

const getParam = (str: string) => {
    const leftIndex = str.indexOf("(")
    let lc = 0 // 左括号数量
    let rc = 0 // 右括号数量
    let begin = leftIndex + 1
    let res: string[] = []
    if (leftIndex + 1 === str.length - 1) return res
    for (let i = leftIndex + 1; i < str.length - 1; i++) {
        if (str[i] === "(") lc++
        else if (str[i] === ")") rc++
        else if (str[i] === "," && lc === rc) {
            res.push(str.slice(begin, i).trim())
            begin = i + 1
        }
    }
    res.push(str.slice(begin, str.length - 1).trim())
    return res
}

const propertyKeyList = ["petLife", "petAttack", "str", "wit", "spd", "atk", "mhp", "hpr", "hp", "hit", "dod", "crt", "cim", "cdm", "crg", "dmg", "def", "star", "quality", "level", "exdmg", "exdef", "hurt", "recentDamage"]
const compareKeyList = [">=", "<=", "==", ">", "<"]
const targetKeyList = ["self", "enemy", "target", "launcher", "attacker", "victim"]

/** 解析布尔值公式 */
const parseBooleanExpr = (str: string) => {
    const hasTrim = str.trim()
    const key = compareKeyList.find(f => str.includes(f))
    if (key) {
        const split = hasTrim.split(key).map(s => s.trim())
        if (split.length !== 2) throw new Error(`判断解析失败 ${str}`)
        const e1 = parseValueExprForBooleanExpr(split[0])
        const e2 = parseValueExprForBooleanExpr(split[1])
        switch (key) {
            case ">=": return (o: BattleObject) => e1.evalDouble(o) >= e2.evalDouble(o)
            case "<=": return (o: BattleObject) => e1.evalDouble(o) <= e2.evalDouble(o)
            case "==": return (o: BattleObject) => e1.evalDouble(o) == e2.evalDouble(o)
            case ">": return (o: BattleObject) => e1.evalDouble(o) > e2.evalDouble(o)
            case "<": return (o: BattleObject) => e1.evalDouble(o) < e2.evalDouble(o)
            default: throw new Error(`判断解析失败 ${str}不是一个判断`)
        }
    } else {
        throw new Error(`判断解析失败 ${str}不是一个判断`)
    }
}
const getValueSingle = (k: string, p: BattleObject) => p.getBattleProperty(k)
const parseValueExprForBooleanExpr = (str: string) => {
    const ast: FormulaAst<BattleObject> = CalculateTool.parseFormulaAst(str, propertyKeyList)
    CalculateTool.bindDoubleFunc(ast, getValueSingle)
    return ast
}

const getValue1 = (k: string, s: BattleSkill) => s.getBaseTarget("launcher")[0].getBattleProperty(k)
const getValue2 = (k1: string, k2: string, s: BattleSkill) => s.getBaseTarget(k1)[0].getBattleProperty(k2)

/** 解析值公式，参数为技能 */
const parseValueExpr = (str: string) => {
    const ast: FormulaAst<BattleSkill> = CalculateTool.parseFormulaAst(str, propertyKeyList, targetKeyList)
    CalculateTool.bindDoubleFunc(ast, getValue1)
    CalculateTool.bindDoubleFuncForBinarySymbol(ast, getValue2)
    return ast
}

const getValue3 = (k: string, s: BattleBuff) => s.getBaseTarget("launcher")[0].getProperty(k)
const getValue4 = (k1: string, k2: string, s: BattleBuff) => s.getBaseTarget(k1)[0].getProperty(k2)
/** 解析值公式，参数为Buff */
const parValueExprForBuff = (str: string) => {
    const ast: FormulaAst<BattleBuff> = CalculateTool.parseFormulaAst(str, propertyKeyList, targetKeyList)
    CalculateTool.bindDoubleFunc(ast, getValue3)
    CalculateTool.bindDoubleFuncForBinarySymbol(ast, getValue4)
    return ast
}

const getValue5 = (k: string, s: BattleAction) => s.getBaseTarget("launcher")[0].getBattleProperty(k)
const getValue6 = (k1: string, k2: string, s: BattleAction) => s.getBaseTarget(k1)[0].getBattleProperty(k2)
/** 解析值公式，参数为Buff */
const parValueExprForAction = (str: string) => {
    const ast: FormulaAst<BattleAction> = CalculateTool.parseFormulaAst(str, propertyKeyList, targetKeyList)
    CalculateTool.bindDoubleFunc(ast, getValue5)
    CalculateTool.bindDoubleFuncForBinarySymbol(ast, getValue6)
    return ast
}
export default { test, getParam, propertyKeyList, parseBooleanExpr, parseValueExpr, parValueExprForBuff, parValueExprForAction }