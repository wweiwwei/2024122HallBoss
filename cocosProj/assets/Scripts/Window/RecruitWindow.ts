import EmployeeItem from "../../Scripts/Components/UI/EmployeeItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import CardPoolManager, { DrawType } from "../../Scripts/DataManager/CardPoolManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import GameSimpleDataCacheManager from "../../Scripts/DataManager/GameSimpleDataCacheManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import MissionManager from "../../Scripts/DataManager/MissionManager";
import MissionManualManager from "../../Scripts/DataManager/MissionManualManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { message, CLICKLOCK, Check } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import RecruitActivityHelper from "../../Scripts/Helper/Activitys/RecruitActivityHelper";
import GetRewardHelper from "../../Scripts/Helper/GetRewardHelper";
import RuleTextHelper from "../../Scripts/Helper/RuleTextHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { SingleDrawType } from "../../Scripts/Model/CardPoolModel";
import EmployeeManager, { EmployeeExp } from "../DataManager/EmployeeManager";
import HeroCollectionManager from "../DataManager/HeroCollectionManager";
import PropertyManager from "../DataManager/PropertyManager";
import ArrayTool from "../Utils/ArrayTool";
import { EmployeeCollectionLevelRewardTbl } from "../tblDataManager/EmployeeCollectionLevelRewardTbl";
import { EmployeeTbl } from "../tblDataManager/EmployeeTbl";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/RecruitWindow")
export default class RecruitWindow extends BaseWindow {
	@property(cc.Label) singlePrice: cc.Label = null;
	@property(cc.Label) fivePrice: cc.Label = null;
	@property(cc.Label) guranteeLabel: cc.Label = null;
	@property(cc.Label) singleDesLabel: cc.Label = null;
	@property([cc.Color]) LabelColor: cc.Color[] = [];
	@property(cc.Node) SingleRedNode: cc.Node = null;
	@property(cc.Node) FiveRedNode: cc.Node = null;
	@property(cc.Label) remainLabel: cc.Label = null;
	@property([cc.Node]) diamondNodes: cc.Node[] = [];
	@property([cc.Node]) ticketNodes: cc.Node[] = [];
	@property([cc.Label]) ticketLabel: cc.Label[] = [];
	@property([cc.Label]) diamondLabel: cc.Label[] = [];
	@property(cc.Node) recruitActivityContainer: cc.Node = null;
	@property(cc.Prefab) recruitActivityPrefab: cc.Prefab = null;
	// @property(cc.Label) tipCount5: cc.Label = null;
	@property(cc.Label) tipCount: cc.Label[] = [];
	@property(cc.Label) dailyMaxCountTip: cc.Label = null;
	@property(EmployeeItem) fragEmployee: EmployeeItem = null;//ss级别
	@property(EmployeeItem) fragEmployee1: EmployeeItem = null;//s级
	@property(EmployeeItem) fragEmployee2: EmployeeItem = null;//s级
	@property(cc.Node) weakGuidTip: cc.Node = null;
	@property(cc.Node) isShowRedTips: cc.Node = null;

	@property(cc.Node) draw10: cc.Node = null;
	@property(cc.Node) draw100: cc.Node = null;

	private drawmax: number = 9999
	onShown(args?: any[]) {
		if (GameDef.SystemInclude.serverSettlement) {
			if (GModel.cardPool.isShowRecruitActivity()) {
				this.recruitActivityContainer.addChild(
					cc.instantiate(this.recruitActivityPrefab)
				);
			}
			this.refresh();
		} else {
			this.refresh();
			const isShow = RecruitActivityHelper.s_instance.isShowActivity();
			if (isShow) {
				this.recruitActivityContainer.addChild(
					cc.instantiate(this.recruitActivityPrefab)
				);
			}
		}
		this.updateFragSelected();
		this.updateFragSelected1();
		this.updateFragSelected2();
		this.scheduleOnce(this.achievementMission, 0.5);
		this.showRedTips()
		this.initDrawBtn()
	}

	@message([EventName.refDimaond, EventName.refStorage])
	initDrawBtn() {
		this.draw100.active = false
		this.draw10.active = true
		// return
		if (KnapsackManager.s_instance.getGoodsById(1) >= GameDef.CardPool.oneHundredDraw || KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 100) {
			this.draw10.active = false
			this.draw100.active = true
		}
	}

