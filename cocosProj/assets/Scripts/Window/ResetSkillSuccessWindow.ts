import SkillListItem from "../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import KnapsackManager from "../DataManager/KnapsackManager";
import { CLICKLOCK, Check } from "../Framework/Decorator";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu('Window/ResetSkillSuccessWindow')
export default class ResetSkillSuccessWindow extends BaseWindow {
    @property(cc.Node) OldSkillNode: cc.Node = null;
    @property(cc.Node) NewSkillNode: cc.Node = null;
    @property(cc.Node) ArrowsNode: cc.Node = null;
    @property(cc.Node) ReseBtn: cc.Node = null;

    private _oldSkill: number[] = [];
    private _newSkill: number[] = [];
    private employeeUniqueId: number;

    private skillSelected: number[] = null
    onShown(args?: any[]) {
        if (args && args[3])
            this.skillSelected = args[3]
        if (GameDef.SystemInclude.serverSettlement) {
            const uniqueId: number = args[0]
            const newSkill: number[] = args[1]
            const exp = GModel.employee.getEmployeeByUniqueId(uniqueId);
            let tbl = exp.tbl;
            // 关闭没有必要的节点
            for (let i = 0; i < this.OldSkillNode.children.length; i++) {
                this.OldSkillNode.children[i].active = false;
                this.NewSkillNode.children[i].active = false;
                this.ArrowsNode.children[i].active = false;
            }

            for (let i = 0; i < exp.skills.length; i++) {
                if (tbl.SpecialSkill.indexOf(exp.skills[i]) > -1) continue;
                this.OldSkillNode.children[i].active = true;
                this.OldSkillNode.children[i].getComponent(SkillListItem).init(exp.skills[i]);
            }

            for (let i = 0; i < newSkill.length; i++) {
                if (tbl.SpecialSkill.indexOf(exp.skills[i]) > -1) continue;
                this.NewSkillNode.children[i].active = true;
                this.NewSkillNode.children[i].getComponent(SkillListItem).init(newSkill[i]);
            }

            for (let i = 0; i < exp.skills.length; i++) {
                if (tbl.SpecialSkill.indexOf(exp.skills[i]) > -1) continue;
                this.ArrowsNode.children[i].active = true;
            }
        } else {
            this.employeeUniqueId = args[0];
            this._oldSkill = args[1];
            this._newSkill = args[2];
            let tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(EmployeeManager.s_instance.getEmployeeExpDataById(this.employeeUniqueId).getId());
            console.log(" this.employeeUniqueId:", this.employeeUniqueId, "_old:", this._oldSkill, "_new:", this._newSkill, "tbl:", tbl);

            // 关闭没有必要的节点
            for (let i = 0; i < this.OldSkillNode.children.length; i++) {
                this.OldSkillNode.children[i].active = false;
                this.NewSkillNode.children[i].active = false;
                this.ArrowsNode.children[i].active = false;
            }

            for (let i = 0; i < this._oldSkill.length; i++) {
                if (tbl.SpecialSkill.indexOf(this._oldSkill[i]) > -1) continue;
                this.OldSkillNode.children[i].active = true;
                this.OldSkillNode.children[i].getComponent(SkillListItem).init(this._oldSkill[i]);
            }

            for (let i = 0; i < this._newSkill.length; i++) {
                if (tbl.SpecialSkill.indexOf(this._oldSkill[i]) > -1) continue;
                this.NewSkillNode.children[i].active = true;
                this.NewSkillNode.children[i].getComponent(SkillListItem).init(this._newSkill[i]);
            }

            for (let i = 0; i < this._oldSkill.length; i++) {
                if (tbl.SpecialSkill.indexOf(this._oldSkill[i]) > -1) continue;
                this.ArrowsNode.children[i].active = true;
            }
        }

        const count = KnapsackManager.s_instance.getGoodsById(GameDef.skillLockId);
        if (count >= this.skillSelected.length) {
        }
        else {
            this.ReseBtn.active = false
        }
    }

    onHide() {
        if (GameDef.SystemInclude.serverSettlement) {

        } else {
            const data = PropertyManager.s_instance.get("SkillResetPackInfo");
            data.accTime += 1;
            PropertyManager.s_instance.set("SkillResetPackInfo", data);
        }
    }

    saveSkill() {
        if (GameDef.SystemInclude.serverSettlement) {
            GModel.employee.resetSkillConfirm();
        } else {
            EmployeeManager.s_instance.getEmployeeExpDataById(this.employeeUniqueId).saveSkill(this._newSkill);
            GameDataManager.s_instance.saveToServer();
            this.onCloseBtnClicked(null, "ResetSkillSuccessWindow");
        }
    }


    @CLICKLOCK(1)
    @Check(GameDataManager.s_instance.NetWordCheck)
    onReseBtn() {
        if (GameDef.SystemInclude.serverSettlement) {
            GModel.employee.resetSkill(this.employeeUniqueId, this.skillSelected);
        } else {
            const count = KnapsackManager.s_instance.getGoodsById(GameDef.skillLockId);
            if (count >= this.skillSelected.length) {
            }
            else {
                this.ReseBtn.active = false
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_15);
            }
            let tbl = GTable.getEmployeeTblById(EmployeeManager.s_instance.getEmployeeExpDataById(this.employeeUniqueId).getId());
            let _oldSkill = EmployeeManager.s_instance.getAllSkill(this.employeeUniqueId); // 旧的技能
            let _newSkill = EmployeeManager.s_instance.resetSkill(this.employeeUniqueId, this.skillSelected); // 新的技能
            if (_newSkill) {
                GameDataManager.s_instance.saveToServer();
                if (_newSkill.length == 1 && _newSkill[0] == tbl.SpecialSkill) {
                    ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_13);
                } else {
                    // 打开重置弹窗 
                    WindowHelper.s_instance.closeWnd(WindowName.ResetSkillSuccessWindow);
                    WindowHelper.s_instance.openWnd("ResetSkillSuccessWindow", null, [this.employeeUniqueId, _oldSkill, _newSkill, this.skillSelected]);

                }
            }
        }
    }

}