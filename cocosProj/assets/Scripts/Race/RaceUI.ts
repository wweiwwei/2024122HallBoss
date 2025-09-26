import EventName from "../Config/EventName";
import GameDataManager from "../DataManager/GameDataManager";
import MissionManager from "../DataManager/MissionManager";
import PlayerManager from "../DataManager/PlayerManager";
import PropertyManager from "../DataManager/PropertyManager";
import { CLICKLOCK, message } from "../Framework/Decorator";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import BaseComp from "../Framework/UI/BaseComp";
import RuleTextHelper from "../Helper/RuleTextHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { EmployeeTbl } from "../tblDataManager/EmployeeTbl";
import Global from "../Utils/Global";
import Loader from "../Utils/Loader";
import numToString from "../Utils/numToString";
import RaceBuffHelper from "./Data/RaceBuffHelper";
import RaceData from "./Data/RaceData";
import RaceEventName from "./Event/RaceEventName";
import RaceEventNameHelper from "./Event/RaceEventNameHelper";
import RaceController from "./RaceController";
import RaceStateHelper, { RaceState } from "./RaceStateHelper";
import RaceWindowHelper from "./Window/RaceWindowHelper";
import RaceWindowName from "./Window/RaceWindowName";

const { property, ccclass, menu } = cc._decorator;

@ccclass
export default class RaceUI extends BaseComp {
	@property(cc.Node)
	topNode: cc.Node = null;

	@property(cc.Node)
	bottomNode: cc.Node = null;

	@property(cc.Node)
	leftNode: cc.Node = null;

	@property(cc.Node)
	rightNode: cc.Node = null;

	@property(cc.Label)
	moneyLbl: cc.Label = null;

	@property(cc.Animation)
	makeAnim: cc.Animation = null;

	@property(cc.Label)
	diamondLbl: cc.Label = null;

	@property(cc.Label)
	playName: cc.Label = null;

	@property(cc.Sprite)
	PlayHeadSp: cc.Sprite = null;

	@property(cc.Label)
	PointLbl: cc.Label = null;

	@property(cc.Label)
	LvNameLabel: cc.Label = null;

	@property(cc.Node)
	aKeyGetBtn: cc.Node = null;

	@property(cc.Node)
	aKeyMakeBtn: cc.Node = null;

	@property(cc.Node)
	manufactureListContainer: cc.Node = null;

	@property(cc.Prefab)
	manufactureListPrefab: cc.Prefab = null;

	@property(cc.Sprite)
	headFrame: cc.Sprite = null;

	private manufactureListNode: cc.Node = null;

	initOnLoad() {
		WindowHelper.s_instance.setContainer();
		RaceWindowHelper.s_instance.setContainer();
		this.topNode.y = cc.sys.getSafeAreaRect().height / 2 - 78;
		this.leftNode.y = cc.sys.getSafeAreaRect().height / 2 - 300;
		this.rightNode.y = cc.sys.getSafeAreaRect().height / 2 - 300;
		const node = cc.instantiate(this.manufactureListPrefab);
		this.manufactureListContainer.addChild(node);
		this.manufactureListNode = node;
	}

	start() {
		this.refreshMoney();
		this.updatePersonal();
		this.refreshLevel();
		this.refreshPoint();
		this.refreshDiamond();
		this.checkUIUnlock();
		// this.makeAnim.play("PotIdle");
		this.schedule(() => {
			const state = RaceStateHelper.s_instance.getRaceState();
			if (state !== RaceState.InRace) {
				ToastHelper.showTip(MultilingualAllCode.Global.toasttip.racetip);
				this.unscheduleAllCallbacks();
				RaceController.s_instance.abandonRaceScene();
			}
		}, 1);
		RaceData.s_instance.getManager("Cave").refreshCave();
		this.schedule(() => {
			RaceData.s_instance.getManager("Cave").refreshCave();
		}, 60);
		cc.game.on(cc.game.EVENT_HIDE, () => {
			RaceData.s_instance.saveData();
		});
		//头像框
		const _tbl = GameDataManager.s_instance
			.getConfigPool()
			.getMaterialTblById(Global.s_instance.avatar.headFrame);
		if (_tbl) {
			Loader.loadCommonById(_tbl.id, (img: cc.SpriteFrame) => {
				this.headFrame.spriteFrame = img;
			});
		}
		Dispatcher.dispatchEvent(EventName.ChangeScene)
	}

	@message(EventName.monthCardcharge)
	checkUIUnlock() {
		// 一键做菜和收取按钮
		if (PropertyManager.s_instance.isMonthCard1) {
			this.aKeyGetBtn
				.getComponent(cc.Sprite)
				.setMaterial(0, GlobalResource.getNormalMaterial());
		} else {
			this.aKeyGetBtn
				.getComponent(cc.Sprite)
				.setMaterial(0, GlobalResource.getGreyMaterial());
		}
		if (PropertyManager.s_instance.isMonthCard2) {
			this.aKeyMakeBtn
				.getComponent(cc.Sprite)
				.setMaterial(0, GlobalResource.getNormalMaterial());
		} else {
			this.aKeyMakeBtn
				.getComponent(cc.Sprite)
				.setMaterial(0, GlobalResource.getGreyMaterial());
		}
		if (!HandsomeMiniGameSDK.isShowPay) {
			this.aKeyGetBtn.active = false;
			this.aKeyMakeBtn.active = false;
		}
	}

