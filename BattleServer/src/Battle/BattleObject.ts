
import TSUtil from "../TSUtil";
import { BattleAction, BattleActionResult } from "./BattleActions/BattleAction";
import BattleBuff from "./BattleBuff";
import { BattleEvent } from "./BattleEventBus";
import { BattleMark } from "./BattleMark";
import { BattleProcessor, RoundSide } from "./BattleProcessor";
import { ReplayInfo, ReplayInfoType } from "./BattleReplay";
import BattleSkill from "./BattleSkill";
import { BattleState } from "./BattleState";

export default class BattleObject {

    public level: number;
    public img: string;
    public name: string;
    public star: number;
    public quality: number;

    private battleSkills: number[] = [];
    private passives: BattleBuff[] = [];
    private buffs: BattleBuff[] = [];
    private states: BattleState[] = [];
    private marks: BattleMark[] = [];
    battleSkillObject: BattleSkill[] = [];

    get logName() { return (this.side === RoundSide.Attack ? "攻方" : "守方") + this.name }

    public side: RoundSide;
    private index: number;
    processor: BattleProcessor;
    private _battlePropertyMap = new BattlePropertyMap()
    constructor(private info: BattleObjectInfo) {
        this.quality = info.quality;
        this.level = info.lv;
        this.img = info.img;
        this.name = info.name;
        this.star = info.star;
        this._battlePropertyMap.mhp = info.maxLife
        this._battlePropertyMap.hp = info.maxLife
        this._battlePropertyMap.atk = info.attack
        this._battlePropertyMap.str = info.strength
        this._battlePropertyMap.wit = info.wit
        this._battlePropertyMap.spd = info.speed
        this._battlePropertyMap.hit = info.hit
        this._battlePropertyMap.dod = info.agility
        this._battlePropertyMap.crt = info.crit
        this._battlePropertyMap.cim = info.crit_immune
        this._battlePropertyMap.cdm = info.crit_damage
        this._battlePropertyMap.crg = info.cirt_resistance
        this._battlePropertyMap.dmg = info.damage_enforce
        this._battlePropertyMap.def = info.defend
        this._battlePropertyMap.star = info.star
        this._battlePropertyMap.quality = info.quality
        this._battlePropertyMap.level = info.lv
        this._battlePropertyMap.exdmg = 0
        this._battlePropertyMap.exdef = 0
        this._battlePropertyMap.hurt = 0
        this._battlePropertyMap.recentDamage = 0
        this._battlePropertyMap.petLife = info.petLife ?? 0
        this._battlePropertyMap.petAttack = info.petAttack ?? 0
        this.battleSkills = info.skills;
        this.battleSkillObject = this.battleSkills.map(s => {
            const skill = new BattleSkill(s, this)
            const info = GIndex.battle.skillInfoMap.get(s)
            skill.setInfo(info)
            return skill
        });
    }

    /** 初始化，绑定战场信息 */
    init(processor: BattleProcessor, index: number, side: RoundSide) {
        this.processor = processor;
        this.index = index;
        this.side = side;
    }

    enter() {
        this.battleSkillObject.forEach(s => s.initEvent())
        this.processor.eventBus.emit("enter", this)
    }

    quit() {
        this.processor.eventBus.emit("quit", this)
        this.battleSkillObject.forEach(s => s.offEvent())
    }

    /** 获取不含buff加成的基础属性 */
    getProperty(key: string): number {
        if (key === "hpr") return this._battlePropertyMap.hp / this.getBattleProperty("mhp")
        return this._battlePropertyMap[key]
    }

    /** 获取不含buff加成的完整属性 */
    getPropertyMap() {
        return this._battlePropertyMap
    }

    /** 获取buff结算后的特定属性 */
    getBattleProperty(key: string): number {
        if (key === "hpr") return this._battlePropertyMap.hp / this.getBattleProperty("mhp")
        const effect = this.buffs.filter(b => {
            switch (key) {
                case "mhp": return ["mhp", "wit", "spd"].includes(b.property)
                case "atk": return ["atk", "str"].includes(b.property)
                case "crt": return ["crt", "wit"].includes(b.property)
                case "dod": return ["dod", "spd"].includes(b.property)
                default: return b.property === key
            }
        }).map(b => b.getEffect())
        let res = this._battlePropertyMap[key]
        effect.forEach(e => e.forEach(ee => res += ee.value))
        if (key === "mhp") res += this._battlePropertyMap.petLife
        if (key === "atk") res += this._battlePropertyMap.petAttack
        return res
    }

