import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import EmployeeManager, { EmployeeExp } from "../../DataManager/EmployeeManager";
import GameDataManager from "../../DataManager/GameDataManager";
import HeroCollectionManager from "../../DataManager/HeroCollectionManager";
import PropertyManager from "../../DataManager/PropertyManager";
import { CLICKLOCK, message } from "../../Framework/Decorator";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import UIListItem from "../../Framework/UI/UIListItem";
import ArrayTool from "../../Utils/ArrayTool";
import { EmployeeCollectionPointTbl } from "../../tblDataManager/EmployeeCollectionPointTbl";
import { EmployeeCollectionTbl } from "../../tblDataManager/EmployeeCollectionTbl";
import { EmployeeTbl } from "../../tblDataManager/EmployeeTbl";
import Icon from "./Icon";

const { ccclass, property } = cc._decorator;

@ccclass
export default class FieldGuideItem extends UIListItem {
    @property(cc.Label) nameLabel: cc.Label = null;
    @property(cc.Node) SeIectIconItem: cc.Node = null;
    @property(cc.Node) limitNode: cc.Node = null;
    @property(cc.Node) uniqueNode: cc.Node = null;

    @property(cc.Node) tuJian_Layout: cc.Node = null;
    @property(cc.Label) count_Label: cc.Label = null;
    @property(cc.Node) tipsUpLv: cc.Node = null;
    @property(cc.Node) stars: cc.Node[] = [];
    private employeeTbl: EmployeeTbl = null
    private empExpData: EmployeeExp = null//星级最大员工

    state: { employeeTbl: EmployeeTbl, map: Map<number, EmployeeExp> }
    setState(state: this["state"]) {
        this.state = state
        this.empExpData = state.map.get(state.employeeTbl.id)
        this.setData(state.employeeTbl)
    }
    initOnLoad() { }

    setData(data: EmployeeTbl) {
        this.stars.forEach((node, index) => {
            node.active = false
        })
        this.tuJian_Layout.active = false
        this.employeeTbl = data
        this.nameLabel.node.getComponent(cc.LabelOutline).enabled = true;
        this.SeIectIconItem.getComponent(Icon).normalLimestone()
        this.tipsUpLv.active = false
        this.nameLabel.node.active = true

        const nullColor = new cc.Color(88, 66, 52)
        const colors = [new cc.Color(44, 255, 145), new cc.Color(44, 204, 255), new cc.Color(188, 128, 218), new cc.Color(255, 219, 75)];
        this.limitNode.active = this.employeeTbl.Unique > 0 && this.employeeTbl.ApearWeight === 0;
        this.uniqueNode.active = this.employeeTbl.Unique > 0 && this.employeeTbl.ApearWeight > 0;
        this.SeIectIconItem.getComponent(Icon).init(this.employeeTbl.id);
        // 图集遍历
        if (PropertyManager.s_instance.get("fieldGuideEmployee").indexOf(this.employeeTbl.id) == -1) {
            this.nameLabel.string = "???";
            this.nameLabel.node.getComponent(cc.LabelOutline).enabled = false;
            this.SeIectIconItem.getComponent(Icon).limestone();
            this.nameLabel.node.color = nullColor;
        } else {
            this.showInfo()
            this.nameLabel.string = this.employeeTbl.Name;
            this.nameLabel.node.color = colors[this.employeeTbl.Quality > 3 ? 3 : this.employeeTbl.Quality];
        }

        // 监听
        this.node.on(cc.Node.EventType.TOUCH_END, () => {
            EmployeeManager.s_instance.previewEmployee(this.employeeTbl.id);
        }, this);
    }

    showInfo() {
        // if (GameDef.SystemInclude.serverSettlement) {
        // GModel.employee.employeeList.
        // const data = GModel.employee.getEmployeeByUniqueId(this.UniqueId);
        // this.iconComp.init(data.id, data.star);
        // } else {
        // let employeeExpArr: EmployeeExp[] = Object.values(EmployeeManager.s_instance.getData().employee)
        // let findArr = employeeExpArr.filter((a: EmployeeExp) => {
        //     if (a.id == this.employeeTbl.id)
        //         return a
        // })
        // let sortArr = findArr
        // if (findArr.length > 2) {
        //     sortArr = findArr.sort((a, b) => b.getStar() - a.getStar())
        // }
        // this.empExpData = sortArr[0]
        // }
        // console.log("sortArr =", this.empExpData)
        if (this.empExpData)
            this.stars.forEach((node, index) => {
                node.active = this.empExpData.getStar() > index;
            })

        if (((PropertyManager.s_instance.get("fieldGuideEmployee").indexOf(this.employeeTbl.id) != -1)
            && this.empExpData
            && HeroCollectionManager.s_instance.getHeroHasGet(this.employeeTbl.id, this.empExpData.getStar())
        ) || (this.employeeTbl.id == 12003 && HeroCollectionManager.s_instance.getHeroHasGet(this.employeeTbl.id, 0))
        ) {
            this.tipsUpLv.active = true
            this.nameLabel.node.active = false
            this.showGetIntegral(this.empExpData, this.employeeTbl.id == 12003)
        }
        else {
            this.tipsUpLv.active = false
            this.nameLabel.node.active = true
            this.tuJian_Layout.active = false
        }
    }

    showGetIntegral(ex: EmployeeExp, isAX: boolean) {//isAX特殊处理A级熊管家
        let quality = 0
        this.tuJian_Layout.active = true

        let employeeCollectionPointTbl: EmployeeCollectionPointTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeCollectionPointTbl())
        if (!isAX) {
            employeeCollectionPointTbl.find((ecp) => {
                return ecp.star == ex.getStar()
            })
            quality = ex.getQuality()
        }
        else {
            this.empExpData = new EmployeeExp(0, 12003)
            quality = 2
        }
        // console.log("ex.getQuality() =", ex.getQuality())
        this.count_Label.string = employeeCollectionPointTbl[0].point[quality].toString()
    }

    @CLICKLOCK(0.2)
    onGetIntegral() {
        const employeeCollectionPointTbl: EmployeeCollectionPointTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeCollectionPointTbl())
        // console.log("HeroCollectionManager.s_instance.getHeroHasGetStar(this.employeeTbl.id) + 1 =", HeroCollectionManager.s_instance.getHeroHasGetStar(this.employeeTbl.id) + 1)
        let tbl = employeeCollectionPointTbl.find((tbl) => { return tbl.star == HeroCollectionManager.s_instance.getHeroHasGetStar(this.employeeTbl.id) + 1 })

        let start = this.employeeTbl.id == 12003 ? 0 : this.empExpData.getStar()
        let quality = this.employeeTbl.id == 12003 ? 2 : this.empExpData.getQuality()
        if (HeroCollectionManager.s_instance.getHeroHasGet(this.employeeTbl.id, start)) {
            HeroCollectionManager.s_instance.setHeroHasGet(this.employeeTbl.id)
            HeroCollectionManager.s_instance.setConsumePoint(tbl.point[quality])
            this.showInfo()

            const ecTblArr: EmployeeCollectionTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeCollectionTbl())

            ecTblArr.map((tbl) => {
                if (HeroCollectionManager.s_instance.getLevel() + 1 == tbl.level)
                    if (HeroCollectionManager.s_instance.getConsumePoint() >= tbl.pointRequire) {
                        HeroCollectionManager.s_instance.setLevel()
                    }
            })

            Dispatcher.dispatchEvent(EventName.HeroCollection)
        }
    }

}
