import Employee from "../../../Scripts/Components/Games/Roles/Employee";
import SelectEmployee from "../../../Scripts/Components/Games/SelectEmployee";
import ArrangeListItem from "../../../Scripts/Components/UI/ArrangeListItem";
import PowerBar from "../../../Scripts/Components/UI/Employee/PowerBar";
import GameDef from "../../../Scripts/Config/GameDef";
import EmployeeManager, { EmployeeWorkingState } from "../../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import UIHelper from "../../../Scripts/Utils/UIHelper";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/SalesStation/SingleEmployeeSelectedWindow")
export default class SingleEmployeeSelectedWindow extends BaseWindow {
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

    private employeeUniqueId: number = -1;
    private arranged = false;
    private employee: Employee = null;
    private selectWindow: SelectEmployee;

    private powerBar: PowerBar;

    private enableCallback: Function = null;
    private disableCallback: Function = null;
    onShown(args: [{ title: string, defaultEmployeeId: number, enableCallback: (selectedId: number) => boolean, disableCallback: () => boolean, LvLimit: number }]) {
        const powerBarNode = cc.instantiate(this.powerPrefab);
        this.powerContainer.addChild(powerBarNode);
        this.powerBar = powerBarNode.getComponent(PowerBar);

        this.facilityName.string = args[0].title;
        this.LvRequire.string = args[0].LvLimit.toString();
        this.enableCallback = args[0].enableCallback
        this.disableCallback = args[0].disableCallback

        const node = cc.instantiate(this.employeePrefab);
        this.employeeNode.addChild(node);
        this.employee = node.getComponent(Employee);
        this.employeeUniqueId = args[0].defaultEmployeeId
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
                const expData = EmployeeManager.s_instance.getEmployeeExpDataById(uniqueId);
                if (expData && expData.getWorkingState() === EmployeeWorkingState.Free) {
                    if (this.employeeUniqueId == uniqueId) {
                        this.employeeUniqueId = -1;
                    } else {
                        this.employeeUniqueId = uniqueId;
                    }
                    this.refWindow();
                } else {
                    ToastHelper.showTip(expData.getWorkingStateStr(expData.getWorkingState()))
                }
            }
        }, -1, args[0].LvLimit, () => {
            if (!this.arranged) {
                this.employeeUniqueId = -1;
                this.refWindow();
            }
        }, -1, this.arranged)

        this.EntertainmentLabel.node.active = false;
        this.ValidSkillNode.active = true;
        this.startBtn.getChildByName("txt").getComponent(cc.Label).string = MultilingualAllCode.GameDef.facilityBuffStr.Work;
        this.endBtn.getChildByName("txt").getComponent(cc.Label).string = MultilingualAllCode.GameDef.facilityBuffStr.EndWork;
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
                // UIHelper.setMultiPartLabel(node, ['', '']);
                node.active = false
            })
            this.LvLabel.string = '?'
            this.EmployeeName.string = '';
            this.skillIconSp.spriteFrame = this.skillFalseImg;
            this.skillDesc.string = '?';
        }
    }

    onStartBtnClick() {
        if (this.employeeUniqueId > -1 && this.enableCallback(this.employeeUniqueId)) {
            this.arranged = true;
            this.refWindow(true);
            this.employee.showArrangeDialogue();
            this.selectWindow.refState();
        }
    }
    onEndBtnClick() {
        if (this.disableCallback()) {
            this.arranged = false;
            this.employeeUniqueId = -1;
            this.refWindow();
            this.selectWindow.refState();
        }
    }
    onIconClicked() {
    }
    onHide() {
    }
}
