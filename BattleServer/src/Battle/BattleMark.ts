import { BattleEventBus } from "./BattleEventBus";
import BattleObject from "./BattleObject";
import BattleSkill from "./BattleSkill";

export class BattleMark extends BattleSkill {
    private beginRound = 0
    constructor(
        skillId: number,
        launcher: BattleObject,
        public target: BattleObject,
        public expireType: string,
        public expireEventTarget: string,
        public expireEvent: string,
        public expireRound: number,
        public dispelImmune: number,
    ) {
        super(skillId, launcher)
        this.beginRound = launcher.processor.roundCount
    }

    initEvent() {
        console.log(`${this.target.name} 标记初始化 ${this.skillTip}`)
        this.info.event.forEach(data => {
            console.log(`${this.target.name} 标记订阅事件 ${data.key}`)
            this.processor.eventBus.on(data.key, this)
        })
    }

    offEvent(): void {
        this.info.event.forEach(data => this.processor.eventBus.off(data.key, this))
        console.log(`${this.target.name} 标记移除 ${this.skillTip}`)
    }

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

    /** 获取技能基础目标 */
    getBaseTarget(key: string): BattleObject[] {
        switch (key) {
            case "launcher": return [this.launcher]
            case "target": return [this.target]
            default: return this.launcher.getBaseTarget(key)
        }
    }

    handleEvent(e: number, o: BattleObject) {
        const isEvent = this.info.event.some(data => {
            return BattleEventBus.checkEvent(e, data.key) && this.getBaseTarget(data.target)[0] === o
        })
        if (isEvent) this.tryLaunch()
        if (this.isExpire(e, o)) this.target.removeState(this, "mark")
    }

    tryLaunch() {
        this.eventPass++
        console.log(`${this.target.name} 尝试发动标记 ${this.skillTip}`)
        if (this.info.predicate(this)) {
            const target = this.info.targetSelect(this)
            this.lastTarget = target
            if (target.length > 0) {
                console.log(`${this.target.name} 发动标记 ${this.skillTip}`)
                this.eventPass = 0
                this.lastLaunchRound = this.currentRound
                this.hasLaunchCount++
                this.info.skillEffect(this)
            }
        }
    }
}