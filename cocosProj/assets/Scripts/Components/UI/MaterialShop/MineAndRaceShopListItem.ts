import EventName from "../../../Config/EventName";
import GameDataManager from "../../../DataManager/GameDataManager";
import MineAndRaceShopManager from "../../../DataManager/MineAndRaceShopManager";
import MineManager from "../../../DataManager/MineManager";
import MissionManager from "../../../DataManager/MissionManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import PropertyManager from "../../../DataManager/PropertyManager";
import { Item } from "../../../Entity/Item";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";
import WindowName from "../../../Window/WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Comps/Mission/MineAndRaceShopListItem")
export default class MineAndRaceShopListItem extends BaseComp {
	@property([cc.SpriteFrame])
	priceTypeImg: cc.SpriteFrame[] = [];

	@property(cc.Sprite)
	priceTypeIconSp: cc.Sprite = null;

	@property(cc.Sprite)
	iconSp: cc.Sprite = null;

	@property(cc.Label)
	priceLbl: cc.Label = null;

	@property(cc.Label)
	countLbl: cc.Label = null;

	@property(cc.Label)
	nameLbl: cc.Label = null;

	@property(cc.Node)
	priceNode: cc.Node = null;

	@property([cc.Material])
	iconMaterial: cc.Material[] = [];

	@property(cc.Node)
	forbidenNode: cc.Node = null;

	@property(cc.Node)
	cishu: cc.Node = null;

	@property(cc.Label)
	cishuSum: cc.Label = null;

	@property(cc.Node)
	lock: cc.Node = null;

	@property(cc.Sprite)
	imgCommonShengyu: cc.Sprite = null;

	@property(cc.Sprite)
	iconSp2: cc.Sprite = null;

	@property(cc.Node)
	frag: cc.Node = null;

	private ItemIndex: number;
	private type: string;

	init(index: number, type: string) {
		this.ItemIndex = index;
		this.type = type;
		this.refItem();
	}

	@message([
		EventName.refMineShop,
		EventName.refRaceShop,
		EventName.refArenaShop,
		EventName.refPeakArenaShop,
	])
	refItem() {
		this.frag.active = false;
		let shopType = MineAndRaceShopManager.s_instance.getShopType();
		if (this.type === shopType.Race) {
			const raceTbl =
				MineAndRaceShopManager.s_instance.getRaceTbl()[this.ItemIndex];
			const shopTbl = GameDataManager.s_instance
				.getConfigPool()
				.getRaceShopTblById(raceTbl.id);

			this.selectShop(
				shopTbl,
				raceTbl,
				MineAndRaceShopManager.s_instance.getRaceData()
			);
		} else if (this.type === shopType.Mine) {
			const Minetbl =
				MineAndRaceShopManager.s_instance.getMineTbl()[this.ItemIndex];
			const shopTbl = GameDataManager.s_instance
				.getConfigPool()
				.getMineShopTblById(Minetbl.id);

			this.selectShop(
				shopTbl,
				Minetbl,
				MineAndRaceShopManager.s_instance.getMineData()
			);
		} else if (this.type === shopType.Arena) {
			const ArenaTbl =
				MineAndRaceShopManager.s_instance.getArenaTbl()[this.ItemIndex];
			const shopTbl = GameDataManager.s_instance
				.getConfigPool()
				.getAreanaShopTblById(ArenaTbl.id);

			this.selectShop(
				shopTbl,
				ArenaTbl,
				MineAndRaceShopManager.s_instance.getArenaData()
			);
		} else if (this.type === shopType.PeakArena) {
			const PeakArenaTbl =
				MineAndRaceShopManager.s_instance.getPeakArenaTbl()[this.ItemIndex];
			const shopTbl = GameDataManager.s_instance
				.getConfigPool()
				.getPeakArenaShopTblById(PeakArenaTbl.id);

			this.selectShop(
				shopTbl,
				PeakArenaTbl,
				MineAndRaceShopManager.s_instance.getPeakArenaData()
			);
		}
	}

