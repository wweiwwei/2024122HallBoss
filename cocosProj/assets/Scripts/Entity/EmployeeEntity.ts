import GameDef from "../Config/GameDef";
import {
	EmployeeAttr,
	EmployeeBreakType,
	EmployeeCalculateHelper,
	EmployeeProperty,
	EmployeeUpgradeType,
	EmployeeWorkingState,
} from "../DataManager/EmployeeManager";
import BattleObject, { BattleProperty } from "../Helper/Battle/BattleObject";
import BattleCalculateHelper from "../Helper/BattleCalculateHelper";
import { BattleObjectInfo } from "../Helper/BattleNetWorkHelper";
import { EmployeeTbl } from "../tblDataManager/EmployeeTbl";
import ArrayTool from "../Utils/ArrayTool";
import CalculateTool from "../Utils/CalculateTool";
import TSUtil from "../Utils/TSUtil";

export class EmployeeEntity {
	/** 员工的唯一id，从0开始增长 */
	uniqueId: number;
	/** 员工类型id，对应EmployeeTbl的id */
	id: number;
	/** 员工属性偏移量 */
	offset: number[];
	/** 员工属性增长 */
	grow: number[];
	/** 员工的等级，初始为0，显示为1 */
	level: number;
	/** 员工的突破等级，初始为1，显示为0 */
	breakLevel: number;
	/** 员工的技能 */
	skills: number[];
	/** 员工的星级，初始为0 */
	star: number;
	/** 员工装备的幸运物列表，未装备状态为{id:-1,lv-1} */
	godList: { id: number; lv: number }[];
	/** 员工上限突破等级 */
	surmount: {
		attack: number;
		max_Life: number;
		crit: number;
		crit_Damage: number;
		crit_Immune: number;
		agility: number;
		hit: number;
		surmountLevel: number;
	};

	get tbl(): EmployeeTbl {
		return GTable.getEmployeeTblById(this.id);
	}
	get maxPower(): number {
		return this.tbl.BaseProperty[0];
	}
	//玩家超越到一定程度后解锁升星，并提升等级上限及其他等等
	isEmployeeSurmount() {
		return this.surmount.surmountLevel >= 10;
	}
	isAnySurmountAttrLvup() {
		let anyLvup = Object.keys(this.surmount).some(
			(key) => this.surmount[key] > 0
		);
		return anyLvup;
	}
	private getMaxLv() {
		let LvLimit: number[];
		if (this.isEmployeeSurmount()) {
			LvLimit = GConfig.employee.levelLimitAfterSurmount;
		} else {
			LvLimit = GConfig.employee.levelLimit;
		}
		const tbl = GTable.getEmployeeTblById(this.id);
		return LvLimit[tbl.Quality > 3 ? 3 : tbl.Quality] - 1;
	}
	private getAttrByLv(lv: number, breakLevel: number) {
		const tbl = GTable.getEmployeeTblById(this.id);
		const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(
			tbl.Quality
		);
		const maxBreak = this.isEmployeeSurmount()
			? fragTbl.lv.length
			: Math.min(6, fragTbl.lv.length);
		const base = this.getBaseAttrByLv(lv, breakLevel);
		const buff = this.getSkillAttr();
		const finalBase = this.getBaseAttrByLv(this.getMaxLv(), maxBreak);
		return new EmployeeAttr(this.id, base, buff, finalBase, this.skills);
	}
	private getBaseAttrByLv(lv: number, breakLevel: number) {
		const tbl = GTable.getEmployeeTblById(this.id);
		const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(
			tbl.Quality
		);
		const growScale =
			fragTbl.grow[breakLevel === 0 ? 0 : breakLevel - 1] / 10000;
		const base = new EmployeeProperty(
			Math.round(
				tbl.BaseProperty[0] + this.offset[0] + lv * this.grow[0] * growScale
			),
			Math.round(
				tbl.BaseProperty[1] + this.offset[1] + lv * this.grow[1] * growScale
			),
			Math.round(
				tbl.BaseProperty[2] + this.offset[2] + lv * this.grow[2] * growScale
			),
			Math.round(
				tbl.BaseProperty[3] + this.offset[3] + lv * this.grow[3] * growScale
			)
		);
		return base;
	}
	getAttr() {
		return this.getAttrByLv(this.level, this.breakLevel);
	}
	getLastBreakAttr() {
		return this.getAttrByLv(
			this.level,
			this.breakLevel > 0 ? this.breakLevel - 1 : 0
		);
	}
	getLastLvAttr() {
		return this.getAttrByLv(
			this.level > 0 ? this.level - 1 : 0,
			this.breakLevel
		);
	}
	private getSkillAttr() {
		let totalBuff = new EmployeeProperty(0, 0, 0, 0);
		this.skills.forEach((skillId) => {
			const tbl = GTable.getSkillsTblById(skillId);
			if (tbl.BuffType[0] === 0) {
				const skillBuff = new EmployeeProperty(0, 0, 0, 0);
				switch (tbl.BuffType[1]) {
					case 1:
						skillBuff.power += tbl.BuffType[2];
						break;
					case 2:
						skillBuff.strength += tbl.BuffType[2];
						break;
					case 3:
						skillBuff.wit += tbl.BuffType[2];
						break;
					case 4:
						skillBuff.speed += tbl.BuffType[2];
						break;
				}
				totalBuff = totalBuff.add(skillBuff);
			}
		});
		return totalBuff;
	}
	isMaxLv() {
		return this.level >= this.getMaxLv();
	}
	getAttrQuality() {
		const tbl = GTable.getEmployeeTblById(this.id);
		const getQualityPercent = (i: number) => {
			const minGrow = tbl.PropertyGrowMin[i];
			const maxGrow = tbl.PropertyGrowMax[i];
			if (maxGrow - minGrow > 0) {
				return (this.grow[i] * 100 - minGrow) / (maxGrow - minGrow);
			} else {
				return 1;
			}
		};
		const strengthP = getQualityPercent(1);
		const witP = getQualityPercent(2);
		const speedP = getQualityPercent(3);
		const percent = strengthP + witP + speedP;
		let quality =
			Math.floor(percent / 0.75) > 3 ? 3 : Math.floor(percent / 0.75);
		if (quality === 3) {
			if (strengthP < 0.75 || witP < 0.75 || speedP < 0.75 || percent < 2.55) {
				quality = 2;
			}
		}
		return quality;
	}

