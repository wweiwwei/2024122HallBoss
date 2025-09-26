import GameDef from "../Config/GameDef";
import BanquetManager from "../DataManager/BanquetManager";
import CatVendorMandager from "../DataManager/CatVendorMandager";
import CumulativeRechargeManager from "../DataManager/CumulativeRechargeManager";
import ExchangeTaskManager from "../DataManager/ExchangeTaskManager";
import FacilityManager from "../DataManager/FacilityManager";
import ForceGuideManager from "../DataManager/ForceGuideManager";
import GameDataManager from "../DataManager/GameDataManager";
import GameSimpleDataCacheManager from "../DataManager/GameSimpleDataCacheManager";
import IntegralChestManager from "../DataManager/IntegralChestManager";
import KnapsackManager from "../DataManager/KnapsackManager";
import ManorManager from "../DataManager/ManorManager";
import MissionManager from "../DataManager/MissionManager";
import NetworkManager from "../DataManager/NetworkManager";
import NewbieTaskManager from "../DataManager/NewbieTaskManager";
import NewPlayerSevenDayManager from "../DataManager/NewPlayerSevenDayManager";
import NewYearManager from "../DataManager/NewYearManager";
import ChargeManager from "../DataManager/Pack/ChargeManager";
import FundHelper from "../DataManager/Pack/FundHelper";
import PlayerManager from "../DataManager/PlayerManager";
import PropertyManager from "../DataManager/PropertyManager";
import AthleticsTaskHelper from "../DataManager/Radar/AthleticsTaskHelper";
import MakeTaskHelper from "../DataManager/Radar/MakeTaskHelper";
import RadarTaskHelper from "../DataManager/Radar/RadarTaskHelper";
import SDKManager, { PLATFORM } from "../DataManager/SDKManager";
import SkinManager from "../DataManager/SkinManager";
import WarOrderManager from "../DataManager/WarOrderManager";
import WheelSurfManager from "../DataManager/WheelSurfManager";
import { StorageUtil } from "../MiniGameSDK/marsdk/minigame/StorageUtil";
import { ChargeTbl } from "../tblDataManager/ChargeTbl";
import { ContinuedPackageTbl } from "../tblDataManager/ContinuedPackageTbl";
import { FundConfigTbl } from "../tblDataManager/FundConfigTbl";
import { FundtableTbl } from "../tblDataManager/FundtableTbl";
import { NewBagGiftTbl } from "../tblDataManager/NewBagGiftTbl";
import { NewPackageTbl } from "../tblDataManager/NewPackageTbl";
import { RecruitMissionTbl } from "../tblDataManager/RecruitMissionTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import ActivityHelper, { ActivityType } from "./Activitys/ActivityHelper";
import RecruitActivityHelper from "./Activitys/RecruitActivityHelper";
import VideoRewardHelper from "./VideoRewardHelper";

