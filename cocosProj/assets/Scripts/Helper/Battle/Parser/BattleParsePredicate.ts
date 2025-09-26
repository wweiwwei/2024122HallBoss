import BattleObject from "../BattleObject"
import { BattleProcessor } from "../BattleProcessor"
import BattleSkill from "../BattleSkill"
import BattleParserShared from "./BattleParserShared"
import BattleParseTargetSelect from "./BattleParseTargetSelect"

export const parse = (str: string) => {
    const hasTrim = str.trim()
    if (hasTrim === "ok") return (s: BattleSkill) => true
    return _parse(hasTrim)
}

type PredicateConfig = {
    base: { kind: string, param: string[] }[],
    special: { target: string, process: { kind: string, param: string }[], quantifier: { kind: string, param: string } }
}

const _parse: (str: string) => (s: BattleSkill) => boolean = (str: string) => {
    const data: PredicateConfig = JSON.parse(str)
    const p = data.base.map(d => {
        const p0 = Number(d.param[0])
        switch (d.kind) {
            case "eventHappen": return (s: BattleSkill) => {
                if (BattleProcessor.debugLog) console.log(`${s.launcher.logName} ${s.skillId} 技能发动判定 事件次数判定 已经过事件：${s.eventPass}，目标事件数:${p0}`)
                return s.eventPass >= p0
            }
            case "probability": {
                if (isNaN(p0)) {
                    const ast = BattleParserShared.parseValueExpr(d.param[0])
                    return (s: BattleSkill) => {
                        const rd = s.processor.getRandom()
                        const cp = ast.evalDouble(s)
                        if (BattleProcessor.debugLog) console.log(`${s.launcher.logName} ${s.skillId} 技能发动判定 概率判定 当前触发概率：${cp} 随机数：${rd}`)
                        return cp > rd
                    }
                } else {
                    return (s: BattleSkill) => {
                        const rd = s.processor.getRandom()
                        if (BattleProcessor.debugLog) console.log(`${s.launcher.logName} ${s.skillId} 技能发动判定 概率判定 当前触发概率：${p0} 随机数：${rd}`)
                        return p0 > rd
                    }
                }
            }
            case "coldDown": return (s: BattleSkill) => {
                const cdOk = p0 + s.lastLaunchRound
                if (BattleProcessor.debugLog) console.log(`${s.launcher.logName} ${s.skillId} 技能发动判定 冷却回合数判定 当前回合：${s.currentRound} 冷却完成回合：${cdOk}`)
                return s.currentRound >= cdOk
            }
            case "maxCount": return (s: BattleSkill) => {
                if (BattleProcessor.debugLog) console.log(`${s.launcher.logName} ${s.skillId} 技能发动判定 最大发动次数 最大次数：${p0}，已发动:${s.hasLaunchCount}`)
                return s.hasLaunchCount < p0
            }
            default: throw new Error(`解析错误 ${str}`)
        }
    })
    if (data.special) {
        const selectFunc = BattleParseTargetSelect.parseTargetSelect(data.special)
        const bf = BattleParserShared.parseBooleanExpr(data.special.quantifier.param.trim())
        let booleanFunc: (obj: BattleObject[]) => boolean
        switch (data.special.quantifier.kind) {
            case "all": booleanFunc = (obj) => obj.every(o => bf(o)); break;
            case "any": booleanFunc = (obj) => obj.some(o => bf(o)); break;
            default: `${str}解析失败`
        }
        p.push((s: BattleSkill) => {
            return booleanFunc(selectFunc(s))
        })
    }
    return (s: BattleSkill) => p.every(f => f(s))
}

export default { parse }