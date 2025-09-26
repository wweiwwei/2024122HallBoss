import BattleSelect from "../../Components/UI/BattleSelect";
import KnapsackListItem from "../../Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import EmployeeManager from "../../DataManager/EmployeeManager";
import FacilityManager from "../../DataManager/FacilityManager";
import GameDataManager from "../../DataManager/GameDataManager";
import NetworkManager, { RadarQueueInfo } from "../../DataManager/NetworkManager";
import NewRadarManager from "../../DataManager/Radar/NewRadarManager";
import SoundTool from "../../DataTool/SoundTool";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseWindow from "../../Framework/UI/BaseWindow";
import BattleObject from "../../Helper/Battle/BattleObject";
import BattleCalculateHelper from "../../Helper/BattleCalculateHelper";
import BattleInfoBuilder from "../../Helper/BattleInfoBuilder";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import DateTool from "../../Utils/DateTool";
import Global from "../../Utils/Global";
import Loader from "../../Utils/Loader";
import { GameConfigTbl } from "../../tblDataManager/GameConfigTbl";
import { MapTbl } from "../../tblDataManager/MapTbl";
import { RadarResourceTbl } from "../../tblDataManager/RadarResourceTbl";
import { TowerMonsterTbl } from "../../tblDataManager/TowerMonsterTbl";
import WindowName from "../WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/RadardFightResGrabbingWindow")
export default class RadardFightResGrabbingWindow extends BaseWindow {
	@property(sp.Skeleton) curtainSpine: sp.Skeleton = null;

	@property(BattleSelect) battleSelect: BattleSelect = null;

	// @property(cc.Node) SkipBtn: cc.Node = null;

	@property(cc.Label) titleText: cc.Label = null

	@property(KnapsackListItem) rewardScript: KnapsackListItem = null

	@property(cc.Node) player1Node: cc.Node = null
	@property(cc.Sprite) player1Sp: cc.Sprite = null
	@property(cc.Label) leftPlayerNameLabel: cc.Label = null //name
	@property(cc.Label) leftPlayerBpLabel: cc.Label = null //bp
	@property(cc.Node) leftJTNode: cc.Node = null //箭头

	@property(cc.Node) player2Node: cc.Node = null
	@property(cc.Sprite) player2Sp: cc.Sprite = null
	@property(cc.Label) rightPlayerNameLabel: cc.Label = null //name
	@property(cc.Label) rightPlayerBpLabel: cc.Label = null //bp
	@property(cc.Node) rightJTNode: cc.Node = null //箭头

	@property(cc.Sprite) rewardSp: cc.Sprite = null
	@property(cc.Label) leftLabel: cc.Label = null//数量：
	@property(cc.Label) rightLabel: cc.Label = null //上限：

	@property(cc.Node) bj1Node: cc.Node = null
	@property(cc.Node) bj2Node: cc.Node = null

	@property(cc.Label) lvLabel: cc.Label = null
	// @property(cc.Label) itemTimel: cc.Label = null
	@property(cc.Label) timeLabel: cc.Label = null
	@property(cc.Node) showTipsNode: cc.Node = null

	@property(cc.Button) leftBtn: cc.Button = null
	@property(cc.Button) rightBtn: cc.Button = null

	private hasbegin = false;
	private endFunc: Function = null//撤回func

	private offset1 = 0; //开启窗口
	private offset2 = 0.1; //跳转到战斗合上窗帘
	private offset3 = 1.65; //跳转到战斗打开窗帘
	private offset4 = 0; //关闭窗口

	private data: ReadyFightInitObject;
	private resGrabbingData: ResGrabbingData = null
	private queueId: string = ""
	private myUserId: number = 0
	private tbl: RadarResourceTbl = null

	onShown(args?: [ReadyFightInitObject, string, ResGrabbingData, Function]) {
		this.myUserId = Number(GameDataManager.s_instance.getUserId())
		this.leftJTNode.active = false
		this.rightJTNode.active = false
		this.data = args[0];
		this.resGrabbingData = args[2]
		if (args[1])
			this.titleText.string = args[1]
		if (args[3])
			this.endFunc = args[3]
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
		let Formation =
			EmployeeManager.s_instance.getEmployeeFormationInKey("Common");
		let defaults = Formation.length > 0 ? Formation : null;
		this.battleSelect.init(this.data.option.attackLimit, defaults, null, true);
		this.curtainSpine.node.active = true;
		if (Global.s_instance.getSetting().battleCurtain) {
			this.curtainSpine.animation = "Open_idle";
			this.scheduleOnce(() => {
				SoundTool.playEffect(GameDef.SoundOpenCurtain);
			}, this.offset1);
		}

		this.initUi()
	}

