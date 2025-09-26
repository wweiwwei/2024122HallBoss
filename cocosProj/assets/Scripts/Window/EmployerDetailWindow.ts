import Employee from "../../Scripts/Components/Games/Roles/Employee";
import SkillListItem from "../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import KnapsackListItem from "../Components/UI/Knapsack/KnapsackListItem";
import { ItemDataHelper } from "../DataManager/NewBossOrderManager";
import { NewBagGiftTbl } from "../tblDataManager/NewBagGiftTbl";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/EmployerDetailWindow")
export default class EmployerDetailWindow extends BaseWindow {

    @property(cc.SpriteFrame) nameList: cc.SpriteFrame[] = [];
    @property(cc.SpriteFrame) bgList: cc.SpriteFrame[] = [];
    @property(cc.SpriteFrame) skillList: cc.SpriteFrame[] = [];
    @property(cc.Prefab) EmployeePrefab: cc.Prefab = null;
    @property(cc.Node) empNode: cc.Node = null;
    @property(cc.Sprite) empName: cc.Sprite = null;
    @property(cc.Sprite) empBg: cc.Sprite = null;
    @property(cc.Sprite) empSkill: cc.Sprite = null;
    @property(cc.Sprite) bubble: cc.Sprite = null;
    @property(SkillListItem) skill: SkillListItem = null;
    @property(cc.Label) desc: cc.Label = null;

    @property(cc.Prefab) knapsackListItem: cc.Prefab = null
    @property(cc.Node) contentNode: cc.Node = null
    private resMap: { [id: number]: number } = { 14017: 0, 14020: 1, 14013: 2, 14006: 3 }
    onShown(args?: [{ empId: number, tbl: NewBagGiftTbl }]) {
        if (this.contentNode.children.length > 0) {
            this.contentNode.removeAllChildren()
        }
        const employeeNode = cc.instantiate(this.EmployeePrefab);
        employeeNode.getComponent(Employee).init(args[0].empId);
        this.empNode.addChild(employeeNode)
        this.empName.spriteFrame = this.nameList[this.resMap[args[0].empId]]
        this.empBg.spriteFrame = this.bgList[this.resMap[args[0].empId]]
        this.empSkill.spriteFrame = this.skillList[this.resMap[args[0].empId]]

        const emptbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(args[0].empId)
        const skill = emptbl.SpecialSkill[0];
        this.skill.init(skill);
        this.desc.string = `介绍:${emptbl.Descriptions[0]}`;

        const items = ItemDataHelper.formatItemsFromList(args[0].tbl.reward);
        for (let i = 0; i < items.length; i++) {
            const element = items[i];
            let node = cc.instantiate(this.knapsackListItem)
            let script = node.getComponent(KnapsackListItem)
            script.init(element.id, element.count)
            node.setParent(this.contentNode)
        }
    }

    onHide() {
    }
}
