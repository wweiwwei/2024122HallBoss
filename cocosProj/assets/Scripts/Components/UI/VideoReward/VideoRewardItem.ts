import { RewardData } from "../../../Window/CongratulationWindow";
import EventName from "../../../Config/EventName";
import FormulaManager from "../../../DataManager/FormulaManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import { message, CLICKLOCK } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import VideoRewardHelper from "../../../Helper/VideoRewardHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import { VideoRewardTbl } from "../../../tblDataManager/VideoRewardTbl";
import KnapsackListItem from "../Knapsack/KnapsackListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class VideoRewardItem extends BaseComp {

    @property(cc.Sprite)
    bgSp: cc.Sprite = null;

    @property(cc.SpriteFrame)
    bgImgs: cc.SpriteFrame[] = [];

    @property(cc.ProgressBar)
    videoProgress: cc.ProgressBar = null;

    @property(cc.Label)
    progressLabel: cc.Label = null;

    @property(cc.Node)
    ItemContainer: cc.Node = null;

    @property(cc.Prefab)
    ItemPrefab: cc.Prefab = null;

    @property(cc.Node)
    GetBtn: cc.Node = null;

    @property(cc.Node)
    unCompleteBtn: cc.Node = null;

    @property(cc.Node)
    completeNode: cc.Node = null;

    @property(cc.Label)
    descriptionLabel: cc.Label = null;

    private tbl: VideoRewardTbl;

    initVideoRewardItem(tblId: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getVideoRewardTblById(tblId);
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
        this.descriptionLabel.string = LanguageTool.paramAppend(MultilingualAllCode.VideoRewardItem.text1, [
            tbl.Video.toString()
        ]);
        this.refProgress();
    }

    @message(EventName.refVideoReward)
    refProgress() {
        if (!this.tbl) return;
        const data = VideoRewardHelper.s_instance.getVideoRewardDatas();
        this.completeNode.active = false;
        this.GetBtn.active = false;
        this.unCompleteBtn.active = false;
        this.progressLabel.string = data.video + "/" + this.tbl.Video;
        this.videoProgress.progress = data.video / this.tbl.Video;
        if (data.VideoGet.indexOf(this.tbl.id) > -1) {
            this.bgSp.spriteFrame = this.bgImgs[0];
            this.completeNode.active = true;
            return;
        }
        this.bgSp.spriteFrame = this.bgImgs[data.video >= this.tbl.Video ? 1 : 0];
        this.GetBtn.active = data.video >= this.tbl.Video;
        this.unCompleteBtn.active = data.video < this.tbl.Video;
    }

    @CLICKLOCK(1)
    getRewardClicked() {
        let rewardList: RewardData[] = [];
        for (let i = 0; i < this.tbl.Reward.length; i += 2) {
            if (this.tbl.Reward[i] === 0) {
                rewardList.push(new RewardData(this.tbl.Reward[i], this.tbl.Reward[i + 1] * FormulaManager.s_instance.getMostExpensivePrice()));
            } else {
                rewardList.push(new RewardData(this.tbl.Reward[i], this.tbl.Reward[i + 1]));
            }
        }
        VideoRewardHelper.s_instance.obtainVideoReward(this.tbl.id);
        this.refProgress();
        WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: rewardList }]);
    }

    unCompleteClicked() {
        ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_RewardVideo_1);
    }





}
