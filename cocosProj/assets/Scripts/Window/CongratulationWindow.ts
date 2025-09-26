import KnapsackListItem, { ManorItem } from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import GameDef from "../../Scripts/Config/GameDef";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import { Item } from "../../Scripts/Entity/Item";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import GetRewardHelper from "../../Scripts/Helper/GetRewardHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import KnapsackListHeroItem from "../Components/UI/Knapsack/KnapsackListHeroItem";
import CardPoolManager from "../DataManager/CardPoolManager";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/CongratulationWindow")
export default class CongratulationWindow extends BaseWindow {

    @property(cc.Prefab)
    ItemPrefab: cc.Prefab = null;
    @property(cc.Prefab)
    ItemPrefab2: cc.Prefab = null;

    @property(cc.Node)
    contentNode: cc.Node = null;

    @property(cc.Node)
    videoBtn: cc.Node = null;

    @property(cc.Label)
    videoBtnLabel: cc.Label = null;

    @property(cc.Node)
    normalBtn: cc.Node = null;

    @property(cc.ScrollView)
    MainScrollView: cc.ScrollView = null;

    @property(cc.Label)
    titleLabel: cc.Label = null;

    private data: CongratulationData;

    @property(cc.ParticleSystem) ps1: cc.ParticleSystem = null
    @property(cc.ParticleSystem) ps2: cc.ParticleSystem = null

    onShown(args?: [CongratulationData]) {
        this.data = args[0];

        this.ps1.playOnLoad = true
        this.ps2.playOnLoad = true
        if (!this.data.hero) {
            this.MainScrollView.node.width = 780
            this.MainScrollView.content.width = 780
            this.MainScrollView.node.children[0].width = 780
            this.MainScrollView.content.getComponent(cc.Layout).spacingX = 20
            this.MainScrollView.content.getComponent(cc.Layout).spacingY = 20
        }
        else {
            this.MainScrollView.node.width = 900
            this.MainScrollView.content.width = 900
            this.MainScrollView.node.children[0].width = 900
            this.MainScrollView.content.getComponent(cc.Layout).spacingX = 0
            this.MainScrollView.content.getComponent(cc.Layout).spacingY = 0
        }
        // id等于0时为金币，等于1时为钻石

        SoundTool.playEffect(GameDef.SoundReward);
        if (this.data.titleLabel) this.titleLabel.string = this.data.titleLabel;

        this.videoBtn.active = false;//屏蔽全部视频广告按钮

        if (!this.data.videoCb) {
            this.videoBtn.active = false;
            this.normalBtn.x = 0;
        }
        if (this.data.videoBtnLblStr) this.videoBtnLabel.string = this.data.videoBtnLblStr;
        if (!this.data.skipCombine && this.data.reward) this.data.reward = Item.combineItem(this.data.reward);
        if (this.data.reward) {
            const totalLength = this.data.reward.length + (this.data.manorReward ? this.data.manorReward.length : 0)
            if (totalLength < 4) {
                const layout = this.contentNode.getComponent(cc.Layout);
                layout.type = cc.Layout.Type.HORIZONTAL;
            }
            if (totalLength > 12) {
                this.MainScrollView.enabled = true;
                this.contentNode.anchorY = 1;
            }
        }
        this.data.reward?.forEach((data) => {
            const item = cc.instantiate(this.ItemPrefab);
            item.getComponent(KnapsackListItem).init(data.id, data.count);
            this.contentNode.addChild(item);
        })
        this.data.manorReward?.forEach(data => {
            const item = cc.instantiate(this.ItemPrefab);
            item.getComponent(KnapsackListItem).initManor(data);
            this.contentNode.addChild(item);
        })

        if (this.data.hero) {
            this.MainScrollView.enabled = true;
            this.contentNode.anchorY = 1;
            CardPoolManager.s_instance.getCurrentDrawCardData().forEach(data => {
                const item = cc.instantiate(this.ItemPrefab2);
                item.getComponent(KnapsackListHeroItem).init(data);
                this.contentNode.addChild(item);
            })
        }
        if (!this.data.skipObtain && !this.data.hero) {
            if (GameDef.SystemInclude.serverSettlement) {
            } else {
                GetRewardHelper.getItemRewardByList(this.data.reward);
            }
        }
    }

    onHide() {

    }

    private obtained = false;

    @CLICKLOCK(1)
    onNormalBtnClicked() {
        if (this.obtained) return;
        this.obtained = true;
        if (this.data.normalCb) {
            this.data.normalCb();
        }
        WindowHelper.s_instance.closeWnd(WindowName.Congratulation);
    }

    @CLICKLOCK(1)
    onVideoBtnClicked() {
        if (this.obtained) return;
        this.obtained = true;
        if (this.data.videoCb) {
            this.data.videoCb(() => { });
        }
        WindowHelper.s_instance.closeWnd(WindowName.Congratulation);
    }

}

export class RewardData {
    constructor(
        public id: number,
        public count: number
    ) { }
}

export type CongratulationData = {
    reward: Item[], // 奖励
    manorReward?: ManorItem[], // 庄园奖励
    normalCb?: Function, // 普通按钮回调
    videoCb?: Function, // 视频按钮回调
    videoBtnLblStr?: string, // 视频按钮文字
    skipObtain?: boolean, // 是否跳过获取奖励
    titleLabel?: string, // 标题
    skipCombine?: boolean, // 是否跳过合并奖励
    hero?: boolean//员工
}
