
import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import { CLICKLOCK, message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import DateTool from "../../Utils/DateTool";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";
import RaceData from "../Data/RaceData";
import { RaceMission, RaceMissionState, RaceMissionType } from "../Data/RaceMissionManager";
import RaceEventName from "../Event/RaceEventName";
import RaceStateHelper from "../RaceStateHelper";

const { ccclass, property, menu } = cc._decorator;
@ccclass
export default class RaceMissionItem extends BaseComp {

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Label)
    nameLabel: cc.Label = null;

    @property(cc.ProgressBar)
    progress: cc.ProgressBar = null;

    @property(cc.Label)
    progressLabel: cc.Label = null;

    @property(cc.Label)
    coinLabel: cc.Label = null;

    @property(cc.Label)
    pointLabel: cc.Label = null;

    @property(cc.Node)
    gotoBtn: cc.Node = null;

    @property(cc.Node)
    getRewardNode: cc.Node = null;

    @property(cc.Node)
    completeNode: cc.Node = null;

    @property(cc.SpriteFrame)
    bgSf: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    bg: cc.Sprite = null;

    @property(cc.Node)
    showNode: cc.Node = null;   // 阶段开启后显示

    @property(cc.Node)
    hideNode: cc.Node = null; // 阶段未开始隐藏

    @property(cc.Label)
    hideLabels: cc.Label[] = [];

    private missionData: RaceMission;
    /**
     * 初始化
     * @param data （数据）
     * @param nowTime 现在时间（因为可能出现不用的）
     */
    init(data: RaceMission) {
        this.missionData = data;
        this.refInfo();
        this.refState();
        this.schedule(() => {
            this.refState();
        }, 1);
    }

    refInfo() {
        const missionTbl = this.missionData.getTbl();

        this.coinLabel.string = numToString.s_instance.getNumString(missionTbl.Coin);
        this.pointLabel.string = numToString.s_instance.getNumString(missionTbl.Point);

        const type = this.missionData.getMissionType();
        const MissionInfo = RaceData.s_instance.getConfig().getMissionInfo(this.missionData.id);
        if (type === RaceMissionType.Fight_Guard) {
            const list = MissionInfo.split("|");
            const info = list[0].split(",");
            const id = Number(info[0]);
            const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id);
            Loader.loadEmployeeIconImg(tbl.Img, (img: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = img;
            })
            this.nameLabel.string = missionTbl.Name;
        } else {
            const mTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(Number(MissionInfo));
            const itemId = Number(MissionInfo);
            Loader.loadMaterialImgById(itemId, (img: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = img;
            })
            this.nameLabel.string = LanguageTool.paramAppend(missionTbl.Name, [`${mTbl.Name}x${this.missionData.getRequire()}`]);
        }

    }

    @message(RaceEventName.RefRaceMission)
    refState() {
        let StageTime: number = GameDef.RaceConfig.StageTargetOpen[this.missionData.getStage() - 1];
        let require = this.missionData.getRequire();
        let missionState = this.missionData.getState();
        // 开启下一个阶段
        let raceStartTime: number = RaceStateHelper.s_instance.getRacePassTime();
        if (StageTime <= raceStartTime) {
            this.showNode.active = true;
            this.hideNode.active = false;
            this.progress.progress = this.missionData.progress / require;
            this.progressLabel.string = `${this.missionData.progress}/${require}`;
            this.gotoBtn.active = missionState === RaceMissionState.UnComplete;
            this.getRewardNode.active = missionState === RaceMissionState.CanGet;
            this.completeNode.active = missionState === RaceMissionState.HasGet;
            this.bg.spriteFrame = missionState === RaceMissionState.HasGet ? this.bgSf[0] : this.bgSf[1];
        } else {
            this.showNode.active = false;
            this.hideNode.active = true;
            this.hideLabels[0].string = `第${this.missionData.getStage()}阶段`;
            this.hideLabels[1].string = DateTool.formatToDDHHMM(StageTime - raceStartTime);
            this.bg.spriteFrame = this.bgSf[0];
        }
        this.node.zIndex = missionState;
        if (StageTime - raceStartTime > 0 && this.missionData.getStage() > 1) {
            this.node.zIndex = this.missionData.getStage() + 10;
        }
    }

    @CLICKLOCK(1)
    onGotoClick() {
        this.missionData.goto();
    }

    @CLICKLOCK(1)
    onGetRewardClick() {
        RaceData.s_instance.getManager("Mission").obtainMissionReward(this.missionData.id);
    }

}
