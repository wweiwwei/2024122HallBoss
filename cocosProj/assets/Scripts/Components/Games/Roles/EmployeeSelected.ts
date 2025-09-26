import Employee from "./Employee";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/Roles/EmployeeSelected")
export default class EmployeeSelected extends Employee {
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Button) addBtn: cc.Button = null;
    init(id: number, needPlaySpecial = false, setWalk = false) {
        super.init(id, needPlaySpecial, setWalk)
    }
    showEmployeeOrAddBtn(bshowEmp: boolean, id: number) {
        if (bshowEmp && id > -1) {
            this.content.active = true
            this.addBtn.node.active = false
            this.init(id)
        } else {
            this.content.active = false
            this.addBtn.node.active = true
        }
    }
}