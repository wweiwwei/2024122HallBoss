import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import { AncientTreeLevelTbl } from "../../../Scripts/tblDataManager/AncientTreeLevelTbl";
import Loader from "../../../Scripts/Utils/Loader";
import numToString from "../../../Scripts/Utils/numToString";

const { ccclass, property } = cc._decorator;

@ccclass
export default class AncientTreeStarRewardItem extends BaseComp {

    @property(cc.Node)
    rewardItem: cc.Node = null;

    @property(cc.Label)
    activityPointLabel: cc.Label = null;

    @property(cc.Node)
    completeNode: cc.Node = null;

    @property([cc.Node])
    canObtainEffect: cc.Node[] = [];

    @property(cc.SpriteFrame)
    chestImg: cc.SpriteFrame = null;

    private _data: AncientTreeStarRewardItemData;

    setData(data: AncientTreeStarRewardItemData) {
        this._data = data;
        const fixReward = ItemDataHelper.formatItemsFromList(data.tbl.reward);
        const selectableReward = ItemDataHelper.formatItemsFromList(data.tbl.selectableReward);
        if (fixReward.length === 0 && selectableReward.length === 0) {
            this.node.active = false;
            return;
        } else {
            this.node.active = true;
            const rewardItemContainer = this.rewardItem.parent;
            rewardItemContainer.removeAllChildren();
            const Items = rewardItemContainer.children;
            if (fixReward.length > 0) {
                fixReward.forEach((itemData, index) => {
                    const item = cc.instantiate(this.rewardItem);
                    rewardItemContainer.addChild(item);
                    const comp = item.addComponent(rewardItem);
                    Loader.loadCommonImgWithPromise(itemData.id).then(img => {
                        comp.setItem(img, itemData.count);
                    })
                })
            } else if (selectableReward.length > 0) {
                const item = cc.instantiate(this.rewardItem);
                rewardItemContainer.addChild(item);
                const comp = item.addComponent(rewardItem);
                comp.setItem(this.chestImg, selectableReward.length);
            }
            this.activityPointLabel.string = data.point.toString();
            const rewardCount = Items.length;
            this.canObtainEffect.forEach(node => node.active = false);
            this.canObtainEffect[rewardCount - 1].active = data.obtainState === ActivityObtainState.canObtain;
            this.completeNode.active = data.obtainState === ActivityObtainState.hasObtain;

        }

    }

    @CLICKLOCK(0.2, false)
    handleClick() {
        if (this._data.cb) this._data.cb(this._data.tbl);
    }

}


class rewardItem extends cc.Component {
    setItem(img: cc.SpriteFrame, count: number) {
        const iconSp = this.node.children[0].getComponent(cc.Sprite);
        const countLabel = this.node.children[1].getComponent(cc.Label);
        iconSp.spriteFrame = img;
        countLabel.string = numToString.s_instance.getNumString(count);
        iconSp.node.scale = 50 / img.getRect().height;
    }
}

export enum ActivityObtainState {
    canObtain,
    hasObtain,
    canNotObtain,
}

export type AncientTreeStarRewardItemData = {
    tbl: AncientTreeLevelTbl,
    // items: ItemData[],
    point: number,
    obtainState: ActivityObtainState,
    cb: (tbl: AncientTreeLevelTbl) => void,
}