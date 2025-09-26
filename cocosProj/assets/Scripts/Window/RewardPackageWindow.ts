import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import FormulaManager from "../../Scripts/DataManager/FormulaManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import VideoRewardHelper from "../../Scripts/Helper/VideoRewardHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { VideoRewardTbl } from "../../Scripts/tblDataManager/VideoRewardTbl";
import { RewardData } from "./CongratulationWindow";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/RewardPackage")
export default class RewardPackageWindow extends BaseWindow {

    @property(cc.Node)
    ItemContainer: cc.Node = null;

    @property(cc.Prefab)
    ItemPrefab: cc.Prefab = null;

    @property(cc.Node)
    GetBtn: cc.Node = null;

    @property(cc.Node)
    tip: cc.Node = null;

    private RewardId: number;
    private tbl: VideoRewardTbl;

    onShown(args?: any[]) {
        this.RewardId = args[0];
        const tbl = GameDataManager.s_instance.getConfigPool().getVideoRewardTblById(this.RewardId);
        if (tbl.Reward.length < 6) {
            const layout = this.ItemContainer.getComponent(cc.Layout);
            layout.type = cc.Layout.Type.HORIZONTAL;
        }
        this.tbl = tbl;
        for (let i = 0; i < tbl.Reward.length; i += 2) {
            const itemNode = cc.instantiate(this.ItemPrefab);
            if (tbl.Reward[i] === 0) {
                itemNode.getComponent(KnapsackListItem).init(tbl.Reward[i], tbl.Reward[i + 1] * FormulaManager.s_instance.getMostExpensivePrice(), false);
            } else {
                itemNode.getComponent(KnapsackListItem).init(tbl.Reward[i], tbl.Reward[i + 1], false);
            }
            this.ItemContainer.addChild(itemNode);
        }
        const data = VideoRewardHelper.s_instance.getVideoRewardDatas();
        this.GetBtn.getComponent(cc.Button).interactable = data.point >= tbl.Point;
        this.tip.active = this.tbl.Point < 500;
    }

    onHide() {

    }

    @CLICKLOCK(1)
    getRewardClicked() {
        const data = VideoRewardHelper.s_instance.getVideoRewardDatas();
        if (data.PointGet.indexOf(this.tbl.id) > -1) return;
        let rewardList: RewardData[] = [];
        for (let i = 0; i < this.tbl.Reward.length; i += 2) {
            if (this.tbl.Reward[i] === 0) {
                rewardList.push(new RewardData(this.tbl.Reward[i], this.tbl.Reward[i + 1] * FormulaManager.s_instance.getMostExpensivePrice()));
            } else {
                rewardList.push(new RewardData(this.tbl.Reward[i], this.tbl.Reward[i + 1]));
            }
        }
        VideoRewardHelper.s_instance.obtainVideoReward(this.tbl.id);
        WindowHelper.s_instance.closeWnd(WindowName.RewardPackage, () => {
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: rewardList }]);
        })
    }




}
