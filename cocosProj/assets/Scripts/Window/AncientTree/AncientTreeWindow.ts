import EventName from "../../../Scripts/Config/EventName";
import GameDef from "../../../Scripts/Config/GameDef";
import AncientTreeManager from "../../../Scripts/DataManager/AncientTree/AncientTreeManager";
import { message } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import RuleTextHelper from "../../../Scripts/Helper/RuleTextHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import { AncientTreeLevelTbl } from "../../../Scripts/tblDataManager/AncientTreeLevelTbl";
import Loader from "../../../Scripts/Utils/Loader";
import ProbabilityTool from "../../../Scripts/Utils/ProbabilityTool";
import AncientTreeStarReward from "./AncientStarReward";
import { AncientTreeStarRewardItemData, ActivityObtainState } from "./AncientStarRewardItem";
import AncientTreeBubble from "./AncientTreeBubble";

const { ccclass, property } = cc._decorator;

@ccclass
export default class AncientTreeWindow extends BaseWindow {

    @property(cc.Sprite) treeSp: cc.Sprite = null;
    @property(cc.Label) levelLabel: cc.Label = null;
    @property(cc.Label) levelNameLabel: cc.Label = null;
    // @property(cc.Node) requireContainer: cc.Node = null;
    @property(cc.Prefab) itemPrefab: cc.Prefab = null;
    @property(cc.Node) levelUpNode: cc.Node = null;
    @property(cc.Node) activityContainer: cc.Node = null;
    @property(cc.Prefab) activityPrefab: cc.Prefab = null;
    @property(cc.Node) afkRewardContainer: cc.Node = null;
    @property(cc.Prefab) afkRewardBubblePrefab: cc.Prefab = null;
    @property(cc.Animation) waterAnimation: cc.Animation = null;
    @property(cc.Node) redTip: cc.Node = null;
    @property(cc.Label) remainLabel: cc.Label = null;
    @property(cc.Node) waterRedDot: cc.Node = null;

    private bubbleMap: Map<string, cc.Node> = new Map();

    onShown(args?: any[]) {
        const activityNode = cc.instantiate(this.activityPrefab);
        this.activityContainer.addChild(activityNode);
        this.refreshLevel(false);
        this.refreshAfkReward();
        this.checkRedDot();
        this.refreshWatering();
    }

    onHide() {

    }
    @message([EventName.AncientTreeLevelUp, EventName.AncientTreeRewardObatined])
    checkRedDot() {
        this.redTip.active = AncientTreeManager.s_instance.canUpgrade();
    }

    @message(EventName.AncientTreeLevelUp)
    refreshLevel(showWatering = true) {
        this.levelUpNode.active = !AncientTreeManager.s_instance.isMaxLevel();
        const levelTbl = AncientTreeManager.s_instance.getCurrentLevelTbl();
        const periodTbl = AncientTreeManager.s_instance.getCurrentPeriodTbl();
        Loader.loadAncientTreeImgWithPromise(periodTbl.img).then(img => {
            this.treeSp.spriteFrame = img;
        });
        this.levelLabel.string = LanguageTool.paramAppend("gkey_5817", [levelTbl.rank.toString(),levelTbl.star.toString()]);
        this.levelNameLabel.string = periodTbl.name;
        // this.refreshUpgradeRequire(levelTbl);
        this.refreshReward();
        if (showWatering) {
            this.waterAnimation.play();
        }
    }

    @message(EventName.AncientTreeRefreshWatering)
    refreshWatering() {
        const hasWater = AncientTreeManager.s_instance.getTodayhasWatering();
        this.remainLabel.string = LanguageTool.paramAppend(MultilingualAllCode.AncientTreeWindow.text1, [`${GameDef.AncientTreeDailyWaterLimit - hasWater}`]);
        this.waterRedDot.active = GameDef.AncientTreeDailyWaterLimit - hasWater > 0;
    }

    // private refreshUpgradeRequire(levelTbl: AncientTreeLevelTbl) {
    //     this.requireContainer.removeAllChildren();
    //     const items = ItemDataHelper.formatItemsFromList(levelTbl.require);
    //     if (levelTbl.dewRequire > 0) {
    //         items.push({ id: GameDef.DewId, count: levelTbl.dewRequire });
    //     }
    //     items.forEach(item => {
    //         const node = cc.instantiate(this.itemPrefab);
    //         this.requireContainer.addChild(node);
    //         node.getComponent(KnapsackListItem).init(item.id, item.count);
    //     })
    // }

    @message(EventName.AncientTreeRewardObatined)
    refreshReward() {
        const activityNode = this.activityContainer.children[0];
        if (activityNode) {
            const levelTbls = AncientTreeManager.s_instance.getCurrentRankLevelTbls();
            const currentTbl = AncientTreeManager.s_instance.getCurrentLevelTbl();
            const hasGet = AncientTreeManager.s_instance.getRewardObtainProgress();
            const datas: AncientTreeStarRewardItemData[] = levelTbls.map((tbl, index) => {
                const state: ActivityObtainState = (() => {
                    if (hasGet.indexOf(tbl.star) >= 0) return ActivityObtainState.hasObtain;
                    if (currentTbl.star >= tbl.star) return ActivityObtainState.canObtain;
                    return ActivityObtainState.canNotObtain;
                })();
                return {
                    tbl: tbl,
                    point: tbl.star,
                    obtainState: state,
                    cb: (tbl: AncientTreeLevelTbl) => {
                        AncientTreeManager.s_instance.obtainReward(tbl);
                    }
                };
            })
            activityNode.getComponent(AncientTreeStarReward).setData(datas, currentTbl.star, levelTbls[levelTbls.length - 1].star);
        }
    }

    @message(EventName.AncientTreeRefreshAfkReward)
    refreshAfkReward() {
        const datas = AncientTreeManager.s_instance.getAfkRewards();
        Object.keys(datas).forEach(key => {
            if (!this.bubbleMap.get(key)) {
                const node = cc.instantiate(this.afkRewardBubblePrefab);
                this.bubbleMap.set(key, node);
                this.afkRewardContainer.addChild(node);
                node.getComponent(AncientTreeBubble).init(key);
                const data = datas[key]
                node.x = data.position[0] * 3;
                node.y = data.position[1] * 2.5;
                const distance = ProbabilityTool.getRandomInt(28, 30);
                const time = ProbabilityTool.getRandomInt(16, 18);
                cc.tween(node)
                    .repeatForever(cc.tween(node)
                        .by(time / 10, { y: distance }, { easing: "sineInOut" })
                        .by(time / 10, { y: -distance }, { easing: "sineInOut" }))
                    .start();
            }
        })
        this.bubbleMap.forEach((node, key) => {
            if (!datas[key]) {
                this.bubbleMap.delete(key);
            }
        })
    }

    // @CLICKLOCK(0.2, false)
    // levelUp() {
    //     AncientTreeManager.s_instance.starUp();
    // }

    openRuleWindow() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["AncientTree"]);
    }

    onClickLevelUp() {
        WindowHelper.s_instance.openWnd("AncientTreeUpgradeConfirmWindow");
    }

    onClickWatering() {
        WindowHelper.s_instance.openWnd("AncientTreeWaterConfirmWindow");
    }

}
