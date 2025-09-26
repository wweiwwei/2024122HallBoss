import BaseWindow from "../../Framework/UI/BaseWindow";
import DateTool from "../../Utils/DateTool";
import RaceMissionItem from "../Components/RaceMissionItem";
import RaceData from "../Data/RaceData";
import RaceStateHelper from "../RaceStateHelper";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class RaceEmployeeWindow extends BaseWindow {

    @property(cc.Label)
    timeLabel: cc.Label = null;

    @property(cc.Node)
    Container: cc.Node = null;

    @property(cc.Prefab)
    MissionPrefab: cc.Prefab = null;

    @property(cc.Node)
    scrollNode: cc.Node = null;

    private MissionItemMap: Map<number, cc.Node> = new Map();

    onShown(args?: any[]) {
        this.refTime();
        this.schedule(() => {
            this.refTime();
        }, 1);
        const missionData = RaceData.s_instance.getManager("Mission").getData();
        missionData.mission.forEach(data => {
            const item = cc.instantiate(this.MissionPrefab);
            item.getComponent(RaceMissionItem).init(data);
            this.Container.addChild(item);
            this.MissionItemMap.set(data.id, item);
        })
    }

    onHide() {
        this.unscheduleAllCallbacks();
        this.Container.removeAllChildren();
    }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceMission);
    }

    onViewRank() {
        RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceRank);
    }

    onViewRankReward() {
        RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceRankReward);
    }

    onViewTeamRankReward() {
        RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceRankTeamRewardWindow);
    }

    private refTime() {
        this.timeLabel.string = DateTool.formatMillisecondTohhmmss(RaceStateHelper.s_instance.getRemainTime());
    }


}