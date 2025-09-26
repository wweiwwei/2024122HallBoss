import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import BanquetManager from "../../../DataManager/BanquetManager";
import CatVendorMandager from "../../../DataManager/CatVendorMandager";
import ExchangeTaskManager from "../../../DataManager/ExchangeTaskManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import IntegralChestManager from "../../../DataManager/IntegralChestManager";
import { LvMissionData, LvMissionDataHelper, MissionState, MissionType } from "../../../DataManager/MissionManager";
import NewYearManager from "../../../DataManager/NewYearManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import { message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import { BanquetTaskTbl } from "../../../tblDataManager/BanquetTaskTbl";
import { CatVendorTaskTbl } from "../../../tblDataManager/CatVendorTaskTbl";
import { ExchangeTaskTbl } from "../../../tblDataManager/ExchangeTaskTbl";
import { IntegralTaskTbl } from "../../../tblDataManager/IntegralTaskTbl";
import { NewYearMissionTbl } from "../../../tblDataManager/NewYearMissionTbl";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";
import WindowName from "../../../Window/WindowName";
import BaseMissionListItem from "../Mission/BaseMissionListItem";

;

const { ccclass, property, menu } = cc._decorator;

enum ProgressColor {
	UNFINISH = 1,
	FINISH = 3,
}

enum DescriptionColor {
	NORMAL = 0,
	NAME = 2,
	COUNT = 1,
}

@ccclass
@menu("Comps/NewYear/NewYearTaskListItem")
export default class NewYearTaskListItem extends BaseMissionListItem {
	@property(cc.Label) countLab: cc.Label = null;
	@property(cc.Sprite) iconSp: cc.Sprite = null;

