import BattleManager from "../../DataManager/BattleManager";
import { RoundSide } from "./BattleProcessor";

/**
 * 根据buff值给出描述文字
 * XX(阵营)   XXX(名字) 发动了XXX(技能) 使得 XX(对象指代) XX(属性) XX(数值变化)
 * XX(阵营)   XXX(名字) 发动了XXX(技能) 使得 [XX(对象指代) XX(属性) XX(数值变化)...]
 */
export default class BattleBuffStrBuilder {
	private teamAttackFontEffect: [string, string] = [
		"<color=#63a7dc><outline color=#000000 width=2>",
		"</outline></color>",
	];
	private teamDefendFontEffect: [string, string] = [
		"<color=#e8554a><outline color=#000000 width=2>",
		"</outline></color>",
	];
	private nameFontEffect: [string, string] = [
		"<color=#feca57><outline color=#000000 width=2>",
		"</outline></color>",
	];
	constructor(
		public side: RoundSide,
		public name: string,
		public skillId: number,
		public info: SkillStrInfo,
	) { }

	getEffectStr() {
		let side =
			this.side === RoundSide.Attack
				? `${this.teamAttackFontEffect[0]}${MultilingualAllCode.BattleBuffStrBuilder.text1}${this.teamAttackFontEffect[1]}`
				: `${this.teamDefendFontEffect[0]}${MultilingualAllCode.BattleBuffStrBuilder.text2}${this.teamDefendFontEffect[1]}`;
		let name = `${this.nameFontEffect[0]}${this.name}${this.nameFontEffect[1]}`;
		let tbl = BattleManager.s_instance.getSkillsTblByBattleSkillId(
			this.skillId
		);
		if (tbl && tbl.Show === 1) {
			let skill = tbl.Name;
			let effect = this.getBuffStr();
			if (this.side === RoundSide.Defend) {
				effect = effect.replace(MultilingualAllCode.BattleBuffStrBuilder.text1, MultilingualAllCode.BattleBuffStrBuilder.text2);
			}
			let str = side + " " + name;

			return LanguageTool.paramAppend(MultilingualAllCode.BattleBuffStrBuilder.text3, [str, skill, effect]);
		} else {
			return "";
		}
	}
	private getBuffStr(): string {
		if (this.info.type === "buff") {
			let strList: string[] = [];
			this.info.info.forEach((item) => {
				let str = "\t\t\t\t\t\t\t\t\t\t\t";
				str += (`${this.nameFontEffect[0]}${item.name}${this.nameFontEffect[1]}`);
				str += (propertyMap[item.property]);
				str += (item.value > 0 ? "+" : "") + formatMap[item.property](Math.round(item.value));
				strList.push(str);
			});
			return "\n" + strList.join(";\n");
		} else {
			return "";
		}
	}
}

type SkillStrInfo = { type: "buff", info: { name: string, property: string, value: number }[] }
// 转换表
const propertyMap = {
    /** 力量 */ str: "gkey_5136",
    /** 智力 */ wit: "gkey_5137",
    /** 速度 */ spd: "gkey_5138",
    /** 攻击 */ atk: "gkey_5139",
    /** 最大生命值 */ mhp: "gkey_5140",
    /** 当前生命值 */ hp: "gkey_5141",
    /** 命中 */ hit: "gkey_5142",
    /** 闪避 */ dod: "gkey_5143",
    /** 暴击率 */ crt: "gkey_5144",
    /** 反暴击 */ cim: "gkey_5145",
    /** 暴击伤害 */ cdm: "gkey_5146",
    /** 暴击伤害抵抗 */ crg: "gkey_5147",
    /** 伤害加深 */ dmg: "gkey_5148",
    /** 减伤 */ def: "gkey_5149",
    /** 星级 */ star: "gkey_5150",
    /** 品质 */ quality: "gkey_5151",
    /** 等级 */ level: "gkey_5152",
    /** 独立增伤乘区 */ exdmg: "gkey_5153",
    /** 独立减伤乘区 */ exdef: "gkey_5154",
    /** 最近一次受到的伤害 */ hurt: "gkey_5155",
}
const _formatMap = {
	base: (s: number) => s,
	percent1: (s: number) => (s / 100) + "%",
	percent2: (s: number) => (s * 100) + "%",
}
const formatMap = {
    /** 力量 */ str: _formatMap.base,
    /** 智力 */ wit: _formatMap.base,
    /** 速度 */ spd: _formatMap.base,
    /** 攻击 */ atk: _formatMap.base,
    /** 最大生命值 */ mhp: _formatMap.base,
    /** 当前生命值 */ hp: _formatMap.base,
    /** 命中 */ hit: _formatMap.percent1,
    /** 闪避 */ dod: _formatMap.percent1,
    /** 暴击率 */ crt: _formatMap.percent1,
    /** 反暴击 */ cim: _formatMap.percent1,
    /** 暴击伤害 */ cdm: _formatMap.percent1,
    /** 暴击伤害抵抗 */ crg: _formatMap.percent1,
    /** 伤害加深 */ dmg: _formatMap.percent1,
    /** 减伤 */ def: _formatMap.percent1,
    /** 星级 */ star: _formatMap.base,
    /** 品质 */ quality: _formatMap.base,
    /** 等级 */ level: _formatMap.base,
    /** 独立增伤乘区 */ exdmg: _formatMap.percent1,
    /** 独立减伤乘区 */ exdef: _formatMap.percent1,
    /** 最近一次受到的伤害 */ hurt: _formatMap.base,
}

// const targetMap: { [id: string]: string } = {
// 	"selfTeam": "我方全体",
// 	"enemyTeam": "敌方全体",
// 	"self": "自身",
// 	"enemy": "敌方",
// };