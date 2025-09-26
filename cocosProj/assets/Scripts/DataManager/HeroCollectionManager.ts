import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import { BattleProperty } from "../Helper/Battle/BattleObject";
import DataHelper from "../Helper/DataHelper";
import GetRewardHelper from "../Helper/GetRewardHelper";
import WindowHelper from "../Helper/WindowHelper";
import ArrayTool from "../Utils/ArrayTool";
import { EmployeeCollectionLevelRewardTbl } from "../tblDataManager/EmployeeCollectionLevelRewardTbl";
import { EmployeeCollectionTbl } from "../tblDataManager/EmployeeCollectionTbl";
import { EmployeeTbl } from "../tblDataManager/EmployeeTbl";
import EmployeeManager, { EmployeeExp } from "./EmployeeManager";
import GameDataManager from "./GameDataManager";
import PropertyManager from "./PropertyManager";
export default class HeroCollectionManager extends BaseMgr {
	protected id: string = "HeroCollection";
	protected localDataKey = GameDef.EmployeeData;
	private static _instance: HeroCollectionManager;

	public static get s_instance(): HeroCollectionManager {
		if (!HeroCollectionManager._instance) {
			HeroCollectionManager._instance = new HeroCollectionManager();
		}
		return HeroCollectionManager._instance;
	}

	private data: HeroCollectionData = null;

