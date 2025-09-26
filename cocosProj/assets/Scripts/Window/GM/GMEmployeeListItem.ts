import SkillListItem from "../../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import Icon from "../../../Scripts/Components/UI/Icon";
import EmployeeManager, { EmployeeExp } from "../../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import { EmployeeTbl } from "../../../Scripts/tblDataManager/EmployeeTbl";

const { ccclass, property } = cc._decorator;

@ccclass
export default class GMEmployeeListItem extends cc.Component {
    @property(cc.Label) EmpName: cc.Label = null;
    @property(cc.Label) EmpLevel: cc.Label = null;
    @property(cc.Label) EmpNegotiate: cc.Label = null;
    @property(cc.Node) skillsNode: cc.Node = null;

    private tbl: EmployeeTbl = null;
    public expData: EmployeeExp = null;
    init(UniqueId: number) {
        this.expData = EmployeeManager.s_instance.getEmployeeExpDataById(UniqueId);
        let id = this.expData.getId();
        this.tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id);

        this.node.getChildByName("IconItem").getComponent(Icon).init(id, this.expData.getStar());

        this.EmpName.string = this.tbl.Name;
        this.EmpLevel.string = `${this.expData.level + 1}`;
        this.EmpNegotiate.string = `${this.expData.getNegotiation()}`;

        let skills = this.expData.getSkills();
        for (let i = 0; i < skills.length; i++) {
            if (skills[i] && !this.tbl.SpecialSkill.includes(skills[i])) {
                this.skillsNode.children[i].active = true;
                this.skillsNode.children[i].getComponent(SkillListItem).init(skills[i]);

                var clickEventHandler = new cc.Component.EventHandler();
                clickEventHandler.target = this.node; // 这个 node 节点是你的事件处理代码组件所属的节点
                clickEventHandler.component = "GMEmployeeListItem";// 这个是代码文件名
                clickEventHandler.handler = "onClickSkill";
                clickEventHandler.customEventData = `${skills[i]}`;
                this.skillsNode.children[i].getComponent(cc.Button).clickEvents.push(clickEventHandler);
            }
        }
    }

    /** 点击技能*/
    onClickSkill(event, customEventData) {
        console.log("btn:", customEventData);
        WindowHelper.s_instance.openWnd("GMSkillsWindow", () => {
            this.init(this.expData.getUniqueId());
        }, [Number(customEventData), this.expData]);
    }


}
