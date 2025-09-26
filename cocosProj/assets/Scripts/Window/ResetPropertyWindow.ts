import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import { CLICKLOCK, Check } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import RequireLabelHelper from "../../Scripts/Utils/RequireLabelHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu('Window/ResetPropertyWindow')
export default class ResetPropertyWindow extends BaseWindow {
    @property(cc.Label)
    diamondLbl: cc.Label = null;

    private employeeId: number;

    onShown(args?: any[]) {
        this.employeeId = args[0];
        if (GameDef.SystemInclude.serverSettlement) {
            // todo 免广告特权
            const require = GameDef.EmployeeConst.resetPropertyRequire;
            this.diamondLbl.string = require.toString();
            RequireLabelHelper.checkDiamondEnough(this.diamondLbl, require);
        } else {
            if (PropertyManager.s_instance.get("FreeVideoConfig").freeBaptizeProperty > 0) {
                this.diamondLbl.string = `免费`;
            } else {
                const require = GameDef.EmployeeConst.resetPropertyRequire;
                this.diamondLbl.string = require.toString();
                RequireLabelHelper.checkDiamondEnough(this.diamondLbl, require);
            }
        }
    }

    onHide() {

    }

    @CLICKLOCK(1)
    @Check(GameDataManager.s_instance.NetWordCheck)
    onConfirmBtnClicked() {
        if (GameDef.SystemInclude.serverSettlement) {
            GModel.employee.resetProperty(this.employeeId);
        } else {
            const expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.employeeId);
            const _OldProperty = { offset: expData.offset.map(e => e), grow: expData.grow.map(e => e) };
            const beforeAttr = expData.getAttr();
            const hasReset = EmployeeManager.s_instance.resetProperty(this.employeeId);
            GameDataManager.s_instance.saveToServer();
            if (hasReset) {
                WindowHelper.s_instance.closeWnd(WindowName.ResetProperty, () => {
                    const _newProperty = { offset: expData.offset.map(e => e), grow: expData.grow.map(e => e) };
                    WindowHelper.s_instance.openWnd("ResetSuccess", null, [beforeAttr, expData, _OldProperty, _newProperty,this.employeeId]);
                });
            }
        }
    }
}