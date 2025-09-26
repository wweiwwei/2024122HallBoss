import Chest from "../../Scripts/Components/UI/TreasureChest/Chest";
import ChestRewardFinal from "../../Scripts/Components/UI/TreasureChest/ChestRewardFinal";
import GameDef from "../../Scripts/Config/GameDef";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/ChestGetRewardWindow")
export default class ChestGetRewardWindow extends BaseWindow {

    @property(cc.Node)
    ChestContainer: cc.Node = null;

    @property(cc.Prefab)
    ChestPrefab: cc.Prefab = null;

    @property(cc.Prefab)
    RewardPrefab: cc.Prefab = null;

    @property(cc.Label)
    RewardCountLabel: cc.Label = null;

    @property(cc.Node)
    RewardContainer: cc.Node = null;

    @property(cc.Prefab)
    ChestRewardFinalPrefab: cc.Prefab = null;

    @property(cc.Node)
    FinalRewardContainer: cc.Node = null;

    @property(cc.Node)
    GetRewardBtn: cc.Node = null;

    private rewardList: { id: number, count: number }[];
    private chestId: number;
    private canClick = true;

    private chest: Chest;
    private drawIndex = 0;
    private currentRewardNode: cc.Node;

    private haveShowed = false;
    private flagClose = false;
    onShown(args?: any[]) {
        // 该窗口不再处理奖励发放
        this.rewardList = args[0];
        this.chestId = args[1];
        this.initChest();
        this.showReward();
        this.scheduleOnce(() => this.flagClose = true, 0.3)
    }

    onHide() {

    }

    initChest() {
        const node = cc.instantiate(this.ChestPrefab);
        this.chest = node.getComponent(Chest);
        this.chest.init(this.chestId);
        this.ChestContainer.addChild(node);
        this.RewardCountLabel.string = this.rewardList.length.toString();
    }

    onClick() {
        if (!this.canClick) return;
        if (this.currentRewardNode) {
            this.currentRewardNode.destroy();
            this.currentRewardNode = null;
        }
        this.showReward();
    }

    showReward() {
        if (!this.haveShowed) {
            this.haveShowed = true;
            cc.tween(this.ChestContainer)
                .by(GameDef.chestRewardAnim.EndDuration,
                    { y: GameDef.chestRewardAnim.EndY },
                    { easing: GameDef.chestRewardAnim.EndEasingType })
                .call(() => {
                    const interval = 0.2;
                    this.scheduleOnce(() => {
                        this.GetRewardBtn.active = true;
                        this.GetRewardBtn.scale = 0;
                        cc.tween(this.GetRewardBtn)
                            .to(0.12, { scale: 1.1 }, { easing: 'sineInOut' })
                            .to(0.16, { scale: 1 }, { easing: 'sineInOut' })
                            .start();
                    }, this.rewardList.length * interval)
                    this.rewardList.forEach((item, index) => {
                        this.scheduleOnce(() => {
                            const node = cc.instantiate(this.ChestRewardFinalPrefab);
                            node.getComponent(ChestRewardFinal).init(item);
                            this.FinalRewardContainer.addChild(node);
                            node.scale = 0;
                            cc.tween(node)
                                .to(0.12, { scale: 1.1 }, { easing: 'sineInOut' })
                                .to(0.16, { scale: 1 }, { easing: 'sineInOut' })
                                .start();
                        }, index * interval);
                    })
                }).start()
            cc.tween(this.RewardCountLabel.node.parent).by(GameDef.chestRewardAnim.EndDuration,
                { y: GameDef.chestRewardAnim.EndY },
                { easing: GameDef.chestRewardAnim.EndEasingType })
                .start();
        }
    }

    onGetRewardClick() {
        WindowHelper.s_instance.closeWnd(WindowName.ChestGetReward);
    }
    onCloseClick() {
        if (this.flagClose) {
            this.onGetRewardClick()
        }
    }
}
