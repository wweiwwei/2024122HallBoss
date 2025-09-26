import Employee from "../../Scripts/Components/Games/Roles/Employee";
import PropertyBarForNew from "../../Scripts/Components/UI/Employee/PropertyBarForNew";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import { EmployeeExp, EmployeeAttr } from "../../Scripts/DataManager/EmployeeManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import { EmployeeEntity } from "../../Scripts/Entity/EmployeeEntity";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import { EmployeePrefixTbl } from "../../Scripts/tblDataManager/EmployeePrefixTbl";
import { EmployeeTbl } from "../../Scripts/tblDataManager/EmployeeTbl";
import ArrayTool from "../../Scripts/Utils/ArrayTool";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/NewEmployeeDetailWindow")
export default class NewEmployeeDetailWindow extends BaseWindow {

    @property(cc.Sprite)
    qualitySp: cc.Sprite = null;

    @property(cc.Label)
    nameLbl: cc.Label = null;

    @property(cc.Label)
    descriptionLbl: cc.Label = null;

    @property(cc.Node)
    employeeNode: cc.Node = null;

    @property(cc.Prefab)
    EmployeePrefab: cc.Prefab = null;

    @property(cc.Sprite)
    AttrQualitySp: cc.Sprite = null;

    @property([cc.SpriteFrame])
    AttrQualityImgs: cc.SpriteFrame[] = [];

    @property([cc.Color])
    LabelColor: cc.Color[] = [];

    @property(cc.Node)
    PropertyContainer: cc.Node = null;

    @property(cc.Prefab)
    PropertyBarPrefab: cc.Prefab = null;

    private nameList: string[] = [];
    private prefixList: string[] = [];
    private qualityList: number[] = [];
    private rollCount = 0;
    private expData: EmployeeExp = null;
    private employeeEntity: EmployeeEntity = null;
    private employee: cc.Node = null;

    onShown(args?: any[]) {
        const employeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(GTable.getAllEmployeeTbl());
        employeeTbls.forEach(tbl => {
            this.nameList.push(tbl.Name);
            this.qualityList.push(tbl.Quality);
        })
        const prefixTbls: EmployeePrefixTbl[] = ArrayTool.ObjectToArray(GTable.getAllEmployeePrefixTbl());
        prefixTbls.forEach(tbl => {
            this.prefixList.push(tbl.prefix);
        })
        if (GameDef.SystemInclude.serverSettlement) {
            this.employeeEntity = args[0];
        } else {
            this.expData = args[0];
        }
        this.initNewEmployee();
        SoundTool.playEffect(GameDef.SoundNewEmployee);
    }

    onHide() {
        Dispatcher.dispatchEvent(EventName.closeNewEmployeeDetailWindow);
    }

    initNewEmployee() {
        if (GameDef.SystemInclude.serverSettlement) {
            const employeeEntity = this.employeeEntity;
            if (employeeEntity) {
                const attr = employeeEntity.getAttr();
                this.setProperty(attr);
                this.setBaseInfo(employeeEntity.id);
                const tbl = GTable.getEmployeeTblById(employeeEntity.id);
                this.nameLbl.string = tbl.Name;
                this.nameLbl.node.color = this.LabelColor[tbl.Quality > 3 ? 3 : tbl.Quality];
                this.DetailRoll();
                this.AttrQualityRoll();
                const employeeNode = cc.instantiate(this.EmployeePrefab);
                this.employeeNode.addChild(employeeNode);
                this.employee = employeeNode;
                this.employee.getComponent(Employee).init(employeeEntity.id, true);
                this.employee.getComponent(Employee).setBlack();
            }
        } else {
            const expData = this.expData;
            if (expData) {
                const attr = expData.getAttr();
                this.setProperty(attr);
                this.setBaseInfo(expData.getId());
                const tbl = GTable.getEmployeeTblById(expData.getId());
                this.nameLbl.string = tbl.Name;
                this.nameLbl.node.color = this.LabelColor[tbl.Quality > 3 ? 3 : tbl.Quality];
                this.DetailRoll();
                this.AttrQualityRoll();
                const employeeNode = cc.instantiate(this.EmployeePrefab);
                this.employeeNode.addChild(employeeNode);
                this.employee = employeeNode;
                this.employee.getComponent(Employee).init(expData.getId(), true);
                this.employee.getComponent(Employee).setBlack();
            }
        }
    }

    addRollCount() {
        if (GameDef.SystemInclude.serverSettlement) {
            this.rollCount++;
            if (this.rollCount === 36) {
                this.scheduleOnce(() => {
                    SoundTool.playEffect(GameDef.SoundGetMan);
                    this.refDetail()
                    this.setEmployeeNode(this.employeeEntity.id);
                }, 0.1)
            }
        } else {
            this.rollCount++;
            if (this.rollCount === 36) {
                this.scheduleOnce(() => {
                    SoundTool.playEffect(GameDef.SoundGetMan);
                    this.refDetail()
                    this.setEmployeeNode(this.expData.getId());
                }, 0.1)
            }
        }
    }

    private setProperty(attr: EmployeeAttr) {
        for (let i = 0; i < 3; i++) {
            const node = cc.instantiate(this.PropertyBarPrefab);
            this.PropertyContainer.addChild(node);
            node.getComponent(PropertyBarForNew).init(i + 1, attr);
        }
    }

    private setBaseInfo(id: number) {
        this.qualitySp.spriteFrame = GlobalResource.getEmployeeQualityChar(id);
    }

    private DetailRoll() {
        let index = 0;
        this.schedule(() => {
            this.descriptionLbl.string = this.prefixList[index];
            index = (index + 1) % (this.prefixList.length - 1);
            this.addRollCount();
        }, 0.1, 18)

    }

    private AttrQualityRoll() {
        let index = 0;
        this.schedule(() => {
            this.AttrQualitySp.spriteFrame = this.AttrQualityImgs[index];
            index = (index + 1) % 3;
            this.addRollCount();
        }, 0.1, 18)
    }

    private refDetail() {
        if (GameDef.SystemInclude.serverSettlement) {
            const tbl = GTable.getEmployeeTblById(this.employeeEntity.id);
            const prefix = this.employeeEntity.getPrefix();
            this.descriptionLbl.string = prefix;
            const attrQuality = this.employeeEntity.getAttrQuality();
            this.AttrQualitySp.spriteFrame = this.AttrQualityImgs[attrQuality];
            this.nameLbl.string = tbl.Name;
            this.nameLbl.node.color = this.LabelColor[tbl.Quality > 3 ? 3 : tbl.Quality];
        } else {
            const tbl = GTable.getEmployeeTblById(this.expData.getId());
            const prefix = this.expData.getPrefix();
            this.descriptionLbl.string = prefix;
            const attrQuality = this.expData.getAttrQuality();
            this.AttrQualitySp.spriteFrame = this.AttrQualityImgs[attrQuality];
            this.nameLbl.string = tbl.Name;
            this.nameLbl.node.color = this.LabelColor[tbl.Quality > 3 ? 3 : tbl.Quality];
        }
    }

    private setEmployeeNode(id: number) {
        this.employee.getComponent(Employee).playSpecialIdle();
        this.employee.getComponent(Employee).setWhite();
    }

}

export enum PropertyIndex {
    POWER = 0,
    STRENGTH = 1,
    WIT = 2,
    SPEED = 3
}