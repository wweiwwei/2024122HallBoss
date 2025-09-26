
import GameDef from "../../Config/GameDef";
import { BattleEventBus } from "./BattleEventBus";
import BattleObject from "./BattleObject";
import { BattleProcessor } from "./BattleProcessor";

export default class BattleBuff {
    get skillTip() {
        const tbl = GTable.getBattleSkillTblById(this.skillId)
        if (tbl) {
            return tbl.Tip
        } else {
            const tbl = GTable.getBattleAddMarkTblById(this.skillId)
            return tbl.tip
        }
    }
    get processor() { return this.launcher.processor }
    private beginRound = 0
    constructor(
        public skillId: number,
        public property: string,
        public valueFunc: (b: BattleBuff) => number,
        public launcher: BattleObject,
        public target: BattleObject,
        public expireType: string,
        public expireEventTarget: string,
        public expireEvent: string,
        public expireRound: number,
        public maxLayer: number,
        public dispelImmune: number,
    ) {
        // buff可能在非战斗时结算，此时processor为空
        this.beginRound = launcher.processor?.roundCount
    }

    layer: number = 1

    handleEvent(e: number, o: BattleObject) {
        if (this.isExpire(e, o)) this.target.removeState(this, "buff")
    }

    initEvent() {
        if (this.expireType === "event") {
            this.processor.eventBus.on(this.expireEvent, this)
        }
    }

    offEvent() {
        if (this.expireType === "event") {
            this.processor.eventBus.off(this.expireEvent, this)
        }
        if (BattleProcessor.debugLog) console.log(`${this.target.logName} buff移除 ${this.skillTip}`)
    }

    /** 获取buff效果 */
    getEffect(): { key: string; value: number; }[] {
        const value = Math.round(this.valueFunc(this) * this.layer)
        switch (this.property) {
            case "str": return [
                { key: this.property, value },
                { key: "atk", value: value * GameDef.EmployeeConst.strengthAttack }
            ]
            case "wit": return [
                { key: this.property, value },
                { key: "crt", value: value * GameDef.EmployeeConst.witCrit },
                { key: "mhp", value: value * 150 }
            ]
            case "spd": return [
                { key: this.property, value },
                { key: "dod", value: value * GameDef.EmployeeConst.speedAgility },
                { key: "mhp", value: value * 150 }
            ]
            default: return [{ key: this.property, value }]
        }
    }

    /** 获取buff基础目标 */
    getBaseTarget(key: string): BattleObject[] {
        switch (key) {
            case "launcher": return [this.launcher]
            case "target": return [this.target]
            default: return this.launcher.getBaseTarget(key)
        }
    }

    /** 是否已过期，需要移除 */
    isExpire(e: number, o: BattleObject): boolean {
        let expire = false
        if (this.expireType === "event") {
            expire = BattleEventBus.checkEvent(e, this.expireEvent) && this.getBaseTarget(this.expireEventTarget)[0] === o
        } else if (this.expireType === "round") {
            if (BattleEventBus.checkEvent(e, "roundEnd")) {
                expire = this.processor.roundCount >= this.beginRound + this.expireRound
            }
        }
        if (expire) this.offEvent()
        return expire
    }

    /** buff是否可合并 */
    isCanCombine(b: BattleBuff): boolean {
        return b.skillId === this.skillId
    }

    /** 加一层buff，并刷新buff持续事件 */
    addLayer() {
        if (this.maxLayer > this.layer) this.layer++
        // buff可能在非战斗时结算，此时processor为空
        this.beginRound = this.launcher.processor?.roundCount
        if (BattleProcessor.debugLog) console.log(`${this.target.logName} ${this.skillTip} buff刷新 当前层数${this.layer}`)
    }
}