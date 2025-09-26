import EventName from "../../../Config/EventName";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import ArrayTool from "../../../Utils/ArrayTool";
import { BattleAction } from "../BattleActions/BattleAction";
import BattleBuff from "../BattleBuff";
import BattleBuffStrBuilder from "../BattleBuffStrBuilder";
import { BattleMark } from "../BattleMark";
import BattleObject from "../BattleObject";
import { BattleProcessor } from "../BattleProcessor";
import BattleSkill from "../BattleSkill";
import { BattleState } from "../BattleState";
import BattleParseEvent from "./BattleParseEvent";
import BattleParsePredicate from "./BattleParsePredicate";
import { BattleSkillInfo } from "./BattleParser";
import BattleParserShared from "./BattleParserShared";
import BattleParseTargetSelect from "./BattleParseTargetSelect";

const parse = (strs: string[]) => {
    const dataList = ArrayTool.chuncked(strs, 2)
    const funcList = dataList.map(data => {
        const key = data[0]
        const id = Number(data[1])
        return (() => {
            switch (key) {
                case "passive": return parsePassive(id)
                case "addBuff": return parseAddBuff(id)
                case "recover": return parseRecover(id)
                case "damage": return parseDamage(id)
                case "randomBuff": return parseRandomBuff(id)
                case "dispel": return parseDispel(id)
                case "addState": return parseAddState(id)
                case "addMark": return parseAddMark(id)
                case "directKill": return parseDirectKill(id)
                default: throw new Error(`${strs}解析失败`)
            }
        })()
    })
    return (s: BattleSkill) => funcList.forEach(f => f(s))
}

const getTargetFunc = (str: string) => {
    const func = BattleParseTargetSelect.parse(str)
    return (s: BattleSkill) => func(s)
}

//#region buff
const buffKeyList = ["str", "wit", "spd", "atk", "mhp", "hit", "dod", "crt", "cim", "cdm", "crg", "dmg", "def", "exdmg", "exdef"]

/** 预处理buff参数 */
const preprocessBuff = (p: {
    property: string,
    value: string,
}) => {
    if (!buffKeyList.includes(p.property)) throw new Error(`无效buffKey${p}`)
    const p1 = Number(p.value)
    const valueFunc = (() => {
        if (isNaN(p1)) {
            const ast = BattleParserShared.parValueExprForBuff(p.value)

            return (b: BattleBuff) => {
                return ast.evalDouble(b)
            }
        } else {
            return (b: BattleBuff) => p1
        }
    })()
    return valueFunc
}

const parsePassive = (id: number) => {
    const tbl = GTable.getBattlePassiveTblById(id)
    const valueFunc = preprocessBuff({ property: tbl.property, value: tbl.value })
    const targetFunc = getTargetFunc(tbl.target)
    return (s: BattleSkill) => {
        const target = targetFunc(s)
        const infoList: { name: string, property: string, value: number }[] = []
        target.forEach(obj => {
            const buff = new BattleBuff(
                s.skillId,
                tbl.property,
                valueFunc,
                s.launcher,
                obj,
                "round",
                "",
                "",
                -1,
                100,
                1
            )
            infoList.push({ name: obj.name, property: tbl.property, value: valueFunc(buff) })
            obj.addPassive(buff)
            if (BattleProcessor.debugLog) console.log(`${obj.logName} 添加被动 ${s.skillTip}`)
        })
        const buffStrBuilder = new BattleBuffStrBuilder(
            s.launcher.side, s.launcher.name, s.skillId, { type: "buff", info: infoList })
        Dispatcher.dispatchEvent(EventName.sendBattleSkillBuffEffect, [buffStrBuilder]);
    }
}

const parseAddBuff = (id: number) => {
    const tbl = GTable.getBattleAddBuffTblById(id)
    const valueFunc = preprocessBuff({ property: tbl.property, value: tbl.value })
    const targetFunc = getTargetFunc(tbl.target)
    return (s: BattleSkill) => {
        const target = targetFunc(s)
        const infoList: { name: string, property: string, value: number }[] = []
        target.forEach(obj => {
            const buff = new BattleBuff(
                s.skillId,
                tbl.property,
                valueFunc,
                s.launcher,
                obj,
                tbl.expireType,
                tbl.expireEventTarget,
                tbl.expireEvent,
                tbl.expireRound,
                tbl.maxLayer,
                tbl.dispelImmune
            )
            infoList.push({ name: obj.name, property: tbl.property, value: valueFunc(buff) })
            obj.addBuff(buff)
            if (BattleProcessor.debugLog) console.log(`${obj.logName} 添加Buff ${s.skillTip}`)
        })
        const buffStrBuilder = new BattleBuffStrBuilder(
            s.launcher.side, s.launcher.name, s.skillId, { type: "buff", info: infoList })
        Dispatcher.dispatchEvent(EventName.sendBattleSkillBuffEffect, [buffStrBuilder]);
    }
}

