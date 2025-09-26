import Employee from "../../Components/Games/Roles/Employee";
import PowerBar from "../../Components/UI/Employee/PowerBar";
import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import BaseWindow from "../../Framework/UI/BaseWindow";
import ToastHelper from "../../Helper/ToastHelper";
import Loader from "../../Utils/Loader";
import UIHelper from "../../Utils/UIHelper";
import RaceSelectEmployee from "../Components/RaceSelectEmployee";
import RaceBuffHelper from "../Data/RaceBuffHelper";
import RaceData from "../Data/RaceData";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
export default class RaceArrangeWindow extends BaseWindow {
    @property(cc.Node)
    startBtn: cc.Node = null;

    @property(cc.Node)
    endBtn: cc.Node = null;

    @property(cc.Label)
    facilityName: cc.Label = null;

    @property(cc.Node)
    employeeNode: cc.Node = null;

    @property(cc.Prefab)
    employeePrefab: cc.Prefab = null;

    @property(cc.Node)
    selectWindowContainer: cc.Node = null;

    @property(cc.Prefab)
    selectWindowPrefab: cc.Prefab = null;

    @property(cc.Sprite)
    skillIconSp: cc.Sprite = null;

    @property(cc.Label)
    skillDesc: cc.Label = null;

    @property(cc.SpriteFrame)
    skillFalseImg: cc.SpriteFrame = null;

    @property([cc.Label])
    propertyLabels: cc.Label[] = [];

    @property([cc.Node])
    BuffLayoutNodes: cc.Node[] = [];

    @property(cc.Node)
    BuffStrContainer: cc.Node = null;

    @property(cc.Label)
    LvLabel: cc.Label = null;

    @property(cc.Label)
    EmployeeName: cc.Label = null;

    @property(cc.Node)
    powerContainer: cc.Node = null;

    @property(cc.Prefab)
    powerPrefab: cc.Prefab = null;

    @property(cc.Label)
    LvRequire: cc.Label = null;

    @property(cc.Sprite)
    QualitySp: cc.Sprite = null;

    @property(cc.Node)
    AddBtn: cc.Node = null;

    @property(cc.Node)
    ValidSkillNode: cc.Node = null;

    @property(cc.Label)
    EntertainmentLabel: cc.Label = null;

    private facilityId: number = -1;
    private employeeUniqueId: number = -1;
    private arranged = false;
    private employee: Employee = null;
    private selectWindow: RaceSelectEmployee;

    private powerBar: PowerBar;

    onShown(args?: any[]) {
        const powerBarNode = cc.instantiate(this.powerPrefab);
        this.powerContainer.addChild(powerBarNode);
        this.powerBar = powerBarNode.getComponent(PowerBar);

        this.facilityId = args[0];
        const facilityName = GameDataManager.s_instance.getConfigPool().getFacilityTblById(this.facilityId).Name;
        this.facilityName.string = facilityName;
        const FacilityExpData = RaceData.s_instance.getManager("Facility").getFacilityExp(this.facilityId);
        const LvLimit = FacilityExpData.getEmployeeLvLimit();
        this.LvRequire.string = LvLimit.toString();
        const node = cc.instantiate(this.employeePrefab);
        this.employeeNode.addChild(node);
        this.employee = node.getComponent(Employee);
        this.employeeUniqueId = RaceData.s_instance.getManager("Facility").getEmployeeSlot(this.facilityId);
        const expData = RaceData.s_instance.getManager("Employee").getEmployeeExpDataById(this.employeeUniqueId);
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
            RaceData.s_instance.getManager("Facility").setEmployeeSlot(this.facilityId, -1);
        }
        this.refWindow();
        const SelectWindow = cc.instantiate(this.selectWindowPrefab);
        SelectWindow.getComponent(cc.Button).enabled = false;

        this.selectWindowContainer.addChild(SelectWindow);
        this.selectWindow = SelectWindow.getComponent(RaceSelectEmployee);

        this.selectWindow.init((uniqueId) => {
            if (this.arranged) {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_5);
            } else {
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
        })
        const FacilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(this.facilityId);
        if (FacilityTbl.Type === 2) {
            this.EntertainmentLabel.node.active = true;
            this.ValidSkillNode.active = false;
            // this.EntertainmentLabel.string = MultilingualAllCode.GameDef.facilityBuffStr.Entertainment.replace("x",FacilityExpData.getEntertainmentPowerRecover().toString());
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
        this.skillDesc.node.active = true;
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
            const expData = RaceData.s_instance.getManager("Employee").getEmployeeExpDataById(this.employeeUniqueId);
            this.employee.init(expData.getId(), playSpecialIdle);
            const powerData = expData.getPower();
            this.powerBar.init(powerData.currentPower, powerData.maxPower);
            const attr = expData.getAttr();
            this.propertyLabels[0].string = Math.round(attr.finalProperty.strength).toString();
            this.propertyLabels[1].string = Math.round(attr.finalProperty.wit).toString();
            this.propertyLabels[2].string = Math.round(attr.finalProperty.speed).toString();
            const buffs = RaceBuffHelper.getFacilitySlotBuffText(this.facilityId, this.employeeUniqueId);
            UIHelper.setMultiPartLabel(this.BuffLayoutNodes[0], buffs.strength);
            UIHelper.setMultiPartLabel(this.BuffLayoutNodes[1], buffs.wit);
            UIHelper.setMultiPartLabel(this.BuffLayoutNodes[2], buffs.speed);
            if (buffs.skillId[0] > 0) {
                const tbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(buffs.skillId[0]);
                let final = 0;
                if (buffs.skillId.length > 1) {
                    buffs.skillId.forEach(id => {
                        const stbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(id);
                        if (stbl.BuffType[0] === tbl.BuffType[0]) {
                            final += stbl.BuffType[2];
                        }
                    })
                    this.skillDesc.string = UIHelper.getSkillDesc(tbl).replace(/[0-9]+/g, (final / 100).toString());
                } else {
                    this.skillDesc.string = UIHelper.getSkillDesc(tbl);
                }
                Loader.loadSkillImg(tbl.Img, (img: cc.SpriteFrame) => {
                    this.skillIconSp.spriteFrame = img;
                })
            } else {
                this.skillIconSp.spriteFrame = this.skillFalseImg;
                this.skillDesc.string = '无对应加成技能。';
                this.skillDesc.node.active = false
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
        RaceData.s_instance.getManager("Facility").setEmployeeSlot(this.facilityId, this.employeeUniqueId);
        this.arranged = true;
        this.refWindow(true);
        // if(this.selectWindow){
        //     this.selectWindow.popDown();
        // }
        this.employee.showArrangeDialogue();
        this.selectWindow.refState();
    }

    onEndBtnClick() {
        RaceData.s_instance.getManager("Facility").setEmployeeSlot(this.facilityId, -1);
        this.arranged = false;
        this.employeeUniqueId = -1;
        this.refWindow();
        this.selectWindow.refState();
    }

    onIconClicked() {
        // if(this.arranged){
        //     ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Employee_5);
        // }else{

        // }
    }

    onHide() {

    }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceArrange);
    }

}