import EmployeeManager, { EmployeeExp } from "../../../Scripts/DataManager/EmployeeManager";
import PlayerManager from "../../../Scripts/DataManager/PlayerManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import GMEmployeeListItem from "./GMEmployeeListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class GMEmployeeWindow extends BaseWindow {
    @property(cc.Node) EmpContent: cc.Node = null;
    @property(cc.Prefab) EmpPrefab: cc.Prefab = null;
    @property(cc.Node) scrollNode: cc.Node = null;

    onShown(args?: any[]) {
        this.init();
    }

    onHide() {
    }

    init() {
        const employeeAlls = EmployeeManager.s_instance.getEmployeeList();
        let disableList = PlayerManager.s_instance.getEmployeeSortDisable()
        let employee: EmployeeExp[] = employeeAlls.filter(item => {
            if (item.checkIslimit()) {
                return !disableList.includes(1)
            } else if (item.checkIsUnique()) {
                return !disableList.includes(2)
            } else {
                return !disableList.includes(item.getId())
            }
        }).sort((a, b) => {
            return b.getBattlePoint() - a.getBattlePoint();
        })
        for (let i = 0; i < employee.length; i++) {
            let node = cc.instantiate(this.EmpPrefab);
            node.parent = this.EmpContent;
            node.getComponent(GMEmployeeListItem).init(employee[i].getUniqueId());
            if (i == employee.length - 1) {
                this.scheduleOnce(() => {
                    this.scrollEventsCallBack();
                }, 0.2)
            }
        }
    }


    scrollEventsCallBack() {
        var viewRect = cc.rect(-this.scrollNode.width / 2, -this.EmpContent.y - this.scrollNode.height, this.scrollNode.width, this.scrollNode.height);
        for (let i = 0; i < this.EmpContent.children.length; i++) {
            const node = this.EmpContent.children[i];
            if (viewRect.intersects(node.getBoundingBox())) {
                node.opacity = 255;
            }
            else {
                node.opacity = 0;
            }
        }
    }

}
