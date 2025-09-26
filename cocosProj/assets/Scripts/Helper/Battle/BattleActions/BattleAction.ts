import BattleObject from "../BattleObject";

export class BattleAction {

    get value() { return Math.round(this.valueFunc(this)) }
    constructor(
        public type: "damage" | "recover",
        public launcher: BattleObject,
        public target: BattleObject,
        public hitBias: number,
        public critBias: number,
        public cdm: number,
        public dmg: number,
        public exdmg: number,
        public exempt: number, // 豁免设置
        public valueFunc: (s: BattleAction) => number,
    ) { }

    toString() {
        return `动作：发起者:${this.launcher.logName},目标:${this.target.logName},类型：${this.type},伤害：${this.value},命中修正：${this.hitBias},暴击修正：${this.critBias},暴击伤害：${this.cdm},增伤：${this.dmg},额外增伤：${this.exdmg},豁免判定：${this.exempt}`
    }

    /** 获取buff基础目标 */
    getBaseTarget(key: string): BattleObject[] {
        switch (key) {
            case "launcher": return [this.launcher]
            case "target": return [this.target]
            default: return this.launcher.getBaseTarget(key)
        }
    }

    // 豁免配置
    get isHitExempt() { return (this.exempt & (1 << 3)) > 0 }
    get isCritExempt() { return (this.exempt & (1 << 2)) > 0 }
    get isDamageScaleExempt() { return (this.exempt & (1 << 1)) > 0 }
    get isExDamageScaleExempt() { return (this.exempt & 1) > 0 }

}

export class BattleActionResult {

    constructor(
        public type: "damage" | "recover",
        public launcher: BattleObject,
        public receiver: BattleObject,
        public isCrit: boolean,
        public isHit: boolean,
        public finalDamage: number,
        public originLife: number,
        public finalRecover: number,
        public finalLife: number,
    ) { }

    toString() {
        return `动作结果：接收者：${this.receiver.logName},发起者:${this.launcher.logName},类型：${this.type},命中:${this.isHit},暴击：${this.isCrit},伤害：${this.finalDamage},恢复：${this.finalRecover},原生命值:${this.originLife},最终生命值：${this.finalLife}`
    }

}