	getQualityPercent() {
		const tbl = GTable.getEmployeeTblById(this.id);
		const strength = CalculateTool.divide(
			this.grow[1] * 100 - tbl.PropertyGrowMin[1],
			tbl.PropertyGrowMax[1] - tbl.PropertyGrowMin[1]
		);
		const wit = CalculateTool.divide(
			this.grow[2] * 100 - tbl.PropertyGrowMin[2],
			tbl.PropertyGrowMax[2] - tbl.PropertyGrowMin[2]
		);
		const speed = CalculateTool.divide(
			this.grow[3] * 100 - tbl.PropertyGrowMin[3],
			tbl.PropertyGrowMax[3] - tbl.PropertyGrowMin[3]
		);
		return {
			strength: Math.floor(strength * 100),
			wit: Math.floor(wit * 100),
			speed: Math.floor(speed * 100),
		};
	}

	getPrefix() {
		const maxRes = ArrayTool.getMaxElementIndex(this.grow);
		const type = maxRes.maxIndex + 1;
		const prefixList =
			EmployeeCalculateHelper.s_instance.getPrefixTblMap()[type];
		let prefix: string;
		prefixList.some((tbl) => {
			if (maxRes.maxElement >= tbl.qualityRequire) {
				prefix = tbl.prefix;
				return false;
			} else {
				return true;
			}
		});
		return prefix;
	}
	isOpenSurmount() {
		if (
			this.level >= 49 &&
			this.tbl.Quality >= 3 &&
			this.star >= 5 &&
			this.breakLevel >= 6
		) {
			return true;
		}
		return false;
	}
	getBattleObject() {
		const attr = this.getAttr();
		let baseAttack =
			attr.finalProperty.strength * GameDef.EmployeeConst.strengthAttack;
		let baseCrit = attr.finalProperty.wit * GameDef.EmployeeConst.witCrit;
		let baseAgility =
			attr.finalProperty.speed * GameDef.EmployeeConst.speedAgility;
		let baseHit = 10000;
		let baseDefend = 0;
		let baseEnforce = 0;
		const tbl = this.tbl;
		if (this.star > 0) {
			const starTbl =
				EmployeeCalculateHelper.s_instance.getStarBattleTblByQualityAndStar(
					tbl.Quality,
					this.star
				);
			baseCrit += starTbl.Crit;
			baseAgility += starTbl.Agility;
			baseHit += starTbl.Hit;
			baseDefend += starTbl.Defend;
			baseEnforce += starTbl.damage_enforce;
		}
		const skillsWithBattle = this.skills.filter((skill) => {
			const skillTbl = GTable.getSkillsTblById(skill);
			return skillTbl.BuffType[0] > 100;
		});
		const battleSkills: number[] = [];
		skillsWithBattle.forEach((s) => {
			const skillTbl = GTable.getSkillsTblById(s);
			skillTbl.BuffType.forEach((bs) => battleSkills.push(bs));
		});
		// 属性的map
		const pMap = new Map<BattleProperty, number>();
		pMap.set(BattleProperty.Max_Life, this.getNegotiation());
		pMap.set(BattleProperty.Attack, baseAttack);
		pMap.set(BattleProperty.Hit, baseHit);
		pMap.set(BattleProperty.Agility, baseAgility);
		pMap.set(BattleProperty.Crit, baseCrit);
		pMap.set(BattleProperty.Crit_Immune, 0);
		pMap.set(BattleProperty.Crit_Damage, 15000);
		pMap.set(BattleProperty.Crit_Resistance, 0);
		pMap.set(BattleProperty.Damage_Enforce, baseEnforce);
		pMap.set(BattleProperty.Defend, baseDefend);
		const addMap = new Map<BattleProperty, number>();
		// 幸运物
		this.godList.forEach((data) => {
			const id = data[0];
			const lv = data[1];
			if (id > 0) {
				const godTbl = GTable.getStatueItemTblById(id);
				const value = godTbl.BuffValue[lv - 1];
				if (!addMap.get(godTbl.BuffType)) {
					addMap.set(godTbl.BuffType, 0);
				}
				// 适配填表不规范
				if (godTbl.BuffType >= 1003 || godTbl.ValueType === 0) {
					addMap.set(godTbl.BuffType, addMap.get(godTbl.BuffType) + value);
				} else {
					const oriValue = pMap.get(godTbl.BuffType);
					const addValue = Math.round((oriValue * value) / 10000);
					addMap.set(godTbl.BuffType, addMap.get(godTbl.BuffType) + addValue);
				}
			}
		});
		// 突破加成
		if (this.isOpenSurmount()) {
			const SurmountAddMap = this.getSurmountEffect();
			SurmountAddMap.forEach((v, k) => {
				pMap.set(k, v + pMap.get(k));
			});
		}

		addMap.forEach((v, k) => {
			pMap.set(k, v + pMap.get(k));
		});
		// todo
		// const talentAddMap = TalentEffectManager.s_instance.getTalentEffect();
		// talentAddMap.forEach((v, k) => {
		//     pMap.set(k, v + pMap.get(k));
		// })
		const info = new BattleObjectInfo(
			tbl.Quality,
			this.level + 1,
			tbl.Img,
			tbl.Name,
			this.star,
			pMap.get(BattleProperty.Max_Life),
			pMap.get(BattleProperty.Attack),
			pMap.get(BattleProperty.Hit),
			pMap.get(BattleProperty.Agility),
			pMap.get(BattleProperty.Crit),
			pMap.get(BattleProperty.Crit_Immune),
			pMap.get(BattleProperty.Crit_Damage),
			pMap.get(BattleProperty.Crit_Resistance),
			pMap.get(BattleProperty.Damage_Enforce),
			pMap.get(BattleProperty.Defend),
			battleSkills
		);
		info.setAttr(
			attr.finalProperty.strength,
			attr.finalProperty.wit,
			attr.finalProperty.speed
		);
		const obj = new BattleObject(info);
		return obj;
	}

