import BattleSelect from "../../Components/UI/BattleSelect";
import KnapsackListItem from "../../Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import EmployeeManager from "../../DataManager/EmployeeManager";
import FacilityManager from "../../DataManager/FacilityManager";
import SoundTool from "../../DataTool/SoundTool";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseWindow from "../../Framework/UI/BaseWindow";
import BattleObject from "../../Helper/Battle/BattleObject";
import BattleCalculateHelper from "../../Helper/BattleCalculateHelper";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import Global from "../../Utils/Global";
import { TowerMonsterTbl } from "../../tblDataManager/TowerMonsterTbl";
import WindowName from "../WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/RadardFightBossWindow")
export default class RadardFightBossWindow extends BaseWindow {
	@property(sp.Skeleton)
	curtainSpine: sp.Skeleton = null;

	@property(cc.Prefab)
	rewardPrefab: cc.Prefab = null;

	@property(BattleSelect)
	battleSelect: BattleSelect = null;

	@property(cc.Label) titleText: cc.Label = null

	@property(cc.Label) bossName: cc.Label = null
	@property(cc.ProgressBar) progressBar: cc.ProgressBar = null
	@property(cc.Label) bossLife: cc.Label = null
	@property(cc.Node) rewardNode: cc.Node = null

	private hasbegin = false;

	private offset1 = 0; //开启窗口
	private offset2 = 0.1; //跳转到战斗合上窗帘
	private offset3 = 1.65; //跳转到战斗打开窗帘
	private offset4 = 0; //关闭窗口

	private data: ReadyFightInitObject;
	private fightBossData: FightBossData

	onShown(args?: [ReadyFightInitObject, string, FightBossData]) {
		this.data = args[0];
		this.fightBossData = args[2]
		if (args[1])
			this.titleText.string = args[1]
		if (!this.data.option) {
			this.data.option = {
				attackLimit: FacilityManager.s_instance.getDormitoryCapacity(),
				showSkipBtn: false,
				showEnemyInsteadReward: false,
			};
		}
		if (!this.data.option.attackLimit)
			this.data.option.attackLimit =
				FacilityManager.s_instance.getDormitoryCapacity();
		if (!this.data.option.showSkipBtn) this.data.option.showSkipBtn = false;
		if (!this.data.option.showEnemyInsteadReward)
			this.data.option.showEnemyInsteadReward = false;
		// this.SkipBtn.active = this.data.option.showSkipBtn;
		let Formation =
			EmployeeManager.s_instance.getEmployeeFormationInKey("Common");
		let defaults = Formation.length > 0 ? Formation : null;
		this.battleSelect.init(this.data.option.attackLimit, defaults);
		this.curtainSpine.node.active = true;
		if (Global.s_instance.getSetting().battleCurtain) {
			this.curtainSpine.animation = "Open_idle";
			this.scheduleOnce(() => {
				SoundTool.playEffect(GameDef.SoundOpenCurtain);
			}, this.offset1);
		}
		let nego = 0;
		this.data.enemys.forEach(
			(obj) => (nego += BattleCalculateHelper.getBattlePoint(obj))
		);

		this.initUi()
	}

	creatorRewardNode() {
		const rewards = this.fightBossData.rewards;
		const setReward = (id: number, count: number) => {
			const node = cc.instantiate(this.rewardPrefab);
			node.getComponent(KnapsackListItem).init(id, count, false);
			this.rewardNode.addChild(node);
		};
		rewards.forEach((data) => {
			setReward(data.id, data.count);
		});
	}

	initUi() {
		this.bossName.string = "领主lv." + this.fightBossData.bossLv
		this.progressBar.progress = this.fightBossData.bossMniLife / this.fightBossData.bossMaxLife
		this.bossLife.string = this.fightBossData.bossMniLife + "/" + this.fightBossData.bossMaxLife
		this.creatorRewardNode()
	}

	onHide() { }

	//讨伐
	onRightBtn() {

	}

	onSkipBattleClicked() {
		// this._beginBattle(true);
	}

	onBeginBattleClicked() {
		this._beginBattle(false);
	}

	private _beginBattle(skip: boolean) {
		if (this.hasbegin) return;
		if (this.battleSelect.getSelectedList().length === 0) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.selectemployer);
			return;
		}
		if (skip) {
			WindowHelper.s_instance.closeWnd(WindowName.CommonReadyFight);
			if (this.data.cb) this.data.cb(this.battleSelect.getSelectedList(), skip);
		} else {
			this.node.getChildByName("BlackBg").active = false;
			this.node.getChildByName("Content").active = false;
			this.hasbegin = true;
			// this.node.getComponent(cc.Button).enabled = false;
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
					WindowHelper.s_instance.closeWnd(WindowName.CommonReadyFight);
					Dispatcher.dispatchEvent(EventName.StartBattle);
				});
				this.scheduleOnce(() => {
					if (this.data.cb)
						this.data.cb(this.battleSelect.getSelectedList(), skip);
				}, 1);
			} else {
				if (this.data.cb)
					this.data.cb(this.battleSelect.getSelectedList(), skip);
				WindowHelper.s_instance.closeWnd(WindowName.CommonReadyFight);
				Dispatcher.dispatchEvent(EventName.StartBattle);
			}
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
				WindowHelper.s_instance.closeWnd(WindowName.CommonReadyFight);
				if (this.data.normalCloseCb) this.data.normalCloseCb();
			});
		} else {
			WindowHelper.s_instance.closeWnd(WindowName.CommonReadyFight);
			if (this.data.normalCloseCb) this.data.normalCloseCb();
		}
	}
}

export class ReadyFightInitObject {
	constructor(
		/**敌方队伍的头像,id或者一段信息*/
		public iconInfo: number | TowerMonsterTbl,
		/**敌方队伍的名称*/
		public teamName: string,
		/**敌方队伍列表 一般通过BattleCalculateHelper.getBattlePointByMTbl获取*/
		public enemys: BattleObject[],
		/**奖励物品列表*/
		public rewards: { id: number; count: number }[],
		/**点击开始战斗的回调，回传的参数是玩家选中的员工的Uid以及是否跳过战斗，
		 * 需要在这个函数中初始化BattleHelper来开始战斗,
		 * 初始化信息可以看一下BattleInfoBuilder这个类中其他的方法
		 * */
		public cb: (uids: number[], isSkip?: boolean) => void,
		/**没有点击开始战斗，关闭战斗准备窗口的回调*/
		public normalCloseCb: Function,
		public option?: {
			/**战斗最大的上阵人数，默认为当前宿舍容量*/
			attackLimit?: number;
			/**是否显示跳过战斗按钮*/
			showSkipBtn?: boolean;
			/**显示敌人阵容而非奖励*/
			showEnemyInsteadReward?: boolean;
		}
	) { }
}
export class FightBossData {
	constructor(
		public bossLv: number,
		public rewards: { id: number; count: number }[] = [],
		public bossMniLife: number,
		public bossMaxLife: number,
	) { }
}