const parseRandomBuff = (id: number) => {
    const tbl = GTable.getBattleRandomBuffTblById(id)
    const buffPool = ArrayTool.chuncked(tbl.buff, 2).map(d => {
        const valueFunc = preprocessBuff({ property: d[0], value: d[1] })
        return { property: d[0], valueFunc }
    })
    const pb = tbl.probalility / 10000
    const targetFunc = getTargetFunc(tbl.target)
    return (s: BattleSkill) => {
        const target = targetFunc(s)
        const infoList: { name: string, property: string, value: number }[] = []
        target.forEach(obj => {
            const r1 = s.processor.getRandom();
            if (BattleProcessor.debugLog) console.log(`${s.skillTip} 尝试对 ${obj.logName} 附加buff 随机数 ${r1} 概率 ${pb}`)
            if (r1 > pb) return // 随机buff没有触发
            const r2 = s.processor.getRandom();
            const index = Math.floor(buffPool.length * r2);
            const data = buffPool[index]
            const buff = new BattleBuff(
                s.skillId,
                data.property,
                data.valueFunc,
                s.launcher,
                obj,
                tbl.expireType,
                tbl.expireEventTarget,
                tbl.expireEvent,
                tbl.expireRound,
                tbl.maxLayer,
                tbl.dispelImmune
            )
            infoList.push({ name: obj.name, property: data.property, value: data.valueFunc(buff) })
            obj.addBuff(buff)
            if (BattleProcessor.debugLog) console.log(`${obj.logName} 添加随机Buff ${s.skillTip}`)
        })
        const buffStrBuilder = new BattleBuffStrBuilder(
            s.launcher.side, s.launcher.name, s.skillId, { type: "buff", info: infoList })
        Dispatcher.dispatchEvent(EventName.sendBattleSkillBuffEffect, [buffStrBuilder]);
    }
}
//#endregion buff

//#region damage

/** 预处理buff参数 */
const preprocessDamage = (param: { value: string, exempt: string }) => {
    const exempt = Number("0b" + param.exempt)
    if (isNaN(exempt)) throw Error(`参数错误 ${param}`)
    const p0 = Number(param.value)
    if (isNaN(p0)) {
        const ast = BattleParserShared.parValueExprForAction(param.value)
        return { valueFunc: (s: BattleAction) => ast.evalDouble(s), exempt }
    } else {
        return { valueFunc: (s: BattleAction) => p0, exempt }
    }
}

/** 创建攻击动作 */
const createAttack = (data: { valueFunc: (a: BattleAction) => number, exempt: number; }, s: BattleSkill, target: BattleObject) => {
    const property = s.launcher.getBattlePropertyMap()
    const pro = s.launcher.processor
    return new BattleAction(
        "damage",
        s.launcher,
        target,
        property.hit + Math.round(pro.getRandom() * 10000),
        property.crt + Math.round(pro.getRandom() * 10000),
        property.cdm,
        property.dmg,
        property.exdmg,
        data.exempt,
        data.valueFunc
    )
}

const damageEvent = {
    normalAttack: {
        before: "beforeNormalAttack",
        beforeBe: "beforeBeNormalAttacked",
        afterBe: "afterBeNormalAttacked",
        after: "afterNormalAttack",
    },
    attack: {
        before: "beforeAttack",
        beforeBe: "beforeBeAttacked",
        afterBe: "afterBeAttacked",
        after: "afterAttack",
    },
    damage: {
        before: "beforeDamage",
        beforeBe: "beforeBeDamaged",
        afterBe: "afterBeDamaged",
        after: "afterDamage",
    }
} as const