	getSurmountEffect(): Map<BattleProperty, number> {
		let surmountTbls = ArrayTool.ObjectToArray(GTable.getAllSurmountTbl());
		const map = new Map<BattleProperty, number>();
		Object.keys(this.surmount)
			.filter((key) => key !== "surmountLevel")
			.forEach((key) => {
				let lv: number = this.surmount[key];
				if (lv > 0) {
					let surmountTbl = surmountTbls.filter(
						(tbl) => tbl.EmployeeQuality === this.tbl.Quality && lv === tbl.Lv
					)[0];
					if (surmountTbl) {
						switch (key) {
							case "Attack":
								map.set(BattleProperty.Attack, surmountTbl[key]);
								break;
							case "Max_Life":
								map.set(BattleProperty.Max_Life, surmountTbl[key]);
								break;
							case "Crit":
								map.set(BattleProperty.Crit, surmountTbl[key]);
								break;
							case "Crit_Damage":
								map.set(BattleProperty.Crit_Damage, surmountTbl[key]);
								break;
							case "Crit_Immune":
								map.set(BattleProperty.Crit_Immune, surmountTbl[key]);
								break;
							case "Agility":
								map.set(BattleProperty.Agility, surmountTbl[key]);
								break;
							case "Hit":
								map.set(BattleProperty.Hit, surmountTbl[key]);
								break;
						}
					}
				}
			});
		return map;
	}

