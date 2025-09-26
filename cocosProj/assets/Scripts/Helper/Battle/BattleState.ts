import { BattleEventBus } from "./BattleEventBus";
import BattleObject from "./BattleObject";
import { BattleProcessor } from "./BattleProcessor";

export class BattleState {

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
        public key: string,
        public launcher: BattleObject,
        public target: BattleObject,
        public expireType: string,
        public expireEventTarget: string,
        public expireEvent: string,
        public expireRound: number,
        public dispelImmune: number,
    ) {
        this.beginRound = launcher.processor.roundCount
    }

    handleEvent(e: number, o: BattleObject) {
        if (this.isExpire(e, o)) this.target.removeState(this, "state")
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
        if (BattleProcessor.debugLog) console.log(`${this.target.logName} 状态移除 ${this.skillTip}`)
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
    isState(key: string) {
        return this.key === key
    }

    /** 获取目标 */
    getBaseTarget(key: string): BattleObject[] {
        switch (key) {
            case "launcher": return [this.launcher]
            case "target": return [this.target]
            default: return this.launcher.getBaseTarget(key)
        }
    }




}