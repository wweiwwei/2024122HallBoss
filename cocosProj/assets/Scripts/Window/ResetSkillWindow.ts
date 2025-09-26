import SkillListItem from "../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import { CLICKLOCK, Check } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import RequireLabelHelper from "../../Scripts/Utils/RequireLabelHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu('Window/ResetSkillWindow')
export default class ResetSkillWindow extends BaseWindow {
    @property(cc.Label)
    diamondLbl: cc.Label = null;

    @property(cc.Label)
    remainLocking: cc.Label = null;

    @property([cc.Node])
    checks: cc.Node[] = [];

    @property(SkillListItem)
    skills: SkillListItem[] = [];

    private employeeUniqueId: number;
    private skillSelected: number[] = [];

    onShown(args?: any[]) {
        if (GameDef.SystemInclude.serverSettlement) {
            // todo 免广告特权
            this.employeeUniqueId = args[0];
            this.diamondLbl.string = GameDef.EmployeeConst.resetSkillRequire.toString();
            RequireLabelHelper.checkDiamondEnough(this.diamondLbl, GameDef.EmployeeConst.resetSkillRequire);
            this.refSkill();
            this.refSelected();
            this.remainLocking.string = "x" + KnapsackManager.s_instance.getGoodsById(GameDef.skillLockId);
        } else {
            this.employeeUniqueId = args[0];
            if (PropertyManager.s_instance.get("FreeVideoConfig").freeBaptizeSkill > 0) {
                this.diamondLbl.string = MultilingualAllCode.Global.common_tip.free;
            } else {
                this.diamondLbl.string = GameDef.EmployeeConst.resetSkillRequire.toString();
                RequireLabelHelper.checkDiamondEnough(this.diamondLbl, GameDef.EmployeeConst.resetSkillRequire);
            }
            this.refSkill();
            this.refSelected();
            this.remainLocking.string = "x" + KnapsackManager.s_instance.getGoodsById(GameDef.skillLockId);
        }
    }

    onHide() {

    }

    private refSkill() {
        if (GameDef.SystemInclude.serverSettlement) {
            const expData = GModel.employee.getEmployeeByUniqueId(this.employeeUniqueId);
            const tbl = expData.tbl;
            const skills = expData.skills;
            this.skills.forEach(s => s.node.active = false);
            let i = 0;
            skills.forEach((skillId, index) => {
                if (tbl.SpecialSkill.indexOf(skillId) === -1) {
                    this.skills[i].init(skillId);
                    this.skills[i].node.active = true;
                    i++;
                }
            })
        } else {
            const expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.employeeUniqueId);
            const tbl = expData.getEmployeeTbl();
            const skills = expData.getSkills();
            this.skills.forEach(s => s.node.active = false);
            let i = 0;
            skills.forEach((skillId, index) => {
                if (tbl.SpecialSkill.indexOf(skillId) === -1) {
                    this.skills[i].init(skillId);
                    this.skills[i].node.active = true;
                    i++;
                }
            })
        }
    }

    @CLICKLOCK(1)
    @Check(GameDataManager.s_instance.NetWordCheck)
    onConfirmBtnClicked() {
        if (GameDef.SystemInclude.serverSettlement) {
            GModel.employee.resetSkill(this.employeeUniqueId, this.skillSelected);
        } else {
            let tbl = GTable.getEmployeeTblById(EmployeeManager.s_instance.getEmployeeExpDataById(this.employeeUniqueId).getId());
            let _oldSkill = EmployeeManager.s_instance.getAllSkill(this.employeeUniqueId); // 旧的技能
            let _newSkill = EmployeeManager.s_instance.resetSkill(this.employeeUniqueId, this.skillSelected); // 新的技能
            if (_newSkill) {
                GameDataManager.s_instance.saveToServer();
                if (_newSkill.length == 1 && _newSkill[0] == tbl.SpecialSkill) {
                    ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_13);
                } else {
                    // 打开重置弹窗
                    WindowHelper.s_instance.openWnd("ResetSkillSuccessWindow", null, [this.employeeUniqueId, _oldSkill, _newSkill, this.skillSelected]);
                    WindowHelper.s_instance.closeWnd(WindowName.ResetSkill);
                }
            }
        }
    }

    onCheckClick(e, data) {
        if (GameDef.SystemInclude.serverSettlement) {
            const index = Number(data);
            const existIndex = this.skillSelected.indexOf(index);
            if (existIndex > -1) {
                this.skillSelected.splice(existIndex, 1);
                this.refSelected();
            } else {
                if (this.skillSelected.length >= 2) {
                    ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_14);
                } else {
                    const count = GModel.knapsack.getStorageById(GameDef.skillLockId);
                    if (count >= this.skillSelected.length + 1) {
                        this.skillSelected.push(index);
                        this.refSelected();
                    } else {
                        ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_15);
                    }
                }
            }
        } else {
            const index = Number(data);
            const existIndex = this.skillSelected.indexOf(index);
            if (existIndex > -1) {
                this.skillSelected.splice(existIndex, 1);
                this.refSelected();
            } else {
                if (this.skillSelected.length >= 2) {
                    ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_14);
                } else {
                    const count = KnapsackManager.s_instance.getGoodsById(GameDef.skillLockId);
                    if (count >= this.skillSelected.length + 1) {
                        this.skillSelected.push(index);
                        this.refSelected();
                    } else {
                        ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_15);
                    }
                }
            }
        }
    }

    refSelected() {
        this.checks.forEach(node => node.active = false);
        this.skillSelected.forEach(i => this.checks[i].active = true);
    }

}