	getBattlePoint() {
		return Math.round(
			BattleCalculateHelper.getBattlePoint(this.getBattleObject())
		);
	}

	getNegotiation() {
		const attr = this.getAttr();
		let skillNego = 0;
		this.skills.forEach((id) => {
			const tbl = GTable.getSkillsTblById(id);
			skillNego += tbl.Negotiation;
		});
		const attrNego =
			attr.finalProperty.wit * 150 + attr.finalProperty.speed * 150;
		skillNego = skillNego * 3;
		const tbl = this.tbl;
		let starNego = 0;
		if (this.star > 0) {
			const starTbl =
				EmployeeCalculateHelper.s_instance.getStarBattleTblByQualityAndStar(
					tbl.Quality,
					this.star
				);
			starNego = starTbl.Negotiation;
		}
		return (
			(attrNego + skillNego + starNego) *
			(GameDef.Debug.whosyourdaddy ? 100 : 1)
		);
	}

	getWorkingState() {
		//工作中也可以探险，所以除了free状态之外都不准。
		// const allWorking = FacilityManager.s_instance.getAllEmplyeeSlot();
		// const WorkingEmployeeSet: Set<number> = new Set();
		// Object.keys(allWorking).forEach(key => {
		//     WorkingEmployeeSet.add(allWorking[key]);
		// });

		// const ExploringEmployee = ExploreManager.s_instance.getAllSelectEmployee();
		// const SalesStationEmployee = SalesStationManager.s_instance.getAllSalesStationEmployee();
		// if (ExploringEmployee.includes(this.uniqueId)) {
		//     return EmployeeWorkingState.Exploring;
		// } else if (WorkingEmployeeSet.has(this.uniqueId)) {
		//     let fid: number = Number(Object.keys(allWorking).filter(id => allWorking[id] === this.getUniqueId())[0]);
		//     const tbl = GTable.getFacilityTblById(fid);
		//     return tbl.Type === 2 ? EmployeeWorkingState.Relaxing : EmployeeWorkingState.Working;
		// } else if (SalesStationEmployee.includes(this.uniqueId)) {
		//     return EmployeeWorkingState.SalesStationWorking;
		// } else {
		//     return EmployeeWorkingState.Free;
		// }
		return EmployeeWorkingState.Free;
	}

	get isLimit(): boolean {
		return this.tbl.ApearWeight === 0;
	}
	get currentLvLimit() {
		return this.getMaxLv() + 1;
	}
	get currentPower() {
		return GModel.employee.getEmployeePowerByUniqueId(this.uniqueId);
	}
	getMaxSkillCount() {
		const tbl = this.tbl;
		return tbl.SkillGet.length + (tbl.SpecialSkill[this.star] > 0 ? 1 : 0);
	}

