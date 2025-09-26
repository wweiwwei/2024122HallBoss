import Employee from "../../Scripts/Components/Games/Roles/Employee";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager, { EmployeeExp, EmployeeAttr } from "../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import { EmployeeEntity } from "../../Scripts/Entity/EmployeeEntity";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { CLICKLOCK, Check } from "../Framework/Decorator";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu('Window/ResetSuccessWindow')
export default class ResetSuccessWindow extends BaseWindow {

    @property([cc.Label])
    LabelBefore: cc.Label[] = [];

    @property([cc.Sprite])
    ArrowSp: cc.Sprite[] = [];

    @property([cc.Label])
    LabelAfter: cc.Label[] = [];

    @property([cc.SpriteFrame])
    ArrowImg: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    quailitySp: cc.Sprite = null;

    @property([cc.SpriteFrame])
    qualityImgs: cc.SpriteFrame[] = [];

    @property(cc.Node)
    employeeNode: cc.Node = null;

    @property(cc.Prefab)
    employeePrefab: cc.Prefab = null;

    @property([cc.Color])
    LabelColor: cc.Color[] = [];

    private oldProperty: any = null;
    private _expData: EmployeeExp = null;
    private newProperty: any = null;
    private employeeId: number = 0

    onShown(args?: any[]) {
        if (args && args[4])
            this.employeeId = args[4]
        if (GameDef.SystemInclude.serverSettlement) {
            const before: EmployeeEntity = args[0]
            const after: EmployeeEntity = args[0]
            const node = cc.instantiate(this.employeePrefab);
            this.employeeNode.addChild(node);
            node.getComponent(Employee).init(after.id, true);
            this.quailitySp.spriteFrame = this.qualityImgs[after.getAttrQuality()];
            const attrBefore = before.getAttr()
            const attrAfter = after.getAttr()
            this.LabelBefore.forEach((Label, index) => {
                if (index === 0) {
                    Label.string = `${attrBefore.baseProperty.strength}/${attrBefore.finalBaseProperty.strength}`;
                } else if (index === 1) {
                    Label.string = `${attrBefore.baseProperty.wit}/${attrBefore.finalBaseProperty.wit}`;
                } else if (index === 2) {
                    Label.string = `${attrBefore.baseProperty.speed}/${attrBefore.finalBaseProperty.speed}`;
                }
            })
            const qualityPercent = after.getQualityPercent();
            this.LabelAfter.forEach((Label, index) => {
                if (index === 0) {
                    Label.string = `${attrAfter.baseProperty.strength}/${attrAfter.finalBaseProperty.strength}（${MultilingualAllCode.ResetSuccessWindow.text1}${qualityPercent.strength}%）`;
                    if (attrAfter.finalBaseProperty.strength >= attrBefore.finalBaseProperty.strength) {
                        Label.node.color = this.LabelColor[0];
                        this.ArrowSp[index].spriteFrame = this.ArrowImg[0];
                    } else {
                        Label.node.color = this.LabelColor[1];
                        this.ArrowSp[index].spriteFrame = this.ArrowImg[1];
                    }
                } else if (index === 1) {
                    Label.string = `${attrAfter.baseProperty.wit}/${attrAfter.finalBaseProperty.wit}（${MultilingualAllCode.ResetSuccessWindow.text1}${qualityPercent.wit}%）`;
                    if (attrAfter.finalBaseProperty.wit >= attrBefore.finalBaseProperty.wit) {
                        Label.node.color = this.LabelColor[0];
                        this.ArrowSp[index].spriteFrame = this.ArrowImg[0];
                    } else {
                        Label.node.color = this.LabelColor[1];
                        this.ArrowSp[index].spriteFrame = this.ArrowImg[1];
                    }
                } else if (index === 2) {
                    Label.string = `${attrAfter.baseProperty.speed}/${attrAfter.finalBaseProperty.speed}（${MultilingualAllCode.ResetSuccessWindow.text1}${qualityPercent.speed}%）`;
                    if (attrAfter.finalBaseProperty.speed >= attrBefore.finalBaseProperty.speed) {
                        Label.node.color = this.LabelColor[0];
                        this.ArrowSp[index].spriteFrame = this.ArrowImg[0];
                    } else {
                        Label.node.color = this.LabelColor[1];
                        this.ArrowSp[index].spriteFrame = this.ArrowImg[1];
                    }
                }
            })
        } else {
            const attrBefore: EmployeeAttr = args[0];
            this._expData = args[1];
            this.oldProperty = args[2];
            this.newProperty = args[3];
            const attrAfter = this._expData.getAttr();
            const node = cc.instantiate(this.employeePrefab);
            this.employeeNode.addChild(node);
            node.getComponent(Employee).init(this._expData.getId(), true);
            this.quailitySp.spriteFrame = this.qualityImgs[this._expData.getAttrQuality()];

            this.LabelBefore.forEach((Label, index) => {
                if (index === 0) {
                    Label.string = `${attrBefore.baseProperty.strength}/${attrBefore.finalBaseProperty.strength}`;
                } else if (index === 1) {
                    Label.string = `${attrBefore.baseProperty.wit}/${attrBefore.finalBaseProperty.wit}`;
                } else if (index === 2) {
                    Label.string = `${attrBefore.baseProperty.speed}/${attrBefore.finalBaseProperty.speed}`;
                }
            })
            const qualityPercent = this._expData.getQualityPercent();
            this.LabelAfter.forEach((Label, index) => {
                if (index === 0) {
                    Label.string = `${attrAfter.baseProperty.strength}/${attrAfter.finalBaseProperty.strength}（${MultilingualAllCode.ResetSuccessWindow.text1}${qualityPercent.strength}%）`;
                    if (attrAfter.finalBaseProperty.strength >= attrBefore.finalBaseProperty.strength) {
                        Label.node.color = this.LabelColor[0];
                        this.ArrowSp[index].spriteFrame = this.ArrowImg[0];
                    } else {
                        Label.node.color = this.LabelColor[1];
                        this.ArrowSp[index].spriteFrame = this.ArrowImg[1];
                    }
                } else if (index === 1) {
                    Label.string = `${attrAfter.baseProperty.wit}/${attrAfter.finalBaseProperty.wit}（${MultilingualAllCode.ResetSuccessWindow.text1}${qualityPercent.wit}%）`;
                    if (attrAfter.finalBaseProperty.wit >= attrBefore.finalBaseProperty.wit) {
                        Label.node.color = this.LabelColor[0];
                        this.ArrowSp[index].spriteFrame = this.ArrowImg[0];
                    } else {
                        Label.node.color = this.LabelColor[1];
                        this.ArrowSp[index].spriteFrame = this.ArrowImg[1];
                    }
                } else if (index === 2) {
                    Label.string = `${attrAfter.baseProperty.speed}/${attrAfter.finalBaseProperty.speed}（${MultilingualAllCode.ResetSuccessWindow.text1}${qualityPercent.speed}%）`;
                    if (attrAfter.finalBaseProperty.speed >= attrBefore.finalBaseProperty.speed) {
                        Label.node.color = this.LabelColor[0];
                        this.ArrowSp[index].spriteFrame = this.ArrowImg[0];
                    } else {
                        Label.node.color = this.LabelColor[1];
                        this.ArrowSp[index].spriteFrame = this.ArrowImg[1];
                    }
                }
            })

            this._expData.setProPerty(this.oldProperty.offset, this.oldProperty.grow);
            EmployeeManager.s_instance.setProPerty(this._expData, this.oldProperty.offset, this.oldProperty.grow);
            Dispatcher.dispatchEvent(EventName.refEmployee);
        }

    }

