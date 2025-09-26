import ArenaChallengeListItem from "../../Scripts/Components/UI/Arena/ArenaChallengeListItem";
import EventName from "../../Scripts/Config/EventName";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import { message, CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ArenaNetWorkHelper, { AreanaPlayerInfo, ArenaEnemyResult } from "../../Scripts/Helper/ArenaNetWorkHelper";
import BattleObject from "../../Scripts/Helper/Battle/BattleObject";
import { BattleProcessor } from "../../Scripts/Helper/Battle/BattleProcessor";
import BattleHelper, { BattleType } from "../../Scripts/Helper/BattleHelper";
import BattleNetWorkHelper from "../../Scripts/Helper/BattleNetWorkHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import ScrollOptimizer from "../../Scripts/Utils/ScrollOptimizer";
import GameDataManager from "../DataManager/GameDataManager";
import { ReadyFightInitObject } from "./CommonReadyFightWindow";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/ArenaChallengeWindow")
export default class ArenaChallengeWindow extends BaseWindow {
	@property(cc.Node)
	scrollNode: cc.Node = null;

	@property(cc.Node)
	contentNode: cc.Node = null;

	@property(cc.Prefab)
	ArenaChallengeListItemPrefab: cc.Prefab = null;

	@property(cc.Label)
	battleTimes: cc.Label = null;

	private challengeTimes: number = 5; // 剩余挑战次数
	private remainPurchase: number = 10; // 剩余购买次数

	private ArenaEnemyInfo;

	onShown(args?: any[]) {
		this.contentNode.removeAllChildren();
		this.updateArenaInfo();
		this.updateArenaEnemy();
	}

	onHide() { }

	@message(EventName.updateArenaInfo)
	updateArenaInfo() {
		//个人信息
		ArenaNetWorkHelper.ArenaInfo()
			.then((info) => {
				//剩余挑战次数
				this.challengeTimes = info.challengeTimes;
				this.battleTimes.string = this.challengeTimes.toString();
				//剩余购买次数
				this.remainPurchase = info.remainPurchase;
				this.updateContentNode();
			})
			.catch(() => {
				this.onCloseBtnClicked();
				ToastHelper.showTip(MultilingualAllCode.ArenaTips_ch.text8);
			});
	}

	updateContentNode() {
		if (this.contentNode.children.length == 0) {
			return;
		}
		let normalMaterial: cc.Material = GlobalResource.getNormalMaterial();
		let greyMaterial: cc.Material = GlobalResource.getGreyMaterial();

		let isBol: boolean = this.challengeTimes > 0;

		for (let i = 0; i < this.contentNode.children.length; i++) {
			this.contentNode.children[i].on(
				cc.Node.EventType.TOUCH_START,
				() => {
					this.contentNode.children[i].getChildByName(
						"challengeBtn"
					).scale = 0.9;
				},
				this
			);
			if (isBol) {
				this.contentNode.children[i].on(
					cc.Node.EventType.TOUCH_END,
					() => {
						this.onChanllengeBtnClick(this.ArenaEnemyInfo.data[i]);
						this.contentNode.children[i].getChildByName(
							"challengeBtn"
						).scale = 1;
					},
					this
				);
			} else {
				this.contentNode.children[i].on(
					cc.Node.EventType.TOUCH_END,
					() => {
						if (this.remainPurchase == 0) {
							ToastHelper.showTip(MultilingualAllCode.ArenaTips_ch.text14);
						} else {
							this.onOpenBuyWndClicked();
						}
						this.contentNode.children[i].getChildByName(
							"challengeBtn"
						).scale = 1;
					},
					this
				);
			}
		}
	}

	//发起挑战
	onChanllengeBtnClick(info) {
		if (!ArenaNetWorkHelper.isChallengeableTime()) {
			ToastHelper.showTip(`${MultilingualAllCode.ArenaChallengeWindow.text2}`);
			return;
		}

		ArenaNetWorkHelper.ArenaEnemyGuardInfo(info.playerId).then((data) => {
			const EnemyTeam: BattleObject[] = BattleNetWorkHelper.GuardStringToDatas(
				data.data
			);
			WindowHelper.s_instance.openWnd("CommonReadyFight", null, [
				new ReadyFightInitObject(
					info.playerIcon,
					info.playerName,
					EnemyTeam,
					[],
					(playerTeam: number[]) => {
						const objs = playerTeam.map((uid) =>
							EmployeeManager.s_instance
								.getEmployeeExpDataById(uid)
								.getBattleObject()
						);
						const guardString = BattleNetWorkHelper.GuardDataToString(objs);
						GameDataManager.s_instance.NetWordCheck(() => {
							ArenaNetWorkHelper.ArenaChallenge(info.playerId, guardString).then(
								(data) => {
									const EnemyTeam: BattleObject[] =
										BattleNetWorkHelper.GuardStringToDatas(data.guard);
									const processor = new BattleProcessor(
										objs,
										EnemyTeam,
										data.seed
									);
									BattleHelper.s_instance.ArenaInit(
										BattleType.ArenaBattle,
										processor,
										data.pointChange
									);

									Dispatcher.dispatchEvent(EventName.updateArenaInfo);
									Dispatcher.dispatchEvent(EventName.updateArenaTop100);
									Dispatcher.dispatchEvent(EventName.updateArenaEnemy);
								}
							);
						})
					},
					null,
					{
						showEnemyInsteadReward: true,
					}
				), null]);
		});
	}

	@message(EventName.updateArenaEnemy)
	updateArenaEnemy() {
		ArenaNetWorkHelper.ArenaEnemy().then((info) => {
			this.contentNode.removeAllChildren();
			this.framingLoad(info);
			this.ArenaEnemyInfo = info;
		});
	}
	@message(EventName.refArenaEnemy)
	refArenaEnemy() {
		ArenaNetWorkHelper.ArenaRefreshEnemy().then((info) => {
			this.contentNode.removeAllChildren();
			this.framingLoad(info);
			this.ArenaEnemyInfo = info;
		});
	}
	private ScrollOptimizer: ScrollOptimizer;

	initOnLoad(): void {
		this.ScrollOptimizer = new ScrollOptimizer(this.scrollNode);
	}

	_initItem(data: AreanaPlayerInfo) {
		const item = cc.instantiate(this.ArenaChallengeListItemPrefab);
		item.getComponent(ArenaChallengeListItem).init(data);
		item.setPosition(cc.v2(0, 0));
		this.contentNode.addChild(item);
	}

	private *_getItemGenerator(info: ArenaEnemyResult) {
		for (let i = 0; i < info.data.length; i++) {
			yield this._initItem(info.data[i]);
		}
		this.updateContentNode();
	}

	/**
	 *  实现分帧加载
	 */
	async framingLoad(info: ArenaEnemyResult) {
		await this.executePreFrame(this._getItemGenerator(info), 1);
	}

	/**
	 * 分帧执行 Generator 逻辑
	 *
	 * @param generator 生成器
	 * @param duration 持续时间（ms）
	 *          每次执行 Generator 的操作时，最长可持续执行时长。
	 *          假设值为8ms，那么表示1帧（总共16ms）下，分出8ms时间给此逻辑执行
	 */
	private executePreFrame(generator: Generator, duration: number) {
		return new Promise<void>((resolve, reject) => {
			let gen = generator;
			// 创建执行函数
			let execute = () => {
				// 执行之前，先记录开始时间戳
				let startTime = new Date().getTime();

				// 然后一直从 Generator 中获取已经拆分好的代码段出来执行
				for (let iter = gen.next(); ; iter = gen.next()) {
					// 判断是否已经执行完所有 Generator 的小代码段
					// 如果是的话，那么就表示任务完成
					if (iter == null || iter.done) {
						resolve();
						return;
					}

					// 每执行完一段小代码段，都检查一下是否
					// 已经超过我们分配给本帧，这些小代码端的最大可执行时间
					if (new Date().getTime() - startTime > duration) {
						// 如果超过了，那么本帧就不在执行，开定时器，让下一帧再执行
						this.scheduleOnce(() => {
							execute();
						});
						return;
					}
				}
			};

			// 运行执行函数
			execute();
		});
	}

	onCloseBtnClicked() {
		WindowHelper.s_instance.closeWnd(WindowName.ArenaChallengeWindow);
	}

	//打开购买次数界面
	onOpenBuyWndClicked() {
		if (this.remainPurchase == 0) {
			ToastHelper.showTip(MultilingualAllCode.ArenaTips_ch.text14);
			return;
		}
		WindowHelper.s_instance.openWnd("ArenaAddTimesWindow", null, [
			this.remainPurchase,
		]);
	}

	//刷新
	@CLICKLOCK(0.5)
	onRefreshClicked() {
		if (PropertyManager.s_instance.get("challengeRefCountOneDay") >= 2) {
			WindowHelper.s_instance.openWnd("CommonConfirm", null, [
				`${MultilingualAllCode.ArenaChallengeWindow.text1}`,
				() => {
					if (PlayerManager.s_instance.getDiamond() >= 10) {
						Dispatcher.dispatchEvent(EventName.refArenaEnemy);
						PropertyManager.s_instance.set(
							"challengeRefCountOneDay",
							PropertyManager.s_instance.get("challengeRefCountOneDay") + 1
						);
						PlayerManager.s_instance.subDiamond(
							10,
							true,
							"arenaChallengeRefCount"
						);
					} else {
						ToastHelper.showTip(
							MultilingualAllCode.Global.common_tip.lack_diamond
						);
					}
				},
				null,
			]);
		} else {
			Dispatcher.dispatchEvent(EventName.refArenaEnemy);
			PropertyManager.s_instance.set(
				"challengeRefCountOneDay",
				PropertyManager.s_instance.get("challengeRefCountOneDay") + 1
			);
		}
	}
}