    /** 获取完整的buff结算后属性 */
    getBattlePropertyMap(): BattlePropertyMap {
        const effect = this.buffs.map(p => p.getEffect())
        const res = TSUtil.deepCopy(this._battlePropertyMap)
        effect.forEach(e => e.forEach(ee => res[ee.key] += ee.value))
        // console.log("所有buff", this.buffs.length, JSON.stringify(effect))
        res.atk += this._battlePropertyMap.petAttack
        res.mhp += this._battlePropertyMap.petLife
        return res
    }

    /** 获取当前object的拷贝（未初始化状态） */
    getCopy(): BattleObject {
        return new BattleObject(this.info);
    }

    /** 获取信息对象（用于网络传递的持久化对象） */
    getInfo(): BattleObjectInfo {
        return this.info
    }

    /** 被动buff结算 */
    passiveCalculate(): BattlePropertyMap {
        const effect = this.passives.map(p => p.getEffect())
        const res = TSUtil.deepCopy(this._battlePropertyMap)
        effect.forEach(e => e.forEach(ee => res[ee.key] += ee.value))
        res.hp = res.mhp + res.petLife
        return res
    }

    passiveSettle(map: BattlePropertyMap) {
        this._battlePropertyMap = map
    }

    /** 上一个攻击自身的角色 */
    private lastAttacker: BattleObject = null

    /** 获取目标 */
    getBaseTarget(key: string): BattleObject[] {
        switch (key) {
            case "self": return [this]
            case "enemy": return [this.processor.battleStaff.getEnemyOnField(this.side)]
            case "selfTeam": return this.processor.battleStaff.getAllSelf(this.side).filter(o => o.isALive())
            case "enemyTeam": return this.processor.battleStaff.getAllEnemy(this.side).filter(o => o.isALive())
            case "attacker": return [this.lastAttacker]
            default: throw new Error(`battle error invalid key ${key}`)
        }
    }

    /** 检查buff是否过期 */
    checkExpire(e: number, obj: BattleObject) {
        this.buffs = this.buffs.filter(b => !b.isExpire(e, obj))
        this.states = this.states.filter(s => !s.isExpire(e, obj))
        this.marks = this.marks.filter(m => !m.isExpire(e, obj))
    }

    /** 是否存活 */
    isALive(): boolean {
        return this._battlePropertyMap.hp > 0
    }

    /** 附加被动 */
    addPassive(buff: BattleBuff) {
        const combinable = this.passives.find(b => b.isCanCombine(buff));
        if (combinable) combinable.addLayer();
        else this.passives.push(buff);
    }

    /** 附加buff */
    addBuff(buff: BattleBuff) {
        const combinable = this.buffs.find(b => b.isCanCombine(buff));
        if (combinable) combinable.addLayer();
        else {
            if (BattleProcessor.debugLog) console.log(`${this.logName} buff ${buff.skillTip} 被添加`)
            this.buffs.push(buff);
            buff.initEvent()
        }
    }

    /** 移除状态 */
    removeState(state: BattleBuff | BattleMark | BattleState, type: "buff" | "mark" | "state") {
        switch (type) {
            case "buff": this.buffs = this.buffs.filter(b => b !== state); return;
            case "mark": this.marks = this.marks.filter(b => b !== state); return;
            case "state": this.states = this.states.filter(b => b !== state); return;
        }
    }

    /** 发动普攻 */
    normalAttack() {
        if (!this.isALive()) return;
        if (BattleProcessor.debugLog) console.log(`${this.processor.roundCount}回合 ${this.logName}发起普通攻击 角色属性${this.getBattlePropertyMap().toString()}`)
        if (this.isState("disarm")) {
            if (BattleProcessor.debugLog) console.log(`${this.logName}处于缴械状态，无法发动攻击`)
            return
        }
        const target = this.getBaseTarget("enemy")[0];
        // console.log("发起普攻", JSON.stringify(property))
        const pro = this.processor
        if (target != null && target.isALive()) {
            const p = this.processor
            p.eventBus.emit("beforeNormalAttack", this)
            p.eventBus.emit("beforeBeNormalAttacked", target)
            const property = this.getBattlePropertyMap()
            const action = new BattleAction(
                "damage",
                this,
                target,
                property.hit + Math.round(pro.getRandom() * 10000),
                property.crt + Math.round(pro.getRandom() * 10000),
                property.cdm,
                property.dmg,
                property.exdmg,
                0,
                a => property.atk,
            )
            const res = target.receiveAction(action);
            if (res) this._battlePropertyMap.recentDamage = res.finalDamage
            p.eventBus.emit("afterBeNormalAttacked", target)
            p.eventBus.emit("afterNormalAttack", this)
            if (res && res.isHit && res.isCrit) {
                p.eventBus.emit("afterCritical", this)
            }
            // if (this.processor.needReplayerInfo) {
            //     const type = this.side === RoundSide.Attack ? ReplayInfoType.Defend_Damage : ReplayInfoType.Attack_Damage;
            //     const info = new ReplayInfo(type,
            //         result,
            //         this.processor.battleStaff.getAttackOnField(),
            //         this.processor.battleStaff.getDefendOnField());
            //     this.processor.insertReplay(info);
            // }
        }
    }