export default class WindowsStateCheckHelper {
	private static _instance: WindowsStateCheckHelper;
	public static get s_instance(): WindowsStateCheckHelper {
		if (!WindowsStateCheckHelper._instance) {
			WindowsStateCheckHelper._instance = new WindowsStateCheckHelper();
		}
		return WindowsStateCheckHelper._instance;
	}
	constructor() { }
	readonly WindowsList: string[] = [
		"RaceOpen",
		"SpringFestival",
		"IntegralChestWindow",
		"FriendsWindow",
		"SignIn",
		"Employee",
		"Manor",
		"ExchangeTaskWindow",
		"Knapsack",
		"Email",
		"WarOrderWindow",
		"Fund",
		"NewPlayerRisePackageWindow",
		"NewbieTaskWindow",
		"LevelPackageWindow",
		"NewPlayerSevenDayMissionWindow",
		"ChargeDailyBundleWindow",
		"MonthCardWindow",
		"VideoRewardWindow",
		"ClearAdsWindow",
		"PromotionRechargeWeekdayWindow",
		"ChargeWindow",
		"WheelSurf",
		"NewPlayerPackageWindow",
		"NewYear",
		"BanquetWindow",
		"TimeFundWindow",
		"Combine1Window",
		"Combine2Window",
		"Combine3Window",

		"CombineFundWindow",
		"NewPackageWindow",
		"FirstPackage",
		"ContinuedPackage",
		"PromotionRechargeWindow",
		"TimeRecruitingWindow",
		"ArborDayFreeWindow",
		"NewActivityWindow",
		"ArborDayWindow",
		"Recruit",
		"CatVendorWindow",
		"CatVendorTaskWindow",
		"SmallTreasuryWindow",
		"TeHuiWindow",
		"PandaTask",
	];
	getWindowsState(winName: string): { bshow: boolean; btip: boolean } {
		if (this.WindowsList.indexOf(winName) === -1) {
			console.warn('把窗口名称列一下最好')
		}
		if (this[winName]) {
			return this[winName]();
		} else {
			let dft = { bshow: false, btip: false };
			return dft;
		}
	}
	SmallTreasuryWindow() {
		return { bshow: PlayerManager.s_instance.getLevel() >= 1, btip: CumulativeRechargeManager.s_instance.getTreasuryCount() > 0 };
	}
	RaceOpen() {
		const RaceUnlockTbl = GTable.getSystemUnlockTblById(
			GameDef.SystemUnlockId.Race
		);
		const RaceShowLv =
			GTable.getMissionLvTblById(RaceUnlockTbl.MissionId[0]).Level - 1;
		let bshow =
			GameDef.SystemInclude.Carnival &&
			PlayerManager.s_instance.getLevel() >= RaceShowLv;
		let btip = false; //这个flase无意义，需要异步获取
		return { bshow: bshow, btip: btip };
	}
	SpringFestival() {
		//强引导结束之后开启
		let bshow = true;
		let btip = false;
		if (
			!GameSimpleDataCacheManager.s_instance.getStorageValue(
				"finishedForceGuide"
			)
		) {
			bshow = !ForceGuideManager.s_instance.isGuiding();
			if (bshow) {
				GameSimpleDataCacheManager.s_instance.setStorageValue(
					"finishedForceGuide",
					true
				);
			}
		}
		if (
			GameSimpleDataCacheManager.s_instance.getLoginCacheValue(
				"peakAreanRedTipState"
			) !== undefined
		) {
			btip = GameSimpleDataCacheManager.s_instance.getLoginCacheValue(
				"peakAreanRedTipState"
			);
		} else {
			NetworkManager.request("peakarena/state", {}).then((data) => {
				if (data.state === "register") {
					let needtip = !data.hasRegistered;
					GameSimpleDataCacheManager.s_instance.setLoginCacheValue(
						"peakAreanRedTipState",
						needtip
					);
				} else {
					GameSimpleDataCacheManager.s_instance.setLoginCacheValue(
						"peakAreanRedTipState",
						false
					);
				}
			});
		}
		return { bshow, btip };
	}
	IntegralChestWindow() {
		let bshow = IntegralChestManager.s_instance.isOpenActivity();
		let btip = IntegralChestManager.s_instance.checkRedtip();
		return { bshow: bshow, btip: btip };
	}
	FriendsWindow() {
		let bshow = PlayerManager.s_instance.getLevel() >= 2;
		let btip = false; //这个flase无意义，需要异步获取
		return { bshow: bshow, btip: btip };
	}
	SignIn() {
		const signInUnlock = GameDataManager.s_instance.checkSystemOpen(
			GameDef.SystemUnlockId.signIn
		);
		const signInComplete = PlayerManager.s_instance.getSignInDay() >= 7;
		let bshow = signInUnlock && !signInComplete;
		return { bshow: bshow, btip: false };
	}
	Manor() {
		let bshow = PlayerManager.s_instance.getLevel() >= 5 && GameDef.SystemInclude.Manor//财富自由开启庄园入口
		let btip = ManorManager.s_instance.plantBuildCheck() || ManorManager.s_instance.petOrPlantGrouth1() || ManorManager.s_instance.petOrPlantGrouth2()
		return { bshow, btip };
	}
	ExchangeTaskWindow() {
		let bshow = ExchangeTaskManager.s_instance.isOpenActivity()
		return { bshow, btip: false };
	}

	CatVendorTaskWindow() {
		let bshow = CatVendorMandager.s_instance.isOpenActivity()
		return { bshow, btip: false };
	}

