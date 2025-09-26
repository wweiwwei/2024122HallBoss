import BattleSelect from "../../Scripts/Components/UI/BattleSelect";
import BattleIconForChallenge from "../../Scripts/Components/UI/ChallengePass/BattleIconForChallenge";
import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import BattleCalculateHelper from "../../Scripts/Helper/BattleCalculateHelper";
import BattleHelper from "../../Scripts/Helper/BattleHelper";
import BattleInfoBuilder from "../../Scripts/Helper/BattleInfoBuilder";
import GetRewardHelper from "../../Scripts/Helper/GetRewardHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { ChallengePassInfoTbl } from "../../Scripts/tblDataManager/ChallengePassInfoTbl";
import Global from "../../Scripts/Utils/Global";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/ChallengeReadyFightWindow")
export default class ChallengeReadyFightWindow extends BaseWindow {
	@property(sp.Skeleton)
	curtainSpine: sp.Skeleton = null;

	@property(cc.Label)
	staffName: cc.Label = null;

	@property(cc.Label)
	negotiationLabel: cc.Label = null;

	@property(BattleIconForChallenge)
	icon: BattleIconForChallenge = null;

	@property(cc.Label)
	staffCount: cc.Label = null;

	@property(cc.Node)
	rewardContainer: cc.Node = null;

	@property(cc.Prefab)
	rewardPrefab: cc.Prefab = null;

	@property(cc.Label)
	titleName: cc.Label = null;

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
			EmployeeManager.s_instance.getEmployeeFormationInKey("Challenge");
		let defaults = Formation.length > 0 ? Formation : null;
		this.battleSelect.init(
			FacilityManager.s_instance.getDormitoryCapacity(),
			defaults
		);
		this.curtainSpine.node.active = true;
		if (Global.s_instance.getSetting().battleCurtain) {
			this.curtainSpine.animation = "Open_idle";
			this.scheduleOnce(() => {
				SoundTool.playEffect(GameDef.SoundOpenCurtain);
			}, this.offset1);
		}
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getChallengePassInfoTblById(this.mapId);

		this.staffName.string = tbl.Name;
		this.staffName.node.active = false;
		this.titleName.string = tbl.Name;
		this.staffCount.string = tbl.Staff.length.toString();

		let nego = 0;
		let EnemysId = 0;
		tbl.Staff.forEach((id) => {
			if (id > 0) {
				const mTbl = GameDataManager.s_instance
					.getConfigPool()
					.getChallengePassMonsterTblById(id);
				if (mTbl && mTbl.Negotiation) {
					nego += BattleCalculateHelper.getBattlePointByMTbl(mTbl);
					EnemysId = mTbl.id;
				}
			}
		});
		this.negotiationLabel.string = nego.toString();
		this.icon.init(EnemysId);
		this.setReward(tbl);
	}

	private setReward(tbl: ChallengePassInfoTbl) {
		this.rewardContainer.removeAllChildren();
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
	}

	onHide() {}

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
				WindowHelper.s_instance.closeWnd(WindowName.ChallengeReadyFightWindow);
				Dispatcher.dispatchEvent(EventName.StartBattle);
			});
			this.scheduleOnce(() => {
				BattleHelper.s_instance.initWithInfo(
					BattleInfoBuilder.buildChallengePassInfo(
						this.battleSelect.getSelectedList(),
						this.mapId
					)
				);
			}, 1);
		} else {
			BattleHelper.s_instance.initWithInfo(
				BattleInfoBuilder.buildChallengePassInfo(
					this.battleSelect.getSelectedList(),
					this.mapId
				)
			);
			WindowHelper.s_instance.closeWnd(WindowName.ChallengeReadyFightWindow);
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
			this.curtainSpine.animation = "Close_Window";
			this.scheduleOnce(() => {
				SoundTool.playEffect(GameDef.SoundCloseCurtain);
			}, this.offset4);
			this.curtainSpine.setCompleteListener(() => {
				this.curtainSpine.node.active = false;
				WindowHelper.s_instance.closeWnd(WindowName.ChallengeReadyFightWindow);
				Dispatcher.dispatchEvent(EventName.ChallengeBattleFail);
			});
		} else {
			WindowHelper.s_instance.closeWnd(WindowName.ChallengeReadyFightWindow);
			Dispatcher.dispatchEvent(EventName.ChallengeBattleFail);
		}
	}
}