	getIsCheck() { }

	selectShop(shopTbl, raceTbl, info) {
		// const tbl = GameDataManager.s_instance
		// 	.getConfigPool()
		// 	.getMaterialTblById(shopTbl.RewardId);

		this.setMaterialNode(this.type, shopTbl);
		this.setIconImg(shopTbl.RewardId);

		// 如果有这条数据就赋值
		let data = info.shopItems.filter((m) => m.id == raceTbl.id)[0];
		if (!data) {
			data = {
				id: raceTbl.id,
				count: raceTbl.Count,
				priceType: raceTbl.Price,
				buySum: 0,
			};
		}

		let shopType = MineAndRaceShopManager.s_instance.getShopType();

		if (this.type == shopType.Race) {
			this.priceTypeIconSp.spriteFrame = this.priceTypeImg[0];
		}

		if (this.type == shopType.Mine) {
			this.priceTypeIconSp.spriteFrame = this.priceTypeImg[1];
		}

		if (this.type == shopType.Arena) {
			this.priceTypeIconSp.spriteFrame = this.priceTypeImg[2];
		}

		if (this.type == shopType.PeakArena) {
			this.priceTypeIconSp.spriteFrame = this.priceTypeImg[3];
		}

		this.updateData(shopTbl, data);
	}

	updateData(shopTbl, data) {
		this.priceLbl.string = numToString.s_instance.getNumString(
			MineAndRaceShopManager.s_instance.getItemPrice(this.ItemIndex, this.type)
		);
		this.countLbl.string =
			"x" + numToString.s_instance.getNumString(shopTbl.Count);

		this.forbidenNode.active = false;

		this.cishuSum.string = data.buySum + "/" + shopTbl.Limit;

		if (data.buySum >= shopTbl.Limit) {
			this.forbidenNode.active = true;
			this.cishuSum.string = shopTbl.Limit + "/" + shopTbl.Limit;
		}
	}

	setIconImg(id: number) {
		this.nameLbl.string = Item.getName(id);
		const materialTbl = GTable.getMaterialTblById(id)
		if (materialTbl) {
			if (materialTbl.Type == 101) {
				this.frag.active = true;
				Loader.loadEmployeeIconImg(materialTbl.Image, (img: cc.SpriteFrame) => {
					this.iconSp2.spriteFrame = img;
					this.iconSp2.node.scale = 1.5;
				});
			} else {
				if (materialTbl.Type === 11) {
					Loader.loadSkinImg(
						materialTbl.Image,
						(img: cc.SpriteFrame) => {
							this.iconSp.spriteFrame = img;
							this.iconSp.node.scale = 0.6;
						},
						() => { }
					);
				} else {
					Loader.loadMaterialImg(materialTbl.Image, (img: cc.SpriteFrame) => {
						this.iconSp.spriteFrame = img;
						this.iconSp.node.scale = 1;
					});
				}
			}
		} else {
			Loader.loadCommonById(id, (img: cc.SpriteFrame) => {
				this.iconSp.spriteFrame = img;
				this.iconSp.node.scale = 1;
			});
		}
	}

	setMaterialNode(type: string, shopTbl) {
		let isNotGrey: boolean = false;
		let shopType = MineAndRaceShopManager.s_instance.getShopType();
		if (
			type == shopType.Arena ||
			type == shopType.PeakArena ||
			type == shopType.Race
		) {
			if (PlayerManager.s_instance.getLevel() >= shopTbl.condition) {
				isNotGrey = true;
			}
		} else if (type == shopType.Mine) {
			if (PropertyManager.s_instance.get("mineMaxFloor") >= shopTbl.condition) {
				isNotGrey = true;
			}
		}

		let normalMaterial: cc.Material = GlobalResource.getNormalMaterial();
		let greyMaterial: cc.Material = GlobalResource.getGreyMaterial();
		if (isNotGrey) {
			this.lock.active = false;
			this.priceNode.getChildByName("price").active = true;
			this.priceNode.getComponent(cc.Sprite).setMaterial(0, normalMaterial);
			// this.iconSp.getComponent(cc.Sprite).setMaterial(0, normalMaterial);
			// this.imgCommonShengyu.getComponent(cc.Sprite).setMaterial(0, normalMaterial);
		} else {
			this.lock.active = true;
			this.priceNode.getChildByName("price").active = false;
			this.priceNode.getComponent(cc.Sprite).setMaterial(0, greyMaterial);
			// this.iconSp.getComponent(cc.Sprite).setMaterial(0, greyMaterial);
			// this.imgCommonShengyu.getComponent(cc.Sprite).setMaterial(0, greyMaterial);
		}
	}

