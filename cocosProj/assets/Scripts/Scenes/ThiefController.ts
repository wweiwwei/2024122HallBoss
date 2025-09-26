
import Thief from "../Components/Games/Roles/Thief";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import GameDataManager from "../DataManager/GameDataManager";
import MissionManager, { MissionType } from "../DataManager/MissionManager";
import StatisticsManager, { StaticsKey } from "../DataManager/StatisticsManager";
import { message } from "../Framework/Decorator";
import BaseComp from "../Framework/UI/BaseComp";
import ProbabilityTool from "../Utils/ProbabilityTool";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ThiefController extends BaseComp {

    @property(cc.Prefab)
    ThiefPrefab: cc.Prefab = null;

    @property(cc.Node)
    ThiefWalkArea: cc.Node = null;

    private CaveNodes: Array<Array<cc.Node>>;

    @message(EventName.initThief)
    initThief(CaveNodes: Array<Array<cc.Node>>) {
        this.CaveNodes = CaveNodes;
        const unlock = GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.thief);
        if (unlock) {
            this.nextGenerate();
        }
    }

    nextGenerate() {
        let interval = ProbabilityTool.getRandomInt(GameDef.Thief.interval[0], GameDef.Thief.interval[1]);
        if (GameDef.Debug.btVersion) {
            interval = 1;
        }
        this.scheduleOnce(() => {
            this.setThief();
        }, interval);
    }

    @message(EventName.setThief)
    setThief() {
        const node = cc.instantiate(this.ThiefPrefab);
        this.ThiefWalkArea.addChild(node);
        node.getComponent(Thief).init(this.CaveNodes);
    }

    @message(EventName.ThiefRunaway)
    ThiefRunaway() {
        this.nextGenerate();
        MissionManager.s_instance.updateMissionProgress(MissionType.KICK_OUT_GANGSTER, 0, 1);
        StatisticsManager.s_instance.addStatics(StaticsKey.THIEF, 1);
    }

    @message(EventName.showThief)
    showThief() {
        this.ThiefWalkArea.active = true;
    }

    @message(EventName.hideThief)
    hideThief() {
        this.ThiefWalkArea.active = false;
    }

}