	@message(EventName.HeroCollection)
	showRedTips() {
		let level = HeroCollectionManager.s_instance.getLevel()
		let recved = HeroCollectionManager.s_instance.getLvRewardRecved();
		const eclrTbls: EmployeeCollectionLevelRewardTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeCollectionLevelRewardTbl());
		this.isShowRedTips.active = false
		for (let i = 0; i < eclrTbls.length; i++) {
			const eclrTbl = eclrTbls[i];
			if (level < eclrTbls[i].level)
				break
			if (!recved.includes(eclrTbl.id)) {
				this.isShowRedTips.active = true
				break
			}
		}

		if (this.detectionEmployeeRed()) {
			this.isShowRedTips.active = true
		}
	}

	detectionEmployeeRed() {
		let empExpData: EmployeeExp = null
		if (GameDef.SystemInclude.serverSettlement) {
		} else {
			var detection = (tbl: EmployeeTbl) => {
				let employeeExpArr: EmployeeExp[] = Object.values(EmployeeManager.s_instance.getData().employee)
				let findArr = employeeExpArr.filter((a: EmployeeExp) => {
					if (a.id == tbl.id)
						return a
				})
				let sortArr = findArr
				if (findArr.length > 2) {
					sortArr = findArr.sort((a, b) => b.getStar() - a.getStar())
				}
				empExpData = sortArr[0]

				// console.log("sortArr =", this.empExpData)

				if (PropertyManager.s_instance.get("fieldGuideEmployee").indexOf(tbl.id) != -1
					&& empExpData
					&& HeroCollectionManager.s_instance.getHeroHasGet(tbl.id, empExpData.getStar())
				) {
					return true
				}
				else {
					return false;
				}
			}

			const employeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl());
			for (let i = 0; i < employeeTbls.length; i++) {
				const tbl = employeeTbls[i];
				if (detection(tbl)) {
					return true
				}
			}
		}
	}

	//主线五连抽任务，避免卡任务，尽量不让玩家提前抽
	achievementMission() {
		let hasGet: boolean = GameSimpleDataCacheManager.s_instance.getStorageValue(
			"AchievementMission5DrawCard"
		);
		if (!hasGet) {
			if (MissionManager.s_instance.isMissionComplete(400015)) {
				GameSimpleDataCacheManager.s_instance.setStorageValue(
					"AchievementMission5DrawCard",
					true
				);
			} else {
				const data =
					MissionManualManager.s_instance.getMissionManualData()
						.achievementMission;
				if (data?.id === 400015) {
					GetRewardHelper.getItemRewardByList([{ id: 30019, count: 10 }]); //赠送五个招募券
					ToastHelper.showTip(MultilingualAllCode.Global.toasttip.givefree);
					GameSimpleDataCacheManager.s_instance.setStorageValue(
						"AchievementMission5DrawCard",
						true
					);
					this.refresh();
					this.weakGuidTip.active = true;
					this.scheduleOnce(() => {
						this.weakGuidTip.active = false;
					}, 7);
				}
			}
		}
	}
	onHide() { }

	@message(EventName.refCardPool)
	refresh() {
		this.refTheDraw()
		this.refOneHundredDraw()
		// this.refFiveDraw();
		this.refSingleDraw();
		this.refGuarantee();
		let count = GameDef.SystemInclude.serverSettlement
			? GModel.cardPool.getDailyDrawCardCount()
			: CardPoolManager.s_instance.getDailyDrawCardCount();
		this.dailyMaxCountTip.string = `${MultilingualAllCode.RecruitWindow.text1} ??value1==${count} &&value2==${this.drawmax}`;
	}

	private refSingleDraw() {
		if (GameDef.SystemInclude.serverSettlement) {
			const singleDrawType = GModel.cardPool.getSingleDrawType();
			const diamond = GModel.knapsack.getStorageById(1);
			this.tipCount[0].string = MultilingualAllCode.RecruitWindow.text2;
			if (singleDrawType === SingleDrawType.Free) {
				this.ticketNodes[0].active = false;
				this.diamondNodes[0].active = true;
				this.singlePrice.string = "0";
				this.singlePrice.node.color = this.LabelColor[0];
				this.singleDesLabel.string = GameDef.CardPool.free;
				this.SingleRedNode.active = true;
			} else if (singleDrawType === SingleDrawType.Half) {
				this.ticketNodes[0].active = false;
				this.diamondNodes[0].active = true;
				const require = GameDef.CardPool.Single / 2;
				this.singlePrice.string = require.toString();
				this.singlePrice.node.color =
					diamond >= require ? this.LabelColor[1] : this.LabelColor[2];
				this.singleDesLabel.string = GameDef.CardPool.half;
				this.SingleRedNode.active = diamond >= require;
				this.tipCount[0].string = `${MultilingualAllCode.RecruitWindow.text4}`;
			} else {
				this.ticketNodes[0].active =
					GModel.knapsack.getStorageById(GameDef.ticketId) >= 1;
				this.ticketLabel[0].string =
					GModel.knapsack.getStorageById(GameDef.ticketId) + "/1";
				this.diamondNodes[0].active = !this.ticketNodes[0].active;
				const require = GameDef.CardPool.Single;
				this.singlePrice.string = require.toString();
				this.singlePrice.node.color =
					diamond >= require ? this.LabelColor[1] : this.LabelColor[2];
				this.singleDesLabel.string = GameDef.CardPool.normal;
				this.SingleRedNode.active = diamond >= require;
				this.tipCount[0].string = `${MultilingualAllCode.RecruitWindow.text3} ??value1==${1}`;
			}
		} else {
			const singleDrawType = CardPoolManager.s_instance.getSingleDrawType();
			const diamond = PlayerManager.s_instance.getDiamond();
			this.tipCount[0].string = MultilingualAllCode.RecruitWindow.text2;
			if (singleDrawType === DrawType.Free) {
				this.ticketNodes[0].active = false;
				this.diamondNodes[0].active = true;
				this.singlePrice.string = "0";
				this.singlePrice.node.color = this.LabelColor[0];
				this.singleDesLabel.string = GameDef.CardPool.free;
				this.SingleRedNode.active = true;
			} else if (singleDrawType === DrawType.FreeVideo) {
				this.ticketNodes[0].active = false;
				this.diamondNodes[0].active = true;
				this.singlePrice.string = "0";
				this.singlePrice.node.color = this.LabelColor[0];
				this.singleDesLabel.string = GameDef.CardPool.free;
				this.SingleRedNode.active = true;
			} else if (singleDrawType === DrawType.Half) {
				this.ticketNodes[0].active = false;
				this.diamondNodes[0].active = true;
				const require = GameDef.CardPool.Single / 2;
				this.singlePrice.string = require.toString();
				this.singlePrice.node.color =
					diamond >= require ? this.LabelColor[1] : this.LabelColor[2];
				this.singleDesLabel.string = GameDef.CardPool.half;
				this.SingleRedNode.active = diamond >= require;
				this.tipCount[0].string = `${MultilingualAllCode.RecruitWindow.text4}`
			} else {
				this.ticketNodes[0].active =
					KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 1;
				this.ticketLabel[0].string =
					KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) + "/1";
				this.diamondNodes[0].active = !this.ticketNodes[0].active;
				const require = GameDef.CardPool.Single;
				this.singlePrice.string = require.toString();
				this.singlePrice.node.color =
					diamond >= require ? this.LabelColor[1] : this.LabelColor[2];
				this.singleDesLabel.string = GameDef.CardPool.normal;
				this.SingleRedNode.active = diamond >= require;
				this.tipCount[0].string = `${MultilingualAllCode.RecruitWindow.text3} ??value1==${1}`;
			}
		}
	}

	private refTheDraw() {
		if (GameDef.SystemInclude.serverSettlement) {
			this.ticketNodes[1].active =
				GModel.knapsack.getStorageById(GameDef.ticketId) >= 10;
			this.tipCount[1].string =
				GModel.knapsack.getStorageById(GameDef.ticketId) >= 10
					? `${MultilingualAllCode.RecruitWindow.text3} ??value1==${10}`
					: `${MultilingualAllCode.RecruitWindow.text3} ??value1==${10}`;
			this.diamondNodes[1].active = !this.ticketNodes[1].active;
			this.ticketLabel[1].string =
				GModel.knapsack.getStorageById(GameDef.ticketId) + "/10";
			const diamond = GModel.knapsack.getStorageById(1);
			this.fivePrice.string = GameDef.CardPool.TheDraw.toString();
			this.fivePrice.node.color =
				diamond >= GameDef.CardPool.TheDraw
					? this.LabelColor[1]
					: this.LabelColor[2];
			this.FiveRedNode.active = diamond >= GameDef.CardPool.TheDraw;
		} else {
			this.ticketNodes[1].active =
				KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 10;
			this.tipCount[1].string =
				KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 10
					? `${MultilingualAllCode.RecruitWindow.text3} ??value1==${10}`
					: `${MultilingualAllCode.RecruitWindow.text3} ??value1==${10}`;
			this.diamondNodes[1].active = !this.ticketNodes[1].active;
			this.ticketLabel[1].string =
				KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) + "/10";
			const diamond = PlayerManager.s_instance.getDiamond();
			this.diamondLabel[1].string = GameDef.CardPool.TheDraw.toString();
			this.diamondLabel[1].node.color =
				diamond >= GameDef.CardPool.TheDraw
					? this.LabelColor[1]
					: this.LabelColor[2];
			this.FiveRedNode.active = diamond >= GameDef.CardPool.TheDraw;
		}

	}

	refOneHundredDraw() {
		if (GameDef.SystemInclude.serverSettlement) {
			this.ticketNodes[2].active =
				GModel.knapsack.getStorageById(GameDef.ticketId) >= 100;
			this.tipCount[2].string =
				GModel.knapsack.getStorageById(GameDef.ticketId) >= 100
					? `${MultilingualAllCode.RecruitWindow.text3} ??value1==${100}`
					: `${MultilingualAllCode.RecruitWindow.text3} ??value1==${100}`;
			this.diamondNodes[2].active = !this.ticketNodes[2].active;
			this.ticketLabel[2].string =
				GModel.knapsack.getStorageById(GameDef.ticketId) + "/10";
			const diamond = GModel.knapsack.getStorageById(1);
			this.fivePrice.string = GameDef.CardPool.oneHundredDraw.toString();
			this.fivePrice.node.color =
				diamond >= GameDef.CardPool.oneHundredDraw
					? this.LabelColor[1]
					: this.LabelColor[2];
			this.FiveRedNode.active = diamond >= GameDef.CardPool.oneHundredDraw;
		} else {
			this.ticketNodes[2].active =
				KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 100;
			this.tipCount[2].string =
				KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 100
					? `${MultilingualAllCode.RecruitWindow.text3} ??value1==${100}`
					: `${MultilingualAllCode.RecruitWindow.text3} ??value1==${100}`;
			this.diamondNodes[2].active = !this.ticketNodes[2].active;
			this.ticketLabel[2].string =
				KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) + "/100";
			const diamond = PlayerManager.s_instance.getDiamond();
			this.diamondLabel[2].string = GameDef.CardPool.oneHundredDraw.toString();
			this.diamondLabel[2].node.color =
				diamond >= GameDef.CardPool.oneHundredDraw
					? this.LabelColor[1]
					: this.LabelColor[2];
			this.FiveRedNode.active = diamond >= GameDef.CardPool.oneHundredDraw;
		}
	}

	private refFiveDraw() {
		if (GameDef.SystemInclude.serverSettlement) {
			this.ticketNodes[1].active =
				GModel.knapsack.getStorageById(GameDef.ticketId) >= 5;
			this.tipCount[1].string =
				GModel.knapsack.getStorageById(GameDef.ticketId) >= 5
					? `${MultilingualAllCode.RecruitWindow.text3} ??value1==${5}`
					: `${MultilingualAllCode.RecruitWindow.text3} ??value1==${5}`;
			this.diamondNodes[1].active = !this.ticketNodes[1].active;
			this.ticketLabel[1].string =
				GModel.knapsack.getStorageById(GameDef.ticketId) + "/5";
			const diamond = GModel.knapsack.getStorageById(1);
			this.fivePrice.string = GameDef.CardPool.FiveDraw.toString();
			this.fivePrice.node.color =
				diamond >= GameDef.CardPool.FiveDraw
					? this.LabelColor[1]
					: this.LabelColor[2];
			this.FiveRedNode.active = diamond >= GameDef.CardPool.FiveDraw;
		} else {
			this.ticketNodes[1].active =
				KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 5;
			this.tipCount[1].string =
				KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 5
					? `${MultilingualAllCode.RecruitWindow.text3} ??value1==${5}`
					: `${MultilingualAllCode.RecruitWindow.text3} ??value1==${5}`;
			this.diamondNodes[1].active = !this.ticketNodes[1].active;
			this.ticketLabel[1].string =
				KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) + "/5";
			const diamond = PlayerManager.s_instance.getDiamond();
			this.fivePrice.string = GameDef.CardPool.FiveDraw.toString();
			this.fivePrice.node.color =
				diamond >= GameDef.CardPool.FiveDraw
					? this.LabelColor[1]
					: this.LabelColor[2];
			this.FiveRedNode.active = diamond >= GameDef.CardPool.FiveDraw;
		}
	}

	private refGuarantee() {
		if (GameDef.SystemInclude.serverSettlement) {
			this.guranteeLabel.string =
				GModel.cardPool.getGuaranteeTotal() + "/" + GameDef.CardPool.Guarantee;
			this.remainLabel.string = (
				GameDef.CardPool.Guarantee - GModel.cardPool.getGuaranteeTotal()
			).toString();
		} else {
			this.guranteeLabel.string =
				CardPoolManager.s_instance.getGuaranteeTotal() +
				"/" +
				GameDef.CardPool.Guarantee;
			this.remainLabel.string = (
				GameDef.CardPool.Guarantee -
				CardPoolManager.s_instance.getGuaranteeTotal()
			).toString();
		}
	}

	@CLICKLOCK(2)
	@Check(GameDataManager.s_instance.NetWordCheck)
	onDrawCardClick(e: cc.Event, data: any) {
		if (GameDef.SystemInclude.serverSettlement) {
			let count = GModel.cardPool.getDailyDrawCardCount();
			if (Number(data) + count > this.drawmax) {
				ToastHelper.showTip(MultilingualAllCode.Global.toasttip.drawmax);
				return;
			}
			if (Number(data) === 1) {
				const singleDrawType = GModel.cardPool.getSingleDrawType();
				let require: number;
				if (singleDrawType === SingleDrawType.Free) {
					require = 0;
					GModel.cardPool.drawCard(1);
				} else if (singleDrawType === SingleDrawType.Half) {
					require = GameDef.CardPool.Single / 2;
					if (GModel.knapsack.getStorageById(1) >= require) {
						WindowHelper.s_instance.openWnd("CommonConfirm", null, [
							LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text9, [require.toString()]),
							() => {
								GModel.cardPool.drawCard(1);
							},
							null,
						]);
					} else {
						ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
					}
				} else {
					require = GameDef.CardPool.Single;
					if (GModel.knapsack.getStorageById(GameDef.ticketId) >= 1) {
						GModel.cardPool.drawCard(1);
					} else if (GModel.knapsack.getStorageById(1) >= require) {
						WindowHelper.s_instance.openWnd("CommonConfirm", null, [
							LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text9, [require.toString()]),
							() => {
								GModel.cardPool.drawCard(1);
							},
							null,
						]);
					} else {
						ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
					}
				}
			} else if (Number(data) === 10) {
				if (GModel.knapsack.getStorageById(GameDef.ticketId) >= 10) {
					GModel.cardPool.drawCard(10);
				} else if (
					GModel.knapsack.getStorageById(1) >= GameDef.CardPool.FiveDraw
				) {
					WindowHelper.s_instance.openWnd("CommonConfirm", null, [
						LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text10, [GameDef.CardPool.FiveDraw.toString()]),
						() => {
							GModel.cardPool.drawCard(10);
						},
						null,
					]);
				} else {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
				}
			}
		} else {
			let count = CardPoolManager.s_instance.getDailyDrawCardCount();
			if (Number(data) + count > this.drawmax) {
				ToastHelper.showTip(MultilingualAllCode.Global.toasttip.drawmax);
				return;
			}
			if (Number(data) === 1) {
				const singleDrawType = CardPoolManager.s_instance.getSingleDrawType();
				let require: number;
				if (singleDrawType === DrawType.Free) {
					require = 0;
					CardPoolManager.s_instance.DrawCard(1);
				} else if (singleDrawType === DrawType.FreeVideo) {
					require = 0;
					CardPoolManager.s_instance.DrawCard(1);
				} else if (singleDrawType === DrawType.Half) {
					require = GameDef.CardPool.Single / 2;
					if (PlayerManager.s_instance.getDiamond() >= require) {
						WindowHelper.s_instance.openWnd("CommonConfirm", null, [
							LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text9, [require.toString()]),
							() => {
								CardPoolManager.s_instance.DrawCard(1);
							},
							null,
						]);
					} else {
						ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
					}
				} else {
					require = GameDef.CardPool.Single;
					if (KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 1) {
						CardPoolManager.s_instance.DrawCard(1);
					} else if (PlayerManager.s_instance.getDiamond() >= require) {
						WindowHelper.s_instance.openWnd("CommonConfirm", null, [
							LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text9, [require.toString()]),
							() => {
								CardPoolManager.s_instance.DrawCard(1);
							},
							null,
						]);
					} else {
						ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
					}
				}
			}
			else if (Number(data) === 100) {
				if (KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 100) {
					CardPoolManager.s_instance.DrawCard(100);
				} else if (
					PlayerManager.s_instance.getDiamond() >= GameDef.CardPool.oneHundredDraw
				) {
					WindowHelper.s_instance.openWnd("CommonConfirm", null, [
						LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text14, [GameDef.CardPool.oneHundredDraw.toString()]),
						() => {
							CardPoolManager.s_instance.DrawCard(100);
						},
						null,
					]);
				} else {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
				}
			}
			else if (Number(data) === 10) {
				if (KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 10) {
					CardPoolManager.s_instance.DrawCard(10);
				} else if (
					PlayerManager.s_instance.getDiamond() >= GameDef.CardPool.TheDraw
				) {
					WindowHelper.s_instance.openWnd("CommonConfirm", null, [
						LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text10, [GameDef.CardPool.TheDraw.toString()]),
						() => {
							CardPoolManager.s_instance.DrawCard(10);
						},
						null,
					]);
				} else {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
				}
			}
			else if (Number(data) === 5) {
				if (KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 5) {
					CardPoolManager.s_instance.DrawCard(5);
				} else if (
					PlayerManager.s_instance.getDiamond() >= GameDef.CardPool.FiveDraw
				) {
					WindowHelper.s_instance.openWnd("CommonConfirm", null, [
						LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text10, [GameDef.CardPool.FiveDraw.toString()]),
						() => {
							CardPoolManager.s_instance.DrawCard(5);
						},
						null,
					]);
				} else {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_3);
				}
			}
		}
	}

	onC100() {
		if (KnapsackManager.s_instance.getGoodsById(GameDef.ticketId) >= 100) {
			CardPoolManager.s_instance.DrawCard(100);
		} else if (
			PlayerManager.s_instance.getDiamond() >= GameDef.CardPool.TheDraw
		) {
			WindowHelper.s_instance.openWnd("CommonConfirm", null, [
				LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text10, [GameDef.CardPool.TheDraw.toString()]),
				() => {
					CardPoolManager.s_instance.DrawCard(100);
				},
				null,
			]);
		}
	}

	// 图鉴
	fieldGuideHandle() {
		WindowHelper.s_instance.openWnd("FieldGuideWindow", () => { }, []);
	}

	openRuleWindow() {
		WindowHelper.s_instance.openWnd("CommonRule", null, ["gacha"]);
	}
	openFragSelectedWindow(even, key) {
		if (CardPoolManager.s_instance.isSSFragUnlock()) {
			WindowHelper.s_instance.openWnd("FragSelectedWindow", null, [key]);
		} else {
			ToastHelper.showTip("gkey_5812")
		}
	}
	@message(EventName.refSSFragSelect)
	updateFragSelected() {
		let employeeId = CardPoolManager.s_instance.getSS_FragSelected();
		if (employeeId !== -1) {
			let tbl = GameDataManager.s_instance
				.getConfigPool()
				.getEmployeeTblById(employeeId);
			if (tbl) {
				this.fragEmployee.setData(tbl);
			}
		}
	}

	@message(EventName.refSFragSelect1)
	updateFragSelected1() {
		let employeeId = CardPoolManager.s_instance.getS_FragSelected1();
		if (employeeId !== -1) {
			let tbl = GameDataManager.s_instance
				.getConfigPool()
				.getEmployeeTblById(employeeId);
			if (tbl) {
				this.fragEmployee1.setData(tbl);
				// if (CardPoolManager.s_instance.getS_FragSelected1() && CardPoolManager.s_instance.getData().s1ExtractSCardTime > 0) {
				// 	this.fragEmployee1.node.getChildByName("img_check").active = true
				// }
			}
		}
	}

	@message(EventName.refSFragSelect2)
	updateFragSelected2() {
		let employeeId = CardPoolManager.s_instance.getS_FragSelected2();
		if (employeeId !== -1) {
			let tbl = GameDataManager.s_instance
				.getConfigPool()
				.getEmployeeTblById(employeeId);
			if (tbl) {
				this.fragEmployee2.setData(tbl);
				// if (CardPoolManager.s_instance.getS_FragSelected2() && CardPoolManager.s_instance.getData().s2ExtractSCardTime > 0) {
				// 	this.fragEmployee2.node.getChildByName("img_check").active = true
				// }
			}
		}
	}
}