	onItemClick() {
		let shopType = MineAndRaceShopManager.s_instance.getShopType();
		if (this.type === shopType.Race) {
			const raceTbl =
				MineAndRaceShopManager.s_instance.getRaceTbl()[this.ItemIndex];
			//  首先判断
			let data = MineAndRaceShopManager.s_instance
				.getRaceData()
				.shopItems.filter((m) => m.id == raceTbl.id)[0];
			if (!data) {
				// 还没有购买过 data是空的
				data = {
					id: raceTbl.id,
					count: raceTbl.Count,
					priceType: raceTbl.Price,
					buySum: 0,
				};
			}
			const shopTbl = GameDataManager.s_instance
				.getConfigPool()
				.getRaceShopTblById(data.id);
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(shopTbl.costId);

			if (data.buySum >= shopTbl.Limit) {
				return;
			}

			let isCanClick = false;
			if (PlayerManager.s_instance.getLevel() >= shopTbl.condition) {
				isCanClick = true;
			}

			let tbl2 = MissionManager.s_instance.getMissionLvTbl(shopTbl.condition);

			WindowHelper.s_instance.openWnd("MaterialShopDiamondBuyConfirm", null, [
				{
					reward: { id: shopTbl.RewardId, count: data.count },
					cost: {
						id: shopTbl.costId, count: MineAndRaceShopManager.s_instance.getItemPrice(
							this.ItemIndex,
							this.type
						)
					},
					canClick: isCanClick,
					confirmFunc: () => {
						if (
							MineAndRaceShopManager.s_instance.buyItem(this.ItemIndex, this.type)
						) {
							WindowHelper.s_instance.closeWnd(
								WindowName.MaterialShopDiamondBuyConfirm
							);
						}
					},
					conditionStr: tbl2.LevelName + MultilingualAllCode.Global.common_tip.can_unlock,
				},
			]);
		} else if (this.type === shopType.Mine) {
			const Minetbl =
				MineAndRaceShopManager.s_instance.getMineTbl()[this.ItemIndex];
			let data = MineAndRaceShopManager.s_instance
				.getMineData()
				.shopItems.filter((m) => m.id == Minetbl.id)[0];
			if (!data) {
				data = {
					id: Minetbl.id,
					count: Minetbl.Count,
					priceType: Minetbl.Price,
					buySum: 0,
				};
			}

			const shopTbl = GameDataManager.s_instance
				.getConfigPool()
				.getMineShopTblById(data.id);
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(shopTbl.costId);

			if (data.buySum >= shopTbl.Limit) {
				return;
			}

			let isCanClick = false;
			if (PropertyManager.s_instance.get("mineMaxFloor") >= shopTbl.condition) {
				isCanClick = true;
			}

			WindowHelper.s_instance.openWnd("MaterialShopDiamondBuyConfirm", null, [
				{
					reward: { id: shopTbl.RewardId, count: data.count },
					cost: {
						id: shopTbl.costId, count: MineAndRaceShopManager.s_instance.getItemPrice(
							this.ItemIndex,
							this.type
						)
					},
					confirmFunc: () => {
						if (
							MineAndRaceShopManager.s_instance.buyItem(this.ItemIndex, this.type)
						) {
							WindowHelper.s_instance.closeWnd(
								WindowName.MaterialShopDiamondBuyConfirm
							);
						}
					},
					canClick: isCanClick,
					conditionStr: MultilingualAllCode.MineAndRaceShopListItem.text1 +
						shopTbl.condition +
						MultilingualAllCode.Global.common_tip.can_unlock,
				}
			]);
		} else if (this.type === shopType.Arena) {
			const ArenaTbl =
				MineAndRaceShopManager.s_instance.getArenaTbl()[this.ItemIndex];
			//  首先判断
			let data = MineAndRaceShopManager.s_instance
				.getArenaData()
				.shopItems.filter((m) => m.id == ArenaTbl.id)[0];
			if (!data) {
				// 还没有购买过 data是空的
				data = {
					id: ArenaTbl.id,
					count: ArenaTbl.Count,
					priceType: ArenaTbl.Price,
					buySum: 0,
				};
			}
			const shopTbl = GameDataManager.s_instance
				.getConfigPool()
				.getAreanaShopTblById(data.id);
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(shopTbl.costId);

			if (data.buySum >= shopTbl.Limit) {
				return;
			}

			let isCanClick = false;
			if (PlayerManager.s_instance.getLevel() >= shopTbl.condition) {
				isCanClick = true;
			}

			let tbl2 = MissionManager.s_instance.getMissionLvTbl(shopTbl.condition);

			WindowHelper.s_instance.openWnd("MaterialShopDiamondBuyConfirm", null, [
				{
					reward: { id: shopTbl.RewardId, count: data.count },
					cost: {
						id: shopTbl.costId, count: MineAndRaceShopManager.s_instance.getItemPrice(
							this.ItemIndex,
							this.type
						),
					},
					confirmFunc: () => {
						if (
							MineAndRaceShopManager.s_instance.buyItem(this.ItemIndex, this.type)
						) {
							WindowHelper.s_instance.closeWnd(
								WindowName.MaterialShopDiamondBuyConfirm
							);
						}
					},
					canClick: isCanClick,
					conditionStr: tbl2.LevelName + MultilingualAllCode.Global.common_tip.can_unlock,

				}
			]);
		} else if (this.type === shopType.PeakArena) {
			const PeakArenaTbl =
				MineAndRaceShopManager.s_instance.getPeakArenaTbl()[this.ItemIndex];
			//  首先判断
			let data = MineAndRaceShopManager.s_instance
				.getPeakArenaData()
				.shopItems.filter((m) => m.id == PeakArenaTbl.id)[0];
			if (!data) {
				// 还没有购买过 data是空的
				data = {
					id: PeakArenaTbl.id,
					count: PeakArenaTbl.Count,
					priceType: PeakArenaTbl.Price,
					buySum: 0,
				};
			}
			const shopTbl = GameDataManager.s_instance
				.getConfigPool()
				.getPeakArenaShopTblById(data.id);
			const tbl = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(shopTbl.costId);

			if (data.buySum >= shopTbl.Limit) {
				return;
			}

			let isCanClick = false;
			if (PlayerManager.s_instance.getLevel() >= shopTbl.condition) {
				isCanClick = true;
			}

			let tbl2 = MissionManager.s_instance.getMissionLvTbl(shopTbl.condition);

			WindowHelper.s_instance.openWnd("MaterialShopDiamondBuyConfirm", null, [
				{
					reward: { id: shopTbl.RewardId, count: data.count },
					cost: {
						id: shopTbl.costId, count: MineAndRaceShopManager.s_instance.getItemPrice(
							this.ItemIndex,
							this.type
						),
					},
					confirmFunc: () => {
						if (
							MineAndRaceShopManager.s_instance.buyItem(this.ItemIndex, this.type)
						) {
							WindowHelper.s_instance.closeWnd(
								WindowName.MaterialShopDiamondBuyConfirm
							);
						}
					},
					canClick: isCanClick,
					conditionStr: tbl2.LevelName + MultilingualAllCode.Global.common_tip.can_unlock,
				}
			]);
		}
	}
}
