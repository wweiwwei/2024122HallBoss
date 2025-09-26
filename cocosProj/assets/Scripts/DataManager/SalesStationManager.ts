import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Debounce } from "../Framework/Decorator";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import GetRewardHelper from "../Helper/GetRewardHelper";
import SalesStationConfigHelper from "../Helper/SalesStation/SalesStationConfigHelper";
import SaleStationBuffHelper from "../Helper/SalesStation/SaleStationBuffHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { EmployeeTbl } from "../tblDataManager/EmployeeTbl";
import { FormulaAttrTbl } from "../tblDataManager/FormulaAttrTbl";
import { MissionLvTbl } from "../tblDataManager/MissionLvTbl";
import { SaleStationComboTbl } from "../tblDataManager/SaleStationComboTbl";
import ArrayTool from "../Utils/ArrayTool";
import CalculateTool from "../Utils/CalculateTool";
import DateTool from "../Utils/DateTool";
import ProbabilityTool from "../Utils/ProbabilityTool";
import TSUtil from "../Utils/TSUtil";
import EmployeeManager from "./EmployeeManager";
import FormulaManager from "./FormulaManager";
import GameDataManager from "./GameDataManager";
import KnapsackManager from "./KnapsackManager";
import MissionManager, { MissionType } from "./MissionManager";
import { ItemData, ItemDataHelper } from "./NewBossOrderManager";
import PlayerManager from "./PlayerManager";

export default class SalesStationManager extends BaseMgr {
	protected id: string = "SalesStationManager";
	protected localDataKey = GameDef.TowerChallengeManager;
	private static _instance: SalesStationManager;
	public static get s_instance(): SalesStationManager {
		if (!SalesStationManager._instance) {
			SalesStationManager._instance = new SalesStationManager();
		}
		return SalesStationManager._instance;
	}
	private data: SalesStationData;
	private tempEditData: SalesStationData; //编辑模式下的数据。存在与否决定当前是否是编辑模式
	private missionLvTbl: { [lv: number]: MissionLvTbl } = {};
	readonly customIdPool: number[] = [];
	readonly ShopPositionMap: {
		shopPos: cc.Vec2;
		leavePos: cc.Vec2;
		enterPos: cc.Vec2;
	}[] = []; //各个商店的购买位置及离开位置
	readonly EmployeePositionMap: {
		shopPos: cc.Vec2;
		leavePos: cc.Vec2;
		enterPos: cc.Vec2;
	}[] = [];
	readonly formulaItemInterval = 150; //三个商品的间隔

