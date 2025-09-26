import EventName from "../../../Config/EventName";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ActivityBtns extends BaseComp {
    @property([cc.Node]) activityBtns: cc.Node[] = [];
    @property(cc.Node) recruitActivityBtns: cc.Node = null;
    start(): void {
        this.bindBtnHandler();
        this.checkShow();
        this.schedule(this.checkShow, 20);
        // this.recruitActivityBtns.zIndex = 10; // 把招募活动放在最后面
    }

    bindBtnHandler() {

    }

    @message([EventName.LevelUp, EventName.checkActivityShow])
    checkShow() {

    }

    handleClick(event: cc.Event, data: string) {
    }
}
