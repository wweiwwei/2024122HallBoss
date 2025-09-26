import BattleSelect from "../../Scripts/Components/UI/BattleSelect";
import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import BattleIconForMine from "../../Scripts/Components/UI/Negotiation/BattleIconForMine";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import MineManager from "../../Scripts/DataManager/MineManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import BattleCalculateHelper from "../../Scripts/Helper/BattleCalculateHelper";
import BattleHelper from "../../Scripts/Helper/BattleHelper";
import BattleInfoBuilder from "../../Scripts/Helper/BattleInfoBuilder";
import GetRewardHelper from "../../Scripts/Helper/GetRewardHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { MineBattleMapTbl } from "../../Scripts/tblDataManager/MineBattleMapTbl";
import Global from "../../Scripts/Utils/Global";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/MineReadyFightWindow")
export default class MineReadyFightWindow extends BaseWindow {
	@property(sp.Skeleton)
	curtainSpine: sp.Skeleton = null;

	@property(cc.Label)
	staffName: cc.Label = null;

	@property(cc.Label)
	negotiationLabel: cc.Label = null;

	@property(BattleIconForMine)
	icon: BattleIconForMine = null;

	@property(cc.Label)
	staffCount: cc.Label = null;

	@property(cc.Node)
	rewardContainer: cc.Node = null;

	@property(cc.Prefab)
	rewardPrefab: cc.Prefab = null;

	@property(BattleSelect)
	battleSelect: BattleSelect = null;

	private mapId: number;
	private hasbegin = false;

	private offset1 = 0; //开启窗口
	private offset2 = 0.1; //跳转到战斗合上窗帘
	private offset3 = 1.65; //跳转到战斗打开窗帘
	private offset4 = 0; //关闭窗口

	onShown(args?: any[]) {
		this.mapId = args[0];
		let Formation =
			EmployeeManager.s_instance.getEmployeeFormationInKey("Common");
		let defaults = Formation.length > 0 ? Formation : null;
		this.battleSelect.init(
			FacilityManager.s_instance.getDormitoryCapacity(),
			defaults
		);
		if (Global.s_instance.getSetting().battleCurtain) {
			this.curtainSpine.animation = "Open_idle";
			this.scheduleOnce(() => {
				SoundTool.playEffect(GameDef.SoundOpenCurtain);
			}, this.offset1);
		}
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getMineBattleMapTblById(this.mapId);
		this.staffName.string = tbl.Name;
		this.staffCount.string = tbl.Staff.length.toString();
		let nego = 0;
		tbl.Staff.forEach((id) => {
			const mTbl = GameDataManager.s_instance
				.getConfigPool()
				.getMineMonsterTblById(id);
			nego += BattleCalculateHelper.getBattlePointByMTbl(mTbl);
		});
		this.negotiationLabel.string = nego.toString();
		this.icon.init(tbl.Staff[tbl.Staff.length - 1]);
		this.setReward(tbl);
	}

	private setReward(tbl: MineBattleMapTbl) {
		const setReward = (id: number, count: number) => {
			const node = cc.instantiate(this.rewardPrefab);
			node.getComponent(KnapsackListItem).init(id, count, false);
			this.rewardContainer.addChild(node);
			node.getChildByName("Name").getComponent(cc.Label).string =
				GetRewardHelper.GetItemName(id);
		};
		if (tbl.Coin > 0) {
			setReward(0, tbl.Coin);
		}
		if (!MineManager.s_instance.isReduceReward(tbl)) {
			if (tbl.Diamond > 0) {
				setReward(1, tbl.Diamond);
			}
			if (tbl.Item.length > 1) {
				for (let i = 0; i < tbl.Item.length; i += 2) {
					setReward(tbl.Item[i], tbl.Item[i + 1]);
				}
			}
		}
		if (tbl.Chest.length > 1) {
			for (let i = 0; i < tbl.Chest.length; i += 2) {
				setReward(tbl.Chest[i], tbl.Chest[i + 1]);
			}
		}
		if (tbl.Point > 0) {
			setReward(GameDef.mineCointId, tbl.Point);
		}
		if (this.rewardContainer.children.length >= 5) {
			this.rewardContainer.x = 50;
		}
	}

	onHide() {}

	popUp(showFunc?: Function) {
		let node = this.node.getChildByName("Content");
		node.scale = 0;
		let scale1 = 1.1,
			scale = 1;
		if (cc.winSize.height / cc.winSize.width < 1.5) {
			(scale1 = 0.9), (scale = 0.8);
		}
		cc.tween(node)
			.to(0.12, { scale: scale1 }, { easing: "sineInOut" })
			.to(0.16, { scale }, { easing: "sineInOut" })
			.call(showFunc)
			.start();
	}

	popDown(closeFunc: Function) {
		if (closeFunc) {
			closeFunc();
		}
	}

	onBeginBattleClicked() {
		if (this.hasbegin) return;
		if (this.battleSelect.getSelectedList().length === 0) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.selectemployer);
			return;
		}
		this.node.getChildByName("BlackBg").active = false;
		this.node.getChildByName("Content").active = false;
		this.hasbegin = true;
		this.node.getComponent(cc.Button).enabled = false;
		this.node.zIndex = 1;
		if (Global.s_instance.getSetting().battleCurtain) {
			this.scheduleOnce(() => {
				SoundTool.playEffect(GameDef.SoundCloseCurtain);
				SoundTool.stopMusic();
			}, this.offset2);
			this.scheduleOnce(() => {
				SoundTool.playEffect(GameDef.SoundOpenCurtain);
			}, this.offset3);
			this.curtainSpine.animation = "Close_idle";
			this.curtainSpine.setCompleteListener(() => {
				WindowHelper.s_instance.closeWnd(WindowName.MineReadyFight);
				Dispatcher.dispatchEvent(EventName.StartBattle);
			});
			this.scheduleOnce(() => {
				BattleInfoBuilder.buildMineFightInfo(
					this.battleSelect.getSelectedList(),
					this.mapId
				).then((info) => {
					BattleHelper.s_instance.initWithInfo(info);
				});
			}, 1);
		} else {
			BattleInfoBuilder.buildMineFightInfo(
				this.battleSelect.getSelectedList(),
				this.mapId
			).then((info) => {
				BattleHelper.s_instance.initWithInfo(info);
			});
			WindowHelper.s_instance.closeWnd(WindowName.MineReadyFight);
			Dispatcher.dispatchEvent(EventName.StartBattle);
		}
	}

	normalClose() {
		let node = this.node.getChildByName("Content");
		cc.tween(node)
			.to(0.16, { scale: 1.075 }, { easing: "sineInOut" })
			.to(0.12, { scale: 0 }, { easing: "sineInOut" })
			.call(() => {
				this.onHide();
			})
			.start();
		if (Global.s_instance.getSetting().battleCurtain) {
			this.scheduleOnce(() => {
				SoundTool.playEffect(GameDef.SoundCloseCurtain);
			}, this.offset4);
			this.curtainSpine.animation = "Close_Window";
			this.curtainSpine.setCompleteListener(() => {
				WindowHelper.s_instance.closeWnd(WindowName.MineReadyFight);
				Dispatcher.dispatchEvent(EventName.MineBattleFail);
			});
		} else {
			WindowHelper.s_instance.closeWnd(WindowName.MineReadyFight);
			Dispatcher.dispatchEvent(EventName.MineBattleFail);
		}
	}
}
