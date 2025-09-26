import Employee from "../../Scripts/Components/Games/Roles/Employee";
import PropertyBar from "../../Scripts/Components/UI/Employee/PropertyBar";
import SkillListItem from "../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import { EmployeeExp } from "../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/RecruitDetailWindow")
export default class RecruitDetailWindow extends BaseWindow {

    @property(cc.Sprite)
    qualitySp: cc.Sprite = null;

    @property(cc.Label)
    nameLbl: cc.Label = null;

    @property([cc.Label])
    descriptionLbl: cc.Label[] = [];

    @property(cc.Node)
    employeeNode: cc.Node = null;

    @property(cc.Prefab)
    EmployeePrefab: cc.Prefab = null;

    @property(cc.Prefab)
    skillItemPrefab: cc.Prefab = null;

    @property(cc.Prefab)
    PropertyBarPrefab: cc.Prefab = null;

    @property(cc.Node)
    skillContent: cc.Node = null;

    @property(cc.Node)
    PropertyBarContainer: cc.Node = null;

    private expData: EmployeeExp;
    private employee: cc.Node;
    private skillListItem = [];
    private propertyBar: PropertyBar[] = [];

    onShown(args?: any[]) {
        const employeeNode = cc.instantiate(this.EmployeePrefab);
        this.employeeNode.addChild(employeeNode);
        this.employee = employeeNode;
        this.expData = args[0];
        this.setBaseInfo(this.expData.getId());
        this.setName(this.expData);
        this.setSkillList(this.expData);
        this.setProperty();
    }

    onHide() {

    }

    private setName(expData: EmployeeExp) {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(expData.getId());
        const prefix = expData.getPrefix();
        this.descriptionLbl[1].string = prefix;
        this.nameLbl.string = tbl.Name;
    }

    private setBaseInfo(id: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id);
        this.employee.getComponent(Employee).init(id);
        this.qualitySp.spriteFrame = GlobalResource.getEmployeeQualityChar(id);
        this.descriptionLbl[0].string = tbl.Descriptions[0];
    }

    private setProperty() {
        for (let i = 0; i < 3; i++) {
            const property = cc.instantiate(this.PropertyBarPrefab);
            this.PropertyBarContainer.addChild(property);
            this.propertyBar.push(property.getComponent(PropertyBar));
        }
        this.refProperty();
    }

    private refProperty() {
        this.propertyBar.forEach((propertyBar, i) => propertyBar.init(i + 1, this.expData.getAttr()));
    }

    private setSkillList(expData: EmployeeExp) {
        this.skillContent.removeAllChildren();
        const getSkillLevel = expData.getSkillUnlockLevel()
        this.skillListItem = [];

        for (let i = 0; i < expData.getMaxSkillCount(); i++) {
            const node = cc.instantiate(this.skillItemPrefab);
            const comp = node.getComponent(SkillListItem);
            this.skillListItem.push(comp);

            comp.init(i, LanguageTool.paramAppend(MultilingualAllCode.GameDef.Skill.lockTip, [getSkillLevel[i].toString()]));
            this.skillContent.addChild(node);
        }

        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(expData.getId());
        if (tbl.SpecialSkill[0] > 0) {
            this.skillListItem[0].init(tbl.SpecialSkill[0]);
        }
    }

    onHelpBtnClicked() {
        WindowHelper.s_instance.openWnd("PropertyTip");
    }

}

export enum PropertyIndex {
    POWER = 0,
    STRENGTH = 1,
    WIT = 2,
    SPEED = 3
}