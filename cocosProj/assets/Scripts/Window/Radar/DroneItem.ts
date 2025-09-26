import UIListItem from "../../Framework/UI/UIListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class DroneItem extends UIListItem {
    @property(cc.Node) drone1: cc.Node = null
    @property(cc.Node) drone2: cc.Node = null

    state: { showDrone: string }
    setState(state: this["state"]) {
        this.state = state
        this.initItem()
    }

    initItem() {
        if (this.state.showDrone == "up") {
            this.drone1.active = true
            this.drone2.active = false
        }
        else {
            this.drone1.active = false
            this.drone2.active = true
        }
    }
}
