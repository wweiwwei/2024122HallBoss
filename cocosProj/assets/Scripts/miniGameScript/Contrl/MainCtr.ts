import PropertyManager from "../../DataManager/PropertyManager";
import { CLICKLOCK } from "../../Framework/Decorator";
import { Model as miniModel } from "../Model/Model";
import GameCtr from "./GameCtr";

const { ccclass, property } = cc._decorator;
declare global {
    const MainCtr: MainCtr
}

@ccclass
export default class MainCtr extends cc.Component {
    @property(GameCtr)
    mGameCtr: GameCtr = null;
    @property(cc.Node)
    showTips: cc.Node = null;
    onLoad() {
        window["MainCtr"] = this;
        miniModel.initNodePool();
        this.mGameCtr.node.active = false;
    }

    onEnable() {
        // FRAME.showGrade();
    }

    @CLICKLOCK(1)
    startGame() {
        let data = PropertyManager.s_instance.get("miniGameUser_info");

        if (data.power <= 0) {
            this.mGameCtr.initShow();
            this.showTips.active = true;
        } else {
            this.showTips.active = false;
            PanelCtr.open_fullWindow(this.mGameCtr.node)
            this.mGameCtr.reStartGame();
        }
    }

}
