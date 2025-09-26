import GodItem from "../../Scripts/Components/UI/God/GodItem";
import GodListItem from "../../Scripts/Components/UI/God/GodListItem";
import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import GodManager from "../../Scripts/DataManager/GodManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import { ItemDataHelper } from "../../Scripts/DataManager/NewBossOrderManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import BuffHelper from "../../Scripts/Helper/BuffHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { StatueItemTbl } from "../../Scripts/tblDataManager/StatueItemTbl";
import { StatueUpLevelTbl } from "../../Scripts/tblDataManager/StatueUpLevelTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import numToString from "../../Scripts/Utils/numToString";

const { ccclass, property } = cc._decorator;

@ccclass
export default class GodUpDetailsWindow extends BaseWindow {
	@property(cc.Node) godItemNode: cc.Node = null;
	@property(cc.Node) nextGodItemNode: cc.Node = null;
	@property(cc.Label) des: cc.Label = null;
	@property(cc.Label) desLabel_1: cc.Label = null;
	@property(cc.Label) desLabel_2: cc.Label = null;
	@property(cc.Node) parentNode: cc.Node = null;
	@property(cc.Prefab) godItemPrefab: cc.Prefab = null;

	@property(cc.Button) godupBtn: cc.Button = null;
	@property(cc.Toggle) oneKeyToggle: cc.Toggle = null;
	@property(cc.Node) goldNode: cc.Node = null;
	@property(cc.Prefab) KnapsackListItem: cc.Prefab = null;
	@property(cc.ScrollView) scrollView: cc.ScrollView = null;
	private id: number = null;
	private level: number = null;
	private statueItemTbl: StatueItemTbl = null;
	private statueUpLevelTbl: StatueUpLevelTbl[] = null;
	private nextUpLevelTbl: StatueUpLevelTbl = null;

