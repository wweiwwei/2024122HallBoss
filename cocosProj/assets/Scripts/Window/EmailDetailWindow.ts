import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EmailManager from "../../Scripts/DataManager/EmailManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/EmailWindow")
export default class EmailWindow extends BaseWindow {

    @property(cc.Prefab)
    rewardItemPrefab: cc.Prefab = null;

    @property(cc.Node)
    rewardContainer: cc.Node = null;

    @property(cc.Label)
    titleLabel: cc.Label = null;

    @property(cc.Label)
    descLabel: cc.Label = null;

    @property(cc.Node)
    waitingNode: cc.Node;

    private id: number;

    onShown(args?: any[]) {
        this.id = args[0];
        const data = EmailManager.s_instance.getEmail().filter(e => e.id === this.id)[0];
        if (!data) {
            WindowHelper.s_instance.closeWnd(WindowName.EmailDetail);
            return;
        }
        const rewardList = EmailManager.s_instance.getRewardList(data);
        rewardList.forEach(reward => {
            if (GameDataManager.s_instance.getConfigPool().getChargeTblById(reward.id)) {
                // 现金道具不展示图标
                return;
            }
            const node = cc.instantiate(this.rewardItemPrefab);
            node.getComponent(KnapsackListItem).init(reward.id, reward.count);
            this.rewardContainer.addChild(node);
        })
        this.titleLabel.string = data.title;
        this.descLabel.string = data.desc;
    }

    @CLICKLOCK(0.2)
    onGetRewardClicked() {
        this.waitingNode.active = true;
        EmailManager.s_instance.obtainEmailReward(this.id).then(() => {
            WindowHelper.s_instance.closeWnd(WindowName.EmailDetail);
        }).catch(() => {
            WindowHelper.s_instance.closeWnd(WindowName.EmailDetail);
        });
    }

    onHide() {

    }



}
