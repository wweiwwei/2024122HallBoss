import Employee from "../../Scripts/Components/Games/Roles/Employee";
import SkillListItem from "../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/EmployeeLevelWindow")
export default class EmployeeBreakUpWindow extends BaseWindow {

    @property(cc.Label)
    NameLabel: cc.Label = null;

    @property([cc.Label])
    BeforeLabels: cc.Label[] = [];

    @property([cc.Label])
    AfterLabels: cc.Label[] = [];

    @property(cc.Node)
    newSkillNode: cc.Node = null;

    @property(cc.Node)
    EmployeeNode: cc.Node = null;

    @property(cc.Prefab)
    EmployeePrefab: cc.Prefab = null;

    @property(SkillListItem)
    skillListItem: SkillListItem = null;

    @property([cc.Color])
    nameLabelColors: cc.Color[] = [];

    @property(cc.Label)
    currentMaxLvLabel: cc.Label = null;

    @property(cc.Label)
    negotiateLabel: cc.Label = null;

    private id: number;
    private Employee: Employee;

    onShown(args?: any[]) {
        if (GameDef.SystemInclude.serverSettlement) {
            SoundTool.playEffect(GameDef.SoundReward);
            const node = cc.instantiate(this.EmployeePrefab);
            node.setScale(3);
            this.EmployeeNode.addChild(node);
            this.Employee = node.getComponent(Employee);
            this.id = args[0];
            const newSkill = args[1];
            if (newSkill > 0) {
                this.newSkillNode.active = true;
                this.skillListItem.init(newSkill);
            } else {
                this.newSkillNode.active = false;
            }
            this.refProperty();
            const expData = GModel.employee.getEmployeeByUniqueId(this.id);
            this.currentMaxLvLabel.string = `${expData.currentLvLimit.toString()}级！`;
            this.negotiateLabel.string = expData.getBattlePoint().toString();
        } else {
            SoundTool.playEffect(GameDef.SoundReward);
            const node = cc.instantiate(this.EmployeePrefab);
            node.setScale(3);
            this.EmployeeNode.addChild(node);
            this.Employee = node.getComponent(Employee);
            this.id = args[0];
            EmployeeManager.s_instance.breakUpEmployee(this.id);
            const newSkill = EmployeeManager.s_instance.getEmployeeExpDataById(this.id).getSkillUnlockThisBreakLevel();
            if (newSkill) {
                this.newSkillNode.active = true;
                this.skillListItem.init(newSkill);
            } else {
                this.newSkillNode.active = false;
            }
            this.refProperty();
            const expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.id);
            this.currentMaxLvLabel.string = `${expData.getCurrentBreakLvLimit().toString()}级！`;
            this.negotiateLabel.string = expData.getBattlePoint().toString();
        }
    }

    onHide() {

    }

    refProperty() {
        if (GameDef.SystemInclude.serverSettlement) {
            const expData = GModel.employee.getEmployeeByUniqueId(this.id);
            this.Employee.init(expData.id, true);
            const tbl = GTable.getEmployeeTblById(expData.id);
            this.NameLabel.string = tbl.Name;
            this.NameLabel.node.color = this.nameLabelColors[tbl.Quality > 3 ? 3 : tbl.Quality];
            const newAttr = expData.getAttr();
            const oldAttr = expData.getLastBreakAttr();
            this.BeforeLabels[PropertyIndex.STRENGTH].string = Math.floor(oldAttr.baseProperty.strength).toString();
            this.BeforeLabels[PropertyIndex.WIT].string = Math.floor(oldAttr.baseProperty.wit).toString();
            this.BeforeLabels[PropertyIndex.SPEED].string = Math.floor(oldAttr.baseProperty.speed).toString();
            this.AfterLabels[PropertyIndex.STRENGTH].string = Math.floor(newAttr.baseProperty.strength).toString();
            this.AfterLabels[PropertyIndex.WIT].string = Math.floor(newAttr.baseProperty.wit).toString();
            this.AfterLabels[PropertyIndex.SPEED].string = Math.floor(newAttr.baseProperty.speed).toString();
        } else {
            const expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.id);
            this.Employee.init(expData.getId(), true);
            const tbl = GTable.getEmployeeTblById(expData.getId());
            this.NameLabel.string = tbl.Name;
            this.NameLabel.node.color = this.nameLabelColors[tbl.Quality > 3 ? 3 : tbl.Quality];
            const newAttr = expData.getAttr();
            const oldAttr = expData.getLastBreakAttr();
            this.BeforeLabels[PropertyIndex.STRENGTH].string = Math.floor(oldAttr.baseProperty.strength).toString();
            this.BeforeLabels[PropertyIndex.WIT].string = Math.floor(oldAttr.baseProperty.wit).toString();
            this.BeforeLabels[PropertyIndex.SPEED].string = Math.floor(oldAttr.baseProperty.speed).toString();
            this.AfterLabels[PropertyIndex.STRENGTH].string = Math.floor(newAttr.baseProperty.strength).toString();
            this.AfterLabels[PropertyIndex.WIT].string = Math.floor(newAttr.baseProperty.wit).toString();
            this.AfterLabels[PropertyIndex.SPEED].string = Math.floor(newAttr.baseProperty.speed).toString();
        }
    }

}

export enum PropertyIndex {
    POWER = 0,
    STRENGTH = 1,
    WIT = 2,
    SPEED = 3
}