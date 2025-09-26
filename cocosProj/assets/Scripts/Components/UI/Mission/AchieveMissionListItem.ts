import EventName from "../../../Config/EventName";
import GameDataManager from "../../../DataManager/GameDataManager";
import { LvMissionData, LvMissionDataHelper, MissionState } from "../../../DataManager/MissionManager";
import MissionManualManager from "../../../DataManager/MissionManualManager";
import { message } from "../../../Framework/Decorator";
import numToString from "../../../Utils/numToString";
import WindowName from "../../../Window/WindowName";
import BaseMissionListItem from "./BaseMissionListItem";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/Mission/AchieveMissionListItem')
export default class AchieveMissionListItem extends BaseMissionListItem {

    @property(cc.Node)
    RewardNode2: cc.Node = null;

    init() {
        this.refMission();
    }

    @message(EventName.refAchevementMission)
    refMission() {
        const data = MissionManualManager.s_instance.getMissionManualData().achievementMission;
        if (data) {
            this.node.active = true;
            this.refDescription(data);
            this.refProgress(data);
            this.refReward(data);
        } else {
            this.node.active = false;
        }
    }

    refReward(data: LvMissionData) {
        const state = LvMissionDataHelper.getState(data);
        const tbl = GameDataManager.s_instance.getConfigPool().getAchievementMissionTblById(data.id)
            || GameDataManager.s_instance.getConfigPool().getSubAchievementMissionTblById(data.id);

        const IconSp = this.RewardNode.getChildByName("icon").getComponent(cc.Sprite);
        IconSp.spriteFrame = this.rewardImg[0];
        this.RewardNode.getChildByName("count").getComponent(cc.Label).string = numToString.s_instance.getNumString(tbl.RewardCount[0]);

        const IconSp2 = this.RewardNode2.getChildByName("icon").getComponent(cc.Sprite)
        IconSp2.spriteFrame = this.rewardImg[2];
        IconSp2.node.scale = 60 / this.rewardImg[2].getRect().height;
        this.RewardNode2.getChildByName("count").getComponent(cc.Label).string = numToString.s_instance.getNumString(tbl.RewardCount[1]);


        if (state === MissionState.UNFINISH) {
            this.RewardBtnNode.active = true;
            this.RewardNode.active = true;
            this.CompleteNode.active = false;
            this.RewardBtnNode.getComponent(cc.Sprite).spriteFrame = this.btnImg[1];
            this.RewardBtnNode.getChildByName("txt").getComponent(cc.Label).string = MultilingualAllCode.GameDef.MissionBtnStr_Goto;
            this.RewardBtnNode.getChildByName("redDot").active = false;
        } else if (state === MissionState.FINISH) {
            this.RewardBtnNode.active = true;
            this.RewardNode.active = true;
            this.CompleteNode.active = false;
            this.RewardBtnNode.getComponent(cc.Sprite).spriteFrame = this.btnImg[0];
            this.RewardBtnNode.getChildByName("txt").getComponent(cc.Label).string = MultilingualAllCode.GameDef.MissionBtnStr_Get;
            this.RewardBtnNode.getChildByName("redDot").active = true;
        } else {
            this.RewardBtnNode.active = false;
            this.RewardNode.active = false;
            this.CompleteNode.active = true;
        }
    }


    onRewardBtnClicked() {
        const data = MissionManualManager.s_instance.getMissionManualData().achievementMission;
        const state = LvMissionDataHelper.getState(data);
        if (state === MissionState.UNFINISH) {
            const tbl = GameDataManager.s_instance.getConfigPool().getAchievementMissionTblById(data.id)
                || GameDataManager.s_instance.getConfigPool().getSubAchievementMissionTblById(data.id);
            LvMissionDataHelper.goToMission(tbl.DemandType, tbl.TargetId, WindowName.MissionManual);
        } else {
            MissionManualManager.s_instance.obtainAchievementMissionReward();
        }
    }
}