	update() { }

	releaseOnDestroy() {
		super.releaseOnDestroy();
		this.unscheduleAllCallbacks();
	}

	@message(EventName.refLevel)
	refreshLevel() {
		const lv = PlayerManager.s_instance.getLevel();
		const Tbl = MissionManager.s_instance.getMissionLvTbl(lv);
		this.LvNameLabel.string = Tbl.LevelName;
		// Loader.loadLvIconImg(Tbl.Icon, (img: cc.SpriteFrame) => {
		//     this.LvRankSp.spriteFrame = img;
		// })
	}

	@message(EventName.Presonal)
	updatePersonal() {
		this.playName.string = Global.s_instance.avatar.playerName;
		const tbl2: EmployeeTbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(Global.s_instance.avatar.playerIcon);
		Loader.loadEmployeeIconImg(tbl2.Img, (img: cc.SpriteFrame) => {
			this.PlayHeadSp.spriteFrame = img;
		});
	}

	@message(EventName.refDimaond)
	refreshDiamond() {
		this.diamondLbl.string = PlayerManager.s_instance.getDiamond().toString();
	}

	@message(RaceEventNameHelper.getRacePlayerEventName("point"))
	refreshPoint() {
		this.PointLbl.string = RaceData.s_instance
			.getManager("Player")
			.get("point")
			.toString();
	}

	@CLICKLOCK(1, false)
	openWndBtnClicked(event, data) {
		RaceWindowHelper.s_instance.openWnd(RaceWindowName[data]);
	}

	@message(RaceEventNameHelper.getRacePlayerEventName("money"))
	refreshMoney() {
		this.moneyLbl.string = numToString.s_instance.getNumString(
			RaceData.s_instance.getManager("Player").get("money")
		);
	}