    /** 接受动作 */
    receiveAction(action: BattleAction): BattleActionResult {
        if (!this.isALive()) return null;
        const property = this.getBattlePropertyMap();
        let result: BattleActionResult;
        if (action.type === "damage") {
            const isCrit = action.critBias - property.cim >= 10000;
            const isHit = action.hitBias - property.dod >= 10000;
            let critScale = (action.cdm - property.crg) / 10000;
            critScale = critScale > 1 ? critScale : 1;
            let damageScale = (10000 + action.dmg - property.def) / 10000;
            damageScale = damageScale > 0 ? damageScale : 0;
            let exDamageScale = (10000 + action.exdmg - property.exdef) / 10000;
            exDamageScale = exDamageScale > 0 ? exDamageScale : 0;
            let damage = 0;
            if (isHit || action.isHitExempt) {
                damage = action.value;
                if (isCrit && (!action.isCritExempt)) damage *= critScale;
                if (!action.isDamageScaleExempt) damage *= damageScale;
                if (!action.isExDamageScaleExempt) damage *= exDamageScale;
                damage = Math.round(damage);
                damage = damage < 1 ? 1 : damage;
            }
            const currentLife = property.hp;
            const finalLife = property.hp - damage;
            this._battlePropertyMap.hurt = damage
            this.lastAttacker = action.launcher
            result = new BattleActionResult(
                "damage",
                action.launcher,
                this,
                isCrit && (!action.isCritExempt),
                isHit || action.isHitExempt,
                damage,
                currentLife,
                0,
                finalLife < 0 ? 0 : finalLife);
            this._battlePropertyMap.hp = finalLife
        } else if (action.type === "recover") {
            const currentLife = property.hp
            const maxLife = property.mhp
            let finalLife = currentLife;
            if (finalLife + action.value > maxLife) {
                finalLife = maxLife;
            } else {
                finalLife = currentLife + action.value;
            }
            result = new BattleActionResult(
                "recover", action.launcher, this, false, false, 0, currentLife, action.value, finalLife
            )
            this._battlePropertyMap.hp = finalLife
        }
        if (this.processor.needReplayerInfo) {
            if (this === this.processor.battleStaff.getSelfOnField(this.side)) {
                const type: ReplayInfoType = this.side === RoundSide.Attack ? ReplayInfoType.Attack_Damage : ReplayInfoType.Defend_Damage
                const info = new ReplayInfo(type,
                    result,
                    this.processor.battleStaff.getAttackOnField(),
                    this.processor.battleStaff.getDefendOnField());
                this.processor.insertReplay(info);
            }
        }
        if (BattleProcessor.debugLog) console.log(action.toString());
        if (BattleProcessor.debugLog) console.log(result.toString());
        return result;
    }

    /** 驱散 */
    dispel() {
        this.buffs = []
        this.states = this.states.filter(s => s.dispelImmune)
        this.marks = []
    }

    /** 设置生命值 */
    resetLife(life: number) {
        this.info.maxLife = life
        this._battlePropertyMap.mhp = life
        this._battlePropertyMap.hp = life
    }

    /** 是否处于特定状态下 */
    isState(key: "disarm" | "directKillImmune") {
        return this.states.some(s => s.isState(key))
    }

    /** 附加状态 */
    addState(state: BattleState) {
        this.states.filter(s => s.key === state.key).forEach(s => s.offEvent())
        this.states = this.states.filter(s => s.key !== state.key)
        this.states.push(state)
        state.initEvent()
    }

    /** 附加标记 */
    addMark(mark: BattleMark) {
        this.marks.filter(m => m.skillId === m.skillId).forEach(m => m.offEvent())
        this.marks = this.marks.filter(m => m.skillId !== m.skillId)
        this.marks.push(mark)
        mark.initEvent()
    }

    simpleSettleMent() {
        this.battleSkillObject.forEach(s => {
            const battleSkillTbl = GTable.getBattleSkillTblById(s.skillId);
            if (battleSkillTbl.triggerEvent[0] === "battleBegin"
                && battleSkillTbl.targetSelect === "self"
                && battleSkillTbl.skillEffect[0] === "passive") {
                s.handleEvent(BattleEvent.battleBegin, this)
            }
        })
        this.passiveSettle(this.passiveCalculate())
    }

