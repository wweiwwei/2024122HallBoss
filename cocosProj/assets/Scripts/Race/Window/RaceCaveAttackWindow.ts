import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import SoundTool from "../../DataTool/SoundTool";
import { CLICKLOCK } from "../../Framework/Decorator";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseWindow from "../../Framework/UI/BaseWindow";
import BattleObject from "../../Helper/Battle/BattleObject";
import { BattleProcessor } from "../../Helper/Battle/BattleProcessor";
import BattleCalculateHelper from "../../Helper/BattleCalculateHelper";
import BattleHelper, { BattleType } from "../../Helper/BattleHelper";
import ToastHelper from "../../Helper/ToastHelper";
import Loader from "../../Utils/Loader";
import RaceAttackSelect from "../Components/RaceAttackSelect";
import RacePreviewIcon from "../Components/RacePreviewIcon";
import RaceCaveHelper from "../Data/RaceCaveHelper";
import RaceData from "../Data/RaceData";
import RaceNetworkHelper from "../RaceNetworkHelper";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class RaceCaveAttackWindow extends BaseWindow {
	@property(sp.Skeleton)
	curtainSpine: sp.Skeleton = null;

	@property(cc.Label)
	playerName: cc.Label = null;

	@property(cc.Label)
	negotiationLabel: cc.Label = null;

	@property(cc.Sprite)
	iconSp: cc.Sprite = null;

	@property(cc.Label)
	staffCount: cc.Label = null;

	@property(cc.Label)
	remainCount: cc.Label = null;

	@property(cc.Label)
	selfNegoLabel: cc.Label = null;

	@property(cc.Node)
	container: cc.Node = null;

	@property(cc.Prefab)
	iconPrefab: cc.Prefab = null;

	@property(cc.Label)
	costTip: cc.Label = null;

	@property(RaceAttackSelect)
	AttackSelect: RaceAttackSelect = null;

	private hasbegin = false;

	private offset1 = 0; //开启窗口
	private offset2 = 0.1; //跳转到战斗合上窗帘
	private offset3 = 1.65; //跳转到战斗打开窗帘
	private offset4 = 0; //关闭窗口

	private caveId: number;

	private currentAttack: number[] = [];

	onShown(args?: any[]) {
		this.costTip.string = "提示：挑战Boss需要消耗员工x点心情".replace(
			"x",
			GameDef.RaceConfig.battlePowerCost.toString()
		);
		this.caveId = args[0];
		this.curtainSpine.animation = "Open_idle";
		this.scheduleOnce(() => {
			SoundTool.playEffect(GameDef.SoundOpenCurtain);
		}, this.offset1);
		RaceCaveHelper.s_instance.refresh().then(() => {
			this.currentAttack = RaceData.s_instance
				.getManager("Cave")
				.getCurrentAttackEmployees();
			this.selfNegoLabel.string = this.getCurrentAttackNego().toString();
			const data = RaceCaveHelper.s_instance.getData();
			if (!data) {
				this.normalClose();
				return;
			}
			const caveData = data.cave.find((x) => x.id == this.caveId);
			if (!caveData) {
				this.normalClose();
				return;
			}
			if (caveData.bossLife <= 0) {
				this.normalClose();
				return;
			}
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getRaceCaveTblById(this.caveId);
			const bossId = tbl.Guard;
			const bossTbl = GameDataManager.s_instance
				.getConfigPool()
				.getRaceMonsterTblById(bossId);
			this.playerName.string = bossTbl.Name;
			this.negotiationLabel.string =
				BattleCalculateHelper.getBattlePointByMTbl(bossTbl).toString();
			this.remainCount.string = caveData.bossLife.toString();
			const guardList = [BattleCalculateHelper.getBattleObjByMTbl(bossTbl)];
			this.staffCount.string = guardList.length.toString();
			const playerIconImg = bossTbl.Img;
			if (playerIconImg.length > 0) {
				Loader.loadEmployeeIconImg(playerIconImg, (img) => {
					this.iconSp.spriteFrame = img;
				});
			}
			guardList.forEach((data) => {
				this.setDefend(data);
			});

			this.AttackSelect.init((uId) => {
				const index = this.currentAttack.indexOf(uId);
				if (index > -1) {
					this.currentAttack.splice(index, 1);
					this.AttackSelect.refState(this.currentAttack);
				} else {
					const AllGuard = RaceData.s_instance
						.getManager("Cave")
						.getAllEmployeeInGuard();
					const expData = RaceData.s_instance
						.getManager("Employee")
						.getEmployeeExpDataById(uId);
					if (AllGuard.has(uId)) {
						ToastHelper.showTip(MultilingualAllCode.Global.toasttip.cavetip3);
					} else if (
						expData.currentPower < GameDef.RaceConfig.battlePowerCost
					) {
						ToastHelper.showTip(MultilingualAllCode.Global.toasttip.cavetip4);
					} else {
						// 人数判断
						const maxLimit = RaceData.s_instance
							.getManager("Facility")
							.getDormitoryCapacity();
						if (this.currentAttack.length >= maxLimit) {
							ToastHelper.showTip(
								MultilingualAllCode.Global.toasttip.racecounttip
							);
						} else {
							this.currentAttack.push(uId);
							this.AttackSelect.refState(this.currentAttack);
						}
					}
				}
				this.selfNegoLabel.string = this.getCurrentAttackNego().toString();
			});
			this.AttackSelect.refState(this.currentAttack);
		});
	}

	private getCurrentAttackNego() {
		let totalNego = 0;
		const negos = this.currentAttack.map((uid) =>
			RaceData.s_instance
				.getManager("Employee")
				.getEmployeeExpDataById(uid)
				.getBattlePoint()
		);
		negos.forEach((nego) => (totalNego += nego));
		return totalNego;
	}

	// 添加防守队伍的icon
	private setDefend(obj: BattleObject) {
		const icon = cc.instantiate(this.iconPrefab);
		this.container.addChild(icon);
		icon.getComponent(RacePreviewIcon).init(obj);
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

	@CLICKLOCK(3)
	onBeginBattleClicked() {
		const staffCount = this.currentAttack.length;
		if (staffCount <= 0) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.lack_employer);
			return;
		}
		RaceCaveHelper.s_instance.refresh().then(() => {
			const data = RaceCaveHelper.s_instance.getData();
			if (!data) {
				this.normalClose();
				return;
			}
			const caveData = data.cave.find((x) => x.id == this.caveId);
			if (!caveData) {
				this.normalClose();
				return;
			}
			if (caveData.bossLife <= 0) {
				this.normalClose();
				return;
			}
			const selfAttack = this.currentAttack.map((uid) =>
				RaceData.s_instance.getManager("Employee").getEmployeeExpDataById(uid)
			);
			const PlayerTeam: BattleObject[] = selfAttack.map((data) =>
				data.getBattleObject()
			);
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getRaceCaveTblById(this.caveId);
			const bossId = tbl.Guard;
			const bossTbl = GameDataManager.s_instance
				.getConfigPool()
				.getRaceMonsterTblById(bossId);
			this.playerName.string = bossTbl.Name;
			const EnemyTeam: BattleObject[] = [
				BattleCalculateHelper.getBattleObjByMTblAndLife(
					bossTbl,
					caveData.bossLife
				),
			];
			const processor = new BattleProcessor(PlayerTeam, EnemyTeam);
			selfAttack.forEach((data) => {
				RaceData.s_instance
					.getManager("Employee")
					.subEmployeePower(
						data.getUniqueId(),
						GameDef.RaceConfig.battlePowerCost
					);
			});
			const damage = processor.getDefendLifeReduce();
			RaceNetworkHelper.RaceCaveBattleReport(this.caveId, damage)
				.then((data) => {
					RaceCaveHelper.s_instance.refresh();
					RaceData.s_instance.getManager("Player").add("point", data.point);
					RaceData.s_instance.saveData();
					this.BeginBattle(processor);
				})
				.catch(() => {
					RaceCaveHelper.s_instance.refresh();
					this.normalClose();
				});
		});
	}

	BeginBattle(processor: BattleProcessor) {
		if (this.hasbegin) return;
		this.node.getChildByName("BlackBg").active = false;
		this.node.getChildByName("Content").active = false;
		BattleHelper.s_instance.RaceInit(
			this.caveId,
			BattleType.RaceCave,
			processor
		);
		this.hasbegin = true;
		this.node.zIndex = 1;
		this.scheduleOnce(() => {
			SoundTool.playEffect(GameDef.SoundCloseCurtain);
			SoundTool.stopMusic();
		}, this.offset2);
		this.scheduleOnce(() => {
			SoundTool.playEffect(GameDef.SoundOpenCurtain);
		}, this.offset3);
		this.curtainSpine.animation = "Close_idle";
		this.curtainSpine.setCompleteListener(() => {
			RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceCaveAttack);
			Dispatcher.dispatchEvent(EventName.StartBattle);
		});
	}

	normalClose() {
		this.curtainSpine.animation = "Close_Window";
		this.scheduleOnce(() => {
			SoundTool.playEffect(GameDef.SoundCloseCurtain);
		}, this.offset4);
		let node = this.node.getChildByName("Content");
		cc.tween(node)
			.to(0.16, { scale: 1.075 }, { easing: "sineInOut" })
			.to(0.12, { scale: 0 }, { easing: "sineInOut" })
			.call(() => {
				this.onHide();
			})
			.start();
		this.curtainSpine.setCompleteListener(() => {
			RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceCaveAttack);
		});
	}
}
