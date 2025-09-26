import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import GetRewardHelper from "../Helper/GetRewardHelper";
import ToastHelper from "../Helper/ToastHelper";
import { AreanaShopTbl } from "../tblDataManager/AreanaShopTbl";
import { MineShopTbl } from "../tblDataManager/MineShopTbl";
import { PeakArenaShopTbl } from "../tblDataManager/PeakArenaShopTbl";
import { RaceShopTbl } from "../tblDataManager/RaceShopTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import GameDataManager from "./GameDataManager";
import KnapsackManager from "./KnapsackManager";
import MissionManager, { MissionType } from "./MissionManager";
import SDKManager from "./SDKManager";
import SkinManager from "./SkinManager";

enum ShopType {
	Race = "RaceShop",
	Mine = "MineShop",
	Arena = "ArenaShop",
	PeakArena = "PeakArenaShop",
}

export default class MineAndRaceShopManager extends BaseMgr {
	protected id: string = "MineAndRaceShop";
	protected localDataKey = GameDef.MineAndRaceShop;

	private static _instance: MineAndRaceShopManager;

	public static get s_instance(): MineAndRaceShopManager {
		if (!MineAndRaceShopManager._instance) {
			MineAndRaceShopManager._instance = new MineAndRaceShopManager();
		}
		return MineAndRaceShopManager._instance;
	}

	private RaceShopTbls: RaceShopTbl[];
	private MineShopTbls: MineShopTbl[];
	private ArenaShopTbls: AreanaShopTbl[];
	private PeakArenaShopTbls: PeakArenaShopTbl[];

	private data: ShopStruck;

	constructor() {
		super();
		this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);

