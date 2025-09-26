import GodListItem from "../../Scripts/Components/UI/God/GodListItem";
import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import BattleManager from "../../Scripts/DataManager/BattleManager";
import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import GodManager from "../../Scripts/DataManager/GodManager";
import KnapsackManager, { KnapsackItemType } from "../../Scripts/DataManager/KnapsackManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import SkinManager from "../../Scripts/DataManager/SkinManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import numToString from "../../Scripts/Utils/numToString";
import ScrollOptimizer from "../../Scripts/Utils/ScrollOptimizer";
import KnapsackSkillListItem from "../../Scripts/Components/UI/Knapsack/KnapsackSkinListItem";
import TreasureChestManager from "../DataManager/TreasureChestManager";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/KnapsackWindow")
export default class KnapsackWindow extends BaseWindow {
	@property(cc.Prefab) ItemPrefab: cc.Prefab = null;
	@property(cc.Prefab) ItemSkinPrefab: cc.Prefab = null;
	@property(cc.Node) contentNode: cc.Node = null;
	@property([cc.Toggle]) toggles: cc.Toggle[] = [];
	@property(cc.Node) skinContentNode: cc.Node = null;
	@property(cc.Node) scrollNode: cc.Node = null;
	@property(cc.Node) scroll2Node: cc.Node = null;
	@property(cc.Prefab) GodItemPrefab: cc.Prefab = null;
	@property([cc.Label]) materialObtainStorageLabels: cc.Label[] = [];
	@property([cc.Node]) materialObtainRedDot: cc.Node[] = [];

	private ScrollOptimizer: ScrollOptimizer;

	initOnLoad(): void {
		this.ScrollOptimizer = new ScrollOptimizer(this.scroll2Node);
	}

	onShown(args?: any[]) {
		this.refresh();
	}

	onHide() { }

	private currentPage: number = 0;

	onToggleEvent(toggle: cc.Toggle, data) {
		if (data === undefined) {
			data = this.currentPage;
		}
		this.currentPage = data;
		this.refresh();
	}

	@message([EventName.refStorage, EventName.refChest])
	refresh() {
		this.contentNode.removeAllChildren();
		this.skinContentNode.removeAllChildren();
		this.scrollNode.active = false;
		this.scroll2Node.active = false;
		this.refreshMaterialObtain();
		const page = this.currentPage;
		if (page == KnapsackItemType.rowItem) {
			this.scrollNode.active = true;
			this.showRowItemStorage();
		} else if (page == KnapsackItemType.goods) {
			this.scrollNode.active = true;
			this.showGoodsStorage();
		} else if (page == KnapsackItemType.skin) {
			this.scroll2Node.active = true;
			this.showSkinStorage();
		} else if (page == KnapsackItemType.Compose) {
			this.scrollNode.active = true;
			this.showComposeEmployee();
		} else if (page == KnapsackItemType.god) {
			this.scrollNode.active = true;
			this.showGodItemStorage();
		}
	}

	showRowItemStorage() {
		const StorageData = GameDef.SystemInclude.serverSettlement
			? GModel.knapsack.allStorage
			: KnapsackManager.s_instance.getAllGoods();
		const idList = Object.keys(StorageData);
		idList.forEach((id) => {
			const tbl = GTable.getMaterialTblById(Number(id));
			if (
				Math.floor(StorageData[id]) > 0 &&
				tbl &&
				tbl.Type !== 1 &&
				tbl.Type !== 11 &&
				tbl.Type !== 101
			) {
				const item = cc.instantiate(this.ItemPrefab);
				item
					.getComponent(KnapsackListItem)
					.init(Number(id), Math.floor(StorageData[id]));
				this.contentNode.addChild(item);
			}
		});
		const chestStorage = TreasureChestManager.s_instance.getChestStorage();
		const chestIdList = Object.keys(chestStorage);
		chestIdList.forEach((id) => {
			if (Math.floor(chestStorage[id]) > 0) {
				const item = cc.instantiate(this.ItemPrefab);
				item
					.getComponent(KnapsackListItem)
					.init(Number(id), Math.floor(chestStorage[id]));
				this.contentNode.addChild(item);
			}
		});
	}

	showGoodsStorage() {
		const StorageData = GameDef.SystemInclude.serverSettlement
			? GModel.knapsack.allStorage
			: KnapsackManager.s_instance.getAllGoods();
		const idList = Object.keys(StorageData);
		idList.forEach((id) => {
			const tbl = GTable.getMaterialTblById(Number(id));
			if (Math.floor(StorageData[id]) > 0 && tbl && tbl.Type === 1) {
				const item = cc.instantiate(this.ItemPrefab);
				item
					.getComponent(KnapsackListItem)
					.init(Number(id), Math.floor(StorageData[id]));
				this.contentNode.addChild(item);
			}
		});
	}

