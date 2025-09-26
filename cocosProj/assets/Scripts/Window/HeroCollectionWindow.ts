
import FieldGuideItem from "../Components/UI/FieldGuideItem";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import EmployeeManager, { EmployeeExp } from "../DataManager/EmployeeManager";
import GameDataManager from "../DataManager/GameDataManager";
import HeroCollectionManager from "../DataManager/HeroCollectionManager";
import PropertyManager from "../DataManager/PropertyManager";
import { CLICKLOCK, message } from "../Framework/Decorator";
import BaseWindow from "../Framework/UI/BaseWindow";
import UIScrollList from "../Framework/UI/UIScrollList";
import WindowHelper from "../Helper/WindowHelper";
import { EmployeeCollectionLevelRewardTbl } from "../tblDataManager/EmployeeCollectionLevelRewardTbl";
import { EmployeeCollectionTbl } from "../tblDataManager/EmployeeCollectionTbl";
import { EmployeeTbl } from "../tblDataManager/EmployeeTbl";
import ArrayTool from "../Utils/ArrayTool";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/HeroCollectionWindow")//借用 FieldGuideWindow 实现
export default class HeroCollectionWindow extends BaseWindow {
    @property(cc.Node) scrollNode: cc.Node = null
    @property(cc.Prefab) fieldGuideItem: cc.Prefab = null;
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Label) countLabel: cc.Label = null;

    @property(cc.Label) levelLabel: cc.Label = null
    @property(cc.ProgressBar) progressBar: cc.ProgressBar = null
    @property(cc.Label) progressBarLabel: cc.Label = null
    @property(cc.Label) statusArr: cc.Label[] = []
    @property(cc.Node) isGetRew: cc.Node = null

    @property(UIScrollList) uIScrollList: UIScrollList<FieldGuideItem> = null

    private EmployeeListItemMap: Map<number, cc.Node> = new Map();
    private EmployeeTblsArr: EmployeeTbl[] = null
    private listCount: number;
    private employeeList: FieldGuideItem[];
    private nodePool: cc.NodePool = new cc.NodePool();
    private maxStarMap: Map<number, EmployeeExp> = new Map()

    onShown(args?: any[]) {
        // cc.find("Canvas/MainUI").active = false
        const EmployeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl());
        this.EmployeeTblsArr = EmployeeTbls.sort((a, b) => b.Quality - a.Quality);
        this.getMaxStart()
        this.countLabel.string = `gkey_5807 ${PropertyManager.s_instance.get("fieldGuideEmployee").length}/${EmployeeTbls.length}`;

        // this._frameLoad(this._getItemGenerator(), 1)
        this.refreshHeroCollectionLabel()

        this.refItem()
    }

    onShowReward() {
        WindowHelper.s_instance.openWnd('FieldGuideRewardWindow')
    }

    detectionEmployeeRed() {
        let empExpData: EmployeeExp = null
        if (GameDef.SystemInclude.serverSettlement) {
        } else {
            var detection = (tbl: EmployeeTbl) => {
                let employeeExpArr: EmployeeExp[] = Object.values(EmployeeManager.s_instance.getData().employee)
                let findArr = employeeExpArr.filter((a: EmployeeExp) => {
                    if (a.id == tbl.id)
                        return a
                })
                let sortArr = findArr
                if (findArr.length > 2) {
                    sortArr = findArr.sort((a, b) => b.getStar() - a.getStar())
                }
                empExpData = sortArr[0]

                if (PropertyManager.s_instance.get("fieldGuideEmployee").indexOf(tbl.id) != -1
                    && empExpData
                    && HeroCollectionManager.s_instance.getHeroHasGet(tbl.id, empExpData.getStar())
                ) {
                    return true
                }
                else {
                    return false;
                }
            }

            const employeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl());
            for (let i = 0; i < employeeTbls.length; i++) {
                const tbl = employeeTbls[i];
                if (detection(tbl)) {
                    return true
                }
            }
            return false
        }
    }

    detectionReward() {
        let level = HeroCollectionManager.s_instance.getLevel()
        let recved = HeroCollectionManager.s_instance.getLvRewardRecved();
        const eclrTbls: EmployeeCollectionLevelRewardTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeCollectionLevelRewardTbl());
        for (let i = 0; i < eclrTbls.length; i++) {
            const eclrTbl = eclrTbls[i];
            if (level < eclrTbls[i].level)
                return false
            if (!recved.includes(eclrTbl.id)) {
                return true
            }
        }
        return false
    }

    @message(EventName.HeroCollection)  //监听数据变动更新
    refreshHeroCollectionLabel() {
        this.isGetRew.active = false
        if (this.detectionReward()) {
            this.isGetRew.active = true
        }
        // if (this.detectionEmployeeRed()) {
        //     this.isGetRew.active = true
        // }

        let level = HeroCollectionManager.s_instance.getLevel()
        let ecpTbl: EmployeeCollectionTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeCollectionTbl())

        let leftTbl = ecpTbl.find((tbl) => {
            if (tbl.level == level)
                return tbl
        })

        let rightTbl = ecpTbl.find((tbl) => {
            if (tbl.level == level + 1)
                return tbl
        })
        this.levelLabel.string = level.toString()
        let require = (rightTbl ? rightTbl.pointRequire : leftTbl ? leftTbl.pointRequire : ecpTbl[ecpTbl.length - 1].pointRequire)
        // this.progressBar.progress = HeroCollectionManager.s_instance.getData().consumePoint / require

        this.progressBar.progress = (HeroCollectionManager.s_instance.getData().consumePoint - (leftTbl ? leftTbl.pointRequire : 0)) / (rightTbl.pointRequire - (leftTbl ? leftTbl.pointRequire : 0))
        this.progressBarLabel.string = HeroCollectionManager.s_instance.getData().consumePoint + "/" + require

        if (level >= 1) {
            this.statusArr[0].string = "gkey_6217" + leftTbl.buff1[1]
            this.statusArr[1].string = "gkey_6218" + leftTbl.buff2[1]
            this.statusArr[2].string = "gkey_6217" + Number(leftTbl.buff3[1]) / 100 + "%"
            this.statusArr[3].string = "gkey_6218" + Number(leftTbl.buff4[1]) / 100 + "%"
            this.statusArr.forEach(label => {
                label.node.active = true
            })
        }
        else {
            this.statusArr.forEach(label => {
                label.node.active = false
            })
        }

        this.refItem()
    }

    @CLICKLOCK(0.5)
    onRuleBtn() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["TuJian"])
    }

    onHide() {

    }

    onClose() {

    }

    // scrollEventsCallBack() {
    //     return
    //     var viewRect = cc.rect(-this.scrollNode.width / 2, -this.content.y - this.scrollNode.height, this.scrollNode.width, this.scrollNode.height);
    //     for (let i = 0; i < this.content.children.length; i++) {
    //         const node = this.content.children[i];
    //         if (viewRect.intersects(node.getBoundingBox())) {
    //             node.opacity = 255;
    //         }
    //         else {
    //             node.opacity = 0;
    //         }
    //     }
    // }

    onCloseBtnClicked(even, data) {
        if (data == null) return;
        WindowHelper.s_instance.closeWnd(WindowName[data]);
        // cc.find("Canvas/MainUI").active = true
    }

    refItem() {
        let state: { employeeTbl: EmployeeTbl, map: Map<number, EmployeeExp> }[] = []
        this.EmployeeTblsArr.forEach(element => {
            state.push({ employeeTbl: element, map: this.maxStarMap })
        });
        this.uIScrollList.setState(state)
    }

    getMaxStart() {
        this.EmployeeTblsArr.forEach(element => {
            let employeeExpArr: EmployeeExp[] = Object.values(EmployeeManager.s_instance.getData().employee)
            let findArr = employeeExpArr.filter((a: EmployeeExp) => {
                if (a.id == element.id)
                    return a
            })
            let sortArr = findArr
            if (findArr.length > 2) {
                sortArr = findArr.sort((a, b) => b.getStar() - a.getStar())
            }
            let tempData = null
            if (sortArr[0])
                tempData = sortArr[0]
            else {
                tempData = findArr[0]
            }
            this.maxStarMap.set(element.id, tempData)
        })
    }

    // private * _getItemGenerator() {
    //     // for (const iterator of this.EmployeeTblsArr) {
    //     //     yield this._initItem(iterator)
    //     // }

    //     for (let i = 0; i < 20; i++) {
    //         const element = this.EmployeeTblsArr[i];
    //         yield this._initItem(element)
    //     }
    // }

    // private _initItem(employeeTbl: EmployeeTbl) {
    //     let item = cc.instantiate(this.fieldGuideItem);
    //     item.parent = this.content;
    //     item.getComponent(FieldGuideItem).setData(employeeTbl);
    // }

    // /**
    // * 分帧执行 Generator 逻辑
    // *
    // * @param generator 生成器
    // * @param duration 持续时间（ms）
    // *          每次执行 Generator 的操作时，最长可持续执行时长。
    // *          假设值为8ms，那么表示1帧（总共16ms）下，分出8ms时间给此逻辑执行
    // */
    // _frameLoad(generator: Generator, duration: number) {
    //     return new Promise<void>((resolve, reject) => {
    //         const execute = () => {
    //             let startTime = Date.now();
    //             for (let iter = generator.next(); ; iter = generator.next()) {
    //                 if (iter == null || iter.done) {
    //                     resolve();
    //                     return;
    //                 }
    //                 if (Date.now() - startTime > duration) {
    //                     this.scheduleOnce(() => {
    //                         execute();
    //                     });
    //                     return;
    //                 }
    //             }
    //         };
    //         execute();
    //     })
    // }
}
