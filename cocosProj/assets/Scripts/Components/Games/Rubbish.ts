import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import PlatformConfig from "../../Config/PlatformConfig";
import FormulaManager from "../../DataManager/FormulaManager";
import KnapsackManager from "../../DataManager/KnapsackManager";
import MineManager, { MineMapRewardType } from "../../DataManager/MineManager";
import MissionManager, { MissionType } from "../../DataManager/MissionManager";
import PlayerManager from "../../DataManager/PlayerManager";
import PropertyManager from "../../DataManager/PropertyManager";
import StatisticsManager, { StaticsKey } from "../../DataManager/StatisticsManager";
import { message } from "../../Framework/Decorator";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseComp from "../../Framework/UI/BaseComp";
import ActivityHelper from "../../Helper/Activitys/ActivityHelper";
import BuffHelper from "../../Helper/BuffHelper";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import ArrayTool from "../../Utils/ArrayTool";
import ProbabilityTool from "../../Utils/ProbabilityTool";

const { ccclass, property } = cc._decorator;

@ccclass
export default class Rubbish extends BaseComp {

    @property(cc.Prefab) CleanPrefab: cc.Prefab = null;
    @property([cc.SpriteFrame]) RubbishImgs: cc.SpriteFrame[] = [];
    @property(cc.Node) touchField: cc.Node = null;
    @property(cc.Node) weakGuide: cc.Node = null;
    private canPick = true;

    initOnLoad() {
        const sp = this.node.getComponent(cc.Sprite);
        sp.spriteFrame = ArrayTool.getRandomElement(this.RubbishImgs);
    }

    onClick(e?) {
        const node = cc.instantiate(this.CleanPrefab);
        this.node.addChild(node);
        node.y = 40;
        cc.tween(this.node).to(0.6, { opacity: 0 }).call(() => {
            const tbl = BuffHelper.getRandomRubbishRewardTbl();
            const rewardBuff = BuffHelper.getRubbishRewardBuff(tbl.id);
            let count = ProbabilityTool.getRandomInt(tbl.Count[0] * rewardBuff, tbl.Count[1] * rewardBuff);
            const worldPos = this.node.convertToWorldSpaceAR(cc.v2());
            if (tbl.RewardType === MineMapRewardType.NULL) {

            } else if (tbl.RewardType === MineMapRewardType.COIN) {
                count = Math.round(FormulaManager.s_instance.getMostExpensivePrice() * count / 10000);
                PlayerManager.s_instance.addMoney(count);
                ToastHelper.showGoodsReward(0, count);
                ToastHelper.showObtainEffect(worldPos, 0, count);
            } else if (tbl.RewardType === MineMapRewardType.DIAMOND) {
                // if (GSDK && PlatformConfig.miniGameType === "meituan") {
                //     count = count * 10
                // }
                count = count * 10
                PlayerManager.s_instance.addDiamond(count);
                // PlayerManager.s_instance.addRubbishDiamond(count);
                PropertyManager.s_instance.change("rubbishDimaond", count);
                ToastHelper.showGoodsReward(1, count);
                ToastHelper.showObtainEffect(worldPos, 1, count);
            } else if (tbl.RewardType === MineMapRewardType.POWER) {
                MineManager.s_instance.addPower(count);
                ToastHelper.showGoodsReward(3, count, true);
            } else if (tbl.RewardType === MineMapRewardType.ITEM) {
                KnapsackManager.s_instance.addGoods(tbl.RewardId, count);
                if (tbl.RewardId == 30011) {
                    PropertyManager.s_instance.change("rubbishNail", count);
                }
                if (tbl.RewardId == 30012) {
                    PropertyManager.s_instance.change("rubbishHammer", count);
                }
                ToastHelper.showGoodsReward(tbl.RewardId, count);
                ToastHelper.showObtainEffect(worldPos, tbl.RewardId, count);
            } else if (tbl.RewardType === MineMapRewardType.MINE_ITEM) {
                MineManager.s_instance.addMineItem(tbl.RewardId, count);
                ToastHelper.showGoodsReward(tbl.RewardId, count, true);
            } else if (tbl.RewardType === MineMapRewardType.TROPHY) {
                PlayerManager.s_instance.addTrophy(count);
                ToastHelper.showGoodsReward(2, count);
                ToastHelper.showObtainEffect(worldPos, 2, count);
            } else if (tbl.RewardType === MineMapRewardType.VIDEO_COIN) {
                if (GSDK && PlatformConfig.miniGameType === "meituan") {
                    PropertyManager.s_instance.change("rubbishDimaond", count * 10)
                } else {
                    if (!WindowHelper.s_instance.isOpenWindow()) {
                        // WindowHelper.s_instance.openWnd("RubbishDiamond", null, [count]);
                    } else {
                        PlayerManager.s_instance.addDiamond(count);
                        PropertyManager.s_instance.change("rubbishDimaond", count);
                    }
                }
            }

            if (e) {
                // 活动道具
                let activity = ActivityHelper.s_instance.activityDailyGatherCount(7);
                if (activity) {
                    activity.forEach((m) => {
                        if (m.count > 0) {
                            KnapsackManager.s_instance.addGoods(m.id, m.count);
                            ActivityHelper.s_instance.saveActivityDailyGather(m.count, m.ActivityEnum);
                        }
                    })
                }
            }

            Dispatcher.dispatchEvent(EventName.RubbishCleaned);
            MissionManager.s_instance.updateMissionProgress(MissionType.CLEAN_RUBBISH, 0, 1);
            StatisticsManager.s_instance.addStatics(StaticsKey.RUBBISH, 1);
            this.node.destroy();
        }).start();
    }

    setIsPicking() {
        this.canPick = false;
        this.touchField.active = false;
        this.scheduleOnce(() => {
            this.onClick()
        }, GameDef.rubbish.pickTime)
    }

    isCanPick() {
        return this.canPick;
    }
    @message([EventName.RubbishWeakGuide])
    showWeakGuideTime(time: number) {
        this.weakGuide.active = true
        this.scheduleOnce(() => {
            this.weakGuide.active = false
        }, time || 3)
    }
}