	Employee() {
		let bshow = true; //完成招募两个员工任务后出现
		let btip = false; //这个flase无意义，不在这里处理红点提升
		if (
			!GameSimpleDataCacheManager.s_instance.getStorageValue(
				"finishedMissionHiretwoEmp"
			)
		) {
			bshow = MissionManager.s_instance.isMissionComplete(220015);
			if (bshow) {
				GameSimpleDataCacheManager.s_instance.setStorageValue(
					"finishedMissionHiretwoEmp",
					true
				);
			}
		}
		return { bshow, btip };
	}
	Knapsack() {
		let bshow = !ForceGuideManager.s_instance.isGuiding();
		const list = [110001, 110002, 110003, 110004, 110005];
		let btip = list.some((fId) => {
			const mId = GTable.getFacilityTblById(fId).Formula[0];
			let count = KnapsackManager.s_instance.getGoodsById(mId);
			const remain = PlayerManager.s_instance.getMaterialObtainTimes(fId);
			return (
				remain > 0 &&
				FacilityManager.s_instance.getFacilityLevel(fId) > 0 &&
				count <= (GameDef.KnapsackMaterialObtainConfig[fId] || 0)
			);
		});
		return { bshow, btip: btip };
	}
	Email() {
		let btip = false; //这个flase无意义，需要异步获取
		let bshow = !ForceGuideManager.s_instance.isGuiding();
		return { bshow, btip: btip };
	}
	//战令状态
	WarOrderWindow() {
		let bshow =
			GameDef.SystemInclude.warOrder &&
			WarOrderManager.s_instance.getOpenWarOrderList().length > 0 &&
			!WarOrderManager.s_instance.checkIsAllChargeAndRecv();

		let btip = WarOrderManager.s_instance.existRewardCanRecv();
		return { bshow: bshow, btip: btip };
	}
	//基金组里有一个固定的和几个动态生成的基金
	CombineFundWindow() {
		let bshow = true;
		let existRecv = this.Fund().btip;
		if (!existRecv) {
			const allFundConfigTbl: FundConfigTbl[] = ArrayTool.ObjectToArray(
				GameDataManager.s_instance.getConfigPool().getAllFundConfigTbl()
			);
			existRecv = allFundConfigTbl.some((tbl) => {
				return (
					FundHelper.s_instance.isShowFund(Number(tbl.packageId)) &&
					FundHelper.s_instance.existRewardCanRecv(tbl.packageId) &&
					!GameSimpleDataCacheManager.s_instance.getLoginCacheValue(
						tbl.packageId.toString()
					)
				);
			});
		}
		return { bshow: bshow, btip: existRecv };
	}
	//基金状态
	Fund() {
		let bshow = true;

		let existRecv = this.existFundRewardCanRecv();
		let btip = existRecv;
		return { bshow: bshow, btip: btip };
	}
	getPassDay() {
		// 与注册时间相差几天（向上取整）
		return Math.ceil(
			DateTool.getDayPass(
				PropertyManager.s_instance.get("fundChargeTIme"),
				GameDataManager.s_instance.getDateNow()
			)
		);
	}
	existFundRewardCanRecv() {
		let ceilDay = this.getPassDay();
		let tbls: FundtableTbl[];
		if (PropertyManager.s_instance.get("fundChargeCount") == 0) {
			tbls = ArrayTool.ObjectToArray(
				GameDataManager.s_instance.getConfigPool().getAllFundtableTbl()
			);
		} else {
			tbls = ArrayTool.ObjectToArray(
				GameDataManager.s_instance.getConfigPool().getAllFundtable2Tbl()
			);
		}
		for (let i = 0; i < tbls.length; i++) {
			let tbl = tbls[i];
			if (
				PropertyManager.s_instance.get("freeFundChargeData").indexOf(tbl.id) ==
				-1 &&
				tbl.day <= ceilDay
			) {
				return true;
			}
		}
		return false;
	}
	//新人助力
	NewPlayerRisePackageWindow() {
		let bshow = ChargeManager.s_instance.isShowNewPlayerRisePackage();

		let btip = false;
		return { bshow: bshow, btip: btip };
	}

