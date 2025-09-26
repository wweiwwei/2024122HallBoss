
import { BattleEventBus } from "./BattleEventBus";
import BattleObject from "./BattleObject";
import { BattleProcessor } from "./BattleProcessor";
import { BattleSkillInfo } from "./Parser/BattleParser";

export default class BattleSkill {

	get skillTip() {
		const tbl = GTable.getBattleSkillTblById(this.skillId)
		if (tbl) {
			return tbl.Tip
		} else {
			const tbl = GTable.getBattleAddMarkTblById(this.skillId)
			return tbl.tip
		}
	}

	info: BattleSkillInfo
	get processor() { return this.launcher.processor }
	constructor(public skillId: number, public launcher: BattleObject) { }
	setInfo(info: BattleSkillInfo) { this.info = info }

	initEvent() {
		if (BattleProcessor.debugLog) console.log(`${this.launcher.logName} 技能初始化 ${this.skillTip}`)
		this.info.event.forEach(data => {
			if (BattleProcessor.debugLog) console.log(`${this.launcher.logName} 技能订阅事件 ${data.key}`)
			this.processor.eventBus.on(data.key, this)
		})
	}

	offEvent() {
		this.info.event.forEach(data => this.processor.eventBus.off(data.key, this))
		if (BattleProcessor.debugLog) console.log(`${this.launcher.logName} 技能移除 ${this.skillTip}`)
	}

	handleEvent(e: number, o: BattleObject) {
		const isEvent = this.info.event.some(data => {
			return BattleEventBus.checkEvent(e, data.key) && this.getBaseTarget(data.target)[0] === o
		})
		if (isEvent) this.tryLaunch()
	}

	eventPass = 0 // 事件经过但技能没发动的次数
	lastLaunchRound = -1 // 上次发动的回合数
	hasLaunchCount = 0 // 已经发动过的次数

	// 此处用?主要是非战斗时也可能触发战斗结算，用于显示面板属性
	get currentRound() { return this.processor?.roundCount }

	tryLaunch() {
		this.eventPass++
		if (BattleProcessor.debugLog) console.log(`${this.launcher.logName} 尝试发动技能 ${this.skillTip}`)
		if (this.info.predicate(this)) {
			const target = this.info.targetSelect(this)
			this.lastTarget = target
			if (target.length > 0) {
				if (BattleProcessor.debugLog) console.log(`${this.launcher.logName} 发动技能 ${this.skillTip}`)
				this.eventPass = 0
				this.lastLaunchRound = this.currentRound
				this.hasLaunchCount++
				this.info.skillEffect(this)
			}
		}
	}

	/** 上次发动选择的目标 */
	lastTarget: BattleObject[] = []

	/** 获取技能基础目标 */
	getBaseTarget(key: string): BattleObject[] {
		switch (key) {
			case "launcher": return [this.launcher]
			case "target": return this.lastTarget
			default: return this.launcher.getBaseTarget(key)
		}
	}
}