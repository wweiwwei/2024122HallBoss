
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import BattleManager from "../DataManager/BattleManager";
import GameDataManager from "../DataManager/GameDataManager";
import { message } from "../Framework/Decorator";
import BaseComp from "../Framework/UI/BaseComp";
import ArrayTool from "../Utils/ArrayTool";
import ProbabilityTool from "../Utils/ProbabilityTool";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RubbishController extends BaseComp {

    @property(cc.Node)
    RubbishArea: cc.Node = null;

    @property(cc.Prefab)
    RubbishPrefab: cc.Prefab = null;

    private rubbishCount = 0;
    private caveNode: cc.Node[][] = null;

    @message(EventName.initRubbish)
    initStart(CaveNodes: cc.Node[][]) {
        this.caveNode = CaveNodes;
        const unlock = GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.rubbish);
        if (unlock) {
            this.nextGenerate();
        }
    }

    @message(EventName.setRubbish)
    nextGenerate() {
        const interval = ProbabilityTool.getRandomInt(GameDef.rubbish.interval[0], GameDef.rubbish.interval[1]);
        this.scheduleOnce(() => {
            if (this.caveNode == null) return;
            this.generateRubbish();
            this.nextGenerate();
        }, interval);
    }

    generateRubbish() {
        // this.opened = true;
        const rd = ProbabilityTool.getRandomInt(GameDef.rubbish.count[0], GameDef.rubbish.count[1]);
        for (let i = 0; i < rd; i++) {
            if (this.rubbishCount >= GameDef.rubbish.maxCount) return;
            this.setRubbish(1);
        }
    }

    @message(EventName.setRubbish)
    setRubbish(count: number) {
        for (let i = 0; i < count; i++) {
            this.rubbishCount++;
            const pos = this.getRandomPos();
            if (pos) {
                const node = cc.instantiate(this.RubbishPrefab);
                this.RubbishArea.addChild(node);
                node.setPosition(pos);
            }
        }
    }

    getRandomPos() {
        const maxFloor = BattleManager.s_instance.getMaxFloor();
        const xAvailable = (maxFloor - 1) < 2 ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : (GameDef.SystemInclude.serverSettlement ? GModel.facility.getUnlockCave(maxFloor - 1) : BattleManager.s_instance.getUnlockCave(maxFloor - 1));
        const col = ArrayTool.getRandomElement(xAvailable);
        const floor = ProbabilityTool.getRandomInt(0, maxFloor - 1);
        const randomCave = this.caveNode[floor][col];
        if (this.node.getChildByName("RubbishArea")) {
            const pos = this.node.getChildByName("RubbishArea").convertToNodeSpaceAR(randomCave.convertToWorldSpaceAR(cc.v2()));
            pos.y -= 70;
            pos.x -= ProbabilityTool.getRandomInt(-100, 100);
            return pos;
        } else {
            return null
        }

    }

    @message(EventName.RubbishCleaned)
    RubbishCleaned() {
        this.rubbishCount--;
    }

    @message(EventName.showRubbish)
    showRubbish() {
        this.RubbishArea.active = true;
    }

    @message(EventName.hideRubbish)
    hideRubbish() {
        this.RubbishArea.active = false;
    }

}