	//新人活动
	NewbieTaskWindow() {
		let mgr = NewbieTaskManager.s_instance;
		let bshow =
			(mgr.isPay() && !mgr.isRecieveAllReward()) || !mgr.isNewbieTaskOutdated();
		let btip = mgr.anyNewbieTaskFinished() || mgr.anyReawrdCouldRevieve();
		return { bshow: bshow, btip: btip };
	}
	//称号礼包
	LevelPackageWindow() {
		let bshow = ChargeManager.s_instance.isShowLevelPackage();
		let btip = false;
		return { bshow: bshow, btip: btip };
	}
	//七天乐
	NewPlayerSevenDayMissionWindow() {
		let bshow = NewPlayerSevenDayManager.s_instance.isShow();
		let btip = NewPlayerSevenDayManager.s_instance.isShowRedDot();
		return { bshow: bshow, btip: btip };
	}
	//每日福利
	ChargeDailyBundleWindow() {
		// 隐藏每日福利
		return { bshow: false, btip: false }
		let bshow =
			PlayerManager.s_instance.getLevel() >= 3 &&
			PropertyManager.s_instance.get("dailyLogin").day >= 2;

		const tbls: ChargeTbl[] = ArrayTool.ObjectToArray(GTable.getAllChargeTbl());
		const bundleTbls = tbls.filter((t) => t.Type === 111);
		const buyAllTbl = tbls.filter((t) => t.Type === 112)[0];
		const data = ChargeManager.s_instance.getDailyBundleData();
		let ChargeAll = bundleTbls.some(
			(t, i) => data.includes(t.id) || data.includes(buyAllTbl.id)
		);
		let btip =
			bshow &&
			!ChargeAll &&
			!GameSimpleDataCacheManager.s_instance.getLoginCacheValue(
				"ChargeDailyBundle"
			);

		return { bshow: bshow, btip: btip };
	}
	//月卡
	MonthCardWindow() {
		let bshow = true;
		let btip = false;
		return { bshow: bshow, btip: btip };
	}
	//商城
	ChargeWindow() {
		let bshow = true;
		let btip = false;
		return { bshow: bshow, btip: btip };
	}
	//积分活动
	VideoRewardWindow() {
		// 隐藏积分活动
		// return { bshow: false, btip: false }
		let bshow = GameDataManager.s_instance.checkSystemOpen(
			GameDef.SystemUnlockId.videoDiamond
		);
		let btip = VideoRewardHelper.s_instance.isShowRedDot();
		return { bshow: bshow, btip: btip };
	}
	//免广告
	ClearAdsWindow() {
		let bshow = true;
		let btip = false;
		let _loadingData = null;
		if (SDKManager.s_instance.getChannel().loadingData) {
			_loadingData = JSON.parse(SDKManager.s_instance.getChannel().loadingData);
		}
		// 包体内置的版本号大于开启的版本号时关闭
		const oppoClose = _loadingData && _loadingData.oppoPackVersion && GameDef.oppoPackVersion > _loadingData.oppoPackVersion
		if (!oppoClose && _loadingData && _loadingData.isOpenAdClear) {
			bshow =
				GameDataManager.s_instance.checkSystemOpen(
					GameDef.SystemUnlockId.clearAd
				) &&
				!PlayerManager.s_instance.isClearAd() &&
				SDKManager.s_instance.getPackagName() !=
				"com.xmmf.dongwulianmengdatansuo.nearme.gamecenter";
		} else {
			bshow = false;
		}
		return { bshow: bshow, btip: btip };
	}
	PromotionRechargeWeekdayWindow() {
		let allCharge = PlayerManager.s_instance.checkIsChargeAll();
		let isOpen = PlayerManager.s_instance.checkOpenPromotionRechargeWeekDay();
		let bshow = !allCharge && isOpen;
		let btip = bshow && !GameSimpleDataCacheManager.s_instance.getLoginCacheValue("PromotionRechargeWeekday");
		if (SDKManager.s_instance.isPlatform(PLATFORM.OVERSEA_Andorid)) {
			return { bshow: false, btip: false }
		}
		return { bshow: bshow, btip: btip };
	}
	/////////////////////////////////////////////////////////////////////////
	//幸运转盘
	WheelSurf() {
		let bshow = PlayerManager.s_instance.getLevel() >= GConfig.systemUnlock.wheelSurf;
		let btip = WheelSurfManager.s_instance.get("luckySpinFree") == "0";
		return { bshow: bshow, btip: btip };
	}
	//新手提升
	NewPlayerPackageWindow() {
		let bshow = false//ChargeManager.s_instance.isShowNewPlayerPackage();
		let btip = false;
		return { bshow: bshow, btip: btip };
	}
	getNewYearRedTip() {
		// const day = NewYearManager.s_instance.checkMissionDay();
		// const dayLimit = NewYearManager.s_instance.getDayLimit();
		// if (day == dayLimit.dayUnStart) {
		// 	return false;
		// }

		const bol1 = NewYearManager.s_instance.getJigsawRed();
		if (bol1 && NewYearManager.s_instance.isOpenTask()) {
			return bol1;
		}
		const bol2 = NewYearManager.s_instance.getNewYearTaskRed();
		return bol2;
	}
	//拼图活动
	NewYear() {
		// let bshow =!NewYearManager.s_instance.isNeedClose();
		let bshow = NewYearManager.s_instance.isOpenActivity();
		let btip = bshow ? this.getNewYearRedTip() : false;
		return { bshow: bshow, btip: btip };
	}
	//中秋活动
	BanquetWindow() {
		let bshow = BanquetManager.s_instance.isOpenActivity();
		let btip = false;
		return { bshow: bshow, btip: btip };
	}
	//新年基金
	TimeFundWindow() {
		let bshow = PropertyManager.s_instance.isOpenTimeFund();
		let btip = false;
		return { bshow: bshow, btip: btip };
	}
	//综合窗口1
	Combine1Window() {
		let WinList = ["WarOrderWindow", "Fund"];
		let bshow = WinList.some((winName) => {
			return this.getWindowsState(winName).bshow;
		});
		let btip = WinList.some((winName) => {
			return this.getWindowsState(winName).btip;
		});
		return { bshow: bshow, btip: btip };
	}
	//综合窗口2
	Combine2Window() {
		let WinList = [
			"NewPlayerRisePackageWindow",
			"NewbieTaskWindow",
			"LevelPackageWindow",
			"NewPlayerSevenDayMissionWindow",
		];
		let bshow = WinList.some((winName) => {
			return this.getWindowsState(winName).bshow;
		});
		let btip = WinList.some((winName) => {
			return this.getWindowsState(winName).btip;
		});
		return { bshow: bshow, btip: btip };
	}
	//综合窗口3
	Combine3Window() {
		let WinList = [
			// "ChargeDailyBundleWindow",
			"MonthCardWindow",
			"VideoRewardWindow",
			"ClearAdsWindow",
			// "PromotionRechargeWeekdayWindow",
			"ChargeWindow",
		];
		let bshow = WinList.some((winName) => {
			return this.getWindowsState(winName).bshow;
		});
		let btip = WinList.some((winName) => {
			return this.getWindowsState(winName).btip;
		});
		return { bshow: bshow, btip: btip };
	}

