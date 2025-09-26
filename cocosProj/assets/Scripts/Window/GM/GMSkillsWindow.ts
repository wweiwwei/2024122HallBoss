import SkillListItem from "../../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import EmployeeManager, { EmployeeExp } from "../../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import { SkillsTbl } from "../../../Scripts/tblDataManager/SkillsTbl";
import ArrayTool from "../../../Scripts/Utils/ArrayTool";

const { ccclass, property } = cc._decorator;

@ccclass
export default class GMSkillsWindow extends BaseWindow {
    @property(SkillListItem) skillListItem: SkillListItem = null;
    @property(cc.Node) contentNode: cc.Node = null;

    private tbls: SkillsTbl[] = null;
    private Complete: cc.Node = null;
    private oldId: number = 0;
    private newId: number = 0;
    public expData: EmployeeExp = null;
    onShown(args?: any[]) {
        this.expData = args[1];
        this.skillListItem.init(args[0]);
        this.tbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllSkillsTbl());
        for (let i = 0; i < this.tbls.length; i++) {
            if (EmployeeManager.s_instance.isSpecialSkill(this.tbls[i].id)) continue;
            let node = cc.instantiate(this.skillListItem.node);
            node.parent = this.contentNode;
            node.getComponent(SkillListItem).init(this.tbls[i].id);
            if (this.tbls[i].id == args[0]) {
                node.getChildByName("complete").active = true;
                this.Complete = node;
                this.oldId = this.tbls[i].id;
            }

            var clickEventHandler = new cc.Component.EventHandler();
            clickEventHandler.target = this.node; // 这个 node 节点是你的事件处理代码组件所属的节点
            clickEventHandler.component = "GMSkillsWindow";// 这个是代码文件名
            clickEventHandler.handler = "onClickSkill";
            clickEventHandler.customEventData = `${this.tbls[i].id}`;
            node.getComponent(cc.Button).clickEvents.push(clickEventHandler);
        }
    }

    onHide() {

    }

    onClickSkill(event, customEventData) {
        console.log("btn:", customEventData);
        this.Complete.getChildByName("complete").active = false;
        this.Complete = event.target;
        this.Complete.getChildByName("complete").active = true;
        this.newId = Number(customEventData);
    }

    onClickCount() {
        if (this.oldId == this.newId) {
            super.onCloseBtnClicked(null, "GMSkillsWindow");
            return;
        }
        let UniqueId = this.expData.getUniqueId();
        let _oldSkill = EmployeeManager.s_instance.getAllSkill(UniqueId); // 旧的技能
        let _newSkill = [];
        for (let i = 0; i < _oldSkill.length; i++) {
            if (this.oldId == _oldSkill[i]) {
                _newSkill.push(this.newId);
            } else {
                _newSkill.push(_oldSkill[i]);
            }
        }
        EmployeeManager.s_instance.getEmployeeExpDataById(UniqueId).saveSkill(_newSkill);
        super.onCloseBtnClicked(null, "GMSkillsWindow");
    }


}
