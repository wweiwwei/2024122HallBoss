import EventName from "../../../Scripts/Config/EventName";
import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import NewPlayerSevenDayManager from "../../../Scripts/DataManager/NewPlayerSevenDayManager";
import { CLICKLOCK, message } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import { NewPlayerSevenDayRewardTbl } from "../../../Scripts/tblDataManager/NewPlayerSevenDayRewardTbl";
import numToString from "../../../Scripts/Utils/numToString";
import { ActivityObtainState } from "../AncientTree/AncientStarRewardItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class NewPlayerSevenDayProgressItem extends BaseComp {


    @property(cc.Node)
    rewardItemContainer: cc.Node = null;

    @property(cc.Label)
    activityPointLabel: cc.Label = null;

    @property(cc.Node)
    completeNode: cc.Node = null;

    @property([cc.Node])
    canObtainEffect: cc.Node[] = [];

    @property(cc.SpriteFrame)
    chestImg: cc.SpriteFrame = null;

    @property(cc.Node)
    rewardItem: cc.Node = null;

    private tbl: NewPlayerSevenDayRewardTbl;

    setData(tbl: NewPlayerSevenDayRewardTbl) {
        this.tbl = tbl;
        const item = cc.instantiate(this.rewardItem);
        const rewardItemContainer = this.rewardItem.parent;
        rewardItemContainer.removeAllChildren();
        rewardItemContainer.addChild(item);
        const comp = item.addComponent(rewardItem);
        comp.setItem(this.chestImg, 1);
        this.activityPointLabel.string = tbl.PointRequire.toString();
        this.refresh();
    }

    @CLICKLOCK(0.2, false)
    handleClick() {
        const state = NewPlayerSevenDayManager.s_instance.getRewardState(this.tbl.id);
        if (state === ActivityObtainState.hasObtain) return;
        const items = ItemDataHelper.formatItemsFromList(this.tbl.Reward);
        WindowHelper.s_instance.openWnd("CommonRewardPreviewWindow", null, [
            {
                items: items,
                canGet: state === ActivityObtainState.canObtain,
                obtainCb: () => {
                    NewPlayerSevenDayManager.s_instance.obtainPointReward(this.tbl.id);
                },
            }
        ])
    }

    @message(EventName.refNewPlayerSevenDayMissionReward)
    refresh() {
        const rewardCount = 1;
        this.canObtainEffect.forEach(node => node.active = false);
        const state = NewPlayerSevenDayManager.s_instance.getRewardState(this.tbl.id);
        this.canObtainEffect[rewardCount - 1].active = state === ActivityObtainState.canObtain;
        this.completeNode.active = state === ActivityObtainState.hasObtain;
        // this.rewardItemContainer.children.forEach(item => {
        //     item.getComponent(cc.Button).enabled = state !== ActivityObtainState.canNotObtain;
        // })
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