	constructor() {
		super();
		this.generatePos();
		this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);
		if (!this.data) {
			this.data = new SalesStationData();
		}
		if (!this.data.resetflag3) {
			this.data = new SalesStationData();
		}
		if (!this.data.UpdateTime) {
			this.data.UpdateTime = GameDataManager.s_instance.getPerformTime();
		}
		if (!this.data.customBehaveReset) {
			//重置顾客信息及行为逻辑
			this.data.customList.length = 0;
			this.data.customBehaveReset = true;
		}
		if (!this.data.tech) this.data.tech = {};
		if (!this.data.techReturn) {
			this.data.techReturn = [];
			this.convertTechLv();
		}
		if (!this.data.job) this.data.job = {};
		if (!this.data.comboData) this.data.comboData = {};
		if (!this.data.StatisticsInfoList) this.data.StatisticsInfoList = [];
		if (!this.data.customerChargeCount)
			this.data.customerChargeCount = { day: 0, count: 0 };
		let tbls: MissionLvTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllMissionLvTbl()
		);
		tbls.forEach((item) => {
			this.missionLvTbl[item.Level] = item;
		});
		let empTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl()
		);
		empTbls.forEach((item) => this.customIdPool.push(item.id));
		this.employeeDataFix();
		this.initComboData();
	}

	static release() {
		this._instance = null;
	}
	getData() {
		return this.data;
	}
	saveData() {
		DataHelper.s_instance.saveData(this.localDataKey, this.data);
	}
	generatePos() {
		for (let i = 0; i < 6; i++) {
			let temPos = {
				shopPos: cc.v2(i % 2 === 0 ? 260 : 740, 900 - Math.floor(i / 2) * 300),
				leavePos: cc.v2(1100, 900 - Math.floor(i / 2) * 300),
				enterPos: cc.v2(-100, 900 - Math.floor(i / 2) * 300),
			};
			this.ShopPositionMap[i] = temPos;
		}
		for (let i = 0; i < 4; i++) {
			let temPos = {
				shopPos: cc.v2(260 + i * 160, 1200),
				leavePos: cc.v2(-100, 1200),
				enterPos: cc.v2(1100, 1200),
			};
			this.EmployeePositionMap[i] = temPos;
		}
	}
	convertTechLv() {
		let coin = 0;
		Object.keys(this.data.tech)
			.map((key) => Number(key))
			.forEach((techId) => {
				const tbl = SalesStationConfigHelper.s_instance.getTechBuffTblByIdAndLv(
					techId,
					this.data.tech[techId]
				);
				if (!isNaN(tbl.techLvConvert)) {
					coin += tbl.techLvConvert;
				}
			});
		if (coin > 0) {
			this.data.techReturn = [{ id: 0, count: coin }];
		}
	}
	//科技转换的返还
	getConvertReturn() {
		if (this.data.techReturn && this.data.techReturn.length > 0) {
			let ret = this.data.techReturn;
			this.data.techReturn = [];
			GetRewardHelper.getItemRewardByList(ret);
			WindowHelper.s_instance.openWnd("Congratulation", () => { }, [
				{ reward: ret, skipObtain: true, titleLabel: MultilingualAllCode.SalesStationManager.text1 },
			]);
		}
	}
	employeeDataFix() {
		if (this?.data?.shopAssistantIdList) {
			this.data.shopAssistantIdList.forEach((UniqueId, idx) => {
				if (idx < this.data.shopAssistantUnlockCount && UniqueId > -1) {
					const expData =
						EmployeeManager.s_instance.getEmployeeExpDataById(UniqueId);
					if (!expData) {
						this.setEmployeeFreeInSalesStation(UniqueId);
					}
				}
			});
		}
		Object.keys(this.data.job)
			.map((jobType) => Number(jobType))
			.forEach((jobType) => {
				let empId = this.data.job[jobType];
				if (empId > -1) {
					const expData =
						EmployeeManager.s_instance.getEmployeeExpDataById(empId);
					if (!expData) {
						this.data.job[jobType] = -1;
					}
				}
			});
	}
	getShopAssistantIdList() {
		if (this.tempEditData) {
			//说明是编辑模式
			return this.tempEditData.shopAssistantIdList;
		} else {
			return this.data.shopAssistantIdList;
		}
	}
	getAllSalesStationEmployee() {
		let list = this.getShopAssistantIdList();
		let employee = list.filter(
			(id, idx) => id > -1 && idx < this.data.shopAssistantUnlockCount
		); //柜员
		let managers = Object.keys(this.data.job)
			.map((key) => this.data.job[Number(key)])
			.filter((id) => id > -1); //经理
		return [...employee, ...managers];
	}
	checkIsWorkingInSalesStation(employeeId: number) {
		let employeeList = this.getAllSalesStationEmployee();
		let findIdx = employeeList.findIndex((id) => id === employeeId);
		return findIdx > -1;
	}
	setEmployeeFreeInSalesStation(employeeId: number) {
		let list = this.getShopAssistantIdList();
		let findIdx = list.findIndex(
			(id, idx) =>
				id > -1 && id === employeeId && idx < this.data.shopAssistantUnlockCount
		);
		if (findIdx > -1) {
			list[findIdx] = -1; //柜员离场
			this.refSalesStationInfo();
			return true;
		}
		let jobtype = this.getJobTypeByUniqueId(employeeId);
		if (jobtype !== -1) {
			this.setJob(jobtype, -1);
			return true;
		}

		return false;
	}
	unlockSalesStation(index: number): boolean {
		if (!this.data.stationInfo[index].isUnlock) {
			this.data.stationInfo[index].isUnlock = true;
			return true;
		}
		return false;
	}
	clearEditData() {
		this.tempEditData = null;
	}
	generateTempEditData() {
		this.tempEditData = TSUtil.deepCopy(this.data) as SalesStationData;
		return this.tempEditData;
	}
	getTempEditStationInfo() {
		return this.tempEditData;
	}
	saveEditData() {
		if (this.tempEditData) {
			//计算编辑过程中变化的商品数
			let KnapsackItemTemp: { [id: number]: number } = {};
			this.tempEditData.stationInfo.forEach((temp) => {
				temp.formulaIdList.forEach((item) => {
					if (item.id > 0 && item.count > 0) {
						if (!KnapsackItemTemp[item.id]) {
							KnapsackItemTemp[item.id] = 0;
						}
						KnapsackItemTemp[item.id] += item.count;
					}
				});
			});
			let KnapsackItem: { [id: number]: number } = {};
			this.data.stationInfo.forEach((temp) => {
				temp.formulaIdList.forEach((item) => {
					if (item.id > 0 && item.count > 0) {
						if (!KnapsackItem[item.id]) {
							KnapsackItem[item.id] = 0;
						}
						KnapsackItem[item.id] += item.count;
					}
				});
			});
			let every = Object.keys(KnapsackItemTemp).every((key) => {
				//计算库存是否够替换上架商品
				let id = Number(key);
				let storage = KnapsackManager.s_instance.getGoodsById(id);
				let station = KnapsackItem[id] ? KnapsackItem[id] : 0;
				return storage + station >= KnapsackItemTemp[id];
			});
			if (every) {
				Object.keys(KnapsackItemTemp).forEach((key) => {
					if (
						KnapsackItem[key] &&
						KnapsackItem[key] > 0 &&
						KnapsackItemTemp[key] > 0
					) {
						if (KnapsackItem[key] >= KnapsackItemTemp[key]) {
							KnapsackItem[key] -= KnapsackItemTemp[key];
							KnapsackItemTemp[key] = 0;
						} else {
							KnapsackItemTemp[key] -= KnapsackItem[key];
							KnapsackItem[key] = 0;
						}
					}
				});
				Object.keys(KnapsackItemTemp).forEach((key) => {
					//从仓库扣除
					if (KnapsackItemTemp[key] > 0) {
						KnapsackManager.s_instance.subGoods(
							Number(key),
							KnapsackItemTemp[key]
						);
					}
				});
				Object.keys(KnapsackItem).forEach((key) => {
					//返给仓库
					if (KnapsackItem[key] > 0) {
						KnapsackManager.s_instance.addGoods(Number(key), KnapsackItem[key]);
					}
				});
				this.setStationInfo(this.tempEditData.stationInfo);
				this.setShopAssistantIdList(this.tempEditData.shopAssistantIdList);
				this.clearEditData();
			} else {
				ToastHelper.showTip(MultilingualAllCode.Global.toasttip.salesstationtip);
			}
		}
	}
	getSalesStationData() {
		return this.data;
	}
	getStationInfo() {
		return this.data.stationInfo;
	}
	setStationInfo(infos: SalesStationInfo[]) {
		this.data.stationInfo = infos;
	}
	setShopAssistantIdList(idList: number[]) {
		this.data.shopAssistantIdList = idList;
	}
	setStationInfoByIndex(idx: number, info: SalesStationInfo) {
		this.data.stationInfo[idx] = info;
	}
	//计算挂机时产生的收益,仅在打开场景前调用一次
	//挂机收益以顾客产生速度，收银员收银速度，及场景内最大顾客容量中的瓶颈计算
	synHangupConsume() {
		let StatisticsInfo: SalesStationHangupInfo = {
			startTime: 0,
			endTime: 0,
			customCount: 0,
			isPay: false,
			knapsackInfo: {},
			profit: [],
		};

		let lastTime = this.data.UpdateTime;

		let now = GameDataManager.s_instance.getPerformTime();
		let dt = Math.max((now - lastTime) / 1000, 1);
		let employeeCount = this.data.shopAssistantIdList.filter(
			(id, idx) => id > -1 && idx < this.data.shopAssistantUnlockCount
		).length;
		let t1 =
			SaleStationBuffHelper.getCustomerInterval() /
			1000 /
			(SaleStationBuffHelper.getCustomGenerateMaxCount() / 2);
		let t2 = SaleStationBuffHelper.getCashierTimeCost() / 1000;

		//估算一个顾客进入场景到离开场景需要的时间
		let time =
			GameDef.SalesStaion.CustomChooseItemInterval +
			t2 +
			(1200 * 2) / GameDef.SalesStaion.CustomSpeed +
			2;
		let maxConten =
			this.data.stationInfo.filter((item) => item.isUnlock).length *
			GameDef.SalesStaion.CustomGenerateMaxCountOfcounter;
		let t3 = time / maxConten;

		let averange = 0;
		if (employeeCount === 0) {
			//没有收银员就不计收银员瓶颈，最后顾客全逃单
			averange = Math.max(t1, t3);
			console.log(`计算挂机瓶颈 顾客产生:${t1}, 场景容纳:${t3}`);
		} else {
			averange = Math.max(t1, t2 / employeeCount, t3);
			console.log(
				`计算挂机瓶颈 顾客产生:${t1}, 收银:${t2 / employeeCount},场景容纳:${t3}`
			);
		}
		let settlement = Math.floor(dt / averange); //结算次数
		console.log(
			`模拟计算挂机时平均一个顾客刷新的时间为${averange}s,顾客进来是数量为${settlement}`
		);

		StatisticsInfo.startTime = lastTime;
		StatisticsInfo.endTime = now;
		StatisticsInfo.customCount = settlement;

		if (settlement >= 1) {
			let lv = PlayerManager.s_instance.getLevel();
			let formulaCount = Math.floor(
				((this.missionLvTbl[lv].SalesStationOrderCount[0] +
					this.missionLvTbl[lv].SalesStationOrderCount[1]) /
					2) *
				settlement
			);

			let countSum = 0;
			this.data.stationInfo.forEach((item) => {
				if (item.isUnlock) {
					item.formulaIdList.forEach((it) => {
						if (it.count > 0 && it.id > -1) {
							countSum += it.count;
						}
					});
				}
			});
			let items: ItemData[] = [
				{ id: 0, count: 0 },
				{ id: 2, count: 0 },
			]; //统计可以获取的金币和奖杯
			let formulaList: { [id: number]: number } = {}; //统计消耗的材料
			let ComboExp: { [comboid: number]: number } = {}; //统计销售带来的套餐经验
			this.data.stationInfo.forEach((counter, CounterId) => {
				if (counter.isUnlock) {
					let Precaculate = this.cashierSettlement({
						counterId: CounterId,
						items: [],
					}); //这里只需要这个柜台的buff,因为扣物品不是扣光，所以获取一下buff，然后计算。
					counter.formulaIdList.forEach((item, idx) => {
						if (item.count > 0 && item.id > -1) {
							let count: number = 0;
							if (formulaCount >= countSum) {
								count =
									this.data.stationInfo[CounterId].formulaIdList[idx].count;
							} else {
								count = Math.floor(
									(this.data.stationInfo[CounterId].formulaIdList[idx].count *
										formulaCount) /
									countSum
								);
								if (
									this.data.stationInfo[CounterId].formulaIdList[idx].count -
									count <
									5
								) {
									count =
										this.data.stationInfo[CounterId].formulaIdList[idx].count;
								}
							}
							let caculate = this.cashierSettlementWithBuff({
								matchCombo: Precaculate.exp.matchCombo,
								effect: Precaculate.buff,
								items: [{ id: item.id, count: count }],
							});
							if (caculate.exp.matchCombo > 0) {
								if (!ComboExp[caculate.exp.matchCombo]) {
									ComboExp[caculate.exp.matchCombo] = 0;
								}
								ComboExp[caculate.exp.matchCombo] += count;
							}
							items[0].count += caculate.income[0].count;
							items[1].count += caculate.income[1].count;
							let itemId =
								this.data.stationInfo[CounterId].formulaIdList[idx].id;
							if (!formulaList[itemId]) {
								formulaList[itemId] = 0;
							}
							formulaList[itemId] += count;
							this.data.stationInfo[CounterId].formulaIdList[idx].count -=
								count;
							if (
								this.data.stationInfo[CounterId].formulaIdList[idx].count === 0
							) {
								this.data.stationInfo[CounterId].formulaIdList[idx].id = -1;
							}
						}
					});
				}
			});

			//更新一下顾客数量及状态
			if (settlement > maxConten) {
				//顾客全部清理再刷新,随便刷一点
				console.log("清除全部顾客并随机刷新一部分");
				this.data.customList.forEach((custom) => {
					//  顾客手里的东西
					if (custom.chargeState !== "pay") {
						let caculate = this.cashierSettlement({
							counterId: custom.counterId,
							items: custom.itemList,
						});
						if (caculate.exp.matchCombo > 0) {
							if (!ComboExp[caculate.exp.matchCombo]) {
								ComboExp[caculate.exp.matchCombo] = 0;
							}
							ComboExp[caculate.exp.matchCombo] += caculate.exp.count;
						}
						items[0].count += caculate.income[0].count;
						items[1].count += caculate.income[1].count;
						custom.itemList.forEach((item, idx) => {
							if (!formulaList[item.id]) {
								formulaList[item.id] = 0;
							}
							formulaList[item.id] += item.count;
						});
					}
				});
				this.data.customList.length = 0;
				for (
					let i = 0;
					i <
					Math.ceil(Math.random() * maxConten * 0.5 * 0.5 + maxConten * 0.5);
					i++
				) {
					let temp = this.generateCustomInfo();
					temp.position = cc.v2(
						temp.position.x +
						Math.random() * (temp.targetPosition.x - temp.position.x),
						temp.position.y
					);
					this.data.customList.push(temp);
				}
			} else {
				//清一部分再刷一部分,随便刷一点

				let count = Math.floor(this.data.customList.length / 2);
				console.log(`清除${count}个顾客并随机刷新一部分`);
				for (let i = 0; i < count; i++) {
					let custom = this.data.customList.shift();
					if (custom.chargeState !== "pay") {
						let caculate = this.cashierSettlement({
							counterId: custom.counterId,
							items: custom.itemList,
						});
						if (caculate.exp.matchCombo > 0) {
							if (!ComboExp[caculate.exp.matchCombo]) {
								ComboExp[caculate.exp.matchCombo] = 0;
							}
							ComboExp[caculate.exp.matchCombo] += caculate.exp.count;
						}
						items[0].count += caculate.income[0].count;
						items[1].count += caculate.income[1].count;
						custom.itemList.forEach((item, idx) => {
							if (!formulaList[item.id]) {
								formulaList[item.id] = 0;
							}
							formulaList[item.id] += item.count;
						});
					}
				}
				for (
					let i = 0;
					i < Math.floor(Math.random() * count * 0.5 + count * 0.5);
					i++
				) {
					let temp = this.generateCustomInfo();
					temp.position = cc.v2(
						temp.position.x +
						Math.random() * (temp.targetPosition.x - temp.position.x),
						temp.position.y
					);
					this.data.customList.push(temp);
				}
			}
			// if (isGetData) {
			// 	return items
			// }

			//发放物品
			if (items[0].count > 0) {
				console.log("结算消耗物品:", formulaList);
				StatisticsInfo.knapsackInfo = formulaList;
				StatisticsInfo.profit = items;
				if (employeeCount === 0) {
					console.log("没有收银员顾客逃单了，损失为:", items);
				} else {
					StatisticsInfo.isPay = true;
					console.log("结算收银:", items);
					GetRewardHelper.getItemRewardByList(items);
					ToastHelper.showGoodsReward(0, items[0].count);
					ToastHelper.showGoodsReward(2, items[1].count);
					console.log("结算套餐经验:", ComboExp);
					Object.keys(ComboExp)
						.map((key) => Number(key))
						.forEach((id) => {
							this.addComboExp(id, ComboExp[id]);
						});
					let sumCount = 0;
					Object.keys(formulaList).forEach(
						(id) => (sumCount += formulaList[Number(id)])
					);
					if (sumCount > 0) {
						MissionManager.s_instance.updateMissionProgress(
							MissionType.SALESSTATION_SALECOUNT,
							0,
							sumCount
						);
					}
				}
			}
		}
		console.log("状态更新完毕:");
		this.syncLogicTime();
		if (StatisticsInfo.endTime - StatisticsInfo.startTime >= 10 * 60 * 1000) {
			this.data.StatisticsInfoList.push(StatisticsInfo);
			while (this.data.StatisticsInfoList.length > 5) {
				this.data.StatisticsInfoList.shift();
			}
		}
	}

	private synHangupConsumeGetData() {

		let lastTime = this.data.UpdateTime;

		let stationInfo = JSON.parse(JSON.stringify(this.data.stationInfo))
		let shopAssistantIdList = JSON.parse(JSON.stringify(this.data.shopAssistantIdList))
		let shopAssistantUnlockCount = JSON.parse(JSON.stringify(this.data.shopAssistantUnlockCount))
		let customList = JSON.parse(JSON.stringify(this.data.customList))

		let now = GameDataManager.s_instance.getPerformTime();
		let dt = Math.max((now - lastTime) / 1000, 1);
		let employeeCount = shopAssistantIdList.filter(
			(id, idx) => id > -1 && idx < shopAssistantUnlockCount
		).length;
		let t1 =
			SaleStationBuffHelper.getCustomerInterval() /
			1000 /
			(SaleStationBuffHelper.getCustomGenerateMaxCount() / 2);
		let t2 = SaleStationBuffHelper.getCashierTimeCost() / 1000;

		//估算一个顾客进入场景到离开场景需要的时间
		let time =
			GameDef.SalesStaion.CustomChooseItemInterval +
			t2 +
			(1200 * 2) / GameDef.SalesStaion.CustomSpeed +
			2;
		let maxConten =
			stationInfo.filter((item) => item.isUnlock).length *
			GameDef.SalesStaion.CustomGenerateMaxCountOfcounter;
		let t3 = time / maxConten;

		let averange = 0;
		if (employeeCount === 0) {
			//没有收银员就不计收银员瓶颈，最后顾客全逃单
			averange = Math.max(t1, t3);
			console.log(`计算挂机瓶颈 顾客产生:${t1}, 场景容纳:${t3}`);
		} else {
			averange = Math.max(t1, t2 / employeeCount, t3);
			console.log(
				`计算挂机瓶颈 顾客产生:${t1}, 收银:${t2 / employeeCount},场景容纳:${t3}`
			);
		}
		let settlement = Math.floor(dt / averange); //结算次数
		console.log(
			`模拟计算挂机时平均一个顾客刷新的时间为${averange}s,顾客进来是数量为${settlement}`
		);

		// StatisticsInfo.startTime = lastTime;
		// StatisticsInfo.endTime = now;
		// StatisticsInfo.customCount = settlement;

		if (settlement >= 1) {
			let lv = PlayerManager.s_instance.getLevel();
			let formulaCount = Math.floor(
				((this.missionLvTbl[lv].SalesStationOrderCount[0] +
					this.missionLvTbl[lv].SalesStationOrderCount[1]) /
					2) *
				settlement
			);

			let countSum = 0;
			stationInfo.forEach((item) => {
				if (item.isUnlock) {
					item.formulaIdList.forEach((it) => {
						if (it.count > 0 && it.id > -1) {
							countSum += it.count;
						}
					});
				}
			});
			let items: ItemData[] = [
				{ id: 0, count: 0 },
				{ id: 2, count: 0 },
			]; //统计可以获取的金币和奖杯
			let formulaList: { [id: number]: number } = {}; //统计消耗的材料
			let ComboExp: { [comboid: number]: number } = {}; //统计销售带来的套餐经验
			stationInfo.forEach((counter, CounterId) => {
				if (counter.isUnlock) {
					let Precaculate = this.cashierSettlement({
						counterId: CounterId,
						items: [],
					}); //这里只需要这个柜台的buff,因为扣物品不是扣光，所以获取一下buff，然后计算。
					counter.formulaIdList.forEach((item, idx) => {
						if (item.count > 0 && item.id > -1) {
							let count: number = 0;
							if (formulaCount >= countSum) {
								count =
									stationInfo[CounterId].formulaIdList[idx].count;
							} else {
								count = Math.floor(
									(stationInfo[CounterId].formulaIdList[idx].count *
										formulaCount) /
									countSum
								);
								if (
									stationInfo[CounterId].formulaIdList[idx].count -
									count <
									5
								) {
									count =
										stationInfo[CounterId].formulaIdList[idx].count;
								}
							}
							let caculate = this.cashierSettlementWithBuff({
								matchCombo: Precaculate.exp.matchCombo,
								effect: Precaculate.buff,
								items: [{ id: item.id, count: count }],
							});
							if (caculate.exp.matchCombo > 0) {
								if (!ComboExp[caculate.exp.matchCombo]) {
									ComboExp[caculate.exp.matchCombo] = 0;
								}
								ComboExp[caculate.exp.matchCombo] += count;
							}
							items[0].count += caculate.income[0].count;
							items[1].count += caculate.income[1].count;
							let itemId =
								stationInfo[CounterId].formulaIdList[idx].id;
							if (!formulaList[itemId]) {
								formulaList[itemId] = 0;
							}
							formulaList[itemId] += count;
							stationInfo[CounterId].formulaIdList[idx].count -=
								count;
							if (
								stationInfo[CounterId].formulaIdList[idx].count === 0
							) {
								stationInfo[CounterId].formulaIdList[idx].id = -1;
							}
						}
					});
				}
			});

			//更新一下顾客数量及状态
			if (settlement > maxConten) {
				//顾客全部清理再刷新,随便刷一点
				console.log("清除全部顾客并随机刷新一部分");
				customList.forEach((custom) => {
					//  顾客手里的东西
					if (custom.chargeState !== "pay") {
						let caculate = this.cashierSettlement({
							counterId: custom.counterId,
							items: custom.itemList,
						});
						if (caculate.exp.matchCombo > 0) {
							if (!ComboExp[caculate.exp.matchCombo]) {
								ComboExp[caculate.exp.matchCombo] = 0;
							}
							ComboExp[caculate.exp.matchCombo] += caculate.exp.count;
						}
						items[0].count += caculate.income[0].count;
						items[1].count += caculate.income[1].count;
						custom.itemList.forEach((item, idx) => {
							if (!formulaList[item.id]) {
								formulaList[item.id] = 0;
							}
							formulaList[item.id] += item.count;
						});
					}
				});
				customList.length = 0;
				for (
					let i = 0;
					i <
					Math.ceil(Math.random() * maxConten * 0.5 * 0.5 + maxConten * 0.5);
					i++
				) {
					let temp = this.generateCustomInfo();
					temp.position = cc.v2(
						temp.position.x +
						Math.random() * (temp.targetPosition.x - temp.position.x),
						temp.position.y
					);
					customList.push(temp);
				}
			} else {
				//清一部分再刷一部分,随便刷一点

				let count = Math.floor(customList.length / 2);
				console.log(`清除${count}个顾客并随机刷新一部分`);
				for (let i = 0; i < count; i++) {
					let custom = customList.shift();
					if (custom.chargeState !== "pay") {
						let caculate = this.cashierSettlement({
							counterId: custom.counterId,
							items: custom.itemList,
						});
						if (caculate.exp.matchCombo > 0) {
							if (!ComboExp[caculate.exp.matchCombo]) {
								ComboExp[caculate.exp.matchCombo] = 0;
							}
							ComboExp[caculate.exp.matchCombo] += caculate.exp.count;
						}
						items[0].count += caculate.income[0].count;
						items[1].count += caculate.income[1].count;
						custom.itemList.forEach((item, idx) => {
							if (!formulaList[item.id]) {
								formulaList[item.id] = 0;
							}
							formulaList[item.id] += item.count;
						});
					}
				}
				for (
					let i = 0;
					i < Math.floor(Math.random() * count * 0.5 + count * 0.5);
					i++
				) {
					let temp = this.generateCustomInfo();
					temp.position = cc.v2(
						temp.position.x +
						Math.random() * (temp.targetPosition.x - temp.position.x),
						temp.position.y
					);
					customList.push(temp);
				}
			}

			return items
		}

	}


	getHangupStatisticsInfo() {
		return this.data.StatisticsInfoList;
	}
	syncLogicTime() {
		let now = GameDataManager.s_instance.getPerformTime();
		this.data.UpdateTime = now;
	}
	addChargCustomCount(count: number) {
		let now = GameDataManager.s_instance.getPerformTime();
		if (DateTool.IsNextDay(this.data.customerChargeCount.day, now)) {
			this.data.customerChargeCount.day = now;
			this.data.customerChargeCount.count = 0;
			this.data.customerChargeCount.count += count;
		} else {
			this.data.customerChargeCount.count += count;
		}
	}
	getChargCustomCount() {
		return this.data.customerChargeCount;
	}
	enterCustomerCount(count: number) {
		let length = this.data.stationInfo.filter((item) => item.isUnlock).length;
		if (
			this.data.customList.length <
			length * GameDef.SalesStaion.CustomGenerateMaxCountOfcounter
		) {
			for (let i = 0; i < count; i++) {
				let custom = this.generateCustomInfo();
				this.data.customList.push(custom);
			}
			this.syncLogicTime();
			Dispatcher.dispatchEvent(EventName.refSalesStationCustom);
			return true;
		}
		return false;
	}
	enterCustomerOnce() {
		let length = this.data.stationInfo.filter((item) => item.isUnlock).length;
		if (
			this.data.customList.length <
			length * GameDef.SalesStaion.CustomGenerateMaxCountOfcounter
		) {
			let custom = this.generateCustomInfo();
			// custom.position = cc.v2(custom.position.x + Math.random() * (custom.targetPosition.x - custom.position.x), custom.position.y)
			this.data.customList.push(custom);
			this.syncLogicTime();
			Dispatcher.dispatchEvent(EventName.refSalesStationCustom);
			return true;
		}
		return false;
	}
	generateCustomInfo() {
		let radomId = this.getRandomCustomId();
		let custom = new SalesStationCustomInfo(radomId);
		custom.customState = SalesStationCustomState.chooseItem;
		let randomSelected = this.getRandomCounter();
		custom.counterId = randomSelected.counterId;
		custom.counterIndex = randomSelected.counterIndex;
		custom.position = this.ShopPositionMap[custom.counterId].enterPos;
		custom.targetPosition = cc.v2(
			this.ShopPositionMap[custom.counterId].shopPos.x +
			(custom.counterIndex - 1) * this.formulaItemInterval,
			this.ShopPositionMap[custom.counterId].shopPos.y
		);
		return custom;
	}
	getCustomListInfo() {
		return this.data.customList;
	}
	getCustomInfoByUniqueId(uniqueId: number) {
		return this.data.customList.filter((item) => item.uniqueId === uniqueId)[0];
	}
	syncCustomState(uniqueid: number, param: { pos: cc.Vec2 }) {
		let custom = this.getCustomInfoByUniqueId(uniqueid);
		if (custom) {
			custom.position = param.pos;
		}
	}
	getRandomCustomId() {
		let ret =
			this.customIdPool[
			ProbabilityTool.getRandomInt(0, this.customIdPool.length - 1)
			];
		return ret;
	}
	getRandomCounter() {
		//返回一个新顾客可以去的商品柜台
		let unlockCounter: { [idx: number]: number } = {};
		this.data.stationInfo.forEach((item, idx) => {
			if (item.isUnlock && item.formulaIdList.some((it) => it.count > 0)) {
				//柜台至少有一个货物
				unlockCounter[idx] = 1;
			}
		});
		this.data.customList.forEach((item) => {
			if (item.customState === SalesStationCustomState.chooseItem) {
				//计算一下柜台里的目标顾客数量
				if (unlockCounter[item.counterId]) {
					unlockCounter[item.counterId]++;
				}
			}
		});
		//找一个顾客去的最少的货柜
		let leastCount = 0;
		let leastIdxList: number[] = [];
		Object.keys(unlockCounter).forEach((key, idx) => {
			if (idx === 0) {
				leastCount = unlockCounter[key];
				leastIdxList = [];
				leastIdxList.push(Number(key));
			} else {
				if (unlockCounter[key] === leastCount) {
					leastIdxList.push(Number(key));
				} else if (unlockCounter[key] < leastCount) {
					leastCount = unlockCounter[key];
					leastIdxList = [];
					leastIdxList.push(Number(key));
				}
			}
		});
		if (leastIdxList.length > 0) {
			//有符合商品的柜台就在里面随机一个
			let randomCounterId =
				leastIdxList[ProbabilityTool.getRandomInt(0, leastIdxList.length - 1)];
			//在货柜的三个栏目里含物品的栏随机选员工
			let CounterIndexList = this.data.stationInfo[
				randomCounterId
			].formulaIdList
				.map((item, idx) => {
					if (item.id > 0 && item.count > 0) {
						return idx;
					} else {
						return -1;
					}
				})
				.filter((nb) => nb > -1);
			let randomCounterIndex =
				CounterIndexList[
				ProbabilityTool.getRandomInt(0, CounterIndexList.length - 1)
				];
			return { counterId: randomCounterId, counterIndex: randomCounterIndex };
		} else {
			return { counterId: 0, counterIndex: 0 }; //否则固定去
		}
	}
	getRandomCheckoutCounter() {
		//返回一个顾客可以去的收银柜台
		let unlockCounter: { [idx: number]: number } = {};
		this.data.shopAssistantIdList.forEach((id, idx) => {
			if (idx < this.data.shopAssistantUnlockCount && id > -1) {
				unlockCounter[idx] = 1;
			}
		});
		this.data.customList.forEach((item) => {
			if (item.customState === SalesStationCustomState.chargeWait) {
				//计算一下收银台里的目标顾客数量
				if (unlockCounter[item.checkoutCounterId]) {
					unlockCounter[item.checkoutCounterId]++;
				}
			}
		});
		//找一个顾客去的最少的收银台
		let leastCount = 0;
		let leastIdxList: number[] = [];
		Object.keys(unlockCounter).forEach((key, idx) => {
			if (idx === 0) {
				leastCount = unlockCounter[key];
				leastIdxList = [];
				leastIdxList.push(Number(key));
			} else {
				if (unlockCounter[key] === leastCount) {
					leastIdxList.push(Number(key));
				} else if (unlockCounter[key] < leastCount) {
					leastCount = unlockCounter[key];
					leastIdxList = [];
					leastIdxList.push(Number(key));
				}
			}
		});
		if (leastIdxList.length > 0) {
			//有符合的就在里面随机一个
			let ret =
				leastIdxList[ProbabilityTool.getRandomInt(0, leastIdxList.length - 1)];
			return ret;
		} else {
			return 0; //否则固定去第0个
		}
	}
	//更新顾客状态,及新的行动目标,并返回下一个状态
	updateCustomNextState(uniqueid: number): SalesStationCustomStateChageResult {
		this.syncLogicTime();
		let custom = this.getCustomInfoByUniqueId(uniqueid);
		if (!custom) {
			return;
		}
		if (this.tempEditData) {
			//编辑模式下返回
			console.log("编辑模式下怎么会调到这里:", custom);
			return new SalesStationCustomStateChageResult(custom.customState, [
				new SalesSationAction("Delay", 2, null),
			]);
		}
		switch (custom.customState) {
			case SalesStationCustomState.init: //不会走这里的，初始化的时候就会把数据改为选商品
				return this.handlerCustomState_init(custom);
			case SalesStationCustomState.chooseItem:
				return this.handlerCustomState_chooseItem(custom);
			case SalesStationCustomState.chooseFinished:
				return this.handlerCustomState_chooseFinished(custom);
			case SalesStationCustomState.chargeWait:
				return this.handlerCustomState_chargeWait(custom);
			case SalesStationCustomState.charge:
				return this.handlerCustomState_charge(custom);
			case SalesStationCustomState.leave:
				return this.handlerCustomState_leave(custom);
			default:
				return new SalesStationCustomStateChageResult(
					SalesStationCustomState.destory
				);
		}
	}
	handlerCustomState_init(custom: SalesStationCustomInfo) {
		custom.customState = SalesStationCustomState.chooseItem;
		let randomSelected = this.getRandomCounter();
		custom.counterId = randomSelected.counterId;
		custom.counterIndex = randomSelected.counterIndex;
		custom.position = this.ShopPositionMap[custom.counterId].enterPos;
		custom.targetPosition = cc.v2(
			this.ShopPositionMap[custom.counterId].shopPos.x +
			(custom.counterIndex - 1) * this.formulaItemInterval,
			this.ShopPositionMap[custom.counterId].shopPos.y
		);
		return new SalesStationCustomStateChageResult(custom.customState);
	}
	handlerCustomState_chooseItem(custom: SalesStationCustomInfo) {
		if (!custom.itemList) {
			custom.itemList = [];
		}
		let formulaItem =
			this.data.stationInfo[custom.counterId].formulaIdList[
			custom.counterIndex
			];
		let exist = formulaItem.id > 0 && formulaItem.count > 0;
		if (exist) {
			//货柜有货
			custom.customState = SalesStationCustomState.chooseFinished;
			custom.position = custom.targetPosition;
			custom.targetPosition = this.ShopPositionMap[custom.counterId].leavePos;

			let lv = PlayerManager.s_instance.getLevel();
			let purchase = ProbabilityTool.getRandomInt(
				this.missionLvTbl[lv].SalesStationOrderCount[0],
				this.missionLvTbl[lv].SalesStationOrderCount[1]
			);
			let purchaseCount = Math.min(purchase, formulaItem.count);
			formulaItem.count -= purchaseCount;
			custom.itemList.push({ id: formulaItem.id, count: purchaseCount });
			if (formulaItem.count <= 0) {
				formulaItem.id = -1;
			}
			this.refSalesStationInfo();
			let data = TSUtil.deepCopy(custom.itemList) as ItemData[];
			return new SalesStationCustomStateChageResult(custom.customState, [
				new SalesSationAction("PurchaseAni", 0.5, data),
			]);
		} else {
			custom.customState = SalesStationCustomState.leave;
			custom.position = custom.targetPosition;
			custom.targetPosition = this.ShopPositionMap[custom.counterId].leavePos;
			let ret1 = new SalesStationCustomStateChageResult(custom.customState, [
				new SalesSationAction("Dialogue", 2, MultilingualAllCode.SalesStationManager.text2),
			]);
			return ret1;
		}
	}
	handlerCustomState_chooseFinished(custom: SalesStationCustomInfo) {
		custom.customState = SalesStationCustomState.chargeWait;
		custom.checkoutCounterId = this.getRandomCheckoutCounter();
		custom.checkoutCounterWaitIndex = 4;
		custom.position =
			this.EmployeePositionMap[custom.checkoutCounterId].enterPos;
		custom.targetPosition = cc.v2(
			this.EmployeePositionMap[custom.checkoutCounterId].shopPos.x +
			custom.checkoutCounterWaitIndex * 100,
			this.EmployeePositionMap[custom.checkoutCounterId].shopPos.y
		);
		return new SalesStationCustomStateChageResult(custom.customState);
	}
	handlerCustomState_chargeWait(custom: SalesStationCustomInfo) {
		let ischargeing = this.data.customList.some(
			(item) =>
				item.customState === SalesStationCustomState.charge &&
				item.checkoutCounterId === custom.checkoutCounterId
		);
		if (!ischargeing && custom.checkoutCounterWaitIndex === 1) {
			//自己去收银台
			custom.customState = SalesStationCustomState.charge;
			custom.position = custom.targetPosition;
			custom.targetPosition =
				this.EmployeePositionMap[custom.checkoutCounterId].shopPos;
			return new SalesStationCustomStateChageResult(custom.customState);
		} else {
			//可以的话排队往前走,状态保持不变
			let PreIndexOccupied = this.data.customList.some(
				(item) =>
					item.customState === SalesStationCustomState.chargeWait &&
					item.checkoutCounterId === custom.checkoutCounterId &&
					item.checkoutCounterWaitIndex === custom.checkoutCounterWaitIndex - 1
			);
			if (PreIndexOccupied || custom.checkoutCounterWaitIndex <= 1) {
				custom.position = custom.targetPosition;
				let ret = new SalesStationCustomStateChageResult(custom.customState);
				if (custom.checkoutCounterWaitIndex !== 4) {
					ret.ActionList.push(
						new SalesSationAction("Dialogue", 2, MultilingualAllCode.SalesStationManager.text3)
					);
				}
				return ret;
			} else {
				custom.checkoutCounterWaitIndex--;
				custom.position = custom.targetPosition;
				custom.targetPosition = cc.v2(
					this.EmployeePositionMap[custom.checkoutCounterId].shopPos.x +
					custom.checkoutCounterWaitIndex * 100,
					this.EmployeePositionMap[custom.checkoutCounterId].shopPos.y
				);
				return new SalesStationCustomStateChageResult(custom.customState);
			}
		}
	}
	handlerCustomState_charge(custom: SalesStationCustomInfo) {
		custom.customState = SalesStationCustomState.leave;
		custom.position = custom.targetPosition;
		custom.targetPosition =
			this.EmployeePositionMap[custom.checkoutCounterId].leavePos;

		if (
			!(
				this.data.shopAssistantIdList[custom.checkoutCounterId] > -1 &&
				custom.checkoutCounterId < this.data.shopAssistantUnlockCount
			)
		) {
			custom.chargeState = "evadeorders";
			let ret = new SalesStationCustomStateChageResult(custom.customState, [
				new SalesSationAction(
					"Dialogue",
					2,
					Math.random() < 0.5 ? MultilingualAllCode.SalesStationManager.text4 : MultilingualAllCode.SalesStationManager.text5
				),
			]);
			return ret;
		} else {
			this.chargeforCustom(custom);
			return new SalesStationCustomStateChageResult(custom.customState);
		}
	}
	handlerCustomState_leave(custom: SalesStationCustomInfo) {
		custom.customState = SalesStationCustomState.destory;
		custom.position = custom.targetPosition;
		custom.targetPosition = custom.targetPosition;
		this.data.customList.splice(
			this.data.customList.findIndex(
				(item) => item.uniqueId === custom.uniqueId
			),
			1
		);
		console.log(custom.uniqueId, "顾客数据被移除");
		setTimeout(() => {
			Dispatcher.dispatchEvent(EventName.refSalesStationCustom);
		}, 500);
		return new SalesStationCustomStateChageResult(custom.customState);
	}
	//
	chargeforCustom(custom: SalesStationCustomInfo) {
		if (custom.chargeState === "unpay") {
			let ret = this.cashierSettlement({
				counterId: custom.counterId,
				items: custom.itemList,
			});
			if (ret.income[0].count > 0) {
				GetRewardHelper.getItemRewardByList(ret.income);
				ToastHelper.showGoodsReward(0, ret.income[0].count);
				ToastHelper.showGoodsReward(2, ret.income[1].count);

				console.log("此次Buff加成为:", ret.buff);
				console.log("结算消耗物品", custom.itemList);
				console.log("结算收银", ret.income);
				if (ret.exp.matchCombo > 0) {
					this.addComboExp(ret.exp.matchCombo, ret.exp.count);
					console.log("结算套餐经验", ret.exp);
				}
			}
			custom.chargeState = "pay";
			this.addChargCustomCount(1);
			let sumCount = 0;
			custom.itemList.forEach((item) => (sumCount += item.count));
			if (sumCount > 0) {
				MissionManager.s_instance.updateMissionProgress(
					MissionType.SALESSTATION_SALECOUNT,
					0,
					sumCount
				);
			}
		}
	}
	/**
	 * 收银结算:根据物品的套餐及科技及员工等的Buff计算收银
	 * 需要给出柜台id,计算是否套餐.
	 */
	cashierSettlement(param: { counterId: number; items: ItemData[] }) {
		let _itemList: [ItemData, ItemData] = [
			{ id: 0, count: 0 },
			{ id: 2, count: 0 },
		];
		let effect = { coinBuff: 1, trophyBuff: 1 };
		let sumaryCount = 0;
		if (this.data.stationInfo[param.counterId].isUnlock) {
			//计算店长科技套餐等带来的加成影响
			effect = SaleStationBuffHelper.getCoinBuffAndTrophyBuff(
				this.data.stationInfo[param.counterId].formulaIdList.map(
					(item) => item.id
				)
			);
		}
		param.items.forEach((item) => {
			if (item.id > 0 && item.count > 0) {
				sumaryCount += item.count;
				let formulaTbl: FormulaAttrTbl =
					FormulaManager.s_instance.getFormulaTblById(item.id);
				_itemList[0].count += Math.floor(
					formulaTbl.Price * item.count * effect.coinBuff
				);
				_itemList[1].count += Math.floor(
					GameDef.TrophyConstant *
					formulaTbl.Level *
					item.count *
					effect.trophyBuff
				);
			}
		});
		let matchCombo = this.getMatchCombo(
			this.data.stationInfo[param.counterId].formulaIdList.map(
				(item) => item.id
			)
		);
		return {
			income: _itemList,
			buff: effect,
			exp: { matchCombo: matchCombo, count: sumaryCount },
		};
	}
	/**
	 * 上面不加物品参数获取Buff等信息，然后用这个继续完成计算
	 */
	cashierSettlementWithBuff(param: {
		matchCombo: number;
		items: ItemData[];
		effect: { coinBuff: number; trophyBuff: number };
	}) {
		let _itemList: [ItemData, ItemData] = [
			{ id: 0, count: 0 },
			{ id: 2, count: 0 },
		];
		let effect = param.effect;
		let sumaryCount = 0;
		let matchCombo = param.matchCombo;
		param.items.forEach((item) => {
			if (item.id > 0 && item.count > 0) {
				sumaryCount += item.count;
				let formulaTbl: FormulaAttrTbl =
					FormulaManager.s_instance.getFormulaTblById(item.id);
				_itemList[0].count += Math.floor(
					formulaTbl.Price * item.count * effect.coinBuff
				);
				_itemList[1].count += Math.floor(
					GameDef.TrophyConstant *
					formulaTbl.Level *
					item.count *
					effect.trophyBuff
				);
			}
		});
		return {
			income: _itemList,
			buff: effect,
			exp: { matchCombo: matchCombo, count: sumaryCount },
		};
	}

	resetAllformula() {
		let ret: { [id: number]: number } = {};
		this.data.stationInfo.forEach((info) => {
			if (info.isUnlock) {
				info.formulaIdList.forEach((item) => {
					if (item.id > 0 && item.count > 0) {
						if (!ret[item.id]) {
							ret[item.id] = item.count;
						} else {
							ret[item.id] += item.count;
						}
						item.count = 0;
					}
				});
			}
		});
		let item: ItemData[] = [];
		Object.keys(ret).forEach((id) => {
			item.push({ id: Number(id), count: ret[id] });
		});
		GetRewardHelper.getItemRewardByList(item);
		console.log("小店商品下架返还");
	}
	@Debounce(0.5)
	refSalesStationInfo() {
		Dispatcher.dispatchEvent(EventName.refSalesStation);
	}
	generateUniqueId() {
		let id = this.data.uniqueIdGenerate++;
		return id;
	}
	/**
	 * 更新科技升级需要主动解锁的项，目前有货柜数和收银员数
	 */
	updateSalesStationUnlockInfo(techId: number) {
		if (techId === 11001) {
			//柜台数
			let count = SaleStationBuffHelper.getUnlockableShelvesCount();
			this.data.stationInfo.forEach((item, idx) => {
				if (!item.isUnlock && idx < count && count <= 6) {
					item.isUnlock = true;
					this.refSalesStationInfo();
				}
			});
		}
		if (techId === 11002) {
			//收银员数
			let count = SaleStationBuffHelper.getCashierLimit();
			if (this.data.shopAssistantUnlockCount < count && count <= 4) {
				this.data.shopAssistantUnlockCount = count;
				this.refSalesStationInfo();
			}
		}
	}
	//#region 科技
	/** 获取科技等级 */
	getTechLv(techId: number) {
		const lv = this.data.tech[techId];
		return lv ? lv : 1;
	}
	/** 科技是否可升级 */
	isTechCanUpgrade(techId: number): boolean {
		const curLv = this.getTechLv(techId);
		const tbl = SalesStationConfigHelper.s_instance.getTechBuffTblByIdAndLv(
			techId,
			curLv + 1
		);
		if (!tbl) return false;
		const playerLv = PlayerManager.s_instance.getLevel();
		if (playerLv < tbl.unlockLevel) return false;
		const requireItem = ItemDataHelper.formatItemsFromList(tbl.require);
		const isEnough = ItemDataHelper.isBagStorageEnough(requireItem);
		if (!isEnough) return false;
		return true;
	}
	/** 获取当前所有的科技数据，注意部分科技可能并没有初始化 */
	getAllTechData() {
		return this.data.tech;
	}
	/** 升级科技 */
	upgradeTech(techId: number): boolean {
		const curLv = this.getTechLv(techId);
		const tbl = SalesStationConfigHelper.s_instance.getTechBuffTblByIdAndLv(
			techId,
			curLv + 1
		);
		if (!tbl) return false;
		const requireItem = ItemDataHelper.formatItemsFromList(tbl.require);
		const isEnough = ItemDataHelper.isBagStorageEnough(requireItem);
		if (!isEnough) {
			ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack_mat);
			return false;
		}
		ItemDataHelper.subOfBag(requireItem);
		this.data.tech[techId] = curLv + 1;
		Dispatcher.dispatchEvent(EventName.refSalesStationTech);
		return true;
	}
	//#endregion 科技

	//#region 人事任命
	/** 获取所有人事任命数据 */
	getJobData() {
		return this.data.job;
	}
	//判断这个员工是否参与经理工作
	getJobTypeByUniqueId(employeeUniqueId: number) {
		for (let jobtype in Object.keys(this.data.job)) {
			if (
				employeeUniqueId > -1 &&
				this.data.job[jobtype] === employeeUniqueId
			) {
				return Number(jobtype);
			}
		}
		return -1;
	}
	/** 设置人事任命 */
	setJob(jobType: number, employeeUniqueId: number): boolean {
		if (employeeUniqueId === -1) {
			this.data.job[jobType] = employeeUniqueId;
			return false;
		}
		let isWorking = this.checkIsWorkingInSalesStation(employeeUniqueId);

		if (isWorking) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.employertip);
			return false;
		}
		this.data.job[jobType] = employeeUniqueId;
		Dispatcher.dispatchEvent(EventName.refSalesStationJob);
		return true;
	}
	//#endregion 人事任命

	//初始化套餐数据
	initComboData() {
		let tbls: SaleStationComboTbl[] = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllSaleStationComboTbl()
		);
		tbls.forEach((tbl) => {
			if (!this.data.comboData[tbl.id]) {
				this.data.comboData[tbl.id] = {
					id: tbl.id,
					isUnlock: false,
					lv: 1,
					exp: 0,
					formulaId: [-1, -1, -1],
				};
			}
		});
	}
	//#region 套餐
	getComboData(comboId: number) {
		return this.data.comboData[comboId];
	}
	checkUnlockComboCondition(comboId: number) {
		const comboTbl = GameDataManager.s_instance
			.getConfigPool()
			.getSaleStationComboTblById(comboId);
		const playerLv = PlayerManager.s_instance.getLevel();
		const preId = comboTbl.unlockRequire[0];
		let msg: string[] = [];
		let detailmsg: string[] = [];
		let canUnlock = true;
		if (playerLv < comboTbl.unlockLevel) {
			canUnlock = false;
			msg.push(MultilingualAllCode.Global.common_tip.lack_lv);
			const tbl = MissionManager.s_instance.getMissionLvTbl(
				comboTbl.unlockLevel
			);
			detailmsg.push(`${MultilingualAllCode.SalesStationManager.text6} ??value1==${tbl.LevelName}`);
		}
		if (
			preId > 0 &&
			!(this.getComboData(preId).lv >= comboTbl.unlockRequire[1])
		) {
			canUnlock = false;
			msg.push(MultilingualAllCode.Global.common_tip.lack_precombolv);
			const preComboTbl = GameDataManager.s_instance
				.getConfigPool()
				.getSaleStationComboTblById(preId);
			detailmsg.push(`${MultilingualAllCode.SalesStationManager.text7} ??value1==${preComboTbl.name}&&value2==${comboTbl.unlockRequire[1]}`);
		}
		if (canUnlock) {
			return { canUnlock: true, msg: "", detailmsg: detailmsg };
		} else {
			return { canUnlock: false, msg: msg[0], detailmsg: detailmsg };
		}
	}
	/** 解锁套餐 */
	unlockCombo(comboId: number) {
		const comboTbl = GameDataManager.s_instance
			.getConfigPool()
			.getSaleStationComboTblById(comboId);
		const comboData = this.getComboData(comboId);
		if (comboData.isUnlock) return;
		let checkInfo = this.checkUnlockComboCondition(comboId);
		if (!checkInfo.canUnlock) {
			ToastHelper.showTip(checkInfo.msg);
			return;
		}
		const unlockRequire = ItemDataHelper.formatItemsFromList(
			comboTbl.unlockCost
		);
		const enough = ItemDataHelper.isBagStorageEnough(unlockRequire);
		if (!enough) {
			ToastHelper.showTip(MultilingualAllCode.Global.common_tip.lack_mat);
			return;
		}
		ItemDataHelper.subOfBag(unlockRequire);
		this.data.comboData[comboId].isUnlock = true;
		if (comboTbl.formulas.length !== 3) {
			this.data.comboData[comboId].formulaId = [-1, -1, -1];
		}
		Dispatcher.dispatchEvent(EventName.refSalesStationCombo);
	}
	/** 获取当前所有套餐的数据*/
	getAllComboData() {
		return this.data.comboData;
	}
	/** */
	getComboBuffStr(comboId: number) {
		const comboTbl = GameDataManager.s_instance
			.getConfigPool()
			.getSaleStationComboTblById(comboId);
		let lv = this.data.comboData[comboId].lv;
		let str: string[] = [];
		if (comboTbl.coinBuff !== "-1") {
			const baseComboBuff = CalculateTool.eval(
				comboTbl.coinBuff.replace("lv", lv.toString())
			);
			str.push(LanguageTool.setLabelString(`${MultilingualAllCode.SalesStationManager.text8} ??value1==${baseComboBuff / 100}`));
		}
		if (comboTbl.trophyBuff !== "-1") {
			const baseComboBuff = CalculateTool.eval(
				comboTbl.trophyBuff.replace("lv", lv.toString())
			);
			str.push(LanguageTool.setLabelString(`${MultilingualAllCode.SalesStationManager.text9} ??value1==${baseComboBuff / 100}`));
		}
		return str.join();
	}
	/** 增加套餐的经验值 */
	private addComboExp(comboId: number, exp: number) {
		let remainExpAdd = exp;
		const comboTbl = GameDataManager.s_instance
			.getConfigPool()
			.getSaleStationComboTblById(comboId);
		const comboLvLimit = SaleStationBuffHelper.getComboLvLimit();
		while (remainExpAdd > 0) {
			const lv = this.data.comboData[comboId].lv;
			if (lv >= comboLvLimit) {
				// 满级的情况下跳出循环
				break;
			}
			const upgradeRequire = CalculateTool.eval(
				comboTbl.expRequire.replace("lv", lv.toString())
			);
			const curExp = this.data.comboData[comboId].exp;
			if (curExp + remainExpAdd >= upgradeRequire) {
				remainExpAdd = remainExpAdd - (upgradeRequire - curExp);
				this.data.comboData[comboId].exp = 0;
				this.data.comboData[comboId].lv++;
			} else {
				this.data.comboData[comboId].exp += remainExpAdd;
				remainExpAdd = 0;
			}
		}
		Dispatcher.dispatchEvent(EventName.refSalesStationCombo);
	}
	/** 获取当前菜品匹配的套餐id */
	getMatchComboInId(formulaId: number): number | undefined {
		// const matchCombo = Object.keys(this.data.comboData)
		// 	.map((k) => Number(k))
		// 	.find((comboId) => {
		// 		// const comboData = this.data.comboData[comboId];
		// 		// if (!comboData.isUnlock) return false;
		// 		const comboTbl = GameDataManager.s_instance
		// 			.getConfigPool()
		// 			.getSaleStationComboTblById(comboId);
		// 		if (comboTbl.formulas[0] > 0) {
		// 			// 固定套餐,套餐数据从表格中读取
		// 			return comboTbl.formulas.includes(formulaId) && formulaId > 0;
		// 		}
		// 		//  else {
		// 		// 	// 自定义套餐，套餐数据从保存的数据中读取
		// 		// 	return (
		// 		// 		SaleStationBuffHelper.getExtraDIYComboCount() > 0 &&
		// 		// 		comboData.formulaId.includes(formulaId) &&
		// 		// 		formulaId > 0
		// 		// 	);
		// 		// }
		// 	});
		// return matchCombo;
		const comboTblAll: Array<SaleStationComboTbl> = ArrayTool.ObjectToArray(GameDataManager.s_instance
			.getConfigPool()
			.getAllSaleStationComboTbl());
		let tagTblArr = comboTblAll.find(element => {
			return element.formulas.includes(formulaId) && formulaId > 0;
		});
		if (tagTblArr)
			return tagTblArr.id
		else {
			return null
		}
	}

	/**获取当前套餐是否包含自定义 */
	getIsCustomPackage(formulaId: number) {
		const matchCombo = Object.keys(this.data.comboData)
			.map((k) => Number(k))
			.find((comboId) => {
				const comboData = this.data.comboData[comboId];
				// if (!comboData.isUnlock) return false;
				const comboTbl = GameDataManager.s_instance
					.getConfigPool()
					.getSaleStationComboTblById(comboId);
				if (comboTbl.formulas[0] <= 0) {
					// 自定义套餐，套餐数据从保存的数据中读取
					return (
						SaleStationBuffHelper.getExtraDIYComboCount() > 0 &&
						comboData.formulaId.includes(formulaId) &&
						formulaId > 0
					);
				}

			});
		return matchCombo;
	}
	/** 获取当前菜品列表匹配的套餐id */
	getMatchCombo(formulaIds: number[]): number | undefined {
		const matchCombo = Object.keys(this.data.comboData)
			.map((k) => Number(k))
			.find((comboId) => {
				const comboData = this.data.comboData[comboId];
				if (!comboData.isUnlock) return false;
				const comboTbl = GameDataManager.s_instance
					.getConfigPool()
					.getSaleStationComboTblById(comboId);
				return formulaIds.every((id) => {
					if (comboTbl.formulas[0] > 0) {
						// 固定套餐,套餐数据从表格中读取
						return comboTbl.formulas.includes(id) && id > 0;
					} else {
						// 自定义套餐，套餐数据从保存的数据中读取
						return (
							SaleStationBuffHelper.getExtraDIYComboCount() > 0 &&
							comboData.formulaId.includes(id) &&
							id > 0
						);
					}
				});
			});
		return matchCombo;
	}
	/** 获取当前菜品列表匹配的套餐id */
	getMatchFixedCombo(formulaIds: number[]): number | undefined {
		const matchCombo = Object.keys(this.data.comboData)
			.map((k) => Number(k))
			.find((comboId) => {
				const comboData = this.data.comboData[comboId];
				if (!comboData.isUnlock) return false;
				const comboTbl = GameDataManager.s_instance
					.getConfigPool()
					.getSaleStationComboTblById(comboId);
				return formulaIds.every((id) => {
					if (comboTbl.formulas[0] > 0) {
						// 固定套餐,套餐数据从表格中读取
						return comboTbl.formulas.includes(id) && id > 0;
					} else {
						return false;
					}
				});
			});
		return matchCombo;
	}
	/** 设置套餐 */
	setCombo(comboId: number, formulaId: number[]) {
		const data = this.getComboData(comboId);
		const comboTbl = GameDataManager.s_instance
			.getConfigPool()
			.getSaleStationComboTblById(comboId);
		if (comboTbl.formulas[0] > 0) return;
		if (!data.isUnlock) return;
		// 重新设置套餐将导致等级重置
		this.data.comboData[comboId] = {
			id: comboId,
			isUnlock: true,
			lv: 1,
			exp: 0,
			formulaId: formulaId,
		};
		Dispatcher.dispatchEvent(EventName.refSalesStationCombo);
	}
	//#endregion 套餐

	private haveStorage: boolean = false
	isHaveSynHangupConsumeData() {
		var nullData = () => {
			this.haveStorage = false
			// console.log("无数据")
			Dispatcher.dispatchEvent(EventName.hideCreatorBubble)
		}
		var data = this.synHangupConsumeGetData()
		console.log("结算 item =", data)
		if (data) {
			if (data[0].count > 0 || data[1].count > 0) {
				// console.log("有数据")
				this.haveStorage = true
				Dispatcher.dispatchEvent(EventName.showCreatorBubble)
			}
			else {
				nullData()
			}
		}
		if (!data) {
			nullData()
		}
	}

	isShowRedDot() {
		return this.haveStorage;
	}
}