		this.initData();
	}
	static release() {
		this._instance = null;
	}

	initData() {
		//Race
		this.RaceShopTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllRaceShopTbl()
		);

		//Mine
		this.MineShopTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllMineShopTbl()
		);

		//Arena
		this.ArenaShopTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllAreanaShopTbl()
		);

		//PeakArena
		this.PeakArenaShopTbls = ArrayTool.ObjectToArray(
			GameDataManager.s_instance.getConfigPool().getAllPeakArenaShopTbl()
		);

		if (!this.data) {
			this.data = new ShopStruck(
				new ShopDataStruck(
					[],
					GameDataManager.s_instance.getDateNow() +
					GameDef.MaterialShopConst.refreshInterval,
					GameDataManager.s_instance.getDateNow()
				),
				new ShopDataStruck(
					[],
					GameDataManager.s_instance.getDateNow() +
					GameDef.MaterialShopConst.refreshInterval,
					GameDataManager.s_instance.getDateNow()
				),
				new ShopDataStruck(
					[],
					GameDataManager.s_instance.getDateNow() +
					GameDef.MaterialShopConst.refreshInterval,
					GameDataManager.s_instance.getDateNow()
				),
				new ShopDataStruck(
					[],
					GameDataManager.s_instance.getDateNow() +
					GameDef.MaterialShopConst.refreshInterval,
					GameDataManager.s_instance.getDateNow()
				)
			);
		} else {
			if (!this.data["ArenaShopData"]) {
				this.data["ArenaShopData"] = new ShopDataStruck(
					[],
					GameDataManager.s_instance.getDateNow() +
					GameDef.MaterialShopConst.refreshInterval,
					GameDataManager.s_instance.getDateNow()
				);
			}
			if (!this.data.PeakArenaShopData) {
				this.data.PeakArenaShopData = new ShopDataStruck(
					[],
					GameDataManager.s_instance.getDateNow() +
					GameDef.MaterialShopConst.refreshInterval,
					GameDataManager.s_instance.getDateNow()
				);
			}
		}
	}

	public refRaceShopItems() {
		this.data.RaceShopData.shopItems = [];
	}

	public refMineShopItems() {
		this.data.MineShopData.shopItems = [];
	}

	public refArenaShopItems() {
		this.data.ArenaShopData.shopItems = [];
	}
	public refPeakArenaShopItems() {
		this.data.PeakArenaShopData.shopItems = [];
	}
	buyItem(index: number, type: string) {
		if (type === ShopType.Race) {
			const raceTbl = MineAndRaceShopManager.s_instance.getRaceTbl()[index];
			let data = this.data.RaceShopData.shopItems.filter(
				(m) => m.id == raceTbl.id
			)[0];
			// 这里在存入这个data
			if (!data) {
				data = {
					id: raceTbl.id,
					count: raceTbl.Count,
					priceType: raceTbl.Price,
					buySum: 0,
				};
			}

			let skinType = SkinManager.s_instance.getSkinType();
			let goodsTbl = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(raceTbl.RewardId);
			if (
				goodsTbl.id == skinType.forestType ||
				goodsTbl.id == skinType.snowType ||
				goodsTbl.id == skinType.valentine
			) {
				SDKManager.s_instance.onEvent("bugSkin", {
					skinId: goodsTbl.id.toString(),
				});
			}

			const shopTbl = GameDataManager.s_instance
				.getConfigPool()
				.getRaceShopTblById(raceTbl.id);
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(shopTbl.costId);

			let sum = KnapsackManager.s_instance.getGoodsById(tbl.id);
			let price = this.getItemPrice(index, type);
			if (sum < price) {
				ToastHelper.showTip(
					tbl.Name + MultilingualAllCode.Global.common_tip.lack
				);
				return;
			} else {
				KnapsackManager.s_instance.subGoods(tbl.id, price);
			}

			KnapsackManager.s_instance.addGoods(shopTbl.RewardId, shopTbl.Count);
			ToastHelper.showGoodsReward(shopTbl.RewardId, shopTbl.Count);

			data.buySum += 1;

			this.data.RaceShopData.shopItems.push(data);

			this.saveData();

			MissionManager.s_instance.updateMissionProgress(
				MissionType.SHOP_ITEM,
				0,
				1
			);
			Dispatcher.dispatchEvent(EventName.refRaceShop);
		} else if (type === ShopType.Mine) {
			const Minetbl = MineAndRaceShopManager.s_instance.getMineTbl()[index];
			let data = this.data.MineShopData.shopItems.filter(
				(m) => m.id == Minetbl.id
			)[0];

			if (!data) {
				data = {
					id: Minetbl.id,
					count: Minetbl.Count,
					priceType: Minetbl.Price,
					buySum: 0,
				};
			}

			// 这里在存入这个data
			const shopTbl = GameDataManager.s_instance
				.getConfigPool()
				.getMineShopTblById(Minetbl.id);
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(shopTbl.costId);

			let sum = KnapsackManager.s_instance.getGoodsById(tbl.id);
			let price = this.getItemPrice(index, type);
			if (sum < price) {
				ToastHelper.showTip(
					tbl.Name + MultilingualAllCode.Global.common_tip.lack
				);
				return;
			} else {
				KnapsackManager.s_instance.subGoods(tbl.id, price);
			}

			KnapsackManager.s_instance.addGoods(shopTbl.RewardId, shopTbl.Count);
			ToastHelper.showGoodsReward(shopTbl.RewardId, shopTbl.Count);

			data.buySum += 1;
			this.saveData();

			this.data.MineShopData.shopItems.push(data);

			MissionManager.s_instance.updateMissionProgress(
				MissionType.SHOP_ITEM,
				0,
				1
			);
			Dispatcher.dispatchEvent(EventName.refMineShop);
		} else if (type === ShopType.Arena) {
			const ArenaTbl = MineAndRaceShopManager.s_instance.getArenaTbl()[index];
			let data = this.data.ArenaShopData.shopItems.filter(
				(m) => m.id == ArenaTbl.id
			)[0];

			if (!data) {
				data = {
					id: ArenaTbl.id,
					count: ArenaTbl.Count,
					priceType: ArenaTbl.Price,
					buySum: 0,
				};
			}

			// 这里在存入这个data
			const shopTbl = GameDataManager.s_instance
				.getConfigPool()
				.getAreanaShopTblById(ArenaTbl.id);
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(shopTbl.costId);

			let sum = KnapsackManager.s_instance.getGoodsById(tbl.id);
			let price = this.getItemPrice(index, type);
			if (sum < price) {
				ToastHelper.showTip(
					tbl.Name + MultilingualAllCode.Global.common_tip.lack
				);
				return;
			} else {
				KnapsackManager.s_instance.subGoods(tbl.id, price);
			}
			GetRewardHelper.getItemReward(shopTbl.RewardId, shopTbl.Count)
			// KnapsackManager.s_instance.addGoods(shopTbl.RewardId, shopTbl.Count);
			// ToastHelper.showGoodsReward(shopTbl.RewardId, shopTbl.Count);

			data.buySum += 1;
			this.saveData();

			this.data.ArenaShopData.shopItems.push(data);

			MissionManager.s_instance.updateMissionProgress(
				MissionType.SHOP_ITEM,
				0,
				1
			);
			Dispatcher.dispatchEvent(EventName.refArenaShop);
		} else if (type === ShopType.PeakArena) {
			const ArenaTbl =
				MineAndRaceShopManager.s_instance.getPeakArenaTbl()[index];
			let data = this.data.PeakArenaShopData.shopItems.filter(
				(m) => m.id == ArenaTbl.id
			)[0];

			if (!data) {
				data = {
					id: ArenaTbl.id,
					count: ArenaTbl.Count,
					priceType: ArenaTbl.Price,
					buySum: 0,
				};
			}

			// 这里在存入这个data
			const shopTbl = GameDataManager.s_instance
				.getConfigPool()
				.getPeakArenaShopTblById(ArenaTbl.id);
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(shopTbl.costId);

			let sum = KnapsackManager.s_instance.getGoodsById(tbl.id);
			let price = this.getItemPrice(index, type);
			if (sum < price) {
				ToastHelper.showTip(
					tbl.Name + MultilingualAllCode.Global.common_tip.lack
				);
				return;
			} else {
				KnapsackManager.s_instance.subGoods(tbl.id, price);
			}

			KnapsackManager.s_instance.addGoods(shopTbl.RewardId, shopTbl.Count);
			ToastHelper.showGoodsReward(shopTbl.RewardId, shopTbl.Count);

			data.buySum += 1;
			this.saveData();

			this.data.PeakArenaShopData.shopItems.push(data);

			MissionManager.s_instance.updateMissionProgress(
				MissionType.SHOP_ITEM,
				0,
				1
			);
			Dispatcher.dispatchEvent(EventName.refPeakArenaShop);
		}
		return true;
	}

	getItemPrice(index: number, type: string) {
		let price: number = 0;
		if (type === ShopType.Race) {
			const raceTbl = MineAndRaceShopManager.s_instance.getRaceTbl()[index];
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getRaceShopTblById(raceTbl.id);
			price = tbl.Price;
		} else if (type === ShopType.Mine) {
			const Minetbl = MineAndRaceShopManager.s_instance.getMineTbl()[index];
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getMineShopTblById(Minetbl.id);
			price = tbl.Price;
		} else if (type == ShopType.Arena) {
			const ArenaTbl = MineAndRaceShopManager.s_instance.getArenaTbl()[index];
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getAreanaShopTblById(ArenaTbl.id);
			price = tbl.Price;
		} else if (type == ShopType.PeakArena) {
			const ArenaTbl =
				MineAndRaceShopManager.s_instance.getPeakArenaTbl()[index];
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getPeakArenaShopTblById(ArenaTbl.id);
			price = tbl.Price;
		}
		return price;
	}

	saveData() {
		DataHelper.s_instance.saveData(this.localDataKey, this.data);
	}

	getData() {
		return this.data;
	}

	getRaceData() {
		if (
			DateTool.IsNextDay(
				this.data.RaceShopData.dayTime,
				GameDataManager.s_instance.getDateNow()
			)
		) {
			this.data.RaceShopData.dayTime = GameDataManager.s_instance.getDateNow();
			this.refRaceShopItems();
		}
		return this.data.RaceShopData;
	}

	getMineData() {
		if (
			DateTool.IsNextDay(
				this.data.MineShopData.dayTime,
				GameDataManager.s_instance.getDateNow()
			)
		) {
			this.data.MineShopData.dayTime = GameDataManager.s_instance.getDateNow();
			this.refMineShopItems();
		}
		return this.data.MineShopData;
	}

	getArenaData() {
		if (
			DateTool.IsNextDay(
				this.data.ArenaShopData.dayTime,
				GameDataManager.s_instance.getDateNow()
			)
		) {
			this.data.ArenaShopData.dayTime = GameDataManager.s_instance.getDateNow();
			this.refArenaShopItems();
		}
		return this.data.ArenaShopData;
	}
	getPeakArenaData() {
		if (
			DateTool.IsNextDay(
				this.data.PeakArenaShopData.dayTime,
				GameDataManager.s_instance.getDateNow()
			)
		) {
			this.data.PeakArenaShopData.dayTime =
				GameDataManager.s_instance.getDateNow();
			this.refPeakArenaShopItems();
		}
		return this.data.PeakArenaShopData;
	}
	getShopType() {
		return ShopType;
	}

	getRaceTbl() {
		return this.RaceShopTbls;
	}

	getMineTbl() {
		return this.MineShopTbls;
	}

	getArenaTbl() {
		return this.ArenaShopTbls;
	}
	getPeakArenaTbl() {
		return this.PeakArenaShopTbls;
	}
}

class ShopStruck {
	constructor(
		public RaceShopData: ShopDataStruck,
		public MineShopData: ShopDataStruck,
		public ArenaShopData: ShopDataStruck,
		public PeakArenaShopData: ShopDataStruck
	) { }
}

class ShopDataStruck {
	constructor(
		public shopItems: ShopItem[],
		public nextRefreshTime: number,
		public dayTime: number
	) { }
}

class ShopItem {
	constructor(
		public id: number,
		public count: number,
		public priceType: number,
		public buySum: number
	) { }
}