    // 属性
    savePropertyHandle() {
        if (GameDef.SystemInclude.serverSettlement) {
            GModel.employee.resetPropertyConfirm();
        } else {
            EmployeeManager.s_instance.setProPerty(this._expData, this.newProperty.offset, this.newProperty.grow);
            GameDataManager.s_instance.saveToServer();
            Dispatcher.dispatchEvent(EventName.refEmployee);
            WindowHelper.s_instance.closeWnd(WindowName.ResetSuccess);
        }
    }

    onHide() {

    }

    @CLICKLOCK(0.2)
    @Check(GameDataManager.s_instance.NetWordCheck)
    onReseBtn() {
        if (GameDef.SystemInclude.serverSettlement) {
            GModel.employee.resetProperty(this.employeeId);
        } else {
            const expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.employeeId);
            const _OldProperty = { offset: expData.offset.map(e => e), grow: expData.grow.map(e => e) };
            const beforeAttr = expData.getAttr();
            const hasReset = EmployeeManager.s_instance.resetProperty(this.employeeId);
            GameDataManager.s_instance.saveToServer();
            if (hasReset) {
                WindowHelper.s_instance.closeWnd(WindowName.ResetSuccess, () => {
                    const _newProperty = { offset: expData.offset.map(e => e), grow: expData.grow.map(e => e) };
                    WindowHelper.s_instance.openWnd("ResetSuccess", null, [beforeAttr, expData, _OldProperty, _newProperty, this.employeeId]);
                });
            }
        }
    }
}