export class SalesStationData {
	public uniqueIdGenerate: number = 1;
	public UpdateTime = GameDataManager.s_instance.getPerformTime();
	public stationInfo: SalesStationInfo[] = [];
	public shopAssistantIdList: number[] = [-1, -1, -1, -1];
	public shopAssistantUnlockCount: number = 1;
	public customList: SalesStationCustomInfo[] = [];
	public customBehaveReset = true;
	public resetflag3 = true;
	public tech: { [techId: number]: number } = {};
	// public techConvert: { [techId: number]: number } = {}; // 每个科技对应的等级
	public techReturn: ItemData[] = []; //材料返还
	public job: { [jobType: number]: number } = {}; // 每个职位对应的员工Id
	public comboData: {
		[id: number]: {
			id: number;
			isUnlock: boolean; // 因为需要手动解锁，需要记录下解锁状态
			lv: number;
			exp: number;
			formulaId: number[];
		};
	} = {}; // 每个套餐对应的等级和经验值以及当前配置的菜品
	public StatisticsInfoList: SalesStationHangupInfo[] = []; //挂机期间的收益，最多保留5条数据
	public customerChargeCount: { day: number; count: number } = {
		day: 0,
		count: 0,
	}; //收银的顾客数量
	constructor() {
		for (let i = 0; i < 6; i++) {
			this.stationInfo[i] = new SalesStationInfo(i < 1 ? true : false);
		}
	}
}
export class SalesStationInfo {
	constructor(
		public isUnlock = false,
		public formulaIdList: [ItemData, ItemData, ItemData] = [
			{ id: -1, count: 0 },
			{ id: -1, count: 0 },
			{ id: -1, count: 0 },
		], //产品id
		public ComboPokedexId = -1 //套餐组合id,如果不为-1则说明formulaIdList是一组套餐
	) { }
}
export class SalesStationManagerInfo {
	constructor(public id = -1, public title = "", public Description = "") { }
}
export class SalesStationComboPokedexInfo {
	constructor(public id = -1, public title = "", public Description = "") { }
}
export class SalesStationCustomInfo {
	readonly id: number; //用以区分员工形象
	readonly uniqueId: number; //唯一的生成id
	public customState: SalesStationCustomState = SalesStationCustomState.init;
	public position: cc.Vec2; //作为存档或者更新状态时候的坐标记录
	public targetPosition: cc.Vec2; //当前状态下运动目的地坐标
	public counterId: number; //购物目标柜台id,结算时根据这个id来计算从哪减少货物
	public counterIndex: number; //货柜里三个物品栏中的哪个
	public itemList: ItemData[] = []; //顾客选购的物品
	public checkoutCounterId: number; //收银台id
	public checkoutCounterWaitIndex: number; //收银台等待的身位,至少为1,说明离收银台差1个身位
	public chargeState: "unpay" | "pay" | "evadeorders" = "unpay"; //未付账，已付账，逃单
	public speed: number = GameDef.SalesStaion.CustomSpeed; //移动速度，每秒px
	constructor(id: number) {
		this.id = id;
		this.uniqueId = SalesStationManager.s_instance.generateUniqueId();
		this.speed =
			GameDef.SalesStaion.CustomSpeed + ProbabilityTool.getRandomInt(-20, 20);
	}
}
/**
 * 顾客行动逻辑，在可以买到商品的楼层随机生成，将会根据生成柜台id及商品下标计算坐标，顾客运行到目标坐标，chooseItem->chooseItem
 * 待进度条动画演示完成后，根据目标位置是否有物品来计算是离开还是选择完成离开楼层准备进入收银（物品信息将会记录到顾客数据内）chooseItem->chooseFinished|chooseItem->leave
 * 在收银楼层首先去等待区位，默认等待区位是4，然后不断竞争1的位置，首先到1的便去收银
 */
export enum SalesStationCustomState {
	init,
	chooseItem,
	chooseFinished,
	chargeWait, //排队等候
	charge, //购物
	leave,
	destory,
}
export class SalesStationCustomStateChageResult {
	constructor(
		public NextState: SalesStationCustomState,
		public ActionList: SalesSationAction[] = [] //员工进入下一个状态时会先执行的一些动画逻辑表现,存档再恢复不会此表现
	) { }
}
export class SalesSationAction {
	constructor(
		public actionType: "PurchaseAni" | "Dialogue" | "Delay",
		public actionTime: number,
		public actionData: any,
		public info: string = ""
	) { }
}
export type SalesStationHangupInfo = {
	startTime: number;
	endTime: number;
	customCount: number;
	isPay: boolean;
	knapsackInfo: { [id: number]: number };
	profit: ItemData[];
};
