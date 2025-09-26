import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../../Scripts/Config/EventName";
import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import { CLICKLOCK, message } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import RecruitActivityHelper, { RecruitActivityRewardState } from "../../../Scripts/Helper/Activitys/RecruitActivityHelper";
import { RecruitActivityRewardTbl } from "../../../Scripts/tblDataManager/RecruitActivityRewardTbl";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RecruitActivityRewardItem extends BaseComp {

    // @property(cc.Node)
    // rewardItem: cc.Node = null;

    @property(cc.Node)
    rewardItemContainer: cc.Node = null;

    @property(cc.Prefab)
    rewardItemPrefab: cc.Prefab = null;

    @property(cc.Label)
    activityPointLabel: cc.Label = null;

    @property(cc.Node)
    completeNode: cc.Node = null;

    @property([cc.Node])
    canObtainEffect: cc.Node[] = [];

    @property(cc.SpriteFrame)
    chestImg: cc.SpriteFrame = null;

    private tbl: {
        id: number;
        Reward: number[];
        Count: number;
    };

    setData(tbl: {
        id: number;
        Reward: number[];
        Count: number;
    }) {
        this.tbl = tbl;
        const fixReward = ItemDataHelper.formatItemsFromList(tbl.Reward);
        if (fixReward.length > 0) {
            fixReward.forEach((itemData, index) => {
                const item = cc.instantiate(this.rewardItemPrefab);
                this.rewardItemContainer.addChild(item);
                item.getComponent(KnapsackListItem).init(itemData.id, itemData.count);
                item.scale = 0.4;
            })
        }
        this.activityPointLabel.string = tbl.Count.toString();
        this.refresh();
    }

    @CLICKLOCK(0.2, false)
    handleClick() {
        RecruitActivityHelper.s_instance.obtainReward(this.tbl.id);
    }

    @message(EventName.refreshRecruitReward)
    refresh() {
        const isShow = RecruitActivityHelper.s_instance.isShowActivity()
        if (!isShow) return;
        const rewardCount = this.rewardItemContainer.children.length;
        this.canObtainEffect.forEach(node => node.active = false);
        const state = RecruitActivityHelper.s_instance.getRewardState(this.tbl.id);
        this.canObtainEffect[rewardCount - 1].active = state === RecruitActivityRewardState.CAN_GET;
        this.completeNode.active = state === RecruitActivityRewardState.HAS_GET;
        this.rewardItemContainer.children.forEach(item => {
            item.getComponent(cc.Button).enabled = state !== RecruitActivityRewardState.CAN_GET;
        })
    }

}

// class rewardItem extends cc.Component {
//     setItem(img: cc.SpriteFrame, count: number) {
//         const iconSp = this.node.children[0].getComponent(cc.Sprite);
//         const countLabel = this.node.children[1].getComponent(cc.Label);
//         iconSp.spriteFrame = img;
//         countLabel.string = numToString.s_instance.getNumString(count);
//         iconSp.node.scale = 50 / img.getRect().height;
//     }
// }