	initUi() {
		this.resGrabbingData.queueInfo.forEach(element => {
			if (element.playerId == Number(GameDataManager.s_instance.getUserId())) {
				this.rightBtn.interactable = false
				this.queueId = element.queueId
			}
		});

		if (this.resGrabbingData.myInfo) {
			const EmployeeTbl = GameDataManager.s_instance
				.getConfigPool()
				.getEmployeeTblById(this.resGrabbingData.myInfo.iconId);
			Loader.loadEmployeeIconImg(EmployeeTbl.Img, (img: cc.SpriteFrame) => {
				this.player1Sp.spriteFrame = img;
			});
		}
		else {
			this.player1Node.active = false
		}

		if (this.resGrabbingData.enemyInfo) {
			const EmployeeTbl = GameDataManager.s_instance
				.getConfigPool()
				.getEmployeeTblById(this.resGrabbingData.enemyInfo.iconId);
			Loader.loadEmployeeIconImg(EmployeeTbl.Img, (img: cc.SpriteFrame) => {
				this.player2Sp.spriteFrame = img;
			});
		}
		else {
			this.player2Node.active = false
		}

		this.tbl = GameDataManager.s_instance.getConfigPool().getRadarResourceTblById(this.resGrabbingData.itemId)
		this.rewardScript.init(this.tbl.reward[0], 0)

		this.lvLabel.string = 'lv.' + this.tbl.level

		this.leftLabel.string = this.tbl.reward[1] + ""

		this.rightLabel.string = this.data.option.attackLimit + ""

		this.timeLabel.string = DateTool.formatMillisecondTohhmmss(DateTool.OneMinute * this.tbl.time)

		if (this.resGrabbingData.enemyInfo || this.resGrabbingData.myInfo) {
			this.showTipsNode.active = false
		}
		else {
			this.showTipsNode.active = true
		}

		if (this.resGrabbingData.myInfo) {
			this.leftPlayerNameLabel.string = this.resGrabbingData.myInfo.name
			this.leftPlayerBpLabel.string = this.resGrabbingData.myInfo.bp.toString()
			this.leftPlayerBpLabel.string = this.resGrabbingData.myInfo.bp.toString()
			this.leftJTNode.active = this.resGrabbingData.myInfo.isWin
		}

		if (this.resGrabbingData.enemyInfo) {
			this.rightPlayerNameLabel.string = this.resGrabbingData.enemyInfo.name
			this.rightPlayerBpLabel.string = this.resGrabbingData.enemyInfo.bp.toString()
			this.rightJTNode.active = this.resGrabbingData.enemyInfo.isWin
		}

		this.getMaterial(this.tbl.reward[0], this.rewardSp)
	}

	getMaterial(id: number, iconSp: cc.Sprite) {
		const materialTbl = GTable.getMaterialTblById(id);
		if (materialTbl && materialTbl.Type == 11) {
			Loader.loadSkinImg(materialTbl.Image, (img: cc.SpriteFrame) => {
				iconSp.spriteFrame = img;
				iconSp.node.scale = 0.6;
			}, () => { })
		} else {
			Loader.loadCommonById(id, (img: cc.SpriteFrame) => {
				iconSp.spriteFrame = img;
				iconSp.node.scale = 0.6
			})
		}
	}

	onHide() { }

	//召回
	onRecallBtn() {
		if (!this.queueId) {
			return
		}
		NetworkManager.request("radar/recallQueue", { queueId: this.queueId }).then(res => {
			if (res.errCode != 0) {
				ToastHelper.showTip("召回失败")
				return
			}
			ToastHelper.showTip("召回成功")

			Dispatcher.dispatchEvent(EventName.RefreshRadarMapItem)
			this.resGrabbingData.queueInfo.forEach(element => {
				if (this.myUserId == element.playerId) {
					NewRadarManager.s_instance.recallSwitchClerk(element.hero)
				}
			});

			if (this.endFunc)
				this.endFunc()//召回停止动画
			WindowHelper.s_instance.closeWnd(WindowName.RadardFightResGrabbingWindow);
		})

	}

	onSkipBattleClicked() {
		// this._beginBattle(true);
	}