	@message(RaceEventName.openMakeWnd)
	openMakeWnd(id: number) {
		RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceMake, null, [
			this.manufactureListNode,
			id,
		]);
	}

	@message(RaceEventName.hideMainUI)
	hideMainUI() {
		cc.tween(this.topNode)
			.to(0.075, { scaleY: 1.1 }, { easing: "sineInOut" })
			.to(0.075, { scaleY: 1 }, { easing: "sineInOut" })
			.to(0.15, { y: cc.winSize.height / 2 + 400 }, { easing: "sineInOut" })
			.start();

		cc.tween(this.bottomNode)
			.to(0.075, { scaleY: 1.1 }, { easing: "sineInOut" })
			.to(0.075, { scaleY: 1 }, { easing: "sineInOut" })
			.to(0.15, { y: -cc.winSize.height / 2 - 400 }, { easing: "sineInOut" })
			.start();

		cc.tween(this.leftNode)
			.to(0.075, { scaleY: 1.1 }, { easing: "sineInOut" })
			.to(0.075, { scaleY: 1 }, { easing: "sineInOut" })
			.to(0.15, { x: -cc.winSize.width / 2 - 400 }, { easing: "sineInOut" })
			.start();

		cc.tween(this.rightNode)
			.to(0.075, { scaleY: 1.1 }, { easing: "sineInOut" })
			.to(0.075, { scaleY: 1 }, { easing: "sineInOut" })
			.to(0.15, { x: cc.winSize.width / 2 + 400 }, { easing: "sineInOut" })
			.start();
	}

	@message(RaceEventName.showMainUI)
	showMainUI() {
		cc.tween(this.topNode)
			.to(
				0.15,
				{ y: cc.sys.getSafeAreaRect().height / 2 - 78 },
				{ easing: "sineInOut" }
			)
			.start();

		this.bottomNode.scaleY = 1;
		cc.tween(this.bottomNode)
			.to(0.15, { y: -cc.winSize.height / 2 + 104 }, { easing: "sineInOut" })
			.to(0.075, { scaleY: 1.1 }, { easing: "sineInOut" })
			.to(0.075, { scaleY: 1 }, { easing: "sineInOut" })
			.call(() => {
				Dispatcher.dispatchEvent(RaceEventName.MainUIShowed);
			})
			.start();

		cc.tween(this.leftNode)
			.to(0.15, { x: -cc.winSize.width / 2 + 70 }, { easing: "sineInOut" })
			.start();

		cc.tween(this.rightNode)
			.to(0.15, { x: cc.winSize.width / 2 - 70 }, { easing: "sineInOut" })
			.start();
	}

	openMonthCardWindows() {
		WindowHelper.s_instance.openWnd("MonthCardOriginWindow", null, []);
	}

	/**
	 * 一键领取
	 */
	@CLICKLOCK(1, false)
	aKeyGetFunc() {
		if (!PropertyManager.s_instance.isMonthCard1)
			return this.openMonthCardWindows();
		Dispatcher.dispatchEvent(RaceEventName.AkeyGet);
	}

	/**
	 * 一键做菜
	 */
	@CLICKLOCK(2, false)
	aKeyCookFunc(e?) {
		/* 
			1、一键做菜功能 （一次填满）
			2、优先级 老板大订单 蜗牛订单 到地鼠订单
			3、判断是否当前开启了老板大订单 再判断是否开启蜗牛大订单 最后判断当前是否还有地鼠订单 如果全无则一键做菜功能失效 提示暂无订单可做
			4、获取当前可以做菜格子（如果被占位了就不需要）
		*/
		if (!PropertyManager.s_instance.isMonthCard2)
			return this.openMonthCardWindows();
		RaceData.s_instance.getManager("Order").completeAllOrder();

		let _slotLevel = RaceData.s_instance.getManager("Player").get("slot");
		let startNum = 0;

		let foodArr: number[][] = []; // 要做的食物
		/*  
			做菜逻辑
			1、获取商品需要的id和数量
			2、获取仓库的库存数量
			3、对比数量，如果不够贼需要记录下来 继续遍历
			4、如果库存够、加入数组
		*/

		// 获取目标需求
		const allMissionRequire = RaceData.s_instance
			.getManager("Mission")
			.getAllFormulaRequire();
		allMissionRequire.forEach((id) => {
			if (!this.Find(foodArr, id)) {
				foodArr.push([
					id,
					RaceData.s_instance.getManager("Order").getCountByFormulaId(id),
				]);
			}
		});

		// 获取老鼠的订单
		if (RaceData.s_instance.getManager("Order").getHamsterCount() > 0) {
			let _hamsterOrders = RaceData.s_instance
				.getManager("Order")
				.getHamsterOrders();
			for (let i = 0; i < _hamsterOrders.length; i++) {
				if (!this.Find(foodArr, _hamsterOrders[i].formulaId)) {
					foodArr.push([
						_hamsterOrders[i].formulaId,
						RaceData.s_instance
							.getManager("Order")
							.getCountByFormulaId(_hamsterOrders[i].formulaId),
					]);
				}
			}
		}

		// 已经找到所需食物 和 所需做的订单
		let isTrue: boolean = false;
		for (let i = 0; i < foodArr.length; i++) {
			if (foodArr[i][1] > 0) {
				let formulaArr = this.getIsFormula(foodArr[i]);
				for (let k = 0; k < formulaArr.length; k++) {
					for (let j = 0; j < formulaArr[k][1]; j++) {
						if (startNum > _slotLevel) return;
						if (
							RaceData.s_instance
								.getManager("Order")
								.addOrder(formulaArr[k][0], e.target, isTrue)
						) {
							isTrue = true;
							startNum++;
						} else {
							break;
						}
					}
				}
			}
		}
	}

	// openMonthCardWindows() {
	//     WindowHelper.s_instance.openWnd(WindowName.MonthCardWindow, null, []);
	// }

	// 判断当前的二级菜单是否需要额外的一级菜单 如果有返回id 无则为0
	getIsFormula(formulaArr: number[]) {
		let rFormualId: number[][] = []; // 返回出去需要做
		let orderID = formulaArr[0]; // 订单ID
		let orderCount = formulaArr[1]; // 订单数量
		console.log("formulaArr:", formulaArr);
		let data = RaceData.s_instance
			.getManager("Formula")
			.getFormulaTblById(orderID); // 食谱
		for (let i = 0; i < data.InputMaterial.length; i++) {
			let m = data.InputMaterial[i]; // 食材ID
			let iq = Math.floor(
				data.InputQuantity[i] * RaceBuffHelper.getFormulaMaterialsReduceBuff(m)
			); // 单个订单消耗
			let _malTb1 = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(m); // 是否2级食材
			if (_malTb1.Type == 1) {
				let _kna = RaceData.s_instance.getManager("Knapsack").getGoodsById(m); // 库存
				let canAdd = 0; // 可以做的数量
				if (_kna >= iq) {
					canAdd = Math.floor(_kna / iq);
				}
				let difAdd = orderCount - canAdd; // 食材差值
				console.log("_kna:", _kna);
				console.log("iq:", iq);
				console.log("canAdd:", canAdd);
				console.log("difAdd:", difAdd);

				// 可以做的数量
				if (canAdd > 0) {
					rFormualId.push([orderID, canAdd]);
				}
				// 需要额外做食材
				if (difAdd > 0) {
					rFormualId.push([m, difAdd * iq]);
				}
			}
		}
		// 如果都足够 说明可以生产
		if (rFormualId.length == 0) {
			rFormualId.push(formulaArr);
		}
		// console.log("rFormualId:", rFormualId);

		return rFormualId;
	}

	public Find(array, target) {
		for (let i = 0; i < array.length; i++) {
			const element = array[i];
			if (element[0] == target) {
				return true;
			}
		}
		return false;
	}

	public hideRace() {
		WindowHelper.s_instance.openWnd("SceneChangeWindow", null, [
			() => {
				RaceController.s_instance.hideRaceScene();
				RaceData.s_instance.saveData();
			},
		]);
	}

	openRuleWindow() {
		WindowHelper.s_instance.openWnd("CommonRule", null, ["raceRule"])
	}
}
