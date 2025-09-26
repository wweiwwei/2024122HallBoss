import Employee from "../../Scripts/Components/Games/Roles/Employee";
import SkillListItem from "../../Scripts/Components/UI/EmployeeDetail/SkillListItem";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/EmployeeLevelWindow")
export default class EmployeeLevelUpWindow extends BaseWindow {

    @property(cc.Label)
    NameLabel: cc.Label = null;

    @property([cc.Label])
    BeforeLabels: cc.Label[] = [];

    @property([cc.Label])
    AfterLabels: cc.Label[] = [];

    @property(cc.Node)
    newSkillNode: cc.Node = null;

    // @property(Employee)
    // Employee:Employee = null;

    @property(cc.Node)
    EmployeeNode: cc.Node = null;

    @property(cc.Prefab)
    EmployeePrefab: cc.Prefab = null;

    @property(SkillListItem)
    skillListItem: SkillListItem = null;

    @property([cc.Color])
    nameLabelColors: cc.Color[] = [];

    @property(cc.Label)
    LevelLabel: cc.Label = null;

    @property(cc.Label)
    negotiateLabel: cc.Label = null;

    private uniqueId: number;
    private Employee: Employee;

    onShown(args?: any[]) {
        SoundTool.playEffect(GameDef.SoundReward);
        const node = cc.instantiate(this.EmployeePrefab);
        node.setScale(3);
        this.EmployeeNode.addChild(node);
        this.Employee = node.getComponent(Employee);
        this.uniqueId = args[0];
        EmployeeManager.s_instance.upgradeEmployee(this.uniqueId);
        this.newSkillNode.active = false;
        this.refProperty();
        const expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.uniqueId);
        this.negotiateLabel.string = expData.getBattlePoint().toString();
    }

    onHide() {
        Dispatcher.dispatchEvent(EventName.showEmployeeUpgradeAnim);
    }

    refProperty() {
        const expData = EmployeeManager.s_instance.getEmployeeExpDataById(this.uniqueId);
        this.Employee.init(expData.getId(), true);
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(expData.getId());
        this.NameLabel.string = tbl.Name;
        this.NameLabel.node.color = this.nameLabelColors[tbl.Quality > 3 ? 3 : tbl.Quality];
        this.LevelLabel.string = (expData.level + 1).toString();
        const newAttr = expData.getAttr();
        const oldAttr = expData.getLastLvAttr();
        this.BeforeLabels[PropertyIndex.POWER].string = Math.floor(oldAttr.baseProperty.power).toString();
        this.BeforeLabels[PropertyIndex.STRENGTH].string = Math.floor(oldAttr.baseProperty.strength).toString();
        this.BeforeLabels[PropertyIndex.WIT].string = Math.floor(oldAttr.baseProperty.wit).toString();
        this.BeforeLabels[PropertyIndex.SPEED].string = Math.floor(oldAttr.baseProperty.speed).toString();
        this.AfterLabels[PropertyIndex.POWER].string = Math.floor(newAttr.baseProperty.power).toString();
        this.AfterLabels[PropertyIndex.STRENGTH].string = Math.floor(newAttr.baseProperty.strength).toString();
        this.AfterLabels[PropertyIndex.WIT].string = Math.floor(newAttr.baseProperty.wit).toString();
        this.AfterLabels[PropertyIndex.SPEED].string = Math.floor(newAttr.baseProperty.speed).toString();
    }

}

export enum PropertyIndex {
    POWER = 0,
    STRENGTH = 1,
    WIT = 2,
    SPEED = 3
}