import EventName from "../Config/EventName";
import GameActivity from "../Config/GameActivity";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import GetRewardHelper from "../Helper/GetRewardHelper";
import ToastHelper from "../Helper/ToastHelper";
import { JigsawPngTbl } from "../tblDataManager/JigsawPngTbl";
import { NewYearjigsawTbl } from "../tblDataManager/NewYearjigsawTbl";
import { NewYearMissionTbl } from "../tblDataManager/NewYearMissionTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool, { GameDate } from "../Utils/DateTool";
import GameDataManager from "./GameDataManager";
import KnapsackManager from "./KnapsackManager";
import {
	LvMissionData,
	LvMissionDataHelper,
	MissionState,
	MissionType,
} from "./MissionManager";
import PlayerManager from "./PlayerManager";

let Activity = {
	id: 30108, //道具id
	skinId: 24034, //员工碎片
	employeeId: 14034, //员工碎片对应的员工
	get name() {
		// 提前10天重置
		const date = new GameDate(GameDataManager.s_instance.getDateNow() + DateTool.OneDay * 10)
		return `new${date.getFullYear()}_${date.getMonth() + 1}`
	}, //活动名称，改名称会重置活动
} as const;

// let timeLimit = {
// 	get minVal() {
// 		const date = new GameDate(GameDataManager.s_instance.getDateNow() + DateTool.OneDay * 10)
// 		return date.thisMonthTimeByDay(16)
// 	}, //活动开始时间
// 	get maxVal() {
// 		const date = new GameDate(GameDataManager.s_instance.getDateNow() + DateTool.OneDay * 10)
// 		return date.thisMonthTimeByDay(19) - 1
// 	}, //活动关闭时间
// } as const;

// let dayLimit = {
// 	dayUnStart: 0, //未到活动开始
// 	dayMissionMax: 10, //每日活动持续日数
// 	dayMax: 5, //入口关闭日数,即此日0点就关
// } as const;

export default class NewYearManager extends BaseMgr {
	protected id: string = "NewYear";
	protected localDataKey = GameDef.NewYear;
	private static _instance: NewYearManager;

	public static get s_instance(): NewYearManager {
		if (!NewYearManager._instance) {
			NewYearManager._instance = new NewYearManager();
		}
		return NewYearManager._instance;
	}

	private data: SkinDataStruckTask;
	private config = GameActivity.newYearTaskConfig
	// private data: SkinDataStruck;
	private JigsawTblList: NewYearjigsawTbl[] = [];
	private JigsawPngTblList: JigsawPngTbl[] = [];
	private NewYearMissionList: NewYearMissionTbl[] = [];
	private cur_day: number = -1;
	constructor() {
		super();
		this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);
		//  还要计算结束时间 重置
		// this.data = null
		// this.saveData()

		if (!this.data) {
			this.data = new SkinDataStruckTask();
		}
		if (this.data.reset !== '重置6') {
			this.data = new SkinDataStruckTask();
		}

