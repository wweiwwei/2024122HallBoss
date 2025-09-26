import Employee from "../../Components/Games/Roles/Employee";
import PowerBar from "../../Components/UI/Employee/PowerBar";
import PropertyBar from "../../Components/UI/Employee/PropertyBar";
import SkillListItem from "../../Components/UI/EmployeeDetail/SkillListItem";
import { EmployeeAttr } from "../../DataManager/EmployeeManager";
import GameDataManager from "../../DataManager/GameDataManager";
import { message } from "../../Framework/Decorator";
import BaseWindow from "../../Framework/UI/BaseWindow";
import WindowHelper from "../../Helper/WindowHelper";
import RaceData from "../Data/RaceData";
import { RaceEmployeeExp } from "../Data/RaceEmployeeManager";
import RaceEventName from "../Event/RaceEventName";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class RaceEmployeeDetailWindow extends BaseWindow {

    @property(cc.Prefab)
    skillItemPrefab: cc.Prefab = null;

    @property(cc.Sprite)
    qualitySp: cc.Sprite = null;

    @property(cc.Label)
    nameLbl: cc.Label = null;

    @property([cc.Label])
    descriptionLbl: cc.Label[] = [];

    @property(cc.Label)
    lvLbl: cc.Label = null;

    @property(cc.Node)
    skillContent: cc.Node = null;

    @property(cc.Node)
    employeeNode: cc.Node = null;

    @property(cc.Prefab)
    EmployeePrefab: cc.Prefab = null;

    @property(cc.Sprite)
    AttrQualitySp: cc.Sprite = null;

    @property([cc.SpriteFrame])
    AttrQualityImgs: cc.SpriteFrame[] = [];

    @property([cc.Color])
    LabelColor: cc.Color[] = [];

    @property(cc.Prefab)
    PowerBarPrefab: cc.Prefab = null;

    @property(cc.Node)
    PowerBarContainer: cc.Node = null;

    @property(cc.Prefab)
    PropertyBarPrefab: cc.Prefab = null;

    @property(cc.Node)
    PropertyBarContainer: cc.Node = null;

    @property(cc.Label)
    currentMaxLv: cc.Label = null;

    @property(cc.Label)
    neogotiaLabel: cc.Label = null;

    @property(cc.Material)
    greyMaterial: cc.Material = null;

    @property(cc.Material)
    normalMaterial: cc.Material = null;

    @property(cc.Label)
    breakCount: cc.Label = null;

    private EmployeeId: number;
    private employee: cc.Node;
    private skillListItem: SkillListItem[] = [];

    private powerBar: PowerBar = null;
    private propertyBar: PropertyBar[] = [];

    onShown(args?: any[]) {
        const employeeNode = cc.instantiate(this.EmployeePrefab);
        this.employeeNode.addChild(employeeNode);
        this.employee = employeeNode;
        this.EmployeeId = args[1];
        const expData = RaceData.s_instance.getManager("Employee").getEmployeeExpDataById(this.EmployeeId);
        this.setProperty();
        this.setSkillList(expData);
        this.refEmployee();
    }

    onHide() {

    }

    @message(RaceEventName.refEmployee)
    refEmployee() {
        const expData = RaceData.s_instance.getManager("Employee").getEmployeeExpDataById(this.EmployeeId);
        if (expData) {
            this.setBaseInfo(expData.getId());
            this.setName(expData);
            const attr = expData.getAttr();
            this.refPower(expData);
            this.refProperty(attr);
            this.lvLbl.string = (expData.level + 1).toString();
            this.currentMaxLv.string = "/" + (expData.getCurrentBreakLvLimit()).toString();
            this.neogotiaLabel.string = expData.getBattlePoint().toString();
            this.refSkill(expData);
        }
    }

    private setName(expData: RaceEmployeeExp) {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(expData.getId());
        const prefix = expData.getPrefix();
        this.descriptionLbl[1].string = prefix;
        this.nameLbl.string = tbl.Name;
        const attrQuality = expData.getAttrQuality();
        this.AttrQualitySp.spriteFrame = this.AttrQualityImgs[attrQuality];
        this.breakCount.node.active = expData.breakLevel > 1;
        this.breakCount.string = expData.breakLevel > 1 ? "+" + (expData.breakLevel - 1).toString() : "";
    }

    private setBaseInfo(id: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id);
        this.employee.getComponent(Employee).init(id);
        this.qualitySp.spriteFrame = GlobalResource.getEmployeeQualityChar(id);
        this.descriptionLbl[0].string = tbl.Descriptions[0];
    }

    private setProperty() {
        const power = cc.instantiate(this.PowerBarPrefab);
        this.PowerBarContainer.addChild(power);
        this.powerBar = power.getComponent(PowerBar);
        this.PropertyBarContainer.on(cc.Node.EventType.TOUCH_END, () => {
            const expData = RaceData.s_instance.getManager("Employee").getEmployeeExpDataById(this.EmployeeId);
            WindowHelper.s_instance.openWnd("EmployeeAttributeDetail", null, [expData]);
        })
        for (let i = 0; i < 3; i++) {
            const property = cc.instantiate(this.PropertyBarPrefab);
            this.PropertyBarContainer.addChild(property);
            this.propertyBar.push(property.getComponent(PropertyBar));
        }
    }

    private refPower(exp: RaceEmployeeExp) {
        if (this.powerBar) {
            const powerData = exp.getPower();
            this.powerBar.init(powerData.currentPower, powerData.maxPower);
        }
    }

    private refProperty(attr: EmployeeAttr) {
        this.propertyBar.forEach((propertyBar, i) => propertyBar.init(i + 1, attr));
    }

    private setSkillList(expData: RaceEmployeeExp) {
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
    }

    private refSkill(expData: RaceEmployeeExp) {
        const skills = expData.getSkills();
        skills.forEach((skillId, index) => {
            this.skillListItem[index].init(skillId);
        })
    }

    onHelpBtnClicked() {
        RaceWindowHelper.s_instance.openWnd(RaceWindowName.PropertyTip);
    }

    prevEmployee() {
        const expData = RaceData.s_instance.getManager("Employee").getPrevEmployee(this.EmployeeId);
        this.EmployeeId = expData.getUniqueId();
        this.setSkillList(expData);
        this.refEmployee();
    }

    nextEmployee() {
        const expData = RaceData.s_instance.getManager("Employee").getNextEmployee(this.EmployeeId);
        this.EmployeeId = expData.getUniqueId();
        this.setSkillList(expData);
        this.refEmployee();
    }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceEmployeeDetail);
    }

}
