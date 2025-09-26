import Employee from "../../Scripts/Components/Games/Roles/Employee";
import SelectEmployee from "../../Scripts/Components/Games/SelectEmployee";
import ArrangeListItem from "../../Scripts/Components/UI/ArrangeListItem";
import PowerBar from "../../Scripts/Components/UI/Employee/PowerBar";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager, { EmployeeWorkingState } from "../../Scripts/DataManager/EmployeeManager";
import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import FormulaManager from "../../Scripts/DataManager/FormulaManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import SalesStationManager from "../../Scripts/DataManager/SalesStationManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import BuffHelper from "../../Scripts/Helper/BuffHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import UIHelper from "../../Scripts/Utils/UIHelper";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/ArrangeWindow")
export default class ArrangeWindow extends BaseWindow {
    @property(cc.Node) startBtn: cc.Node = null;
    @property(cc.Node) endBtn: cc.Node = null;
    @property(cc.Label) facilityName: cc.Label = null;
    @property(cc.Node) employeeNode: cc.Node = null;
    @property(cc.Prefab) employeePrefab: cc.Prefab = null;
    @property(cc.Node) selectWindowContainer: cc.Node = null;
    @property(cc.Prefab) selectWindowPrefab: cc.Prefab = null;
    @property(cc.Sprite) skillIconSp: cc.Sprite = null;
    @property(cc.Label) skillDesc: cc.Label = null;
    @property(cc.SpriteFrame) skillFalseImg: cc.SpriteFrame = null;
    @property([cc.Label]) propertyLabels: cc.Label[] = [];
    @property([cc.Node]) BuffLayoutNodes: cc.Node[] = [];
    @property(cc.Node) BuffStrContainer: cc.Node = null;
    @property(cc.Label) LvLabel: cc.Label = null;
    @property(cc.Label) EmployeeName: cc.Label = null;
    @property(cc.Node) powerContainer: cc.Node = null;
    @property(cc.Prefab) powerPrefab: cc.Prefab = null;
    @property(cc.Label) LvRequire: cc.Label = null;
    @property(cc.Sprite) QualitySp: cc.Sprite = null;
    @property(cc.Node) AddBtn: cc.Node = null;
    @property(cc.Node) ValidSkillNode: cc.Node = null;
    @property(cc.Label) EntertainmentLabel: cc.Label = null;
    @property(cc.Prefab) ItemPrefab: cc.Prefab = null;
    @property(cc.Node) contentNode: cc.Node = null;
    @property(cc.Node) scrollNode: cc.Node = null;
    @property(cc.Node) weakGuide: cc.Node = null;
    private facilityId: number = -1;
    private employeeUniqueId: number = -1;
    private arranged = false;
    private employee: Employee = null;
    private selectWindow: SelectEmployee;

    private powerBar: PowerBar;
    private needGuide: boolean = false;//需要引导指示的时候会给玩家一个弱指引，先选员工后选上班按钮
    onShown(args: [number, boolean]) {
        const powerBarNode = cc.instantiate(this.powerPrefab);
        this.powerContainer.addChild(powerBarNode);
        this.powerBar = powerBarNode.getComponent(PowerBar);

        this.facilityId = args[0];
        this.needGuide = args[1] || false;
        const facilityName = GameDataManager.s_instance.getConfigPool().getFacilityTblById(this.facilityId).Name;
        this.facilityName.string = facilityName;
        const FacilityExpData = FacilityManager.s_instance.getFacilityExp(this.facilityId);
        const LvLimit = FacilityExpData.getEmployeeLvLimit();
        this.LvRequire.string = LvLimit.toString();
        const node = cc.instantiate(this.employeePrefab);
        this.employeeNode.addChild(node);
        this.employee = node.getComponent(Employee);
        this.employeeUniqueId = FacilityManager.s_instance.getEmployeeSlot(this.facilityId);
        const expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.employeeUniqueId);
        if (expData) {
            this.arranged = true;
            this.QualitySp.node.active = true;
            this.AddBtn.active = false;
            this.powerBar.node.active = true;
            this.QualitySp.spriteFrame = GlobalResource.getEmployeeQualityChar(expData.getId());
        } else {
            this.powerBar.node.active = false;
            this.QualitySp.node.active = false;
            this.AddBtn.active = true;
            this.arranged = false;
            this.employeeUniqueId = -1;
            FacilityManager.s_instance.setEmployeeSlot(this.facilityId, -1);
        }
        this.refWindow();
        const SelectWindow = cc.instantiate(this.selectWindowPrefab);
        SelectWindow.getComponent(cc.Button).enabled = false;