const parseDamage = (id: number) => {
    const tbl = GTable.getBattleDamageTblById(id)
    const attackType = tbl.emitEvent
    const events = damageEvent[attackType]
    if (!events) throw new Error(`${attackType} 解析失败，无效类型`)
    const data = preprocessDamage({ value: tbl.value, exempt: tbl.exempt })
    const targetFunc = getTargetFunc(tbl.target)
    return (s: BattleSkill) => {
        if (attackType === "normalAttack" && s.launcher.isState("disarm")) {
            if (BattleProcessor.debugLog) console.log(`${s.launcher.logName}处于缴械状态，无法发动攻击`)
            return
        }
        const target = targetFunc(s)
        target.forEach(t => {
            const p = s.launcher.processor
            p.eventBus.emit(events.before, s.launcher)
            p.eventBus.emit(events.beforeBe, t)
            const action = createAttack(data, s, t)
            const res = t.receiveAction(action)
            if (res) s.launcher["_battlePropertyMap"].recentDamage = res.finalDamage
            p.eventBus.emit(events.afterBe, t)
            p.eventBus.emit(events.after, s.launcher)
            if (res && res.isHit && res.isCrit) {
                p.eventBus.emit("afterCritical", s.launcher)
            }
            if (BattleProcessor.debugLog) console.log(`${t.logName} 受到技能伤害 ${s.skillTip}`)
        })
    }
}

//#endregion damage

const parseRecover = (id: number) => {
    const tbl = GTable.getBattleRecoverTblById(id)
    const p0 = Number(tbl.value)
    const func = (() => {
        if (isNaN(p0)) {
            const ast = BattleParserShared.parValueExprForAction(tbl.value)
            return (a: BattleAction) => ast.evalDouble(a)
        } else {
            return (a: BattleAction) => p0
        }
    })()
    const targetFunc = getTargetFunc(tbl.target)
    return (s: BattleSkill) => {
        const target = targetFunc(s)
        target.forEach(t => {
            const action = new BattleAction(
                "recover", s.launcher, t, 0, 0, 0, 0, 0, 0, func
            )
            t.receiveAction(action)
            if (BattleProcessor.debugLog) console.log(`${t.logName} 受到技能治疗 ${s.skillTip}`)
        })
    }
}

const parseDispel = (id: number) => {
    const targetFunc = getTargetFunc("target")
    return (s: BattleSkill) => targetFunc(s).forEach(o => o.dispel())
}

const validState = ["disarm", "directKillImmune"]
const parseAddState = (id: number) => {
    const tbl = GTable.getBattleAddStateTblById(id)
    if (!validState.includes(tbl.state)) throw new Error(`参数错误${tbl.state}`)
    const targetFunc = getTargetFunc(tbl.target)
    return (s: BattleSkill) => {
        const target = targetFunc(s)
        target.forEach(t => {
            const state = new BattleState(s.skillId, tbl.state, s.launcher, t, tbl.expireType, tbl.expireEventTarget, tbl.expireEvent, tbl.expireRound, tbl.dispelImmune)
            t.addState(state)
        })
    }
}

const parseAddMark = (id: number) => {
    const tbl = GTable.getBattleAddMarkTblById(id)
    const targetFunc = getTargetFunc(tbl.target)
    const info: BattleSkillInfo = {
        id: tbl.id,
        event: BattleParseEvent.parse(tbl.triggerEvent),
        predicate: BattleParsePredicate.parse(tbl.triggerPredicate),
        targetSelect: BattleParseTargetSelect.parse(tbl.effectTarget),
        skillEffect: parse(tbl.skillEffect)
    }
    return (s: BattleSkill) => {
        const target = targetFunc(s)
        target.forEach(t => {
            const mark = new BattleMark(
                id, s.launcher, t, tbl.expireType, tbl.expireEventTarget, tbl.expireEvent, tbl.expireRound, tbl.dispelImmune
            )
            mark.setInfo(info)
            t.addMark(mark)
            if (BattleProcessor.debugLog) console.log(`${t.logName} 添加标记 ${s.skillTip}`)
        })
    }
}

const parseDirectKill = (id: number) => {
    const targetFunc = getTargetFunc("target")
    return (s: BattleSkill) => {
        const target = targetFunc(s)
        target.forEach(t => {
            const action = new BattleAction(
                "damage",
                s.launcher,
                t,
                0,
                0,
                0,
                0,
                0,
                0b1111,
                s => t.isState("directKillImmune") ? 1 : 9999999
            )
            t.receiveAction(action)
            if (BattleProcessor.debugLog) console.log(`${t.logName} 受到即死攻击 ${s.skillTip}`)
        })
    }
}

export default { parse }