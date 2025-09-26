import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Scripts/Config/EventName";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import TreasureChestManager from "../../Scripts/DataManager/TreasureChestManager";
import YearBeastManager from "../../Scripts/DataManager/YearBeastManager";
import { message, CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ActivityHelper from "../../Scripts/Helper/Activitys/ActivityHelper";
import BattleObject from "../../Scripts/Helper/Battle/BattleObject";
import BattleCalculateHelper from "../../Scripts/Helper/BattleCalculateHelper";
import BattleHelper from "../../Scripts/Helper/BattleHelper";
import BattleInfoBuilder from "../../Scripts/Helper/BattleInfoBuilder";
import GetRewardHelper from "../../Scripts/Helper/GetRewardHelper";
import RuleTextHelper from "../../Scripts/Helper/RuleTextHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import DateTool from "../../Scripts/Utils/DateTool";
import numToString from "../../Scripts/Utils/numToString";
import { Item } from "../Entity/Item";
import { ReadyFightInitObject } from "./CommonReadyFightWindow";
import WindowName from "./WindowName";


const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/YearBeastWindow")
export default class YearBeastWindow extends BaseWindow {
	@property(cc.Label) battleVal: cc.Label = null;
	@property(cc.Label) ResidualsTimes: cc.Label = null;
	@property([cc.Label]) tipsList: cc.Label[] = [];
	@property(cc.Node) finishNode: cc.Node = null;
	@property(cc.Node) enterNode: cc.Node = null;
	@property(cc.Node) startNode: cc.Node = null;
	@property(cc.Label) countdown: cc.Label = null;
	@property(cc.Node) rewardNode: cc.Node = null;
	@property(cc.Node) costNode: cc.Node = null;
	@property(cc.Prefab) ItemPrefab: cc.Prefab = null;
	@property(cc.Prefab) rewardPrefab: cc.Prefab = null;
	@property(cc.Node) isCanSupport: cc.Node = null;

	private yearBeastInfo = null;
	onShown(args?: any[]) {
		this.init();
		this.schedule(() => {
			this.refTime();
		}, 1);
	}

	refTime() {
		const data = YearBeastManager.s_instance.getData();
		const stateType = YearBeastManager.s_instance.getStateType();

		YearBeastManager.s_instance.checkNextDay();

		if (data.state == stateType.notStart) {
			return;
		}

		if (data.nextRefreshTime == 0) {
			return;
		}
		let countTime =
			data.nextRefreshTime - GameDataManager.s_instance.getPerformTime();

		if (countTime <= 0) {
			YearBeastManager.s_instance.updateYearBeast();
			return;
		}
		//倒计时
		this.countdown.node.active = true;
		this.countdown.string = MultilingualAllCode.YearBeastWindow.text2 + DateTool.formatMillisecondTohhmmss(countTime);
	}

	checkDemand() {
		let lack = 0;
		let Need = YearBeastManager.s_instance.getYearBeastNeed();
		for (let i = 0; i < Need.length; i++) {
			let _id = Need[i].id;
			let _num = Need[i].count;
			const storage = KnapsackManager.s_instance.getGoodsById(_id);
			if (storage < _num) {
				lack += 1;
			}
		}
		return lack === 0;
	}

	@message([EventName.updateYearBeast])
	init() {
		this.initPanel();
		const data = YearBeastManager.s_instance.getData();

		//剩余次数
		this.ResidualsTimes.string = `${MultilingualAllCode.YearBeastWindow.text1}` + data.count + "/" + 3;

		if (data.count == 0) {
			this.tipsList[0].node.active = true;
			this.finishNode.active = true;
			return;
		}

		const stateType = YearBeastManager.s_instance.getStateType();
		let tbl = null;
		this.yearBeastInfo = YearBeastManager.s_instance.getCurYearBeastInfo();
		tbl = this.yearBeastInfo.Data;

		if (data.state == stateType.notStart) {
			this.startNode.active = true;
			this.tipsList[0].node.active = true;
			this.countdown.node.active = true;
			//倒计时
			if (tbl) {
				this.countdown.string = MultilingualAllCode.YearBeastWindow.text1 + DateTool.formatMillisecondTommss(tbl.Limit * 60 * 1000);
			}
		} else if (data.state == stateType.enter) {
			this.enterNode.active = true;
			this.tipsList[1].node.active = true;
			this.refTime();
		}

		if (!tbl) {
			return;
		}

		//菜谱需求
		this.costNode.removeAllChildren();
		let addStr: string[] = [];

		let Need = YearBeastManager.s_instance.getYearBeastNeed();
		for (let i = 0; i < Need.length; i++) {
			let _id = Need[i].id;
			let _num = Need[i].count;
			const item = cc.instantiate(this.ItemPrefab);
			item.getComponent(KnapsackListItem).init(Number(_id), _num, true, true);
			this.costNode.addChild(item);
			const tbl2 = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(_id);
			addStr.push(_num + (LangugeConfig.myLanguge == "en" ? " " : "个") + tbl2.Name);
		}
		this.tipsList[1].string = MultilingualAllCode.YearBeastWindow.text3 + addStr.join(",") + "!";
		let suport = this.checkDemand();
		if (!suport) {
			this.isCanSupport.active = false;
		} else {
			this.isCanSupport.active = true;
		}

		//奖励
		this.rewardNode.removeAllChildren();
		const setReward = (id: number, count: number) => {
			const node = cc.instantiate(this.rewardPrefab);
			node.getComponent(KnapsackListItem).init(id, count, false);
			this.rewardNode.addChild(node);
			node.getChildByName("Name").getComponent(cc.Label).string =
				GetRewardHelper.GetItemName(id);
		};

		if (tbl.Diamond > 0) {
			setReward(1, tbl.Diamond);
		}
		if (tbl.Item.length > 0) {
			for (let i = 0; i < tbl.Item.length; i += 2) {
				setReward(tbl.Item[i], tbl.Item[i + 1]);
			}
		}
		if (tbl.Chest.length > 1) {
			for (let i = 0; i < tbl.Chest.length; i += 2) {
				setReward(tbl.Chest[i], tbl.Chest[i + 1]);
			}
		}

		//谈判
		let nego = 0;
		nego = YearBeastManager.s_instance.getCurYearBeastNego();
		this.battleVal.string =
			nego > 1000000
				? numToString.s_instance.getNumStringMoreDetail(nego)
				: nego.toString();
	}

	initPanel() {
		this.startNode.active = false;
		this.enterNode.active = false;
		this.finishNode.active = false;
		this.countdown.node.active = false;
		this.tipsList[0].node.active = false;
		this.tipsList[1].node.active = false;
	}

	onHide() { }

	onCloseBtnClicked() {
		WindowHelper.s_instance.closeWnd(WindowName.YearBeast);
	}
	@CLICKLOCK(3)
	startBattleClicked() {
		//进入战斗
		let totalNegociation = 0;
		const EmployeeList = EmployeeManager.s_instance.getEmployeeList();
		EmployeeList.sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
		const Limit = FacilityManager.s_instance.getDormitoryCapacity();
		const StaffCount = Math.min(EmployeeList.length, Limit);
		for (let i = 0; i < StaffCount; i++) {
			totalNegociation += EmployeeList[i].getBattlePoint();
		}
		const rewardList: { id: number; count: number }[] = [];
		const EnemyTeam: BattleObject[] = [];
		const yearBeastEnemy = YearBeastManager.s_instance.getCurYearBeastTeam();
		const baseTeam = PropertyManager.s_instance.get("PlayerBaseTeam");
		yearBeastEnemy.forEach((data, i) => {
			const exp = baseTeam[i];
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getEmployeeTblById(data.employeeId);
			if (exp) {
				const obj = exp.getBattleObject();
				obj.resetLife(data.nego);
				obj.quality = tbl.Quality;
				obj.level = 1;
				obj.img = tbl.Img;
				obj.name = tbl.Name;
				obj.star = 0;
				EnemyTeam.push(obj);
			} else {
				const obj = BattleCalculateHelper.getBattleObjectByLife(tbl, data.nego);
				EnemyTeam.push(obj);
			}
		});

		WindowHelper.s_instance.openWnd("CommonReadyFight", null, [
			new ReadyFightInitObject(
				yearBeastEnemy[0].employeeId,
				"咸鱼之王",
				EnemyTeam,
				rewardList,
				(team: number[]) => {
					BattleHelper.s_instance.initWithInfo(
						BattleInfoBuilder.buildYearBeastFightInfo(
							team,
							this.yearBeastInfo.Data.id
						)
					);
				},
				null
			)
			, null]);
	}

	supportClicked() {
		const data = YearBeastManager.s_instance.getData();
		if (data.count <= 0) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.challengetip);
			return;
		}
		let surport = this.checkDemand();
		if (!surport) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.commandtip);
			return;
		}
		//消耗供奉
		let Need = YearBeastManager.s_instance.getYearBeastNeed();
		for (let i = 0; i < Need.length; i++) {
			let _id = Need[i].id;
			let _num = Need[i].count;
			KnapsackManager.s_instance.subGoods(_id, _num);
		}

		let tbl = this.yearBeastInfo.Data;
		//增加奖励
		if (tbl.Diamond > 0) {
			PlayerManager.s_instance.addDiamond(tbl.Diamond);
			ToastHelper.showGoodsReward(1, tbl.Diamond);
		}

		if (tbl.Item.length > 1) {
			Item.fromItemArray(tbl.Item).forEach(i => {
				GetRewardHelper.getItemReward(i.id, i.count)
			})
		}

		if (tbl.Chest.length > 1) {
			Item.fromItemArray(tbl.Chest).forEach(i => {
				GetRewardHelper.getItemReward(i.id, i.count)
			})
		}
		// 活动道具
		let activity = ActivityHelper.s_instance.activityDailyGatherCount(0);
		if (activity) {
			activity.forEach((m) => {
				if (m.count > 0) {
					KnapsackManager.s_instance.addGoods(m.id, m.count);
					ActivityHelper.s_instance.saveActivityDailyGather(
						m.count,
						m.ActivityEnum
					);
				}
			});
		}

		YearBeastManager.s_instance.updateYearBeast();
	}

	readyClicked() {
		if (!this.yearBeastInfo.Data) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.dataerr);
			return;
		}
		let countTime = this.yearBeastInfo.Data.Limit * 60 * 1000;
		YearBeastManager.s_instance.changeYearBeastState(countTime);
	}
	openRuleWindow() {
		WindowHelper.s_instance.openWnd("CommonRule", null, ["yearBeast"]);
	}
}
