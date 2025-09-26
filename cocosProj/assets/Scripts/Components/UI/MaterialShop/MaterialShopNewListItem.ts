import EnemyManager from "../../../DataManager/EnemyManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import KnapsackManager from "../../../DataManager/KnapsackManager";
import MineAndRaceShopManager from "../../../DataManager/MineAndRaceShopManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import ArrayTool from "../../../Utils/ArrayTool";
import EnemyShopItem from "./EnemyShopItem";
import LuckySpinShopListItem from "./LuckySpinShopListItem";
import MaterialShopListItem from "./MaterialShopListItem";
import MineAndRaceShopListItem from "./MineAndRaceShopListItem";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/Mission/MaterialShopNewListItem')
export default class MaterialShopNewListItem extends BaseComp {
    @property(cc.Prefab)
    ItemListItemPrefab: cc.Prefab = null;

    @property(cc.Prefab)
    ShopListItem: cc.Prefab = null

    @property(cc.Prefab)
    EnemyShopItem: cc.Prefab = null

    @property(cc.Prefab)
    LuckySpinShopItem: cc.Prefab = null

    @property([cc.Node])
    items: cc.Node[] = [];

    @property([cc.Node])
    bgs: cc.Node[] = [];

    init(index: number[], str: string = "item", shopType: string = "") {
        if (str == "item") {
            for (let i = 0; i < 3; i++) {
                this.items[i].removeAllChildren();
                if (index[i] < 12) {
                    const node = cc.instantiate(this.ItemListItemPrefab);
                    node.getComponent(MaterialShopListItem).init(index[i]);
                    node.setPosition(cc.v2(0, 0));
                    this.items[i].addChild(node);
                    this.bgs[i].active = true;
                } else {
                    this.bgs[i].active = false;
                }
            }
        } else if (str == "shop") {
            let _shopType = MineAndRaceShopManager.s_instance.getShopType()
            if (shopType == _shopType.Race) {
                for (let i = 0; i < 3; i++) {
                    this.items[i].removeAllChildren();
                    const raceTbl = MineAndRaceShopManager.s_instance.getRaceTbl()[index[i]];
                    if (raceTbl) {
                        const node = cc.instantiate(this.ShopListItem);
                        node.getComponent(MineAndRaceShopListItem).init(index[i], shopType);
                        node.setPosition(cc.v2(0, 0));
                        this.items[i].addChild(node);
                        this.bgs[i].active = true;
                    } else {
                        this.bgs[i].active = false;
                    }
                }
            } else if (shopType == _shopType.Mine) {
                for (let i = 0; i < 3; i++) {
                    this.items[i].removeAllChildren();
                    const Minetbl = MineAndRaceShopManager.s_instance.getMineTbl()[index[i]];
                    if (Minetbl) {
                        const node = cc.instantiate(this.ShopListItem);
                        node.getComponent(MineAndRaceShopListItem).init(index[i], shopType);
                        node.setPosition(cc.v2(0, 0));
                        this.items[i].addChild(node);
                        this.bgs[i].active = true;
                    } else {
                        this.bgs[i].active = false;
                    }
                }
            } else if (shopType == _shopType.Arena) {
                for (let i = 0; i < 3; i++) {
                    this.items[i].removeAllChildren();
                    const ArenaTbl = MineAndRaceShopManager.s_instance.getArenaTbl()[index[i]];
                    if (ArenaTbl) {
                        if (ArenaTbl.RewardId == 30033 && KnapsackManager.s_instance.getGoodsById(30033) > 0) {
                            this.bgs[i].active = false;
                            continue;
                        }
                        const node = cc.instantiate(this.ShopListItem);
                        node.getComponent(MineAndRaceShopListItem).init(index[i], shopType);
                        node.setPosition(cc.v2(0, 0));
                        this.items[i].addChild(node);
                        this.bgs[i].active = true;
                    } else {
                        this.bgs[i].active = false;
                    }
                }
            } else if (shopType == _shopType.PeakArena) {
                for (let i = 0; i < 3; i++) {
                    this.items[i].removeAllChildren();
                    const ArenaTbl = MineAndRaceShopManager.s_instance.getPeakArenaTbl()[index[i]];
                    if (ArenaTbl) {
                        const node = cc.instantiate(this.ShopListItem);
                        node.getComponent(MineAndRaceShopListItem).init(index[i], shopType);
                        node.setPosition(cc.v2(0, 0));
                        this.items[i].addChild(node);
                        this.bgs[i].active = true;
                    } else {
                        this.bgs[i].active = false;
                    }
                }
            }
        } else if (str == "enemy") {
            const ShopTbls = EnemyManager.s_instance.getShopTbls();
            for (let i = 0; i < 3; i++) {
                this.items[i].removeAllChildren();
                const shopTbl = ShopTbls[index[i]];
                if (shopTbl) {
                    const node = cc.instantiate(this.EnemyShopItem);
                    node.getComponent(EnemyShopItem).init(index[i]);
                    node.setPosition(cc.v2(0, 0));
                    this.items[i].addChild(node);
                    this.bgs[i].active = true;
                } else {
                    this.bgs[i].active = false;
                }
            }
        } else if (str == "LuckySpin") {
            const ShopTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllLuckySpinshopTbl());
            for (let i = 0; i < 3; i++) {
                this.items[i].removeAllChildren();
                const shopTbl = ShopTbls[index[i]];
                if (shopTbl) {
                    const node = cc.instantiate(this.LuckySpinShopItem);
                    node.getComponent(LuckySpinShopListItem).init(index[i], shopTbl);
                    node.setPosition(cc.v2(0, 0));
                    this.items[i].addChild(node);
                    this.bgs[i].active = true;
                } else {
                    this.bgs[i].active = false;
                }
            }
        }
    }

}
