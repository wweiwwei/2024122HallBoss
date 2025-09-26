import LuckyItem from "../../Scripts/Components/UI/God/LuckyItem";
import KnapsackListItem, { ManorItem } from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import GodManager from "../../Scripts/DataManager/GodManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import MissionManager from "../../Scripts/DataManager/MissionManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import { MissionLvTbl } from "../../Scripts/tblDataManager/MissionLvTbl";
import { StatueItemTbl } from "../../Scripts/tblDataManager/StatueItemTbl";
import { StatueTbl } from "../../Scripts/tblDataManager/StatueTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import numToString from "../../Scripts/Utils/numToString";
import { Item } from "../Entity/Item";
import WindowHelper from "../Helper/WindowHelper";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/GodWindow")
export default class GodWindow extends BaseWindow {
	@property(cc.Material) material: cc.Material[] = []; // 材质
	@property(cc.Label) levelLabel: cc.Label = null; // 神像等级节点
	@property(cc.Label) costCionLabel: cc.Label = null; // 神像等级节点
	@property(cc.Node) updateGodLevelBtn: cc.Node = null;
	@property(cc.Label) isTitleLevel: cc.Label = null;

	@property(cc.Prefab) KnapsackListItem: cc.Prefab = null;
	@property(cc.Node) KnapsackParent: cc.Node = null;

	@property(cc.Prefab) LuckyItem: cc.Prefab = null;
	@property(cc.Node) LuckyParent: cc.Node = null;

	@property(cc.Node) bg_2: cc.Node = null;
	@property(cc.Node) God: cc.Node = null;

	private statueTbl: StatueTbl[] = null; // 神像等级配置表
	private statueItemTbl: StatueItemTbl[] = null;
	private nextLevelStatueTbl: StatueTbl = null; // 下一个神像等级数据
	private missionLvTbl: MissionLvTbl = null;