	constructor() {
		super();
		this.data = DataHelper.s_instance.getData(
			this.localDataKey,
			this.id
		);

		this.initData();
	}
	static release() {
		this._instance = null;
	}
	initData() {
		if (this.data == null) {
			this.data = new HeroCollectionData();
			this.saveData()
		}

		// if (false) {
		// 	this.data.level = null
		//	// this.data.levelRewardHasGet = null
		// 	this.data.consumePoint = null
		// 	this.data.heroHasGet = null
		// }
		// else {

		// }
		if (this.data.levelRewardHasGet == null) {
			this.data.levelRewardHasGet = []
		}
		if (this.data.consumePoint == null) {
			this.data.consumePoint = 0
		}
		if (this.data.level == null) {
			this.data.level = 0
		}
		if (this.data.heroHasGet == null) {
			this.data.heroHasGet = {}
		}
		let arr = Object.values(this.data.heroHasGet)
		if (this.data.heroHasGet == null || (arr && arr.length == 0)) {
			this.data.heroHasGet = {}
			const employeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl());
			employeeTbls.forEach(element => {
				this.data.heroHasGet[element.id] = -1
			});
			// this.initHeroHasGetData()
			this.saveData()
		}
		this.repairData()
	}

	repairData() {
		let arr = Object.values(this.data.heroHasGet)
		const employeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl());
		if (arr.length != employeeTbls.length) {
			employeeTbls.forEach(element => {
				if (this.data.heroHasGet[element.id] != 0 && !this.data.heroHasGet[element.id]) {
					this.data.heroHasGet[element.id] = -1
				}
			});
		}
	}

	getData() {
		return this.data;
	}

	saveData() {
		DataHelper.s_instance.saveData(this.localDataKey, this.data);
	}

	obtainPoint(id: number) {

	}

	setHeroHasGet(id: number) {
		// this.initHeroHasGetData(id)
		this.data.heroHasGet[id] = this.data.heroHasGet[id] + 1
		this.saveData()
	}

	getHeroHasGet(id: number, star: number) {
		// this.initHeroHasGetData(id)
		if (this.data.heroHasGet[id] < star) {
			return true
		}
		else {
			return false
		}
	}

	// initHeroHasGetData(id: number) {
	// 	if (!this.data.heroHasGet[id]) {
	// 		this.data.heroHasGet[id] = -1
	// 		this.saveData()
	// 	}
	// }


	setConsumePoint(num: number) {
		this.data.consumePoint += num
	}

	getConsumePoint() {
		return this.data.consumePoint
	}

	getLevel() {
		return this.data.level
	}
	setLevel() {
		this.data.level++
	}

	getHeroHasGetStar(id: number) {
		// this.initHeroHasGetData(id)
		return this.data.heroHasGet[id]
	}

	recvLvReward(lv: number) {
		const employeeTbls: EmployeeCollectionLevelRewardTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeCollectionLevelRewardTbl());
		let tbl = employeeTbls.find((tbl) => {
			if (tbl.level == lv)
				return tbl
		})
		if (!this.data.levelRewardHasGet.includes(tbl.id))
			this.data.levelRewardHasGet.push(tbl.id)

		let itemList = GetRewardHelper.getRewardListByList(
			tbl.reward
		);
		GetRewardHelper.getItemRewardByList(itemList);
		WindowHelper.s_instance.openWnd("Congratulation", () => { }, [
			{ reward: itemList, skipObtain: true, titleLabel: "等级奖励" },
		]);
		Dispatcher.dispatchEvent(EventName.refBanquetLvRewardState);
		Dispatcher.dispatchEvent(EventName.HeroCollection);
	}

	getLvRewardRecved() {
		return this.data.levelRewardHasGet
	}


	//显示招聘红点
	showRedTips() {
		let level = HeroCollectionManager.s_instance.getLevel()
		let recved = HeroCollectionManager.s_instance.getLvRewardRecved();
		const eclrTbls: EmployeeCollectionLevelRewardTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeCollectionLevelRewardTbl());
		// this.isShowRedTips.active = false
		for (let i = 0; i < eclrTbls.length; i++) {
			const eclrTbl = eclrTbls[i];
			if (level < eclrTbls[i].level)
				break
			if (!recved.includes(eclrTbl.id)) {
				// this.isShowRedTips.active = true
				return true
			}
		}

		if (this.detectionEmployeeRed()) {
			return true
		}
		return false
	}
	private detectionEmployeeRed() {
		let empExpData: EmployeeExp = null
		if (GameDef.SystemInclude.serverSettlement) {
		} else {
			var detection = (tbl: EmployeeTbl) => {
				let employeeExpArr: EmployeeExp[] = Object.values(EmployeeManager.s_instance.getData().employee)
				let findArr = employeeExpArr.filter((a: EmployeeExp) => {
					if (a.id == tbl.id)
						return a
				})
				let sortArr = findArr
				if (findArr.length > 2) {
					sortArr = findArr.sort((a, b) => b.getStar() - a.getStar())
				}
				empExpData = sortArr[0]

				// console.log("sortArr =", this.empExpData)

				if (PropertyManager.s_instance.get("fieldGuideEmployee").indexOf(tbl.id) != -1
					&& empExpData
					&& HeroCollectionManager.s_instance.getHeroHasGet(tbl.id, empExpData.getStar())
				) {
					return true
				}
				else {
					return false;
				}
			}

			const employeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl());
			for (let i = 0; i < employeeTbls.length; i++) {
				const tbl = employeeTbls[i];
				if (detection(tbl)) {
					return true
				}
			}
		}
	}

	/** 获取加成 */
	getBuffMap() {
		const ecTblArr: EmployeeCollectionTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeCollectionTbl())
		const ecTbl = ecTblArr.find((tbl) => { return tbl.level == HeroCollectionManager.s_instance.getLevel() })
		let ecMap = new Map()
		if (ecTbl) {
			ecMap.set(Number(ecTbl.buff1[0]), Number(ecTbl.buff1[1]))
			ecMap.set(Number(ecTbl.buff2[0]), Number(ecTbl.buff2[1]))
			ecMap.set(Number(ecTbl.buff3[0]), Number(ecTbl.buff3[1]))
			ecMap.set(Number(ecTbl.buff4[0]), Number(ecTbl.buff4[1]))
		}
		return ecMap
	}
}

class HeroCollectionData {
	public heroHasGet: { [id: number]: number } = null//{ 10001: 4 }4=星级
	public level: number = 0
	public consumePoint: number = 0//消耗点数
	public levelRewardHasGet: number[] = null//[3, 6]
	constructor(
	) { }
}