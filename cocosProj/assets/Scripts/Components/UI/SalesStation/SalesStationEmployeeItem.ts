import BaseComp from "../../../Framework/UI/BaseComp";
import Employee from "../../Games/Roles/Employee";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManagerNominateListItem extends BaseComp {
    @property(Employee) employee: Employee = null;

    @property(cc.Node) tips: cc.Node = null;

    init(id: number, needPlaySpecial = false, setWalk = false) {
        this.employee.init(id, needPlaySpecial, setWalk)
    }

    refItems() {

    }
    onSettingManager() {
    }
}