	// @message([EventName.SkinUseSuccess])
	showSkinStorage() {
		if (GameDef.SystemInclude.serverSettlement) {
		} else {
			this.skinContentNode.removeAllChildren();
			// 全局皮肤
			let _globalSkinItems = SkinManager.s_instance.getAllGlobalSkinItems();
			for (let i = 0; i < _globalSkinItems.length; i++) {
				const item = cc.instantiate(this.ItemSkinPrefab);
				this.skinContentNode.addChild(item);
				item
					.getComponent(KnapsackSkillListItem)
					.init(Number(_globalSkinItems[i].id), i, true);
			}

			if (false) {//去除加速挂件
				const StorageData = KnapsackManager.s_instance.getAllGoods();
				const idList = Object.keys(StorageData);
				idList.forEach((id) => {
					const tbl = GTable.getMaterialTblById(Number(id));
					if (StorageData[id] > 0 && tbl && tbl.Type === 11) {
						for (let i = 1; i <= StorageData[id]; i++) {
							const item = cc.instantiate(this.ItemSkinPrefab);
							this.skinContentNode.addChild(item);
							item.getComponent(KnapsackSkillListItem).init(Number(id), i, false);
						}
					}
				});
			}

			let maxFloor = BattleManager.s_instance.getMaxFloor();
			console.log("test- maxFloor =", maxFloor)
			let skinType = SkinManager.s_instance.getSkinType();
			for (let i = 0; i < maxFloor; i++) {
				const item = cc.instantiate(this.ItemSkinPrefab);
				this.skinContentNode.addChild(item);
				item
					.getComponent(KnapsackSkillListItem)
					.init(skinType.classic, i, false);
			}
		}
	}

	@message([EventName.updateCompose, EventName.updateExchange])
	updataCompose(id: number) {
		const StorageData = KnapsackManager.s_instance.getAllGoods();
		for (let i = 0; i < this.contentNode.children.length; i++) {
			if (
				this.contentNode.children[i].getComponent(KnapsackListItem).GoodId == id
			) {
				if (Math.floor(StorageData[id]) > 0) {
					this.contentNode.children[i]
						.getComponent(KnapsackListItem)
						.init(
							Number(id),
							Math.floor(StorageData[id]),
							true,
							false,
							false,
							KnapsackItemType.Compose
						);
				} else {
					this.contentNode.children[i].destroy();
				}
				return;
			}
		}
	}

	showComposeEmployee() {
		this.contentNode.removeAllChildren();
		const StorageData = GameDef.SystemInclude.serverSettlement
			? GModel.knapsack.allStorage
			: KnapsackManager.s_instance.getAllGoods();
		const idList = Object.keys(StorageData);
		idList.forEach((id) => {
			const tbl = GTable.getMaterialTblById(Number(id));
			if (Math.floor(StorageData[id]) > 0 && tbl && tbl.Type === 101) {
				const item = cc.instantiate(this.ItemPrefab);
				item
					.getComponent(KnapsackListItem)
					.init(Number(id), Math.floor(StorageData[id]), true, false, false, 3);
				this.contentNode.addChild(item);
			}
		});
	}

	showGodItemStorage() {
		if (GameDef.SystemInclude.serverSettlement) {
		} else {
			const datas = GodManager.s_instance.get("StatueData");
			console.log("test- StatueData =", datas)
			for (const idStr in datas) {
				const id = Number(idStr);
				for (const levelStr in datas[id]) {
					const level = Number(levelStr);
					const count = datas[id][level].count;
					if (count > 0) {
						const item = cc.instantiate(this.GodItemPrefab);
						item.getComponent(GodListItem).initInKnapsack(id, level, count);
						this.contentNode.addChild(item);
						item.zIndex = -level * 100 - (id - 8000);
					}
				}
			}
		}
	}

	refreshMaterialObtain() {
		if (GameDef.SystemInclude.serverSettlement) {
		} else {
			const list = [110001, 110002, 110003, 110004, 110005];
			this.materialObtainStorageLabels.forEach((label, i) => {
				const fId = list[i];
				const mId = GTable.getFacilityTblById(fId).Formula[0];
				let count = KnapsackManager.s_instance.getGoodsById(mId);
				label.string = numToString.s_instance.getNumString(count);
				const remain = PlayerManager.s_instance.getMaterialObtainTimes(fId);
				const redDot = this.materialObtainRedDot[i];
				const hasFacility = GameDef.SystemInclude.serverSettlement
					? GModel.facility.getFacilityLevel(fId) > 0
					: FacilityManager.s_instance.getFacilityLevel(fId) > 0;
				// redDot.active =
				// 	remain > 0 &&
				// 	hasFacility &&
				// 	count <= (GameDef.KnapsackMaterialObtainConfig[fId] || 0);
			});
		}
	}

	hanleMaterialObtain(e, data) {
		const id = Number(data);
		const hasFacility = GameDef.SystemInclude.serverSettlement
			? GModel.facility.getFacilityLevel(id) > 0
			: FacilityManager.s_instance.getFacilityLevel(id) > 0;
		if (hasFacility) {
			WindowHelper.s_instance.openWnd("MaterialObtain", null, [id]);
		} else {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.nofacility);
		}
	}
}
