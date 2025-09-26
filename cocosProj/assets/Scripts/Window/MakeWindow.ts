import MakeListItem from "../../Scripts/Components/UI/Make/MakeListItem";
import MakeLockItem from "../../Scripts/Components/UI/Make/MakeLockItem";
import MakeTagItem from "../../Scripts/Components/UI/Make/MakeTagItem";
import EventName from "../../Scripts/Config/EventName";
import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import FormulaManager from "../../Scripts/DataManager/FormulaManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import OrderManager from "../../Scripts/DataManager/OrderManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import AutoMakeHelper from "../../Scripts/Helper/AutoMakeHelper";
import { FacilityTbl } from "../../Scripts/tblDataManager/FacilityTbl";
import ScrollOptimizer from "../../Scripts/Utils/ScrollOptimizer";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/MakeWindow")
export default class MakeWindow extends BaseWindow {
    @property(cc.Node)
    tagListNode: cc.Node = null;

    @property(cc.Node)
    goodsListNode: cc.Node = null;

    @property(cc.Prefab)
    makeItemPrefab: cc.Prefab = null;

    @property(cc.Prefab)
    lockItemPrefab: cc.Prefab = null;

    @property(cc.Prefab)
    tagPrefab: cc.Prefab = null;

    @property(cc.Node)
    topNode: cc.Node = null;

    @property(cc.Node)
    scrollNode: cc.Node = null;

    private manufactureNode: cc.Node = null;

    private isFirst: boolean = false;

    private ScrollOptimizer: ScrollOptimizer;
    private curPageId: number;
    initOnLoad() {
        let workplace = FacilityManager.s_instance.getWorkingProcessFacility();
        workplace.sort((a, b) => a - b);
        for (let i = 0; i < 12; ++i) {
            let node = cc.instantiate(this.tagPrefab);
            node.getComponent(MakeTagItem).init(workplace[i]);
            if (workplace[i] && typeof workplace[i] == "number") {
                node.name = workplace[i].toString();
            }
            let handler = new cc.Component.EventHandler();
            handler.target = this.node;
            handler.component = "MakeWindow";
            handler.handler = "onToggleEvent";
            node.getComponent(cc.Toggle).checkEvents = [handler];
            node.getComponent(cc.Toggle).isChecked = false;
            this.tagListNode.addChild(node);
        }
    }
    update() {
        let makeDatas = PropertyManager.s_instance.get("makeVideoData");
        if (makeDatas.length > 0) {
            makeDatas.map(item => item.makeId).forEach(makeId => {
                let makeData = PropertyManager.s_instance.getMakeVideoDataByMakeId(makeId)
                if (makeData) {
                    AutoMakeHelper.s_instance.updateAutoMake(makeData.makeId)
                }
            })
        }
    }
    popUp(showFunc?: Function) {
        let node = this.node.children[0];
        node.scaleY = 1;
        let y = -cc.winSize.height / 2
        cc.tween(node)
            .to(0.2, { scaleY: 1.02, y }, { easing: 'sineInOut' })
            .to(0.1, { scaleY: 0.95, y }, { easing: 'sineInOut' })
            .to(0.1, { scaleY: 1 }, { easing: 'sineInOut' })
            .call(showFunc)
            .start();
    }

    popDown(closeFunc: Function) {
        let node = this.node.children[0];
        cc.tween(node)
            .to(0.1, { scaleY: 1.02 }, { easing: 'sineInOut' })
            .by(0.2, { y: -cc.winSize.height / 2 }, { easing: 'sineInOut' })
            .call(closeFunc)
            .call(() => { this.onHide() })
            .start();

    }

    onShown(args?: any[]) {

        let node = args[0] as cc.Node;
        node.parent = this.topNode;
        node.y = 700;
        node.x = 540;
        this.manufactureNode = node;

        let id = args[1];
        if (id != null) {
            if (typeof id != "number") id = OrderManager.s_instance.getCurrentPage();
            let workplace = FacilityManager.s_instance.getWorkingProcessFacility();

            let index = 0;
            let workIndex = 0;
            for (let i = 0; i < workplace.length; i++) {
                const facilityId = workplace[i]
                const tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(facilityId)
                if (tbl.Formula.indexOf(id) > -1) {
                    workIndex = i;
                    break;
                }
            }

            for (let i = 0; i < 12; ++i) {
                let node = this.tagListNode.children[i];
                if (node.name && node.name == workplace[workIndex].toString()) {
                    index = i;
                    break;
                }
            }


            if (index == -1) index = 0;
            if (workplace[index] != null) {
                for (let i = 0; i < 12; ++i) {
                    let node = this.tagListNode.children[i];
                    if (i == index) {
                        node.getComponent(cc.Toggle).isChecked = true;
                        node.getComponent(cc.Toggle).check();
                        this.onToggleEvent(node.getComponent(cc.Toggle));
                        break;
                    }
                }
            }
        }

    }