        this.selectWindowContainer.addChild(SelectWindow);
        this.selectWindow = SelectWindow.getComponent(SelectEmployee);

        this.selectWindow.init((uniqueId) => {
            if (this.arranged) {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_5);
            } else {
                if (this.needGuide) {
                    this.weakGuide.active = true
                }
                if (this.employeeUniqueId == uniqueId) {
                    this.employeeUniqueId = -1;
                } else {
                    this.employeeUniqueId = uniqueId;
                }
                this.refWindow();
            }
        }, -1, LvLimit, () => {
            if (!this.arranged) {
                this.employeeUniqueId = -1;
                this.refWindow();
            }
        }, -1, this.needGuide)
        const FacilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(this.facilityId);
        if (FacilityTbl.Type === 2) {
            this.EntertainmentLabel.node.active = false;
            this.ValidSkillNode.active = false;
            this.EntertainmentLabel.string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.facilityBuffStr.Entertainment, [
                FacilityExpData.getEntertainmentPowerRecover().toString()]);
            this.startBtn.getChildByName("txt").getComponent(cc.Label).string = MultilingualAllCode.GameDef.facilityBuffStr.Relax;
            this.endBtn.getChildByName("txt").getComponent(cc.Label).string = MultilingualAllCode.GameDef.facilityBuffStr.EndRelax;
        } else {
            this.EntertainmentLabel.node.active = false;
            this.ValidSkillNode.active = true;
            this.startBtn.getChildByName("txt").getComponent(cc.Label).string = MultilingualAllCode.GameDef.facilityBuffStr.Work;
            this.endBtn.getChildByName("txt").getComponent(cc.Label).string = MultilingualAllCode.GameDef.facilityBuffStr.EndWork;
        }
    }

    refWindow(playSpecialIdle = false) {
        this.contentNode.removeAllChildren();
        if (this.arranged) {
            this.startBtn.active = false;
            this.endBtn.active = true;
            this.BuffStrContainer.stopAllActions();
            this.BuffStrContainer.opacity = 255;
        } else {
            this.startBtn.active = true;
            this.endBtn.active = false;
            if (this.employeeUniqueId > -1) {
                this.startBtn.getComponent(cc.Button).interactable = true;
            } else {
                this.startBtn.getComponent(cc.Button).interactable = false;
            }
            cc.tween(this.BuffStrContainer)
                .repeatForever(cc.tween(this.BuffStrContainer)
                    .to(GameDef.buffStringBreath.DurationToMin, { opacity: GameDef.buffStringBreath.MinOpacity }, { easing: GameDef.buffStringBreath.easingType })
                    .to(GameDef.buffStringBreath.DurationToMax, { opacity: GameDef.buffStringBreath.MaxOpacity }, { easing: GameDef.buffStringBreath.easingType }))
                .start();
        }
        if (this.employeeUniqueId > -1) {
            this.powerBar.node.active = true;
            this.AddBtn.active = false;
            this.employee.node.active = true;
            const expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.employeeUniqueId);
            this.employee.init(expData.getId(), playSpecialIdle);
            const powerData = expData.getPower();
            this.powerBar.init(powerData.currentPower, powerData.maxPower);
            const attr = expData.getAttr();
            this.propertyLabels[0].string = Math.round(attr.finalProperty.strength).toString();
            this.propertyLabels[1].string = Math.round(attr.finalProperty.wit).toString();
            this.propertyLabels[2].string = Math.round(attr.finalProperty.speed).toString();
            const buffs = BuffHelper.getFacilitySlotBuffText(this.facilityId, this.employeeUniqueId);
            UIHelper.setMultiPartLabel(this.BuffLayoutNodes[0], buffs.strength);
            UIHelper.setMultiPartLabel(this.BuffLayoutNodes[1], buffs.wit);
            UIHelper.setMultiPartLabel(this.BuffLayoutNodes[2], buffs.speed);
            this.skillIconSp.node.active = false;
            for (let i = 0; i <= expData.getSkills().length; i++) {
                const tbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(expData.getSkills()[i]);
                const item = cc.instantiate(this.ItemPrefab);
                if (tbl && UIHelper.getSkillDesc(tbl)) {
                    item.getComponent(ArrangeListItem).init(tbl);
                    this.contentNode.addChild(item);
                }
            }

            const employeeTbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(expData.getId());
            this.EmployeeName.string = employeeTbl.Name;
            this.LvLabel.string = (expData.level + 1).toString();
            this.QualitySp.node.active = true;
            this.QualitySp.spriteFrame = GlobalResource.getEmployeeQualityChar(expData.getId());
        } else {
            this.powerBar.node.active = false;
            this.AddBtn.active = true;
            this.QualitySp.node.active = false;
            this.employee.node.active = false;
            this.powerBar.init(0, 0);
            this.propertyLabels.forEach(Label => Label.string = '?')
            this.BuffLayoutNodes.forEach(node => {
                UIHelper.setMultiPartLabel(node, ['', '']);
            })
            this.LvLabel.string = '?'
            this.EmployeeName.string = '';
            this.skillIconSp.spriteFrame = this.skillFalseImg;
            this.skillDesc.string = '?';
        }
    }

    onStartBtnClick() {
        this.needGuide = false
        this.weakGuide.active = false;
        const expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.employeeUniqueId);
        const WorkState = expData.getWorkingState();
        switch (WorkState) {
            case EmployeeWorkingState.Exploring://探险不可随时收回
                break;
            case EmployeeWorkingState.Working://员工在做其他事时需二次确认
            case EmployeeWorkingState.Relaxing:
            case EmployeeWorkingState.SalesStationWorking:
                if (this.isFacilityAutoMake()) {
                    ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_EmployeeChange);
                    return;
                }
                let TipStr: string = ''
                if (WorkState === EmployeeWorkingState.Working || WorkState === EmployeeWorkingState.Relaxing) {
                    const allWorking = FacilityManager.s_instance.getAllEmplyeeSlot();
                    let fid: number = Number(Object.keys(allWorking).filter(id => allWorking[id] === expData.getUniqueId())[0]);
                    const tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(fid);
                    TipStr = (tbl.Type === 2 ?
                        LanguageTool.paramAppend(MultilingualAllCode.GameDef.RelaxingConfirmStr, [tbl.Name]) :
                        LanguageTool.paramAppend(MultilingualAllCode.GameDef.WorkingConfirmStr, [tbl.Name]))
                } else {
                    TipStr = MultilingualAllCode.ArrangeWindow.text1;
                }

                WindowHelper.s_instance.openWnd("CommonConfirm", null, [TipStr, () => {
                    this.changeEmployee(WorkingType.Facility);
                }, null]);
                break;
            default:
                this.changeEmployee(WorkingType.Facility);
        }
    }
    // 检测是否跟离线制作关联，若关联，无法操作
    isFacilityAutoMake() {
        const autoMake = PropertyManager.s_instance.get("makeVideoData");
        for (let item of autoMake) {
            if (item.makeId > 0) {
                const fId = FormulaManager.s_instance.getFacilityById(item.makeId);
                if (fId === this.facilityId) {
                    return true;
                }
            }
        }
        return false
    }
    changeEmployee(workType: WorkingType) {
        if (this.isFacilityAutoMake()) {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_EmployeeChange);
            return;
        }
        if (FacilityManager.s_instance.checkIsInfacility(this.employeeUniqueId)) {
            FacilityManager.s_instance.setEmployeeSlot(this.facilityId, -1)
        }
        if (SalesStationManager.s_instance.checkIsWorkingInSalesStation(this.employeeUniqueId)) {
            SalesStationManager.s_instance.setEmployeeFreeInSalesStation(this.employeeUniqueId);
        }
        if (workType === WorkingType.Facility) {//这个页面目前只有建筑上班相关
            if (FacilityManager.s_instance.setEmployeeSlot(this.facilityId, this.employeeUniqueId)) {
                this.arranged = true;
                this.refWindow(true);
                this.employee.showArrangeDialogue();
                this.selectWindow.refState();
            }
        }
    }

    onEndBtnClick() {
        if (this.isFacilityAutoMake()) {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_EmployeeChange);
            return;
        }
        if (SalesStationManager.s_instance.checkIsWorkingInSalesStation(this.employeeUniqueId)) {
            if (SalesStationManager.s_instance.setEmployeeFreeInSalesStation(this.employeeUniqueId)) {
                this.arranged = false;
                this.employeeUniqueId = -1;
                this.refWindow();
                this.selectWindow.refState();
            }
        }
        if (FacilityManager.s_instance.checkIsInfacility(this.employeeUniqueId)) {
            if (FacilityManager.s_instance.setEmployeeSlot(this.facilityId, -1)) {
                this.arranged = false;
                this.employeeUniqueId = -1;
                this.refWindow();
                this.selectWindow.refState();
            }
        }
    }

    onIconClicked() {
    }

    onHide() {

    }

}
enum WorkingType {
    Facility,
    SalesStation,
}