	private GoodId: number;
	private MissionId: number;
	private info: LvMissionData;
	private tbl: NewYearMissionTbl | BanquetTaskTbl | IntegralTaskTbl | ExchangeTaskTbl | CatVendorTaskTbl = null;
	private itemType: "NewYearTask" | "BanquetTask" | "IntegralTask" | "ExchangeTask" | "CatVendorTask";
	private isOnClickPay: boolean = false
	init(info: LvMissionData) {
		this.itemType = "NewYearTask";
		this.info = info;
		this.MissionId = info.id;
		//奖励数量
		this.tbl = GameDataManager.s_instance
			.getConfigPool()
			.getNewYearMissionTblById(info.id);
		this.refMission();
		this.GoodId = NewYearManager.s_instance.getTiger().id;
		this.countLab.string = (this.tbl as NewYearMissionTbl).Score.toString();
		Loader.loadCommonById(
			NewYearManager.s_instance.getTiger().id,
			(img: cc.SpriteFrame) => {
				this.iconSp.spriteFrame = img;
			}
		);
	}
	initWithBanquet(info: LvMissionData) {
		this.itemType = "BanquetTask";
		this.info = info;
		this.MissionId = info.id;
		//奖励数量
		this.tbl = GameDataManager.s_instance
			.getConfigPool()
			.getBanquetTaskTblById(info.id);
		this.refMission();
		this.GoodId = BanquetManager.s_instance.getBanquetConfig().commonItemId;
		this.countLab.string = (this.tbl as BanquetTaskTbl).Score.toString();
		Loader.loadCommonById(
			BanquetManager.s_instance.getBanquetConfig().commonItemId,
			(img: cc.SpriteFrame) => {
				this.iconSp.spriteFrame = img;
			}
		);
	}
	initWithExchange(info: LvMissionData) {
		this.itemType = "ExchangeTask";
		this.info = info;
		this.MissionId = info.id;
		//奖励数量
		this.tbl = GameDataManager.s_instance
			.getConfigPool()
			.getExchangeTaskTblById(info.id)
		this.refMission();
		this.GoodId = ExchangeTaskManager.s_instance.getConfig().commonItemId;
		this.countLab.string = (this.tbl as ExchangeTaskTbl).Score.toString();
		Loader.loadCommonById(
			ExchangeTaskManager.s_instance.getConfig().commonItemId,
			(img: cc.SpriteFrame) => {
				this.iconSp.spriteFrame = img;
			}
		);
	}
	initWithCatVendor(info: LvMissionData) {
		console.log("info =", info)
		this.itemType = "CatVendorTask";
		this.info = info;
		this.MissionId = info.id;
		//奖励数量
		this.tbl = GameDataManager.s_instance.getConfigPool().getCatVendorTaskTblById(info.id)
		this.refMission();
		this.GoodId = CatVendorMandager.s_instance.getConfig().commonItemId;
		console.log("(this.tbl as CatVendorTaskTbl).Score.toString() =", (this.tbl as CatVendorTaskTbl).Score.toString())
		this.countLab.string = (this.tbl as CatVendorTaskTbl).Score.toString();
		Loader.loadCommonById(
			CatVendorMandager.s_instance.getConfig().commonItemId,
			(img: cc.SpriteFrame) => {
				this.iconSp.spriteFrame = img;
			}
		);
	}
	initWithIntegral(info: LvMissionData) {
		this.itemType = "IntegralTask";
		this.info = info;
		this.MissionId = info.id;
		//奖励数量
		this.tbl = GameDataManager.s_instance
			.getConfigPool()
			.getIntegralTaskTblById(info.id);
		this.refMission();
		this.GoodId = this.tbl.RewardCount[0];
		this.countLab.string = `${Math.max(
			IntegralChestManager.s_instance.getRewardInfo(info.id, info.progress)
				.itemCount,
			1
		)}`;
		let itemTbl = GameDataManager.s_instance
			.getConfigPool()
			.getIntegralChestTblById(this.tbl.RewardCount[0]);
		Loader.loadRes(
			"resources/Textures/Dialog/Integral/" + itemTbl.Img,
			cc.SpriteFrame,
			(img: cc.SpriteFrame) => {
				this.iconSp.spriteFrame = img;
			}
		);
	}
	@message(EventName.refNewYearMission)
	refMission() {
		this.refNewYearMission();
	}
	refNewYearMission() {
		let info = this.info;
		console.log("info:", info);

		//任务描述
		if (this.itemType === 'IntegralTask') {
			this.refDescriptionInIntergral(info)
		} else {
			this.refDescription(info);
		}

		//进度条
		this.refProgress(info);
		//按钮
		this.refReward(info);
	}
	refDescriptionInIntergral(data: LvMissionData) {
		const tbl = GameDataManager.s_instance.getConfigPool().getMissionTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getAchievementMissionTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getDailyMissionTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getSubAchievementMissionTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getNewbieTaskTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getIntegralTaskTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getNewYearMissionTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getExchangeTaskTblById(data.id) ||
			GameDataManager.s_instance.getConfigPool().getCatVendorTaskTblById(data.id);
		const replace = LvMissionDataHelper.getMissionDescription(tbl);//积分任务数量是变化的，所以不用表里的count
		let str = LanguageTool.paramAppend(tbl.Description, [replace.name, numToString.s_instance.getNumString(data.demand), numToString.s_instance.getNumString(replace.extra[0])])
		this.TitleLabelNode.getComponent(cc.Label).string = str;
		if (tbl.DemandType === MissionType.GET_COIN) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.cointip);
		}
	}

	refReward(data: LvMissionData) {
		const state = LvMissionDataHelper.getState(data);

		if (state === MissionState.UNFINISH) {
			if (data.isPay) {
				this.RewardBtnNode.active = true;
				this.RewardNode.active = true;
				this.CompleteNode.active = false;
				this.RewardBtnNode.getComponent(cc.Sprite).spriteFrame = this.btnImg[1];
				let PriceLabel = GameDataManager.s_instance.getConfigPool().getChargeTblById(this.tbl.ExtraRequire[0]).PriceLabel;
				this.RewardBtnNode.getChildByName("txt").getComponent(cc.Label).string = PriceLabel;
				this.RewardBtnNode.getChildByName("redDot").active = false;
			} else {
				this.RewardBtnNode.active = true;
				this.RewardNode.active = true;
				this.CompleteNode.active = false;
				this.RewardBtnNode.getComponent(cc.Sprite).spriteFrame = this.btnImg[1];
				this.RewardBtnNode.getChildByName("txt").getComponent(cc.Label).string =
					MultilingualAllCode.GameDef.MissionBtnStr_Goto;
				this.RewardBtnNode.getChildByName("redDot").active = false;
			}
		} else if (state === MissionState.FINISH) {
			this.RewardBtnNode.active = true;
			this.RewardNode.active = true;
			this.CompleteNode.active = false;
			this.RewardBtnNode.getComponent(cc.Sprite).spriteFrame = this.btnImg[0];
			this.RewardBtnNode.getChildByName("txt").getComponent(cc.Label).string =
				MultilingualAllCode.GameDef.MissionBtnStr_Get;
			this.RewardBtnNode.getChildByName("redDot").active = true;
		} else {
			this.RewardBtnNode.active = false;
			this.RewardNode.active = false;
			this.CompleteNode.active = true;
		}
	}


	onRewardBtnClicked() {
		if (this.itemType === "NewYearTask") {
			this.onNewYearRewardBtnClicked();//新年
		} else if (this.itemType === "BanquetTask") {//盛宴
			this.onBanquetRewardBtnClicked();
		} else if (this.itemType === "IntegralTask") {//积分
			this.onIntegralRewardBtnClicked();
		} else if (this.itemType === "ExchangeTask") {//兑换
			this.onExchangeRewardBtnClicked();
		} else if (this.itemType === "CatVendorTask") {//猫
			console.log("onCatVendorRewardBtnClicked")
			this.onCatVendorRewardBtnClicked();
		} else {
			let exhausted: never = this.itemType;
		}
	}
	onNewYearRewardBtnClicked() {
		const datas = NewYearManager.s_instance.getMissionList();
		const data = datas.filter((d) => d.id === this.MissionId)[0];
		const state = LvMissionDataHelper.getState(data);

		if (state === MissionState.UNFINISH) {
			// if (!NewYearManager.s_instance.isNewYearActEnd()) {
			// 	ToastHelper.showTip("任务活动已结束！");
			// 	return;
			// }
			if (this.info.isPay) {
				this.isOnClickPay = true
				PlayerManager.s_instance.chargeDiamond(this.tbl.ExtraRequire[0]);
			} else {
				if (!NewYearManager.s_instance.isNewYearActEnd()) {
					ToastHelper.showTip("任务活动已结束！");
					return;
				}
				LvMissionDataHelper.goToMission(
					this.tbl.DemandType,
					0,
					WindowName.NewYear
				);
			}
		} else {
			NewYearManager.s_instance.obtainAchievementMissionReward(data.id);
		}
	}

	onBanquetRewardBtnClicked() {
		const datas = BanquetManager.s_instance.getMissionList();
		const data = datas.filter((d) => d.id === this.MissionId)[0];
		const state = LvMissionDataHelper.getState(data);

		if (state === MissionState.UNFINISH) {
			if (this.info.isPay) {
				PlayerManager.s_instance.chargeDiamond(this.tbl.ExtraRequire[0]);
			} else {
				if (!BanquetManager.s_instance.isOpenActivity()) {
					ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unactivetime);
					return;
				}
				WindowHelper.s_instance.closeWnd(WindowName.BanquetTaskWindow);
				LvMissionDataHelper.goToMission(
					this.tbl.DemandType,
					0,
					WindowName.BanquetWindow,
				);
			}
		} else {
			BanquetManager.s_instance.obtainAchievementMissionReward(data.id);
		}
	}
	onIntegralRewardBtnClicked() {
		if (!IntegralChestManager.s_instance.isOpenActivity()) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unactivetime);
			return;
		}
		const datas = IntegralChestManager.s_instance.getMissionList();
		const data = datas.filter((d) => d.id === this.MissionId)[0];
		const state = LvMissionDataHelper.getState(data);

		if (state === MissionState.UNFINISH) {
			if (this.info.isPay) {
				PlayerManager.s_instance.chargeDiamond(this.tbl.ExtraRequire[0]);
			} else {
				WindowHelper.s_instance.closeWnd(WindowName.IntegralTaskDetailWindow);
				LvMissionDataHelper.goToMission(
					this.tbl.DemandType,
					0,
					WindowName.IntegralChestWindow
				);
			}
		} else {
			IntegralChestManager.s_instance.obtainAchievementMissionReward(data.id);
		}
	}
	onExchangeRewardBtnClicked() {

		const datas = ExchangeTaskManager.s_instance.getMissionList();
		const data = datas.filter((d) => d.id === this.MissionId)[0];
		const state = LvMissionDataHelper.getState(data);

		if (state === MissionState.UNFINISH) {
			if (this.info.isPay) {
				PlayerManager.s_instance.chargeDiamond(this.tbl.ExtraRequire[0]);
			} else {
				if (!ExchangeTaskManager.s_instance.isOpenActivity()) {
					ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unactivetime);
					return;
				}
				LvMissionDataHelper.goToMission(
					this.tbl.DemandType,
					0,
					WindowName.ExchangeTaskWindow
				);
			}
		} else {
			ExchangeTaskManager.s_instance.obtainAchievementMissionReward(data.id);
		}
	}
	onItemClicked() {
		if (this.itemType === "IntegralTask") {
			WindowHelper.s_instance.openWnd("CustomMaterialDetailWindow", null, [
				{ type: "IntegralChest", id: this.GoodId },
			]);
			return;
		}
		if (
			this.GoodId < 10 ||
			GameDataManager.s_instance.getConfigPool().getMaterialTblById(this.GoodId)
		) {
			WindowHelper.s_instance.openWnd("MaterialDetail", null, [this.GoodId]);
		}
	}

	onCatVendorRewardBtnClicked() {
		const datas = CatVendorMandager.s_instance.getMissionList();
		const data = datas.filter((d) => d.id === this.MissionId)[0];
		const state = LvMissionDataHelper.getState(data);
		if (state === MissionState.UNFINISH) {
			if (this.info.isPay) {
				PlayerManager.s_instance.chargeDiamond(this.tbl.ExtraRequire[0]);
			} else {
				if (!CatVendorMandager.s_instance.isOpenActivity()) {
					ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unactivetime);
					return;
				}
				// WindowHelper.s_instance.closeWnd(WindowName.ExchangeTaskWindow);
				LvMissionDataHelper.goToMission(
					this.tbl.DemandType,
					0,
					WindowName.CatVendorWindow
				);
			}
		} else {
			console.log("onCatVendorRewardBtnClicked 4")
			CatVendorMandager.s_instance.obtainAchievementMissionReward(data.id);
		}
	}

	@message(EventName.payTagerCallback2)
	open() {
		this.isOnClickPay = false
	}

	@message(EventName.payTagerCallback)
	payCallback(changeId: number) {
		if (this.itemType !== 'NewYearTask') {
			return
		}

		if (changeId == this.tbl.ExtraRequire[0] && this.isOnClickPay) {
			this.info.progress = 1;
			NewYearManager.s_instance.saveData();
			Dispatcher.dispatchEvent(EventName.refNewYearMission);
		}
	}
}
