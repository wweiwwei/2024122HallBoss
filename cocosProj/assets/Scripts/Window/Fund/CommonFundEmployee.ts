import Employee from "../../../Scripts/Components/Games/Roles/Employee";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import FundHelper from "../../../Scripts/DataManager/Pack/FundHelper";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import UIHelper from "../../../Scripts/Utils/UIHelper";


const { ccclass, property } = cc._decorator;

@ccclass
export default class CommonFundEmployee extends BaseComp {

    @property(cc.Label)
    NameLabel: cc.Label = null;

    @property(cc.Sprite)
    QualitySp: cc.Sprite = null;

    @property(cc.Node)
    EmployeeContainer: cc.Node = null;

    @property(cc.Prefab)
    EmployeePrefab: cc.Prefab = null;

    @property(cc.Label)
    SkillLabel: cc.Label = null;

    @property(cc.Label)
    DayLabel: cc.Label = null;

    init(fundId: number) {
        const config = FundHelper.s_instance.getFundConfigByFundId(fundId);
        const employeeId = config.Employee;
        if (employeeId > 0) {
            this.node.active = true;
            const node = cc.instantiate(this.EmployeePrefab);
            this.EmployeeContainer.addChild(node);
            node.getComponent(Employee).init(employeeId, true);
            const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(employeeId);
            this.QualitySp.spriteFrame = GlobalResource.getEmployeeQualityCharByQuality(tbl.Quality);
            this.NameLabel.string = tbl.Name;
            const specialSkill = tbl.SpecialSkill[0];
            const skillTbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(specialSkill);
            this.SkillLabel.string = "技能：" + UIHelper.getSkillDesc(skillTbl);
            this.DayLabel.string = config.EmployeeDayObtain.toString();
        } else {
            this.node.active = false;
            return;
        }
    }

}
