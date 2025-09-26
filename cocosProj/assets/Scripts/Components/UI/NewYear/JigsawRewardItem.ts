
import EventName from "../../../Config/EventName";
import NewYearManager from "../../../DataManager/NewYearManager";
import { CLICKLOCK, message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import { NewYearjigsawTbl } from "../../../tblDataManager/NewYearjigsawTbl";
import KnapsackListItem from "../Knapsack/KnapsackListItem";

const { ccclass, property } = cc._decorator;


@ccclass
export default class JigsawRewardItem extends BaseComp {
    @property(cc.Prefab)
    KnapsackListItem: cc.Prefab = null;

    @property(cc.Button)
    rewardBtn: cc.Button = null;

    @property(cc.Label)
    text: cc.Label = null;

    @property(cc.Node)
    icon: cc.Node = null;

    private index: number = 0;
    private info: NewYearjigsawTbl

    init(index: number) {
        this.index = index;
        this.info = NewYearManager.s_instance.getJigsawTbByIndex(this.index);
        this.updateReward();
        this.updateInfo();
    }

    updateReward() {
        this.icon.removeAllChildren();
        const item = cc.instantiate(this.KnapsackListItem);
        item.getComponent(KnapsackListItem).init(this.info.RewardCount[0], this.info.RewardCount[1]);
        item.scale = 0.6;
        this.icon.addChild(item);
    }

    @message([EventName.getJigsawReward, EventName.openPngUnlock])
    updateInfo() {
        let info = this.info;

        this.text.node.color = cc.Color.WHITE;
        this.text.string = info.Achieve.toString();

        this.rewardBtn.node.active = false;

        let pngUnlockSum = NewYearManager.s_instance.getPngUnlockSum();
        if (pngUnlockSum >= info.Achieve) {
            if (!NewYearManager.s_instance.checkJigsawRewardList(this.index)) {
                this.rewardBtn.node.active = true;
                this.icon.children[0].getComponent(KnapsackListItem).init(this.info.RewardCount[0], this.info.RewardCount[1], true, false, true);
            }
        } else {
            this.text.node.color = cc.Color.RED;
        }
    }

    @CLICKLOCK(0.2)
    onGetRewardClick() {
        if (NewYearManager.s_instance.checkJigsawRewardList(this.index)) {
            this.rewardBtn.node.active = false;
            return;
        }
        NewYearManager.s_instance.getJigsawReward(this.index);

        let awardArr = [];
        awardArr.push({ id: this.info.RewardCount[0], count: this.info.RewardCount[1] });
        WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: awardArr }]);

        this.icon.children[0].getComponent(KnapsackListItem).init(this.info.RewardCount[0], this.info.RewardCount[1], true, false, false);

        this.rewardBtn.node.active = false;
    }
}
