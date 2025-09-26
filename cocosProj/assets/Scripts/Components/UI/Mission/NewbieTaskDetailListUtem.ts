import EventName from "../../../Config/EventName";
import GameDataManager from "../../../DataManager/GameDataManager";
import { LvMissionData, LvMissionDataHelper, MissionState } from "../../../DataManager/MissionManager";
import NewbieTaskManager from "../../../DataManager/NewbieTaskManager";
import { message } from "../../../Framework/Decorator";
import numToString from "../../../Utils/numToString";
import WindowName from "../../../Window/WindowName";
import BaseMissionListItem from "./BaseMissionListItem";

const { ccclass, property, menu } = cc._decorator;


@ccclass
@menu('Comps/Mission/NewbieTaskDetailListUtem')
export default class NewbieTaskDetailListUtem extends BaseMissionListItem {

    private id: number;

    init(id: number) {
        this.id = id;
        this.refMission();
    }

    @message(EventName.refNewbieTask)
    refMission() {
        const data: LvMissionData = NewbieTaskManager.s_instance.getNewbieTaskStateById(this.id);
        this.refDescription(data);
        this.refProgress(data);
        this.refReward(data);
    }

    refReward(data: LvMissionData) {
        const state = LvMissionDataHelper.getState(data);
        const tbl = GameDataManager.s_instance.getConfigPool().getNewbieTaskTblById(data.id);
        // const IconSp = this.RewardNode.getChildByName("icon").getComponent(cc.Sprite)
        let rewardCount: number = tbl.ProgressAward
        this.RewardNode.getChildByName("count").getComponent(cc.Label).string = numToString.s_instance.getNumString(rewardCount);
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
        const datas = NewbieTaskManager.s_instance.getNewbieTaskStates();
        const data = datas.filter(d => d.id === this.id)[0];
        const state = LvMissionDataHelper.getState(data);
        if (state === MissionState.UNFINISH) {
            const tbl = GameDataManager.s_instance.getConfigPool().getNewbieTaskTblById(this.id);
            LvMissionDataHelper.goToMission(tbl.DemandType, tbl.TargetId, WindowName.NewbieTaskDetailWindow);
        } else {
            NewbieTaskManager.s_instance.obtainNewbieTaskReward(this.id);
        }
    }
}