	//综合窗口4 特惠活动
	TeHuiWindow() {
		let bshow = true
		if (!StorageUtil.get("TeHuiWindowIsShowRedDot"))
			StorageUtil.put("TeHuiWindowIsShowRedDot", "1")
		let btip = StorageUtil.get("TeHuiWindowIsShowRedDot") == "1" ? true : false
		return { bshow: bshow, btip: btip };
	}

	//新皮肤 熊猫活动
	PandaTask() {
		let bshow = PlayerManager.s_instance.getLevel() >= 1 && FundHelper.s_instance.isShowFund(2220)
		let btip = FundHelper.s_instance.existRewardCanRecv(2220)
		return { bshow: bshow, btip: btip };
	}

	showShowNewPackage() {
		function isAllEqual(array) {
			if (array.length > 0) {
				return !array.some(function (value, index) {
					return value !== array[0];
				});
			} else {
				return true;
			}
		}

		const tbls: NewPackageTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewPackageTbl());

		let arrB = []
		for (let i = 0; i < tbls.length; i++) {
			const element = tbls[i];
			if (ChargeManager.s_instance.getNewPlayerPackageHasBuy().includes(element.id) ||
				ChargeManager.s_instance.getNewPlayerPackageHasBuy().includes(element.packageId) ||
				ChargeManager.s_instance.getNewPlayerPackageHasBuy().includes(element.id2)) {
				arrB.push(true)
			}
			else {
				arrB.push(false)
			}
		}

