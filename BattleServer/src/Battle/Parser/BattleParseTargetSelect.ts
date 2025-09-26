import BattleObject from "../BattleObject";
import BattleSkill from "../BattleSkill";
import BattleParserShared from "./BattleParserShared";

const targetList = ["self", "enemy", "selfTeam", "enemyTeam", "attacker", "target", "launcher"]
const targetOpList = ["asc", "desc", "take", "slice", "randomTake", "filter"]

type TargetSelectConfig = {
    process: { kind: string, param: string }[],
    target: string
}

const parse: (str: string) => (s: BattleSkill) => BattleObject[] = (str: string) => {
    const hasTrim = str.trim()
    if (targetList.includes(hasTrim)) {
        return s => s.getBaseTarget(hasTrim)
    }
    return parseTargetSelect(JSON.parse(str))
}

const parseTargetSelect = (data: TargetSelectConfig) => {
    if (targetList.indexOf(data.target) === -1) throw new Error(`目标选择解析失败，对象无效${data.target}`)
    const ps: ((obj: BattleObject[], s: BattleSkill) => BattleObject[])[] = data.process.map(pro => {
        if (targetOpList.indexOf(pro.kind) === -1) throw new Error(`目标选择解析失败，无效的目标操作${pro.kind}`)
        const p0 = pro.param
        switch (pro.kind) {
            case "asc":
                if (BattleParserShared.propertyKeyList.indexOf(p0) === -1) throw new Error(`${pro}解析失败，参数错误`)
                return (obj: BattleObject[], s: BattleSkill) => obj.sort((a, b) => a.getBattleProperty(p0) - b.getBattleProperty(p0))
            case "desc":
                if (BattleParserShared.propertyKeyList.indexOf(p0) === -1) throw new Error(`${pro}解析失败，参数错误`)
                return (obj: BattleObject[], s: BattleSkill) => obj.sort((a, b) => b.getBattleProperty(p0) - a.getBattleProperty(p0))
            case "take":
                if (isNaN(Number(p0))) throw new Error(`${pro}解析失败，参数错误`)
                return (obj: BattleObject[], s: BattleSkill) => obj.slice(0, Number(p0))
            case "slice":
                if (isNaN(Number(p0))) throw new Error(`${pro}解析失败，参数错误`)
                return (obj: BattleObject[], s: BattleSkill) => obj.slice(Number(p0))
            case "randomTake":
                if (isNaN(Number(p0))) throw new Error(`${pro}解析失败，参数错误`)
                return (obj: BattleObject[], s: BattleSkill) => {
                    if (Number(p0) >= obj.length) return obj
                    const res = []
                    for (let i = 0; i < Number(p0); i++) {
                        let index = Math.floor(s.processor.getRandom() * obj.length);
                        res.push(obj[index]);
                        obj.splice(index, 1);
                    }
                    return res
                }
            case "filter":
                const bf = BattleParserShared.parseBooleanExpr(p0)
                return (obj: BattleObject[], s: BattleSkill) => obj.filter(o => bf(o))
            default: throw new Error(`${pro}解析失败，参数错误`)
        }
    })
    const key = data.target
    if (ps.length === 0) {
        return (s: BattleSkill) => s.getBaseTarget(key)
    } else {
        return (s: BattleSkill) => {
            let t = s.getBaseTarget(key)
            ps.forEach(p => t = p(t, s))
            return t
        }
    }
}

export default { parse, parseTargetSelect }