    // 获取绿字加成
    getGreenWord() {
        this.battleSkillObject.forEach(s => {
            const battleSkillTbl = GTable.getBattleSkillTblById(s.skillId);
            if (battleSkillTbl.triggerEvent[0] === "battleBegin"
                && battleSkillTbl.targetSelect === "self"
                && battleSkillTbl.skillEffect[0] === "passive") {
                s.handleEvent(BattleEvent.battleBegin, this)
            }
        })
        const p = this.passiveCalculate()
        const res = p.sub(this._battlePropertyMap)
        res.atk += p.petAttack
        res.mhp += p.petLife
        return res
    }

}

export enum BattleProperty {
    Current_Life = 1000,
    Attack = 1001,
    Max_Life = 1002,
    Hit = 1003,
    Agility = 1004,
    Crit = 1005,
    Crit_Immune = 1006,
    Crit_Damage = 1007,
    Crit_Resistance = 1008,
    Damage_Enforce = 1009,
    Defend = 1010,
    Strength = 1101,
    Wit = 1102,
    Speed = 1103,
}

export class BattlePropertyMap {
    /** 力量 */ str: number = 0
    /** 智力 */ wit: number = 0
    /** 速度 */ spd: number = 0
    /** 攻击 */ atk: number = 0
    /** 最大生命值 */ mhp: number = 0
    /** 当前生命值 */ hp: number = 0
    // /** 生命值比例（生命值/最大生命值） */ hpr: number = 0
    /** 命中 */ hit: number = 0
    /** 闪避 */ dod: number = 0
    /** 暴击率 */ crt: number = 0
    /** 反暴击 */ cim: number = 0
    /** 暴击伤害 */ cdm: number = 0
    /** 暴击伤害抵抗 */ crg: number = 0
    /** 伤害加深 */ dmg: number = 0
    /** 减伤 */ def: number = 0
    /** 星级 */ star: number = 0
    /** 品质 */ quality: number = 0
    /** 等级 */ level: number = 0
    /** 独立增伤乘区 */ exdmg: number = 0
    /** 独立减伤乘区 */ exdef: number = 0
    /** 最近一次受到的伤害 */ hurt: number = 0
    /** 最近一次造成的伤害 */ recentDamage: number = 0

    /** 宠物生命值 */ petLife: number = 0
    /** 宠物攻击 */ petAttack: number = 0

    sub(p: BattlePropertyMap) {
        const res = new BattlePropertyMap()
        Object.keys(res).forEach(k => {
            res[k] = this[k] - p[k]
        })
        return res
    }

    toString() {
        return Object.keys(this).filter(k => typeof this[k] === 'number').map(k => `${word[k]}:${this[k]}`).join(",")
    }
}

const word = {
    /** 力量 */ str: "力量",
    /** 智力 */ wit: "智力",
    /** 速度 */ spd: "速度",
    /** 攻击 */ atk: "攻击",
    /** 最大生命值 */ mhp: "最大生命值",
    /** 当前生命值 */ hp: "当前生命值",
    /** 命中 */ hit: "命中",
    /** 闪避 */ dod: "闪避",
    /** 暴击率 */ crt: "暴击率",
    /** 反暴击 */ cim: "反暴击",
    /** 暴击伤害 */ cdm: "暴击伤害",
    /** 暴击伤害抵抗 */ crg: "暴击伤害抵抗",
    /** 伤害加深 */ dmg: "伤害加深",
    /** 减伤 */ def: "减伤",
    /** 星级 */ star: "星级",
    /** 品质 */ quality: "品质",
    /** 等级 */ level: "等级",
    /** 独立增伤乘区 */ exdmg: "独立增伤乘区",
    /** 独立减伤乘区 */ exdef: "独立减伤乘区",
    /** 最近一次受到的伤害 */ hurt: "最近一次受到的伤害",
}

export class BattleObjectInfo {

    strength = 0;
    wit = 0;
    speed = 0;

    petAttack = 0;
    petLife = 0;

    constructor(
        public quality: number,
        public lv: number,
        public img: string,
        public name: string,
        public star: number,
        public maxLife: number,
        public attack: number,
        public hit: number,
        public agility: number,
        public crit: number,
        public crit_immune: number,
        public crit_damage: number,
        public cirt_resistance: number,
        public damage_enforce: number,
        public defend: number,
        public skills: number[]
    ) { }

    setAttr(strength: number, wit: number, speed: number) {
        this.strength = strength;
        this.wit = wit;
        this.speed = speed;
    }

    setPetAttr(petLife: number, petAttack: number) {
        this.petAttack = petAttack
        this.petLife = petLife
    }
}