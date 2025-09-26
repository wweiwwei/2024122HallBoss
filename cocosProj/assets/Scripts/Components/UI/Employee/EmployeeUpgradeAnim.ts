import EventName from "../../../Config/EventName";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class EmployeeUpgradeAnim extends BaseComp {

    @message(EventName.showEmployeeUpgradeAnim)
    showAnim() {
        this.getComponent(cc.Animation).play();
    }
}
