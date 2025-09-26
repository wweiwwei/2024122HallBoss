import EmployeeManager from "../../../DataManager/EmployeeManager";
import SalesStationManager from "../../../DataManager/SalesStationManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import Icon from "../Icon";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManagerNominateListItem extends BaseComp {
    @property(cc.Node) empty: cc.Node = null;
    @property(Icon) iconComp: Icon = null;
    @property(cc.Label) title: cc.Label = null;
    @property(cc.Label) description: cc.Label = null;

    private cur_idx: number;
    init(idx: number) {
        this.cur_idx = idx
        this.refItems()
    }

    refItems() {
        let info = SalesStationManager.s_instance.getManagerInfo()
        this.empty.active = info[this.cur_idx].id <= -1
        this.iconComp.node.active = info[this.cur_idx].id > -1
        if (info[this.cur_idx].id > -1) {
            const employeeOrigin = EmployeeManager.s_instance.getEmployeeList();
            let index = employeeOrigin.findIndex(emp => emp.getUniqueId() === info[this.cur_idx].id)
            if (index > -1) {
                this.iconComp.init(employeeOrigin[index].getId())
            }
        }
    }
    onSettingManager() {
        // let info = SalesStationManager.s_instance.getManagerInfo()
        // WindowHelper.s_instance.openWnd('SingleEmployeeSelectedWindow', null, [this.cur_idx])
    }
}