		return !(arrB[0] && isAllEqual(arrB))
	}

	NewPackageWindow() {
		let bshow = PlayerManager.s_instance.getLevel() >= 1 && this.showShowNewPackage()
		let btip = false
		return { bshow: bshow, btip: btip };
	}

	//首充礼包
	FirstPackage() {
		let bshow = false
		// GameDataManager.s_instance.checkSystemOpen(
		// 	GameDef.SystemUnlockId.firstPackage
		// ) && PlayerManager.s_instance.isShowFirstPackage();
		let btip =
			PlayerManager.s_instance.isShowFirstPackageRedDot() &&
			!GameSimpleDataCacheManager.s_instance.getLoginCacheValue("FirstPackage");
		return { bshow: bshow, btip: btip };
	}

	//首充礼包2
	ContinuedPackage() {
		let bshow = !PlayerManager.s_instance.isAllGetReward()
		let btip =
			PlayerManager.s_instance.isGetRechargeReward()
		return { bshow: bshow, btip: btip };
	}
	//促销礼包
	PromotionRechargeWindow() {
		let bshow = PlayerManager.s_instance.checkOpenPromotionRecharge();
		let btip =
			!GameSimpleDataCacheManager.s_instance.getLoginCacheValue(
				"PromotionRecharge"
			);
		return { bshow: bshow, btip: btip };
	}
	//限时抽卡
	TimeRecruitingWindow() {
		let bshow: boolean = false;
		let btip: boolean = false;
		if (!GameDataManager.s_instance.checkSystemOpen(9028))
			return { bshow: bshow, btip: btip };
		const data = PropertyManager.s_instance.get("RecruitingData");
		const level = PlayerManager.s_instance.getLevel();
		if (level >= 1) {
			if (!data.isShow) {
				data.isShow = true;
				data.time = GameDataManager.s_instance.getDateNow();
				PropertyManager.s_instance.set("RecruitingData", data);
				bshow = true;
			} else {
				const remainTime =
					data.time +
					DateTool.OneDay * 14 -
					GameDataManager.s_instance.getDateNow();
				bshow = remainTime > 0 && data.GetCount.length < 3;
			}
		}

		let sEmployeeCount = PropertyManager.s_instance.get(
			"AccumulativeLevelSEmployee"
		);
		let RecruitingTbl: RecruitMissionTbl[] = ArrayTool.ObjectToArray(
			GTable.getAllRecruitMissionTbl()
		);
		for (let i = 0; i < RecruitingTbl.length; i++) {
			if (
				PropertyManager.s_instance
					.get("RecruitingData")
					.GetCount.indexOf(RecruitingTbl[i].id) == -1 &&
				sEmployeeCount >= RecruitingTbl[i].Require
			) {
				// 可以领取
				btip = true;
				break;
			}
		}

		return { bshow: bshow, btip: btip };
	}
	ArborDayFreeWindow() {
		let bshow = false//MakeTaskHelper.s_instance.isOpenActivity() || AthleticsTaskHelper.s_instance.isOpenActivity()//ActivityHelper.s_instance.isShowActivity(ActivityType.Free);
		let btip = false;
		return { bshow: bshow, btip: btip };
	}
	//
	NewActivityWindow() {
		let bshow = ActivityHelper.s_instance.isShowActivity(ActivityType.New);
		let btip = false;
		return { bshow: bshow, btip: btip };
	}
	ArborDayWindow() {//雷达
		let bshow = RadarTaskHelper.s_instance.isOpenActivity() || MakeTaskHelper.s_instance.isOpenActivity() || AthleticsTaskHelper.s_instance.isOpenActivity()
		let btip = false;
		return { bshow: bshow, btip: btip };
	}
	Recruit() {
		let bshow = false;
		let btip = false;
		return { bshow: bshow, btip: btip };
	}
	////////////////////////////////////////////////////////////////////////////////
}