	private isTrueCoin: boolean = false; // 是否有足够的金币
	private isTrueMat: boolean = false; // 是否有足够的材料
	private isMaxLevel: boolean = false; // 神像是否已经满级
	private isTitle: boolean = false; // 是否达到或高于当前等级
	onShown(args?: any[]) {
		this.statueTbl = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllStatueTbl()
		);
		this.statueItemTbl = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllStatueItemTbl()
		);
		this.showUi();

		GodManager.s_instance.getRaderUpgradeMaterials()
	}

	onHide() { }

	showUi() {
		this.nextLevelStatueTbl = this.statueTbl.filter(
			(s) => s.level == GodManager.s_instance.get("godLevel") + 1
		)[0];
		// 展示神像等级
		// this.levelLabel.string = `${GodManager.s_instance.get("godLevel")}`;
		this.levelLabel.node.parent.active = false
		this.bg_2.active = false

		if (GodManager.s_instance.get("godLevel") >= 50) {
			this.bg_2.active = false;
		} else {
			// this.bg_2.active = true;
			this.bg_2.active = false;
			// 满级处理
			if (this.nextLevelStatueTbl) {
				let lv = PlayerManager.s_instance.getLevel();
				this.missionLvTbl = MissionManager.s_instance.getMissionLvTbl(
					this.nextLevelStatueTbl.StatueLevel
				);

				if (this.nextLevelStatueTbl.StatueLevel <= lv) {
					this.isTitle = true;
					this.isTitleLevel.node.active = false;
					this.KnapsackParent.parent.active = true;
				} else {
					this.isTitle = false;
					this.isTitleLevel.node.active = true;
					this.KnapsackParent.parent.active = false;
					this.isTitleLevel.string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.GodStrings.tips_8, [this.missionLvTbl.LevelName]);
				}

				this.costCionLabel.string = numToString.s_instance.getNumString(
					this.nextLevelStatueTbl.coin
				);
				this.KnapsackParent.removeAllChildren();
				this.isMaxLevel = false;
				this.isTrueMat = true;
				if (this.nextLevelStatueTbl.items.length >= 2) {
					for (let i = 0; i < this.nextLevelStatueTbl.items.length; i += 2) {
						let _KnapsackListItem = cc.instantiate(this.KnapsackListItem);
						_KnapsackListItem.parent = this.KnapsackParent;
						if (
							KnapsackManager.s_instance.getGoodsById(
								this.nextLevelStatueTbl.items[i]
							) < this.nextLevelStatueTbl.items[i + 1]
						) {
							this.isTrueMat = false;
							_KnapsackListItem
								.getComponent(KnapsackListItem)
								.init(
									this.nextLevelStatueTbl.items[i],
									this.nextLevelStatueTbl.items[i + 1],
									true,
									true
								);
						} else {
							_KnapsackListItem
								.getComponent(KnapsackListItem)
								.init(
									this.nextLevelStatueTbl.items[i],
									this.nextLevelStatueTbl.items[i + 1]
								);
						}
					}
				}
				if (
					this.nextLevelStatueTbl.coin <= PlayerManager.s_instance.getMoney()
				) {
					this.isTrueCoin = true;
					this.costCionLabel.node.color = cc.Color.WHITE;
				} else {
					this.isTrueCoin = false;
					this.costCionLabel.node.color = new cc.Color().fromHEX("#ED5D5D");
				}
			} else {
				this.isMaxLevel = true;
				this.isTrueCoin = false;
				this.isTrueMat = false;
				this.isTitle = false;
			}

			if (this.isTrueCoin && this.isTrueMat) {
				// 材质替换
				this.updateGodLevelBtn
					.getComponent(cc.Sprite)
					.setMaterial(0, this.material[0]);
			} else {
				// 材质替换
				this.updateGodLevelBtn
					.getComponent(cc.Sprite)
					.setMaterial(0, this.material[1]);
			}
		}
		this.showLuckyUi();
	}

	// 展示幸运物
	showLuckyUi() {
		if (this.LuckyParent.children.length <= 0) {
			this.statueItemTbl.forEach((m, i) => {
				let _LuckyItem = cc.instantiate(this.LuckyItem);
				_LuckyItem.parent = this.LuckyParent;
				_LuckyItem.getComponent(LuckyItem).init(m);
			});
		} else {
			this.statueItemTbl.forEach((m, i) => {
				this.LuckyParent.children[i].getComponent(LuckyItem).init(m);
			});
		}
	}

	// 点击神像升級
	@CLICKLOCK(1, false)
	updateGodLevelClick() {
		if (this.isMaxLevel)
			return ToastHelper.showToast(
				MultilingualAllCode.GameDef.GodStrings.tips_4
			);
		if (!this.isTrueCoin)
			return ToastHelper.showToast(
				MultilingualAllCode.GameDef.GodStrings.tips_6
			);
		if (!this.isTrueMat)
			return ToastHelper.showToast(
				MultilingualAllCode.GameDef.GodStrings.tips_5
			);
		let str = LanguageTool.paramAppend(MultilingualAllCode.GameDef.GodStrings.tips_8, [this.missionLvTbl.LevelName]);
		if (!this.isTitle) return ToastHelper.showToast(str);

		console.log("点击了升级神像", this.isTrueCoin, this.isTrueMat);
		// 扣钱
		PlayerManager.s_instance.subMoney(this.nextLevelStatueTbl.coin);
		// 扣材料
		for (let i = 0; i < this.nextLevelStatueTbl.items.length; i += 2) {
			KnapsackManager.s_instance.subGoods(
				this.nextLevelStatueTbl.items[i],
				this.nextLevelStatueTbl.items[i + 1]
			);
		}
		// 更新UI
		GodManager.s_instance.change("godLevel", 1);
		this.God.getComponent(cc.Animation).play();
		this.scheduleOnce(() => {
			if (this.node.active) this.showUi();
		}, 0.2);
		console.log("升级成功");
	}
}
