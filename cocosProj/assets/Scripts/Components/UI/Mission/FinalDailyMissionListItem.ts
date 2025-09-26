import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import GameDataManager from "../../../DataManager/GameDataManager";
import { LvMissionData, LvMissionDataHelper, MissionState } from "../../../DataManager/MissionManager";
import MissionManualManager from "../../../DataManager/MissionManualManager";
import { message } from "../../../Framework/Decorator";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";
import WindowName from "../../../Window/WindowName";
import BaseMissionListItem from "./BaseMissionListItem";

const { ccclass, property, menu } = cc._decorator;


@ccclass
@menu('Comps/Mission/FinalDailyMissionListItem')
export default class FinalDailyMissionListItem extends BaseMissionListItem {

    @property(cc.Node)
    RewardNode2: cc.Node = null;

    private DailyMissionId: number;

    init(DailyMissionId: number) {
        this.DailyMissionId = DailyMissionId;
        this.refMission();
    }

    @message(EventName.refDailyMission)
    refMission() {
        const dailyUnlock = GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.dailyMission);
        if (!dailyUnlock) {
            return;
        }
        const datas = MissionManualManager.s_instance.getMissionManualData().dailyMission;
        const data = datas.filter(d => d.id === this.DailyMissionId)[0];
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
        const tbl = GameDataManager.s_instance.getConfigPool().getDailyMissionTblById(data.id);

        const setRewardIcon = (type: number, iconSp: cc.Sprite, countLabel: cc.Label) => {
            if (type === 0) {
                iconSp.spriteFrame = this.rewardImg[0];
                countLabel.string = numToString.s_instance.getNumString(LvMissionDataHelper.getDynamicMoneyReward(tbl.RewardCount[0]));
            } else if (type === 1) {
                iconSp.spriteFrame = this.rewardImg[1];
                countLabel.string = numToString.s_instance.getNumString(tbl.RewardCount[1]);
            } else {
                Loader.loadCommonById(tbl.RewardCount[2], (img: cc.SpriteFrame) => {
                    iconSp.spriteFrame = img;
                    iconSp.node.scale = 70 / img.getOriginalSize().height;
                })
                countLabel.string = "1";
            }
        }

        const IconSp = [this.RewardNode.getChildByName("icon").getComponent(cc.Sprite), this.RewardNode2.getChildByName("icon").getComponent(cc.Sprite)];
        const rewardLabel = [this.RewardNode.getChildByName("count").getComponent(cc.Label), this.RewardNode2.getChildByName("count").getComponent(cc.Label)];

        let index = 0;
        tbl.RewardCount.forEach((count, type) => {
            if (index > 1) return;
            if (count > 0) {
                setRewardIcon(type, IconSp[index], rewardLabel[index]);
                index++;
            }
        })



        if (state === MissionState.UNFINISH) {
            this.RewardBtnNode.active = true;
            this.RewardNode.active = true;
            this.RewardNode2.active = true;
            this.CompleteNode.active = false;
            this.RewardBtnNode.getComponent(cc.Sprite).spriteFrame = this.btnImg[1];
            this.RewardBtnNode.getChildByName("txt").getComponent(cc.Label).string = MultilingualAllCode.GameDef.MissionBtnStr_Goto;
            this.RewardBtnNode.getChildByName("redDot").active = false;
        } else if (state === MissionState.FINISH) {
            this.RewardBtnNode.active = true;
            this.RewardNode.active = true;
            this.RewardNode2.active = true;
            this.CompleteNode.active = false;
            this.RewardBtnNode.getComponent(cc.Sprite).spriteFrame = this.btnImg[0];
            this.RewardBtnNode.getChildByName("txt").getComponent(cc.Label).string = MultilingualAllCode.GameDef.MissionBtnStr_Get;
            this.RewardBtnNode.getChildByName("redDot").active = true;
        } else {
            this.RewardBtnNode.active = false;
            this.RewardNode.active = false;
            this.RewardNode2.active = false;
            this.CompleteNode.active = true;
        }
    }

    onRewardBtnClicked() {
        const datas = MissionManualManager.s_instance.getMissionManualData().dailyMission;
        const data = datas.filter(d => d.id === this.DailyMissionId)[0];
        const state = LvMissionDataHelper.getState(data);
        if (state === MissionState.UNFINISH) {
            const tbl = GameDataManager.s_instance.getConfigPool().getDailyMissionTblById(data.id);
            LvMissionDataHelper.goToMission(tbl.DemandType, 0, WindowName.MissionManual);
        } else {
            MissionManualManager.s_instance.obtainDailyMissionReward(this.DailyMissionId);
        }
    }
}
