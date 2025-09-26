import EventName from "../../../Config/EventName";
import GameDataManager from "../../../DataManager/GameDataManager";
import MissionManager, { LvMissionData, LvMissionDataHelper } from "../../../DataManager/MissionManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import numToString from "../../../Utils/numToString";
import UIHelper from "../../../Utils/UIHelper";

const { ccclass, property, menu } = cc._decorator;

enum ProgressColor {
    UNFINISH = 1,
    FINISH = 3
}
@ccclass
@menu('Comps/Mission/MissionListItem')
export default class MissionListItem extends BaseComp {

    @property([cc.SpriteFrame])
    progressBarImg: cc.SpriteFrame[] = [];

    @property(cc.Node)
    ProgressLabelNode: cc.Node = null;

    @property([cc.Color])
    LabelColors: cc.Color[] = [];

    @property(cc.Label)
    TitleLabel: cc.Label = null;

    @property(cc.Node)
    MissionNode: cc.Node = null;

    @property(cc.Node)
    preMissionNode: cc.Node = null;

    @property(cc.Label)
    preMissionNameLabel: cc.Label = null;

    @property(cc.Node)
    PreMissionProgress: cc.Node = null;

    private missionId: number;

    init(missionId: number) {
        this.missionId = missionId;
        this.refMission();
    }

    @message(EventName.refMission)
    refMission() {
        const data = MissionManager.s_instance.getMissionData()[this.missionId];
        let progressCount = 0;
        if (data && !data.isGet) {
            const tbl = GameDataManager.s_instance.getConfigPool().getMissionTblById(data.id);
            if (!tbl.DemandType) {
                this.MissionNode.active = false;
            } else {
                this.MissionNode.active = true;
                this.refProgress(data);
                this.refDescription(data);
                progressCount++;
            }
        } else {
            this.node.active = false;
        }
        const tbl = GameDataManager.s_instance.getConfigPool().getMissionTblById(this.missionId);
        if (tbl.Pre[0]) {
            let prestr = "";
            let complete = 0;
            tbl.Pre.forEach(preId => {
                const pretbl = GameDataManager.s_instance.getConfigPool().getMissionTblById(preId);
                prestr += pretbl.LevelName;
                prestr += MultilingualAllCode.GameDef.MissionDescription.UnlockLabelSplitor;
                const isComplete = MissionManager.s_instance.isMissionComplete(preId);
                complete += isComplete ? 1 : 0;
            })
            this.preMissionNameLabel.string = prestr.slice(0, -1);
            if (complete < tbl.Pre.length) {
                UIHelper.setMultiPartLabel(this.PreMissionProgress, [complete.toString(), "/" + tbl.Pre.length.toString()], [this.LabelColors[ProgressColor.UNFINISH]]);
            } else {
                UIHelper.setMultiPartLabel(this.PreMissionProgress, [complete.toString(), "/" + tbl.Pre.length.toString()], [this.LabelColors[ProgressColor.FINISH]]);
            }
            progressCount++;
        } else {
            this.preMissionNode.active = false;
        }
        if (progressCount === 0) {
            this.node.active = false;
        }
    }

    refProgress(data: LvMissionData) {
        const str1 = numToString.s_instance.getNumString(data.progress);
        const str2 = "/" + numToString.s_instance.getNumString(data.demand);
        if (data.progress < data.demand) {
            UIHelper.setMultiPartLabel(this.ProgressLabelNode, [str1, str2], [this.LabelColors[ProgressColor.UNFINISH]]);
        } else {
            UIHelper.setMultiPartLabel(this.ProgressLabelNode, [str1, str2], [this.LabelColors[ProgressColor.FINISH]]);
        }
    }

    refDescription(data: LvMissionData) {
        const tbl = GameDataManager.s_instance.getConfigPool().getMissionTblById(data.id);
        const replace = LvMissionDataHelper.getMissionDescription(tbl);
        this.TitleLabel.string = LanguageTool.paramAppend(tbl.Description, [
            replace.name,
            numToString.s_instance.getNumString(replace.count),
            numToString.s_instance.getNumString(replace.extra[0])
        ]);
    }
}