	private static isOneKey: boolean = false;
	private curToNextUpLevel: Map<number, StatueUpLevelTbl> = new Map();
	onShown(args?: any[]) {
		this.id = args[0];
		this.level = args[1];

		this.statueItemTbl = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllStatueItemTbl()
		).filter((m) => m.id == this.id)[0];
		this.statueUpLevelTbl = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllStatueUpLevelTbl()
		);
		this.showUi();
	}

	onHide() { }

	showUi() {
		if (this.level <= 20) {
			this.godItemNode.getComponent(GodListItem).init(this.id, this.level - 1);
			this.nextGodItemNode.getComponent(GodListItem).init(this.id, this.level);

			this.des.string = this.statueItemTbl.BuffDescription;
			this.desLabel_1.string = this.statueItemTbl.ValueType == 0
				? `+${this.statueItemTbl.BuffValue[this.level - 2]}`
				: `+${this.statueItemTbl.BuffValue[this.level - 2] / 100}%`;
			this.desLabel_2.string = this.statueItemTbl.ValueType == 0
				? `+${this.statueItemTbl.BuffValue[this.level - 1]}`
				: `+${this.statueItemTbl.BuffValue[this.level - 1] / 100}%`;


			this.nextUpLevelTbl = this.statueUpLevelTbl.filter(
				(m) => m.level == this.level
			)[0];
			this.statueUpLevelTbl.forEach((item) => {
				this.curToNextUpLevel.set(item.level, item);
			});

			this.refDemands();
		}
	}
	addA2B(itemsA: Map<number, number>, itemsB: Map<number, number>) {
		itemsA.forEach((count, id) => {
			if (itemsB.has(id)) {
				itemsB.set(id, itemsB.get(id) + itemsA.get(id));
			} else {
				itemsB.set(id, itemsA.get(id));
				itemsB.set(id, itemsA.get(id));
			}
		});
	}
	subAFromB(
		itemsA: Map<number, number>,
		itemsB: Map<number, number>
	): Map<number, number>[] {
		let lack = new Map<number, number>(); //缺少的
		let resume = new Map<number, number>(); //消耗的
		itemsA.forEach((count, id) => {
			if (itemsB.has(id)) {
				if (itemsB.get(id) > itemsA.get(id)) {
					this.addA2B(
						new Map<number, number>().set(id, itemsA.get(id)),
						resume
					);
					itemsB.set(id, itemsB.get(id) - itemsA.get(id));
				} else if (itemsB.get(id) < itemsA.get(id)) {
					this.addA2B(
						new Map<number, number>().set(id, itemsB.get(id)),
						resume
					);
					this.addA2B(
						new Map<number, number>().set(id, itemsA.get(id) - itemsB.get(id)),
						lack
					);
					itemsB.delete(id);
				} else {
					this.addA2B(
						new Map<number, number>().set(id, itemsB.get(id)),
						resume
					);
					itemsB.delete(id);
				}
			} else {
				this.addA2B(new Map<number, number>().set(id, itemsA.get(id)), lack);
			}
		});
		return [lack, resume];
	}
	refDemands() {
		if (!GodUpDetailsWindow.isOneKey) {
			this.refDemandsNormal();
		} else {
			this.refDemandsOnekey();
		}
	}
	refDemandsNormal() {
		var newItems = this.nextUpLevelTbl[`upgradeItems_1`];
		for (let i = 1; i < 4; i++) {
			if (!this.nextUpLevelTbl[`upgradeItems_${i + 1}`].includes(NaN)) {
				newItems =
					this.nextUpLevelTbl[`upgradeItems_${i + 1}`].concat(newItems);
			}
		}

		this.parentNode.removeAllChildren();
		for (let i = 0; i < newItems.length; i += 2) {
			let _levelNode = cc.instantiate(this.godItemPrefab);
			_levelNode.parent = this.parentNode;
			_levelNode.scale = 0.6;
			_levelNode
				.getComponent(GodItem)
				.init(null, null, null, [this.id, newItems[i], newItems[i + 1]]);
		}
		this.oneKeyToggle.uncheck();
		this.goldNode.active = false;
		this.godupBtn.node.children[0].getComponent(cc.Label).string = "升级";
	}

	getDemandsOnekey() {
		type itemid = number;
		type itemcount = number;
		type LV = number;

		//将每级的需求转换为上一级的需求，直至需求为空，一级幸运物需求材料另计
		let Lv1EquivalentCount = 0; //金币等材料只有合成一级幸运物时才需，计算等值1级幸运物数量
		let godsMaterial: Map<itemid, itemcount> = new Map(); //消耗的幸运物材料
		let existGods: Map<LV, itemcount> = new Map(); //计算当前玩家背包剩余的幸运物

		this.statueUpLevelTbl.forEach((item) => {
			let count = GodManager.s_instance.getStatueDataCount(this.id, item.level);
			if (count > 0) {
				existGods.set(item.level, count);
			}
		});
		let demands: Map<LV, itemcount> = new Map();
		demands.set(this.level, 1);
		while (demands.size > 0) {
			let basegodsCount = 0;
			let gods: Map<itemid, itemcount> = new Map();
			demands.forEach((count, lv) => {
				if (lv === 1) {
					//一级使用基础材料，许愿牌buff预计算时减免
					basegodsCount += count;
				} else if (lv !== 1 && this.curToNextUpLevel.has(lv)) {
					for (let i = 0; i < 4; i++) {
						if (
							!this.curToNextUpLevel
								.get(lv)
							[`upgradeItems_${i + 1}`].includes(NaN)
						) {
							let needs: number[] =
								this.curToNextUpLevel.get(lv)[`upgradeItems_${i + 1}`];
							this.addA2B(
								new Map<number, number>().set(needs[0], needs[1] * count),
								gods
							); //使用更低级的材料
						}
					}
				}
			});
			Lv1EquivalentCount += basegodsCount;
			let [lack, resume] = this.subAFromB(gods, existGods);
			demands = lack;
			this.addA2B(resume, godsMaterial);
		}
		let tup: [Map<number, number>, number] = [godsMaterial, Lv1EquivalentCount];
		return tup;
	}
	refDemandsOnekey() {
		let [godsMaterial, Lv1EquivalentCount] = this.getDemandsOnekey();
		this.parentNode.removeAllChildren();
		let baseMaterial = this.getL1MakeRequires(Lv1EquivalentCount);
		baseMaterial.forEach((count, id) => {
			if (id !== 0 && count !== 0) {
				//金币单独显示
				const _KnapsackListItem = cc.instantiate(this.KnapsackListItem);
				_KnapsackListItem.parent = this.parentNode;
				_KnapsackListItem.scale = 0.3;
				if (KnapsackManager.s_instance.getGoodsById(id) < count) {
					_KnapsackListItem
						.getComponent(KnapsackListItem)
						.init(id, count, true, true);
				} else {
					_KnapsackListItem.getComponent(KnapsackListItem).init(id, count);
				}
			}
		});
		godsMaterial.forEach((count, lv) => {
			let _levelNode = cc.instantiate(this.godItemPrefab);
			_levelNode.parent = this.parentNode;
			_levelNode.scale = 0.6;
			_levelNode
				.getComponent(GodItem)
				.init(null, null, null, [this.id, lv, count]);
		});
		this.scrollView.scrollToLeft();
		this.oneKeyToggle.check();
		this.godupBtn.node.children[0].getComponent(cc.Label).string = MultilingualAllCode.GodUpDetailsWindow.text2;
		let coinRequire = baseMaterial.has(0) ? baseMaterial.get(0) : 0;
		if (coinRequire > 0) {
			this.goldNode.active = true;
			this.goldNode.children[1].getComponent(cc.Label).string =
				numToString.s_instance.getNumStringOn10000(coinRequire);
			this.goldNode.children[1].color =
				coinRequire <= PlayerManager.s_instance.getMoney()
					? cc.Color.WHITE
					: cc.Color.RED;
		} else {
			this.goldNode.active = false;
		}
	}
	/**
	 * 升級
	 */
	@CLICKLOCK(1, false)
	updateLevelClick() {
		if (this.level > 20) return; // 滿級了
		if (!GodUpDetailsWindow.isOneKey) {
			this.updateLevelNormal();
		} else {
			this.updateLevelOnekey();
		}
	}
	updateLevelNormal() {
		var newItems = this.nextUpLevelTbl[`upgradeItems_1`];
		for (let i = 1; i < 4; i++) {
			if (!this.nextUpLevelTbl[`upgradeItems_${i + 1}`].includes(NaN)) {
				newItems =
					this.nextUpLevelTbl[`upgradeItems_${i + 1}`].concat(newItems);
			}
		}

		let isUpLevel = true;
		for (let i = 0; i < newItems.length; i += 2) {
			if (
				GodManager.s_instance.getStatueDataCount(this.id, newItems[i]) <
				newItems[i + 1]
			) {
				isUpLevel = false;
			}
		}
		// 判斷材料夠不狗
		if (isUpLevel) {
			// 可以升級
			for (let i = 0; i < newItems.length; i += 2) {
				GodManager.s_instance.deleteStatueData(
					this.id,
					newItems[i],
					newItems[i + 1]
				);
			}
			GodManager.s_instance.addStatueData(this.id, this.level);
			this.showUi();
			Dispatcher.dispatchEvent(EventName.BatchUpGodWindowUi);
			Dispatcher.dispatchEvent(EventName.updateEmgod);
			WindowHelper.s_instance.openWnd("SuceessGodWindow", () => { }, [
				this.id,
				this.level,
			]);
		} else {
			ToastHelper.showToast(MultilingualAllCode.GameDef.GodStrings.tips_7);
		}
	}
	updateLevelOnekey() {
		let [godsMaterial, Lv1EquivalentCount] = this.getDemandsOnekey();
		let call_back = () => {
			let isUpLevel = true;
			let baseMaterial = this.getL1MakeRequires(Lv1EquivalentCount);
			baseMaterial.forEach((count, id) => {
				if (id === 0) {
					//金币单算
					let exist = PlayerManager.s_instance.getMoney();
					if (exist < count) {
						isUpLevel = false;
					}
				} else {
					let exist = KnapsackManager.s_instance.getGoodsById(id);
					if (exist < count) {
						isUpLevel = false;
					}
				}
			});
			godsMaterial.forEach((count, lv) => {
				let exist = GodManager.s_instance.getStatueDataCount(this.id, lv);
				if (exist < count) {
					isUpLevel = false;
				}
			});
			if (isUpLevel) {
				// 员工紫霞猫技能中有概率直升2级。一键合成中逻辑计算为基本材料的减免
				let takeEffectTimes = this.getBuffTakeEffectTimes(
					Lv1EquivalentCount,
					BuffHelper.getRank2LuckyItemBuff()
				);
				let economize = this.Lv2SubLv1();
				let baseMaterial = this.getL1MakeRequires(
					Lv1EquivalentCount - takeEffectTimes * economize
				);
				if (takeEffectTimes > 0) {
					ToastHelper.showTip(LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text7, [takeEffectTimes.toString()]));
				}
				baseMaterial.forEach((count, id) => {
					if (id === 0) {
						//金币单算
						PlayerManager.s_instance.subMoney(count);
					} else {
						KnapsackManager.s_instance.subGoods(id, count);
					}
				});
				godsMaterial.forEach((count, lv) => {
					GodManager.s_instance.deleteStatueData(this.id, lv, count);
				});

				GodManager.s_instance.addStatueData(this.id, this.level);
				this.showUi();
				Dispatcher.dispatchEvent(EventName.BatchUpGodWindowUi);
				Dispatcher.dispatchEvent(EventName.updateEmgod);
				WindowHelper.s_instance.openWnd("SuceessGodWindow", () => { }, [
					this.id,
					this.level,
				]);
			} else {
				ToastHelper.showToast(MultilingualAllCode.GameDef.GodStrings.tips_9);
			}
		};
		WindowHelper.s_instance.openWnd("CommonItemConfirm", null, [
			{
				tip:  MultilingualAllCode.GodUpDetailsWindow.text1,
				cancelTip: MultilingualAllCode.Global.common_tip.again,
				succTip: MultilingualAllCode.Global.common_tip.confirm,
				succ_call: call_back,
				content_call: this.dlyItemContent([godsMaterial, Lv1EquivalentCount]),
			},
		]);
	}
	dlyItemContent([godsMaterial, Lv1EquivalentCount]: [
		Map<number, number>,
		number
	]) {
		let content_call = (content: cc.Node) => {
			content.removeAllChildren();
			let baseMaterial = this.getL1MakeRequires(Lv1EquivalentCount);
			baseMaterial.forEach((count, id) => {
				if (id !== 0 && count !== 0) {
					//金币另算
					const _KnapsackListItem = cc.instantiate(this.KnapsackListItem);
					_KnapsackListItem.parent = content;
					if (KnapsackManager.s_instance.getGoodsById(id) < count) {
						_KnapsackListItem
							.getComponent(KnapsackListItem)
							.init(id, count, true, true);
					} else {
						_KnapsackListItem.getComponent(KnapsackListItem).init(id, count);
					}
				}
			});
			godsMaterial.forEach((count, lv) => {
				let _levelNode = cc.instantiate(this.godItemPrefab);
				_levelNode.parent = content;
				// _levelNode.scale = 1;
				_levelNode
					.getComponent(GodItem)
					.init(null, null, null, [this.id, lv, count]);
			});
		};
		return content_call;
	}

	onOneKeyCompleteClick(event: cc.Event) {
		GodUpDetailsWindow.isOneKey = this.oneKeyToggle.isChecked;
		this.refDemands();
	}

	//一级幸运物需求
	getL1MakeRequires(count: number) {
		type itemid = number;
		type itemcount = number;
		let basegodneeds: Map<itemid, itemcount> = new Map();
		//一级使用基础材料，许愿牌buff预计算时减免
		const coinRequire =
			Math.round(
				this.statueItemTbl.makeRequireCoin * BuffHelper.getLuckyCoinReduceBuff()
			) * count;
		this.addA2B(new Map<number, number>().set(0, coinRequire), basegodneeds);
		if (this.statueItemTbl.makeRequireItems.length >= 2) {
			const itemRequire = ItemDataHelper.formatItemsFromList(
				this.statueItemTbl.makeRequireItems
			);
			itemRequire
				.map((data) => {
					data.count = Math.round(
						data.count * BuffHelper.getLuckyItemReduceBuff() * count
					);
					return data;
				})
				.forEach((data) => {
					this.addA2B(
						new Map<number, number>().set(data.id, data.count),
						basegodneeds
					);
				});
		}
		return basegodneeds;
	}

	//二级比一级多几个等效一级幸运物
	Lv2SubLv1(): number {
		let ret = 0;
		if (this.curToNextUpLevel.has(2)) {
			for (let i = 0; i < 4; i++) {
				if (
					!this.curToNextUpLevel.get(2)[`upgradeItems_${i + 1}`].includes(NaN)
				) {
					let needs: number[] =
						this.curToNextUpLevel.get(2)[`upgradeItems_${i + 1}`];
					if (needs[0] === 1) {
						ret += needs[1];
					}
				}
			}
		}
		return ret > 1 ? ret - 1 : 0;
	}

	getBuffTakeEffectTimes(rowCount: number, radom: number): number {
		let count = 0;
		for (let i = 0; i < rowCount; i++) {
			if (radom > Math.random()) {
				count++;
			}
		}
		return count;
	}
}
