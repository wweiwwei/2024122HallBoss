import Employee from "../../Scripts/Components/Games/Roles/Employee";
import SkillListItem from "../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/EmployeeSurmountWindow")
export default class EmployeeSurmountWindow extends BaseWindow {

    @property(cc.Label) NameLabel: cc.Label = null;
    @property([cc.Label]) BeforeLabels: cc.Label[] = [];
    @property([cc.Label]) AfterLabels: cc.Label[] = [];
    @property(cc.Node) newSkillNode: cc.Node = null;
    @property(cc.Node) EmployeeNode: cc.Node = null;
    @property(cc.Prefab) EmployeePrefab: cc.Prefab = null;
    @property(SkillListItem) skillListItem: SkillListItem = null;
    @property([cc.Color]) nameLabelColors: cc.Color[] = [];
    @property(cc.Label) currentMaxLvLabel: cc.Label = null;
    @property(cc.Label) negotiateLabel: cc.Label = null;

    @property([cc.Label]) maxlv: cc.Label[] = [];
    @property([cc.Label]) maxquality: cc.Label[] = [];
    @property([cc.Label]) maxstar: cc.Label[] = [];

    private id: number;
    private Employee: Employee;

    onShown(args?: any[]) {
        SoundTool.playEffect(GameDef.SoundReward);
        const node = cc.instantiate(this.EmployeePrefab);
        node.setScale(3);
        this.EmployeeNode.addChild(node);
        this.Employee = node.getComponent(Employee);
        this.id = args[0];
        this.refProperty();
    }

    onHide() {

    }

    refProperty() {
        const expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.id);
        this.Employee.init(expData.getId(), true);
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(expData.getId());
        this.NameLabel.string = tbl.Name;
        this.NameLabel.node.color = this.nameLabelColors[tbl.Quality > 3 ? 3 : tbl.Quality];
        let openCount = expData.getEmployeeOpenSurmountCount()
        this.maxlv[0].string = `${(50 + (openCount - 1) * 10)}`
        this.maxlv[1].string = `${(50 + (openCount) * 10).toString()}`

        this.maxquality[0].string = `+${(5 + (openCount - 1))}`
        this.maxquality[1].string = `+${(5 + (openCount))}`

        this.maxstar[0].string = `+${(5 + (openCount - 1))}`
        this.maxstar[1].string = `+${(5 + (openCount))}`
    }

}
