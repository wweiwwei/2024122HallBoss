import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import ManorManager from "../../Scripts/DataManager/ManorManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { Item } from "../../Scripts/Entity/Item";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseComp from "../../Scripts/Framework/UI/BaseComp";
import GetRewardHelper from "../../Scripts/Helper/GetRewardHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import Loader from "../../Scripts/Utils/Loader";
import NodeHelper from "../../Scripts/Utils/NodeHelper";
import numToString from "../../Scripts/Utils/numToString";


// 数据基类
interface BaseShopItemData {
    /** 价格 */
    cost: Item
    /** 物品 */
    reward: Item
    /** 每日购买限制，如果是-1则为无限制，将不显示剩余次数 */
    limit: number
    /** 剩余购买次数 */
    remain(): number
    /** 购买 */
    buy(): Promise<void>
    /** 解锁等级 */
    unlockLevel: number
}

/** 庄园商店 */
class ManorShopItemData implements BaseShopItemData {
    private id: number
    constructor(id: number) {
        this.id = id
        const tbl = GTable.getManorShopTblById(id)
        this.cost = Item.fromItemArray(tbl.price)[0]
        this.reward = Item.fromItemArray(tbl.item)[0]
        this.unlockLevel = tbl.lvCondition
        this.limit = tbl.limit
    }
    limit: number;
    cost: Item;
    reward: Item;
    remain(): number { return ManorManager.s_instance.getShopItemRemain(this.id) }
    buy(): Promise<void> { return ManorManager.s_instance.shopBuy(this.id, this.limit !== -1 ? this.remain() : -1) }
    unlockLevel: number;
}

const { ccclass, property } = cc._decorator;


@ccclass
export default class ManorShopListItem extends BaseComp {
    @property(cc.Label) priceLabel: cc.Label = null;
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Node) lockNode: cc.Node = null;
    @property(cc.Prefab) itemPrefab: cc.Prefab = null;
    @property(cc.Node) itemContainer: cc.Node = null;
    @property(cc.Node) forbidenNode: cc.Node = null
    @property(cc.Label) remainCount: cc.Label = null
    @property(cc.Node) buyBtn: cc.Node = null
    @property(cc.Node) priceNode: cc.Node = null
    @property(cc.Node) remainNode: cc.Node = null
    @property(cc.Label) nameLabel: cc.Label = null
    @property(cc.Label) countLabel: cc.Label = null

    private data: BaseShopItemData // 使用子类实现多态，添加功能需要实现对应的BaseShopItemData类

    init(id: number, type: number) {
        // 根据具体条件实例化一个数据类
        switch (type) {
            case 0: this.data = new ManorShopItemData(id); break;
            case 1: this.data = new ManorShopItemData(id); break;
            default: throw `unvalid type ${type}`
        }
        const rewardItem = cc.instantiate(this.itemPrefab)
        const reward = this.data.reward
        rewardItem.getComponent(KnapsackListItem).init(reward.id, reward.count)
        rewardItem.getComponent(KnapsackListItem).hideBg();
        rewardItem.getComponent(KnapsackListItem).hideCount();
        rewardItem.getComponent(cc.Button).enabled = false
        this.nameLabel.string = GetRewardHelper.GetItemName(reward.id).toString()
        this.nameLabel.node.color = Item.getQualityColor(reward.id)
        this.countLabel.string = `x${reward.count}`
        rewardItem.parent = this.itemContainer
        const cost = this.data.cost
        Loader.loadCommonImgWithPromise(cost.id).then(img => {
            this.iconSp.spriteFrame = img
        })
        if (cost.id === 0) {
            this.priceLabel.string = numToString.s_instance.getNumString(cost.count)
        } else {
            this.priceLabel.string = cost.count.toString()
        }
        this.refresh()
    }

    refresh() {
        this.remainNode.active = this.data.limit !== -1
        this.remainCount.string = `${this.data.remain()}/${this.data.limit}`
        this.forbidenNode.active = this.data.remain() === 0
        const lv = PlayerManager.s_instance.getLevel()
        this.lockNode.active = lv < this.data.unlockLevel
        if (this.data.remain() === 0 || lv < this.data.unlockLevel) {
            NodeHelper.setNodeGray(this.buyBtn)
        } else {
            NodeHelper.setNodeNormal(this.buyBtn)
        }
    }

    @CLICKLOCK(0.2)
    buyItem() {
        const lv = PlayerManager.s_instance.getLevel()
        if (lv < this.data.unlockLevel) {
            const tbl = GIndex.mission.missionLvTblByLevel.get(this.data.unlockLevel)
            ToastHelper.showTip(`称号达到${tbl.LevelName}解锁`)
        } else if (this.data.remain() === 0) {
            ToastHelper.showTip("已售罄，明天再来吧")
        } else {
            if (this.data.cost.id === 0) {
                this.data.buy().then(res => this.refresh())
            } else {
                const name = Item.getName(this.data.cost.id)
                const rewardName = Item.getName(this.data.reward.id)
                WindowHelper.s_instance.openWnd("CommonConfirm", null, [
                    `是否使用${this.data.cost.count}${name}购买${this.data.reward.count}个${rewardName}`,
                    () => { this.data.buy().then(res => this.refresh()) },
                ])
            }
        }
    }

}