		this.JigsawTblList = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllNewYearjigsawTbl()
		);
		this.JigsawPngTblList = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllJigsawPngTbl()
		);
		this.NewYearMissionList = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllNewYearMissionTbl()
		);

		Object.keys(this.config).map((it) => Number(it)).forEach((it) => {
			if (!this.data.TaskData[it]) {
				this.data.TaskData[it] = new SkinDataStruck(this.config[it].ActiveName)
				if (this.isOpenActivity()) {
					this.refDailyMission();
				}
			}
			if (this.data.TaskData[it].activeName !== this.config[it].ActiveName) {
				this.data.TaskData[it] = null;
				this.data.TaskData[it] = new SkinDataStruck(this.config[it].ActiveName)
				if (this.isOpenActivity()) {
					this.refDailyMission();
				}
			}
			// if (this.data["NewYearTime"]) {
			// 	this.data.TaskData[it] = null;
			// 	this.data.TaskData[it] = new SkinDataStruck(this.config[it].ActiveName)
			// 	if (this.isOpenActivity()) {
			// 		this.refDailyMission();
			// 	}
			// }
			if (this.data.TaskData[it].JigsawRewardListRadom.length === 0) {
				if (this.isOpenActivity()) {
					this.initRandomReward();
				}
			}
			// if (this.data.TaskData[it]["NewYearTime"] < this.config[it].maxVal) {
			// 	console.log("进来了", timeLimit.maxVal);
			// 	this.data.TaskData[it] = new SkinDataStruck(this.config[it].name);
			// 	this.refDailyMission();
			// }
		})

		// if (!this.data) {
		// 	this.data = new SkinDataStruck(Activity.name);
		// 	this.refDailyMission();
		// }
		// if (!this.data["NewYearTime"]) {
		// 	this.data = null;
		// 	this.data = new SkinDataStruck(Activity.name);
		// 	this.refDailyMission();
		// }
		// if (this.data.activeName !== Activity.name) {
		// 	this.data = null;
		// 	this.data = new SkinDataStruck(Activity.name);
		// 	this.refDailyMission();
		// }
		// if (this.data["NewYearTime"] < timeLimit.maxVal) {
		// 	console.log("进来了", timeLimit.maxVal);
		// 	this.data = new SkinDataStruck(Activity.name);
		// 	this.refDailyMission();
		// }
		// if (this.data.JigsawRewardListRadom.length === 0) {
		// 	this.initRandomReward();
		// }
	}

	getConfig() {
		return this.config[this.getCurOpenTaskType()];
	}

	getCurOpenTaskType() {
		let TaskType = -1;//-1代表没有任何开放的活动
		Object.keys(this.config).map((it) => Number(it)).forEach((it) => {
			let cfg = this.config[it]
			let lv = PlayerManager.s_instance.getLevel();
			let now = GameDataManager.s_instance.getPerformTime();
			if (now > cfg.StartTime && now < cfg.EndTime && lv >= 2) {
				TaskType = it


			}
		})
		return TaskType
	}
	isOpenActivity() {//只要有一个开放的活动
		return this.getCurOpenTaskType() !== -1
	}
	isOpenTask() {
		if (this.isOpenActivity()) {
			Object.keys(this.config).map((it) => Number(it)).forEach((it) => {
				if (this.data.TaskData[it].MissionList.length === 0) {
					this.refDailyMission();
				}
				if (this.data.TaskData[it].JigsawRewardListRadom.length === 0) {
					this.initRandomReward();
				}
			})
			let lv = PlayerManager.s_instance.getLevel();
			let now = GameDataManager.s_instance.getPerformTime();
			let cfg = this.getConfig()
			return (now > cfg.StartTime && now < cfg.TaskEndTime && lv >= 2);
		} else {
			return false;
		}
	}

	initRandomReward() {
		let arrIndx: number[] = [];
		this.JigsawPngTblList.forEach((e, idx) => {
			arrIndx.push(idx + 1);
		});
		ArrayTool.ShuffleArray(arrIndx);
		if (!this.isOpenActivity()) {
			return
		}
		let openid = this.getCurOpenTaskType()
		this.data.TaskData[openid].JigsawRewardListRadom = arrIndx;
	}
	static release() {
		this._instance = null;
	}
	setCurPageDay(day: number) {
		this.cur_day = day;
	}
	//重置信息
	resetNewYearInfo() {
		let openid = this.getCurOpenTaskType()
		// this.data.TaskData[openid].day = 0
		this.data.TaskData[openid].JigsawlightList = []
		this.data.TaskData[openid].JigsawRewardList = []
		this.data.TaskData[openid].MissionList = []
		// this.data.day = 0;
		// this.data.JigsawlightList = [];
		// this.data.JigsawRewardList = [];
		// this.data.MissionList = [];
		this.initDailyMission();
		Dispatcher.dispatchEvent(EventName.closeAllNewYearPanel);
	}

	initDailyMission() {
		let openid = this.getCurOpenTaskType()
		this.data.TaskData[openid].MissionList = []
		// this.data.MissionList = [];
		this.NewYearMissionList.forEach((tbl) => {
			const mission = new LvMissionData(
				tbl.id,
				0,
				tbl.Require,
				tbl.DemandType == 99
			);
			// this.data.MissionList.push(mission);
			this.data.TaskData[openid].MissionList.push(mission);
		});
	}

	//更新策划最新表对应的任务上限
	updateMissionTbls() {
		let openid = this.getCurOpenTaskType()

		for (let i = 0; i < this.data.TaskData[openid].MissionList.length; i++) {
			let mission = this.data.TaskData[openid].MissionList[i];
			const tbl = GameDataManager.s_instance.getConfigPool().getNewYearMissionTblById(mission.id);
			if (!tbl)
				continue
			mission.demand = tbl.Require;
		}
	}

	//春节任务
	public refDailyMission() {

		let openid = this.getCurOpenTaskType()
		if (this.data.TaskData[openid].MissionList.length > 0) {
			this.updateMissionTbls();
			return;
		}
		this.initDailyMission();
		this.saveData();
	}

	getMissionList() {
		let openid = this.getCurOpenTaskType()
		return this.data.TaskData[openid].MissionList;
	}

	//更新春节任务进度
	updateNewYearMissionProgress(
		type: number,
		targetId: number,
		count: number,
		extraParam?: any
	) {
		if (!this.isOpenActivity()) {
			return
		}
		const day = this.checkMissionDay();
		// if (day == dayLimit.dayUnStart || day >= dayLimit.dayMax) {
		// 	return;
		// }
		let isUpdate = false;
		let openid = this.getCurOpenTaskType()

		for (let i = 0; i < this.data.TaskData[openid].MissionList.length; i++) {
			let mission = this.data.TaskData[openid].MissionList[i];
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getNewYearMissionTblById(mission.id);
			if (tbl && tbl.DemandType == type && tbl.Day === this.cur_day) {
				if (type == MissionType.PAY && extraParam) {
					if (extraParam === tbl.ExtraRequire[0] &&
						mission.progress === 0) {
						mission.progress = 1;
						isUpdate = true;
						Dispatcher.dispatchEvent(EventName.refNewYearMission);
						Dispatcher.dispatchEvent(EventName.refNewYearTaskRed);
						break;
					}
				}
			}
		}

		if (!isUpdate) {
			let missionChange = false;
			for (let i = 0; i < this.data.TaskData[openid].MissionList.length; i++) {
				let mission = this.data.TaskData[openid].MissionList[i];
				const tbl = GameDataManager.s_instance
					.getConfigPool()
					.getNewYearMissionTblById(mission.id);
				if (tbl && tbl.DemandType == type && tbl.Day <= day) {
					if (type == MissionType.NEWYEAR_SIGN_IN && mission.progress >= 1) {
						mission.progress = 1;
					} else if (type == MissionType.PAY && extraParam) {
						if (extraParam === tbl.ExtraRequire[0] &&
							mission.progress === 0) {
							mission.progress = 1;
							missionChange = true;
							break;
						}
					} else {
						mission.progress += count;
					}
					missionChange = true;
				}
			}
			if (missionChange) {
				Dispatcher.dispatchEvent(EventName.refNewYearMission);
				Dispatcher.dispatchEvent(EventName.refNewYearTaskRed);
			}
		}
	}

	// //更新春节任务进度
	// updateNewYearMissionProgress(type: number, targetId: number, count: number) {
	// 	let openid = this.getCurOpenTaskType()
	// 	const day = this.checkMissionDay();
	// 	// if (day == dayLimit.dayUnStart || day >= dayLimit.dayMax) {
	// 	// 	return;
	// 	// }
	// 	if (!this.data.TaskData[openid])
	// 		return
	// 	for (let i = 0; i < this.data.TaskData[openid].MissionList.length; i++) {
	// 		let mission = this.data.TaskData[openid].MissionList[i];
	// 		const tbl = GameDataManager.s_instance.getConfigPool().getNewYearMissionTblById(mission.id);
	// 		if (tbl && tbl.DemandType == type && tbl.Day <= day) {
	// 			if (type == MissionType.NEWYEAR_SIGN_IN && mission.progress >= 1) {
	// 				mission.progress = 1;
	// 			} else {
	// 				mission.progress += count;
	// 			}
	// 		}
	// 	}
	// 	Dispatcher.dispatchEvent(EventName.refNewYearMission);
	// 	Dispatcher.dispatchEvent(EventName.refNewYearTaskRed);
	// }

	//得到任务红点显示
	getNewYearTaskRed() {
		let redBol: boolean = false;
		const _Missionday = NewYearManager.s_instance.checkMissionDay() - 1;
		let allDay = (this.getConfig().TaskEndTime - this.getConfig().StartTime) / DateTool.OneDay
		console.log("allDay =", Math.ceil(allDay))
		for (let day = 0; day < Math.ceil(allDay); day++) {
			if (day <= _Missionday) {
				let dayInfo = NewYearManager.s_instance.getMissionListByDay(day + 1);
				for (let i = 0; i < dayInfo.length; i++) {
					const state = LvMissionDataHelper.getState(dayInfo[i]);
					if (state === MissionState.FINISH) {
						redBol = true;
						break;
					}
				}
			}
		}
		return redBol;
	}

	//得到拼图红点显示
	getJigsawRed() {
		let openid = this.getCurOpenTaskType()

		let redBol: boolean = false;
		//第一种情况，拼图还未拼完，并且虎年货币足够解锁某个拼图
		let tigerSum = NewYearManager.s_instance.getTigerIconSum();
		for (let i = 0; i < 36; i++) {
			let bol = NewYearManager.s_instance.checkPngIsUnlock(i + 1);
			const info = NewYearManager.s_instance.getJigsawPngTblByIndex(i + 1);
			if (!bol) {
				if (tigerSum >= info.Cost) {
					redBol = true;
					break;
				}
			}
		}
		if (redBol) {
			return redBol;
		}

		//第二种情况，存在有拼图奖励没有领取
		if (this.data.TaskData[openid].JigsawRewardList.length == 3) {
			return redBol;
		}

		for (let i = 0; i < 3; i++) {
			const info = NewYearManager.s_instance.getJigsawTbByIndex(i + 1);
			let pngUnlockSum = NewYearManager.s_instance.getPngUnlockSum();
			if (pngUnlockSum >= info.Achieve) {
				if (!NewYearManager.s_instance.checkJigsawRewardList(i + 1)) {
					redBol = true;
					break;
				}
			}
		}

		return redBol;
	}

	//解锁指定的拼图
	openPngUnlock(Index: number, info: JigsawPngTbl) {
		let openid = this.getCurOpenTaskType()
		let Count = this.data.TaskData[openid].JigsawlightList.length + 1;
		if (Count <= this.data.TaskData[openid].JigsawRewardListRadom.length) {
			KnapsackManager.s_instance.subGoods(Activity.id, info.Cost);
			console.log("this.data.TaskData[openid].JigsawRewardListRadom[Count - 1] - 1 =", this.data.TaskData[openid].JigsawRewardListRadom[Count - 1] - 1)
			let randInfo =
				this.JigsawPngTblList[this.data.TaskData[openid].JigsawRewardListRadom[Count - 1] - 1];
			let rewardCount = randInfo.RewardCount;
			GetRewardHelper.getItemReward(rewardCount[0], rewardCount[1]);

			this.data.TaskData[openid].JigsawlightList.push(Index);

			Dispatcher.dispatchEvent(EventName.openPngUnlock);
			Dispatcher.dispatchEvent(EventName.refNewYearJigsawRed);
		} else {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.recvall);
		}
	}

	//获得拼图点亮达成奖励表信息
	getJigsawTbByIndex(Index: number) {
		let info = this.JigsawTblList.filter((m) => m.Index == Index)[0];
		return info;
	}

	//回去拼图点亮总数量
	getPngUnlockSum() {
		let openid = this.getCurOpenTaskType()
		return this.data.TaskData[openid].JigsawlightList.length;
	}

	//判断拼图是否解锁
	checkPngIsUnlock(val: number) {
		let openid = this.getCurOpenTaskType()
		let bol: boolean = false;
		if (this.data.TaskData[openid].JigsawlightList.length == 0) {
			return bol;
		}
		let info = this.data.TaskData[openid].JigsawlightList.filter((m) => m == val)[0];
		if (info) {
			bol = true;
		}
		return bol;
	}

	//领取点亮达标奖励
	getJigsawReward(Index: number) {
		let openid = this.getCurOpenTaskType()
		this.data.TaskData[openid].JigsawRewardList.push(Index);
		Dispatcher.dispatchEvent(EventName.getJigsawReward);
		Dispatcher.dispatchEvent(EventName.refNewYearJigsawRed);
	}

	//判断点亮达标奖励是否已经领取
	checkJigsawRewardList(val: number) {
		let openid = this.getCurOpenTaskType()
		let bol: boolean = false;
		if (this.data.TaskData[openid].JigsawRewardList.length == 0) {
			return bol;
		}
		let info = this.data.TaskData[openid].JigsawRewardList.filter((m) => m == val)[0];
		if (info) {
			bol = true;
		}
		return bol;
	}

	//获取虎年货币数量
	getTigerIconSum() {
		let sum = KnapsackManager.s_instance.getGoodsById(Activity.id);
		return sum;
	}

	//获取单个拼图的消耗和拼图资源名字
	getJigsawPngTblByIndex(Index: number) {
		let info = this.JigsawPngTblList.filter((m) => m.Index == Index)[0];
		return info;
	}

	getTiger() {
		return Activity;
	}

	/*判断当前时间到了第几天 
	  0代表活动未开启，
	*/
	checkMissionDay() {
		if (!this.isOpenTask()) {
			return 3
		}
		let openid = this.getCurOpenTaskType()
		let curDateNow = GameDataManager.s_instance.getPerformTime();
		// if (curDateNow < timeLimit.minVal) {
		// 	this.data.TaskData[openid].day = dayLimit.dayUnStart;
		// 	return this.data.TaskData[openid].day;
		// } else if (curDateNow >= timeLimit.maxVal) {
		// 	this.data.TaskData[openid].day = dayLimit.dayMax;
		// 	return this.data.TaskData[openid].day;
		// } else {
		// 	this.data.TaskData[openid].day = Math.ceil(
		// 		(curDateNow - timeLimit.minVal) / DateTool.OneDay
		// );
		// return this.data.TaskData[openid].day;
		// }
		let allDay = (this.getConfig().TaskEndTime - this.getConfig().StartTime) / DateTool.OneDay
		var day = (this.getConfig().TaskEndTime - curDateNow) / DateTool.OneDay
		console.log("Math.ceil(allDay - day) =", Math.ceil(allDay - day))
		return Math.ceil(allDay - day)
	}

	getRemainTime() {
		let time = this.getConfig().TaskEndTime - GameDataManager.s_instance.getPerformTime()
		// return timeLimit.maxVal - GameDataManager.s_instance.getPerformTime()
		return time
	}

	getEndTime() {
		let time = this.getConfig().EndTime - GameDataManager.s_instance.getPerformTime()
		// return timeLimit.maxVal - GameDataManager.s_instance.getPerformTime()
		return time
	}

	// getDayLimit() {
	// return dayLimit;
	// }

	// resetNewYearDay() {
	// 	let openid = this.getCurOpenTaskType()
	// 	// this.data.TaskData[openid].day = dayLimit.dayUnStart;
	// 	Dispatcher.dispatchEvent(EventName.changeDayNum);
	// }

	// addNewYearDay() {
	// 	let openid = this.getCurOpenTaskType()
	// 	this.data.TaskData[openid].day += 1;
	// 	if (this.data.TaskData[openid].day >= dayLimit.dayMax) {
	// 		this.data.TaskData[openid].day = dayLimit.dayMax;
	// 	}
	// 	Dispatcher.dispatchEvent(EventName.changeDayNum);
	// }

	// subNewYearDay() {
	// 	let openid = this.getCurOpenTaskType()
	// 	this.data.TaskData[openid].day -= 1;
	// 	if (this.data.TaskData[openid].day < dayLimit.dayUnStart) {
	// 		this.data.TaskData[openid].day = dayLimit.dayUnStart;
	// 	}
	// 	Dispatcher.dispatchEvent(EventName.changeDayNum);
	// }

	//获取春节任务
	getMissionListByDay(Day: number) {
		let openid = this.getCurOpenTaskType()
		let arr = [];
		this.data.TaskData[openid].MissionList.forEach((data) => {
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getNewYearMissionTblById(data.id);
			if (tbl.Day == Day) {
				arr.push(data);
			}
		});

		return arr;
	}

	//根据天数获取任务列表
	getMissionInfoByDay(Day: number) {
		let arr = [];

		this.NewYearMissionList.forEach((data) => {
			if (data.Day == Day) {
				arr.push(data);
			}
		});

		return arr;
	}

	obtainAchievementMissionReward(id: number) {
		let openid = this.getCurOpenTaskType()
		this.data.TaskData[openid].MissionList.forEach((data) => {
			if (data.id === id) {
				data.isGet = true;
				const tbl = GameDataManager.s_instance
					.getConfigPool()
					.getNewYearMissionTblById(data.id);
				let tigerId = NewYearManager.s_instance.getTiger().id;
				KnapsackManager.s_instance.addGoods(tigerId, tbl.Score);
				ToastHelper.showGoodsReward(tigerId, tbl.Score);
				this.onDailyMissionComplete(data.id);
			}
		});
		Dispatcher.dispatchEvent(EventName.refNewYearTaskRed);
		Dispatcher.dispatchEvent(EventName.refNewYearJigsawRed);
	}

	private onDailyMissionComplete(dailyMissionId: number) {
		Dispatcher.dispatchEvent(EventName.refNewYearMission);
	}

	// //是否关闭icon
	// isNeedClose() {
	// 	// let day = this.checkMissionDay();
	// 	// return day === dayLimit.dayUnStart || day >= dayLimit.dayMax;
	// 	return this.isOpenActivity()
	// }

	//活动是否结束
	isNewYearActEnd() {
		return this.isOpenActivity();
	}

	getData() {
		return this.data;
	}

	saveData() {
		DataHelper.s_instance.saveData(this.localDataKey, this.data);
	}
}
class SkinDataStruckTask {
	constructor(
		public reset: string = '重置6',
		public TaskData: { [TaskType: number]: SkinDataStruck } = {},
	) { }
}
class SkinDataStruck {
	constructor(
		public activeName: string = "",
		// public NewYearTime: number = timeLimit.maxVal, // 开始次数
		// public day: number = dayLimit.dayUnStart, //开始活动第几天
		public JigsawlightList: number[] = [], //记录已经点亮拼图列表
		public JigsawRewardList: number[] = [], //记录已经领取的点亮达标奖励列表
		public MissionList: LvMissionData[] = [], //记录任务
		public JigsawRewardListRadom: number[] = [] //奖励随机，不放回，刚好领完
	) { }
}
