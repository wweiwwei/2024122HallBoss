import TSUtil from "../TSUtil";
import BattleObject from "./BattleObject";
import { BattleProcessor } from "./BattleProcessor";
import BattleSkill from "./BattleSkill";

// 为了快速检测带有继承关系的事件，事件以数字记录，通过位运算来判断是否为特定事件
// 例如beforeNormalAttack实际传递值为1 << 14 + 1 << 10 + 1 << 6 也就是说二进制第7，11，15位是1
// 那么在跟1 << 14,1 << 10,1 << 6这个三个数字进行按位与时，其值大于0，这三个事件的订阅均可以被触发

// 事件检测值
export const BattleEvent = {
    battleBegin: 1,
    enter: 1 << 1,
    quit: 1 << 2,
    roundBegin: 1 << 3,
    roundEnd: 1 << 4,
    beforeDamage: 1 << 6,
    afterDamage: 1 << 7,
    beforeBeDamaged: 1 << 8,
    afterBeDamaged: 1 << 9,
    beforeAttack: 1 << 10,
    afterAttack: 1 << 11,
    beforeBeAttacked: 1 << 12,
    afterBeAttacked: 1 << 13,
    beforeNormalAttack: 1 << 14,
    afterNormalAttack: 1 << 15,
    beforeBeNormalAttacked: 1 << 16,
    afterBeNormalAttacked: 1 << 17,
    afterCritical: 1 << 18,
}
Object.freeze(BattleEvent)

// 事件传递值
const valueMap = TSUtil.deepCopy(BattleEvent)
// 设置继承关系
valueMap.beforeAttack += valueMap.beforeDamage
valueMap.afterAttack += valueMap.afterDamage
valueMap.beforeBeAttacked += valueMap.beforeBeDamaged
valueMap.afterBeAttacked += valueMap.afterBeDamaged

valueMap.beforeNormalAttack += valueMap.beforeAttack
valueMap.afterNormalAttack += valueMap.afterAttack
valueMap.beforeBeNormalAttacked += valueMap.beforeBeAttacked
valueMap.afterBeNormalAttacked += valueMap.afterBeAttacked
Object.freeze(valueMap)

type BattleEventObserver = { handleEvent(e: number, o: BattleObject): void }
// 战斗事件总线
export class BattleEventBus {

    private _map: Map<number, BattleEventObserver[]> = new Map()

    constructor(private ctx: BattleProcessor) {

    }

    on(key: string, observer: BattleEventObserver) {
        if (key === "battleBegin") return
        const eventValue = BattleEvent[key]
        const list = this._map.get(eventValue)
        if (list) {
            if (!list.includes(observer)) list.push(observer)
        } else {
            this._map.set(eventValue, [observer])
        }
    }

    off(key: string, observer: BattleEventObserver) {
        if (key === "battleBegin") return
        const eventValue = BattleEvent[key]
        const list = this._map.get(eventValue)
        // 创建一个新列表而不是修改原来的列表，避免遍历错误
        if (list) this._map.set(eventValue, list.filter(s => s !== observer))
    }

    emit(key: keyof typeof BattleEvent, obj: BattleObject) {
        const value = valueMap[key]
        if (key === "battleBegin") {
            // 开始事件特殊处理，传入obj其实都是对象自身
            this.ctx.battleStaff.attackStaff.forEach(o => o.battleSkillObject.forEach(s => s.handleEvent(value, o)))
            this.ctx.battleStaff.defendStaff.forEach(o => o.battleSkillObject.forEach(s => s.handleEvent(value, o)))
            const attackProperty = this.ctx.battleStaff.attackStaff.map(o => o.passiveCalculate())
            const defendProperty = this.ctx.battleStaff.defendStaff.map(o => o.passiveCalculate())
            this.ctx.battleStaff.attackStaff.forEach((o, i) => o.passiveSettle(attackProperty[i]))
            this.ctx.battleStaff.defendStaff.forEach((o, i) => o.passiveSettle(defendProperty[i]))
        } else {
            if (BattleProcessor.debugLog) console.log(`事件广播 ${obj.name} key ${key} value ${value}`)
            this._map.forEach((list, k) => {
                if ((k & value) > 0) {
                    list.forEach(s => s.handleEvent(value, obj))
                }
            })
            // 默认所有角色都监听回合结束事件检查buff过期
            if (key === "roundEnd") {
                this.ctx.battleStaff.attackStaff.forEach(o => o.checkExpire(value, obj))
                this.ctx.battleStaff.defendStaff.forEach(o => o.checkExpire(value, obj))
            }
        }
    }

    static checkEvent(value: number, eventKey: string): boolean {
        return (BattleEvent[eventKey] & value) > 0
    }

}