import EventName from "../../Config/EventName";
import CumulativeRechargeManager from "../../DataManager/CumulativeRechargeManager";
import { Item } from "../../Entity/Item";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";

const { ccclass, property } = cc._decorator;

@ccclass
export default class SmallTreasuryItem extends BaseComp {

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;
    @property(cc.Label)
    countLabel: cc.Label = null;
    @property(cc.Node)
    hasGetNode: cc.Node = null;

    private id: number = 0;
    init(id: number) {
        this.id = id;
        const reward = CumulativeRechargeManager.s_instance.getTreasuryReward(id);
        const name = Item.getName(reward[0].id, reward[0].count)
        this.countLabel.string = name + "x" + numToString.s_instance.getNumString(reward[0].count);
        Loader.loadCommonById(reward[0].id, (spriteFrame) => {
            this.iconSp.spriteFrame = spriteFrame;
        })
        this.refreshHasGet();
    }

    @message(EventName.refreshSmallTreasury)
    refreshHasGet() {
        const hasGet = CumulativeRechargeManager.s_instance.hasGetTreasury(this.id);
        this.hasGetNode.active = hasGet;
    }
}