	getSkillUnlockLevel() {
		const tbl = this.tbl;
		const result: number[] = [];
		if (tbl.SpecialSkill[0] > 0) {
			result.push(1);
		}
		// tbl.SkillGet.forEach(b=>result.push(fragTbl.lv[b]));
		tbl.SkillGet.forEach((b) => result.push(b));
		return result;
	}
	getBreakRequire() {
		const tbl = this.tbl;
		const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(
			tbl.Quality
		);
		let max = this.isEmployeeSurmount()
			? fragTbl.lv.length
			: Math.min(6, fragTbl.lv.length);
		if (this.breakLevel >= max) return -1;
		return fragTbl.require[this.breakLevel];
	}

	getUpgradeType() {
		if (this.isMaxLv()) return EmployeeUpgradeType.MaxLv;
		const currentLvMaxLv = GModel.employee.currentEmployeeMaxLevel;
		if (this.level + 1 >= currentLvMaxLv)
			return EmployeeUpgradeType.CurrentLvMaxLevel;
		return EmployeeUpgradeType.Upgrade;
	}

	getExpRequire() {
		if (this.isMaxLv()) return -1;
		const tbl = this.tbl;
		const scaler = GConfig.employee.expByQualityRatio;
		const expTbls = EmployeeCalculateHelper.s_instance.getExpTbls();
		const expRequire = Math.floor(
			(expTbls[this.level].expRequire *
				scaler[tbl.Quality > 3 ? 3 : tbl.Quality]) /
			10000
		);
		return expRequire;
	}

	getBreakType() {
		const tbl = this.tbl;
		const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(
			tbl.Quality
		);
		if (this.isEmployeeSurmount()) {
			if (this.breakLevel >= fragTbl.lv.length)
				return EmployeeBreakType.MaxBreak;
		} else {
			//未开启突破则限制等级及突破等级
			if (this.breakLevel >= Math.min(6, fragTbl.lv.length))
				return EmployeeBreakType.MaxBreak;
		}
		const fragRequire = fragTbl.require[this.breakLevel];
		const bookCount = GModel.knapsack.getStorageById(GameDef.bookId);
		if (bookCount < fragRequire) return EmployeeBreakType.FragNotEnough;
		return EmployeeBreakType.CanBreak;
	}
	isFireble() {
		return (
			this.tbl.Unique === 0 &&
			this.getWorkingState() === EmployeeWorkingState.Free
		);
	}
	isCanUpgrade() {
		const expRequire = this.getExpRequire();
		if (expRequire === -1) return false;
		const expStock = GModel.knapsack.getStorageById(GameDef.expStoneId);
		if (expStock >= expRequire) return true;
		return false;
	}
	get maxStar() {
		return this.isEmployeeSurmount() ? 6 : 5;
	}
	getWorkingStateStr(state: EmployeeWorkingState): string {
		switch (state) {
			case EmployeeWorkingState.Working:
				return MultilingualAllCode.Global.employer_state.work;
			case EmployeeWorkingState.Relaxing:
				return MultilingualAllCode.Global.employer_state.relax;
			case EmployeeWorkingState.Exploring:
				return MultilingualAllCode.Global.employer_state.explore;
			case EmployeeWorkingState.SalesStationWorking:
				return MultilingualAllCode.Global.employer_state.salesstation;
			case EmployeeWorkingState.Free:
				return "";
		}
	}

	getUpstarCopy(): EmployeeEntity {
		const e = TSUtil.deepCopy(this);
		e.star += 1;
		return e;
	}

	getLeaveReward() {
		const tbl = this.tbl;
		const FragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(
			tbl.Quality
		);

		const scaler = GConfig.employee.expByQualityRatio;
		const expTbls = EmployeeCalculateHelper.s_instance.getExpTbls();
		let stone = 0;
		for (let i = 0; i < this.level; i++) {
			stone += Math.floor(
				(expTbls[i].expRequire * scaler[tbl.Quality > 3 ? 3 : tbl.Quality]) /
				10000
			);
		}
		let book = FragTbl.FragReturn;
		if (this.breakLevel <= 1) {
		} else {
			for (let i = 1; i < this.breakLevel; i++) {
				book += FragTbl.require[i];
			}
		}
		return {
			expstone: stone,
			book: book,
		};
	}
}
