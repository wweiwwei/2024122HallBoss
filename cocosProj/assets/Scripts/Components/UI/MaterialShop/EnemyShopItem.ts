import EventName from "../../../Config/EventName";
import EnemyManager from "../../../DataManager/EnemyManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import { Item } from "../../../Entity/Item";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import { MaterialTbl } from "../../../tblDataManager/MaterialTbl";
import numToString from "../../../Utils/numToString";
import KnapsackListItem from "../Knapsack/KnapsackListItem";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/Mission/EnemyShopItem')
export default class EnemyShopItem extends BaseComp {
    @property([cc.SpriteFrame])
    priceTypeImg: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    priceTypeIconSp: cc.Sprite = null;

    @property(cc.Label)
    priceLbl: cc.Label = null;

    @property(cc.Label)
    countLbl: cc.Label = null;

    @property(cc.Label)
    nameLbl: cc.Label = null;

    @property(cc.Node)
    itemContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    private ItemIndex: number;

    init(index: number) {
        this.ItemIndex = index;
        this.refItem();
    }

    @message([EventName.refEnemyShop])
    refItem() {
        // this.frag.active = false;

        const ShopTbls = EnemyManager.s_instance.getShopTbls();
        const shopTbl = ShopTbls[this.ItemIndex];
        const rewardId = (() => {
            if (shopTbl.Type === 1) {
                return shopTbl.RewardId
            } else if (shopTbl.Type === 2) {
                return shopTbl.Frag
            }
        })()
        const rewardItem = cc.instantiate(this.itemPrefab)
        rewardItem.getComponent(KnapsackListItem).init(rewardId, shopTbl.Count)
        rewardItem.getComponent(KnapsackListItem).hideBg();
        rewardItem.getComponent(KnapsackListItem).hideCount();
        rewardItem.getComponent(cc.Button).enabled = false
        rewardItem.parent = this.itemContainer
        this.nameLbl.string = Item.getName(rewardId);

        this.priceTypeIconSp.spriteFrame = this.priceTypeImg[0]

        this.priceLbl.string = shopTbl.Price.toString();
        this.countLbl.string = "x" + numToString.s_instance.getNumString(shopTbl.Count);

    }

    onItemClick() {
        const ShopTbls = EnemyManager.s_instance.getShopTbls();
        const shopTbl = ShopTbls[this.ItemIndex];
        let tbl: MaterialTbl;
        if (shopTbl.Type == 1) {
            tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(shopTbl.RewardId);
            WindowHelper.s_instance.openWnd("MaterialShopDiamondBuyConfirm", null, [
                {
                    reward: new Item(shopTbl.RewardId, shopTbl.Count),
                    confirmFunc: () => {
                        EnemyManager.s_instance.buyItem(this.ItemIndex)
                    },
                    cost: new Item(30031, shopTbl.Price),
                    canClick: true,
                }
            ])
        } else {
            tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(shopTbl.Frag);
            WindowHelper.s_instance.openWnd("MaterialShopDiamondBuyConfirm", null, [
                {
                    reward: new Item(shopTbl.Frag, shopTbl.Count),
                    confirmFunc: () => {
                        EnemyManager.s_instance.buyItem(this.ItemIndex)
                    },
                    cost: new Item(30031, shopTbl.Price),
                    canClick: true,
                }
            ])
        }
    }
}