	//派出队伍
	onBeginBattleClicked() {
		let callFunc = () => {
			let totalNego = 0//队伍战力
			let uids = this.battleSelect.getSelectedList()
			let BattleObject: BattleObject[] = BattleInfoBuilder.buildPlayerTeamByUids(uids)
			BattleObject.forEach(data => {
				totalNego += BattleCalculateHelper.getBattlePoint(data)//getBattlePointReduceHit
			})

			let hero: { uniqueId: number, id: number }[] = []
			this.battleSelect.getSelectedList().forEach((id) => {
				const employeeList = EmployeeManager.s_instance.getEmployeeExpDataById(id)
				hero.push({ uniqueId: id, id: employeeList.getId() })
			})

			// console.log("resourceId =", this.resGrabbingData.resourceId, "   hero =", hero, "  bp =", totalNego)

			NetworkManager.request("radar/sendQueue", { resourceId: this.resGrabbingData.resourceId, hero: hero, bp: totalNego }).then(res => {
				if (res.errCode != 0)
					return

				let arr: { uniqueId: number, startTime: number, duration: number }[] = []
				hero.forEach(element => {
					arr.push({ uniqueId: element.uniqueId, startTime: GameDataManager.s_instance.getDateNow(), duration: this.tbl.time * DateTool.OneMinute })
				});
				NewRadarManager.s_instance.addSwitchClerk(arr)
				WindowHelper.s_instance.closeWnd(WindowName.RadardFightResGrabbingWindow);
				Dispatcher.dispatchEvent(EventName.RefreshRadarMapItem)
				Dispatcher.dispatchEvent(EventName.refRadarPower)
			})
		}

		if (this.battleSelect.getSelectedList().length <= 0) {
			ToastHelper.showTip("派出队伍至少一名员工")
			return
		}

		NetworkManager.request("radar/info", { playerId: Number(GameDataManager.s_instance.getUserId()) }).then(res => {
			if (res.errCode != 0)
				return
			let landLimitMap: Map<number, number> = new Map()
			res.queue.forEach(element => {
				if (element.resourcePlayerId == element.playerId) {

				}
				else {
					let total = landLimitMap.get(element.resourcePlayerId)
					landLimitMap.set(element.resourcePlayerId, total ? total++ : 1)
				}
			});
			let isLimit = false

			if (landLimitMap.get(this.resGrabbingData.resourcePlayId) >= 1) {
				isLimit = true
			}

			if (res.queue.length >= GConfig.radar.pickQueue) {
				ToastHelper.showTip("派出队伍上限")
			}
			else if (isLimit) {
				ToastHelper.showTip("gkey_6377")//限制抢别人只能抢一个
			}
			else {
				callFunc()
			}
		})

	}

	// private _beginBattle(skip: boolean) {
	// 	if (this.hasbegin) return;
	// 	if (this.battleSelect.getSelectedList().length === 0) {
	// 		ToastHelper.showTip(MultilingualAllCode.Global.toasttip.selectemployer);
	// 		return;
	// 	}
	// 	if (skip) {
	// 		WindowHelper.s_instance.closeWnd(WindowName.RadardFightResGrabbingWindow);
	// 		if (this.data.cb) this.data.cb(this.battleSelect.getSelectedList(), skip);
	// 	} else {
	// 		this.node.getChildByName("BlackBg").active = false;
	// 		this.node.getChildByName("Content").active = false;
	// 		this.hasbegin = true;
	// 		// this.node.getComponent(cc.Button).enabled = false;
	// 		this.node.zIndex = 1;
	// 		if (Global.s_instance.getSetting().battleCurtain) {
	// 			this.scheduleOnce(() => {
	// 				SoundTool.playEffect(GameDef.SoundCloseCurtain);
	// 				SoundTool.stopMusic();
	// 			}, this.offset2);
	// 			this.scheduleOnce(() => {
	// 				SoundTool.playEffect(GameDef.SoundOpenCurtain);
	// 			}, this.offset3);
	// 			this.curtainSpine.animation = "Close_idle";
	// 			this.curtainSpine.setCompleteListener(() => {
	// 				WindowHelper.s_instance.closeWnd(WindowName.RadardFightResGrabbingWindow);
	// 				Dispatcher.dispatchEvent(EventName.StartBattle);
	// 			});
	// 			this.scheduleOnce(() => {
	// 				if (this.data.cb)
	// 					this.data.cb(this.battleSelect.getSelectedList(), skip);
	// 			}, 1);
	// 		} else {
	// 			if (this.data.cb)
	// 				this.data.cb(this.battleSelect.getSelectedList(), skip);
	// 			WindowHelper.s_instance.closeWnd(WindowName.RadardFightResGrabbingWindow);
	// 			Dispatcher.dispatchEvent(EventName.StartBattle);
	// 		}
	// 	}
	// }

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
				WindowHelper.s_instance.closeWnd(WindowName.RadardFightResGrabbingWindow);
				if (this.data.normalCloseCb) this.data.normalCloseCb();
			});
		} else {
			WindowHelper.s_instance.closeWnd(WindowName.RadardFightResGrabbingWindow);
			if (this.data.normalCloseCb) this.data.normalCloseCb();
		}
		Dispatcher.dispatchEvent(EventName.refRadarPower)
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
export class ResGrabbingData {
	constructor(
		public queueInfo: RadarQueueInfo[],
		public resourceId: string,
		public itemId: number,
		public resourcePlayId: number,
		public myInfo: { iconId: number, bp: number, name: string, isWin: boolean },
		public enemyInfo: { iconId: number, bp: number, name: string, isWin: boolean },
		public startTime: number,
		public endTime: number
	) { }
}
