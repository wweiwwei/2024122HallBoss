
import Passer from "../Components/Games/Roles/Passer";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { message } from "../Framework/Decorator";
import BaseComp from "../Framework/UI/BaseComp";
import Global from "../Utils/Global";
import ProbabilityTool from "../Utils/ProbabilityTool";

const { ccclass, property } = cc._decorator;

@ccclass
export default class PasserController extends BaseComp {

    @property(cc.Prefab)
    PasserPrefab: cc.Prefab = null;

    @property(cc.Node)
    PassWalkArea: cc.Node = null;

    private passerId = 0;
    private passerMap: Map<number, cc.Node> = new Map();

    initOnLoad() {
        this.schedule(() => {
            this.setGroundPasser();
        }, GameDef.Passer.interval);
        this.showPasser();
    }

    setGroundPasser() {
        if (this.passerMap.size >= GameDef.Passer.maxCount) return;
        if (ProbabilityTool.isHappend(GameDef.Passer.probability)) return;
        const node = cc.instantiate(this.PasserPrefab);
        this.PassWalkArea.addChild(node);
        node.getComponent(Passer).init(this.passerId, this.passerMap);
        this.passerId++;
    }

    @message(EventName.showPasser)
    showPasser() {
        this.PassWalkArea.opacity = Global.s_instance.getSetting().EmployeeOnScene ? 255 : 0;
    }

    @message(EventName.hidePasser)
    hidePasser() {
        this.PassWalkArea.opacity = 0;
    }

}
