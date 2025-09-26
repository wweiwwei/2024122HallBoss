import BattleIconForChallenge from "../../Components/UI/ChallengePass/BattleIconForChallenge";
import KnapsackListItem from "../../Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import SoundTool from "../../DataTool/SoundTool";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseWindow from "../../Framework/UI/BaseWindow";
import BattleObject from "../../Helper/Battle/BattleObject";
import BattleCalculateHelper from "../../Helper/BattleCalculateHelper";
import GetRewardHelper from "../../Helper/GetRewardHelper";
import ToastHelper from "../../Helper/ToastHelper";
import Global from "../../Utils/Global";
import RaceBattleSelect from "../Components/RaceBattleSelect";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/ChallengeReadyFightWindow")
export default class RaceCommonReadyFightWindow extends BaseWindow {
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

	@property(RaceBattleSelect)
	battleSelect: RaceBattleSelect = null;

	private hasbegin = false;

	private offset1 = 0; //开启窗口
	private offset2 = 0.1; //跳转到战斗合上窗帘
	private offset3 = 1.65; //跳转到战斗打开窗帘
	private offset4 = 0; //关闭窗口

	private iconId: number;
	private teamName: string;
	private enemys: BattleObject[];
	private rewards: { id: number; count: number }[];
	private cb: Function;
	private normalCloseCb: Function;

	onShown(args?: any[]) {
		this.iconId = args[0];
		this.teamName = args[1];
		this.enemys = args[2];
		this.rewards = args[3];
		this.cb = args[4];
		this.normalCloseCb = args[5];
		this.curtainSpine.node.active = true;
		if (Global.s_instance.getSetting().battleCurtain) {
			this.curtainSpine.animation = "Open_idle";
			this.scheduleOnce(() => {
				SoundTool.playEffect(GameDef.SoundOpenCurtain);
			}, this.offset1);
		}
		this.staffName.node.active = false;
		this.titleName.string = this.teamName;
		this.staffCount.string = this.enemys.length.toString();
		this.icon.init(this.iconId);
		let nego = 0;
		this.enemys.forEach(
			(obj) => (nego += BattleCalculateHelper.getBattlePoint(obj))
		);
		this.negotiationLabel.string = nego.toString();
		this.setReward(this.rewards);
		// let Formation = EmployeeManager.s_instance.getEmployeeFormationInKey('Race')
		this.battleSelect.init();
	}

	private setReward(rewards: { id: number; count: number }[]) {
		this.rewardContainer.removeAllChildren();
		const setReward = (id: number, count: number) => {
			const node = cc.instantiate(this.rewardPrefab);
			node.getComponent(KnapsackListItem).init(id, count, false);
			this.rewardContainer.addChild(node);
			node.getChildByName("Name").getComponent(cc.Label).string =
				GetRewardHelper.GetItemName(id);
		};
		rewards.forEach((data) => {
			setReward(data.id, data.count);
		});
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
				RaceWindowHelper.s_instance.closeWnd(
					RaceWindowName.RaceCommonReadyFight
				);
				Dispatcher.dispatchEvent(EventName.StartBattle);
			});
			this.scheduleOnce(() => {
				if (this.cb) this.cb(this.battleSelect.getSelectedList());
			}, 1);
		} else {
			if (this.cb) this.cb(this.battleSelect.getSelectedList());
			RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceCommonReadyFight);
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
				RaceWindowHelper.s_instance.closeWnd(
					RaceWindowName.RaceCommonReadyFight
				);
				if (this.normalCloseCb) this.normalClose();
			});
		} else {
			RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceCommonReadyFight);
			if (this.normalCloseCb) this.normalClose();
		}
	}
}