    onHide() {
        if (this.manufactureNode) {
            this.manufactureNode.parent = cc.find("Canvas/MainUI/Bottom/ManufactureListContainer");
            this.manufactureNode.y = 0;
            this.manufactureNode.x = 0;
        }
        this.unscheduleAllCallbacks();
    }

    onToggleEvent(toggle: cc.Toggle) {
        if (toggle.isChecked) {
            let id = toggle.node.getComponent(MakeTagItem).getId();
            let tbl: FacilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
            OrderManager.s_instance.setCurrentPage(tbl.Formula[0]);
            if (id > 1000) {
                this.refreshFormulaList(id);
                // console.log("id > 1000")
            }
        }
    }

    @message(EventName.formulaUpgrade)
    formulaUpgrade(id: number) {
        // console.log("formulaUpgrade")
        let workplace = FacilityManager.s_instance.getWorkingProcessFacility();
        let index = workplace.findIndex(facilityId => GameDataManager.s_instance.getConfigPool().getFacilityTblById(facilityId).Formula.indexOf(id) > -1);
        if (index != -1) {
            this.refreshFormulaList(workplace[index]);
        }
        this.scrollEventsCallBack()
    }

    @message([EventName.refProductionMakePage])
    refCurTabPage() {
        let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(this.curPageId);

        for (let i = 0; i < tbl.Formula.length; ++i) {
            let formula: number = tbl.Formula[i];
            if (FormulaManager.s_instance.checkUnlockCondition(formula)) {
                this.goodsListNode.children[i].getComponent(MakeListItem).init(formula);
            } else {
                this.goodsListNode.children[i].getComponent(MakeLockItem).init(formula);
                break;
            }
        }
    }

    @message([EventName.refProductionMakeItem])
    refItemByid(id: number) {
        let findTarget = false;
        {
            let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(this.curPageId);

            for (let i = 0; i < tbl.Formula.length; ++i) {
                let formula: number = tbl.Formula[i];
                if (FormulaManager.s_instance.checkUnlockCondition(formula)) {
                    if (this.goodsListNode.children[i].getComponent(MakeListItem).getId() === id && formula === id) {
                        this.goodsListNode.children[i].getComponent(MakeListItem).init(formula);
                        findTarget = true;
                        break;
                    }
                }
            }
        }
        if (!findTarget) {
            this.refCurTabPage()
        }
    }

    refreshFormulaList(id: number) {
        this.curPageId = id
        this.goodsListNode.removeAllChildren();

        let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);

        for (let i = 0; i < tbl.Formula.length; ++i) {
            let formula: number = tbl.Formula[i];
            console.log("number", i, tbl.Formula.length - 1);
            
            if (FormulaManager.s_instance.checkUnlockCondition(formula)) {
                this._initItem(formula, i == tbl.Formula.length - 1);
            } else {
                this._initItem2(formula, i == tbl.Formula.length - 1);
                break;
            }
        }

        if (!this.isFirst) {
            this.isFirst = true;
            this.scheduleOnce(() => {
                this.ScrollOptimizer = new ScrollOptimizer(this.scrollNode);
            }, 0.2)
        }
    }

    _initItem(formula: number, isLastCount: boolean) {
        let node = cc.instantiate(this.makeItemPrefab);
        node.getComponent(MakeListItem).init(formula);
        this.goodsListNode.addChild(node);
        node.name = formula.toString();

        if (isLastCount) {
            this.scheduleOnce(() => {
                this.scrollEventsCallBack();
            }, 0.2)
        }
    }

    _initItem2(formula: number, isLastCount: boolean) {
        let node = cc.instantiate(this.lockItemPrefab);
        node.getComponent(MakeLockItem).init(formula);
        this.goodsListNode.addChild(node);
        node.name = formula.toString();
        if (isLastCount) {
            this.scheduleOnce(() => {
                this.scrollEventsCallBack();
            }, 0.2)
        }
    }

    scrollEventsCallBack() {
        var viewRect = cc.rect(-this.scrollNode.width / 2, -this.goodsListNode.y - this.scrollNode.height, this.scrollNode.width, this.scrollNode.height);
        for (let i = 0; i < this.goodsListNode.children.length; i++) {
            const node = this.goodsListNode.children[i];
            if (viewRect.intersects(node.getBoundingBox())) {
                node.opacity = 255;
            }
            else {
                node.opacity = 0;
            }
        }
    }
}