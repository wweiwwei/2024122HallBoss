import SkillListItem from "../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import { EmployeeExp } from "../../Scripts/DataManager/EmployeeManager";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/UpGradeStarSuccessWindow")
export default class UpGradeStarSuccessWindow extends BaseWindow {
    @property(cc.Node)
    starsNodes: cc.Node[] = [];
    @property(cc.Node)
    starsNodes2: cc.Node[] = [];
    @property(cc.Node)
    starsNodes3: cc.Node[] = [];
    @property(cc.Node)
    starsNodes4: cc.Node[] = [];
    @property(cc.Node)
    skillNodes: cc.Node[] = [];
    // 新版本args0是员工uid,args1是升星数
    onShown(args?: any[]) {
        if (GameDef.SystemInclude.serverSettlement) {
            const uId: number = args[0];
            const upstarCount: number = args[1]
            const expData = GModel.employee.getEmployeeByUniqueId(uId)
            this.starsNodes.forEach(m => {
                m.getChildByName("img_employee_star").active = false;
            })
            this.starsNodes2.forEach(m => {
                m.getChildByName("img_employee_star").active = false;
            })
            this.starsNodes[0].parent.active = expData.isOpenSurmount()
            this.starsNodes2[0].parent.active = !expData.isOpenSurmount()
            for (let i = 0; i < expData.star; i++) {
                if (expData.isOpenSurmount()) {
                    this.starsNodes[i].getChildByName("img_employee_star").active = true;
                } else {
                    this.starsNodes2[i].getChildByName("img_employee_star").active = true;
                }
            }

            const tbl = GTable.getEmployeeTblById(expData.id);
            this.skillNodes[0].getComponent(SkillListItem).init(tbl.SpecialSkill[expData.star - (upstarCount || 1)]);
            this.skillNodes[1].getComponent(SkillListItem).init(tbl.SpecialSkill[expData.star]);
        } else {
            let expData: EmployeeExp = args[0];
            let upstarCount: number = args[1]
            this.starsNodes.forEach(m => {
                m.getChildByName("img_employee_star").active = false;
            })
            this.starsNodes2.forEach(m => {
                m.getChildByName("img_employee_star").active = false;
            })
            this.starsNodes3.forEach(m => {
                m.getChildByName("img_employee_star").active = false;
            })
            this.starsNodes[0].parent.active = expData.getEmployeeOpenSurmountCount() === 0
            this.starsNodes2[0].parent.active = expData.getEmployeeOpenSurmountCount() === 1
            this.starsNodes3[0].parent.active = expData.getEmployeeOpenSurmountCount() === 2
            // this.starsNodes4[0].parent.active = expData.getEmployeeOpenSurmountCount() === 3
            for (let i = 0; i < expData.getStar(); i++) {
                if (expData.getEmployeeOpenSurmountCount() === 0) {
                    this.starsNodes[i].getChildByName("img_employee_star").active = true;
                } else if (expData.getEmployeeOpenSurmountCount() === 1) {
                    this.starsNodes2[i].getChildByName("img_employee_star").active = true;
                } else if (expData.getEmployeeOpenSurmountCount() === 2) {
                    this.starsNodes3[i].getChildByName("img_employee_star").active = true;
                }
            }

            const tbl = GTable.getEmployeeTblById(expData.getId());
            this.skillNodes[0].getComponent(SkillListItem).init(tbl.SpecialSkill[expData.getStar() - (upstarCount || 1)]);
            this.skillNodes[1].getComponent(SkillListItem).init(tbl.SpecialSkill[expData.getStar()]);
        }
    }

    onHide() {

    }

    onDestroy(): void {
        Dispatcher.dispatchEvent(EventName.refEmployee);
    }

}

