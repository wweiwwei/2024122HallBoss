import { PropertyIndex } from "../../../Window/EmployeeBreakUpWindow";
import WindowName from "../../../Window/WindowName";
import EventName from "../../../Config/EventName";
import EmployeeManager from "../../../DataManager/EmployeeManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import Icon from "../Icon";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Comps/UI/EmployeeSelectItem")
export default class EmployeeSelectItem extends BaseComp {
    @property(Icon)
    iconComp: Icon = null;

    @property([cc.Label])
    propertyLabels: cc.Label[] = [];

    @property(cc.Label)
    nameLabel: cc.Label = null;

    @property(cc.Label)
    lvLabel: cc.Label = null;

    @property(cc.Node)
    selectBtn: cc.Node = null;

    @property(cc.Node)
    callBackBtn: cc.Node = null;

    @property([cc.Color])
    nameLabelColors: cc.Color[] = [];



    private uniqueId: number;

    init(uniqueId: number, lastId: number) {
        this.uniqueId = uniqueId;
        this.refInfo();
        if (lastId == this.uniqueId) {
            this.callBackBtn.active = true;
            this.selectBtn.active = false;
        } else {
            this.callBackBtn.active = false;
            this.selectBtn.active = true;
        }
    }

    refInfo() {
        const data = EmployeeManager.s_instance.getEmployeeExpDataById(this.uniqueId);
        if (data) {
            this.node.active = true;
            const attr = data.getAttr();
            const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(data.getId());

            this.iconComp.init(data.getId());
            this.nameLabel.string = tbl.Name;
            this.nameLabel.node.color = this.nameLabelColors[tbl.Quality];

            this.lvLabel.string = "Lv." + (data.level + 1);
            this.propertyLabels[PropertyIndex.POWER].string = Math.floor(attr.finalProperty.power).toString();
            this.propertyLabels[PropertyIndex.STRENGTH].string = Math.floor(attr.finalProperty.strength).toString();
            this.propertyLabels[PropertyIndex.WIT].string = Math.floor(attr.finalProperty.wit).toString();
            this.propertyLabels[PropertyIndex.SPEED].string = Math.floor(attr.finalProperty.speed).toString();
        } else {
            this.node.active = false;
        }
    }

    onSelectBtnClicked() {
        Dispatcher.dispatchEvent(EventName.employeeSelect, [this.uniqueId]);
        WindowHelper.s_instance.closeWnd(WindowName.SelectEmployee);
    }

    onCallBackBtnClicked() {
        Dispatcher.dispatchEvent(EventName.employeeSelect, [-1]);
        WindowHelper.s_instance.closeWnd(WindowName.SelectEmployee);
    }
}