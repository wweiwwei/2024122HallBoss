import MakeTagItem from "../../../Scripts/Components/UI/Make/MakeTagItem";
import FormulaSelectedListitem from "../../../Scripts/Components/UI/SalesStation/FormulaSelectedListitem";
import EventName from "../../../Scripts/Config/EventName";
import FacilityManager from "../../../Scripts/DataManager/FacilityManager";
import FormulaManager from "../../../Scripts/DataManager/FormulaManager";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import { ItemData } from "../../../Scripts/DataManager/NewBossOrderManager";
import OrderManager from "../../../Scripts/DataManager/OrderManager";
import SalesStationManager from "../../../Scripts/DataManager/SalesStationManager";
import { message } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import SaleStationBuffHelper from "../../../Scripts/Helper/SalesStation/SaleStationBuffHelper";
import { FacilityTbl } from "../../../Scripts/tblDataManager/FacilityTbl";
import ScrollOptimizer from "../../../Scripts/Utils/ScrollOptimizer";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/SalesStation/FormulaSelectedWindow")
export default class FormulaSelectedWindow extends BaseWindow {
    @property(cc.Node) tagContent: cc.Node = null;
    @property(cc.Node) goodsContent: cc.Node = null;
    @property(cc.Node) goodsScrollView: cc.Node = null;
    @property(cc.Prefab) makeItemPrefab: cc.Prefab = null;
    @property(cc.Prefab) tagPrefab: cc.Prefab = null;
    @property(cc.Node) topNode: cc.Node = null;

    private ScrollOptimizer: ScrollOptimizer;
    private curPageId: number;
    private goodsList: FormulaSelectedListitem[] = [];
    private selectedCallBack: Function = null;
    private counterIndex: number;
    private formulaIndex: number;
    private unavailableFormulaList: number[];
    private selectMode: 'combo' | 'select' = 'select';

    initOnLoad() {
        let workplace = FacilityManager.s_instance.getWorkingProcessFacility();
        workplace.sort((a, b) => a - b);
        for (let i = 0; i < 12; ++i) {
            let node = cc.instantiate(this.tagPrefab);
            node.getComponent(MakeTagItem).init(workplace[i], false);
            if (workplace[i] && typeof workplace[i] == "number") {
                node.name = workplace[i].toString();
            }
            let handler = new cc.Component.EventHandler();
            handler.target = this.node;
            handler.component = "FormulaSelectedWindow";
            handler.handler = "onToggleEvent";
            node.getComponent(cc.Toggle).checkEvents = [handler];
            node.getComponent(cc.Toggle).isChecked = false;
            this.tagContent.addChild(node);
        }
        // this.ScrollOptimizer = new ScrollOptimizer(this.goodsScrollView);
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

    onShown(args?: [{ selectedCall: Function, select?: { counterIndex: number, formulaIndex: number }, combo?: { unavailableFormulaList: number[] }, mode: 'combo' | 'select' }]) {
        let id = OrderManager.s_instance.getCurrentPage()
        let workplace = FacilityManager.s_instance.getWorkingProcessFacility();
        this.selectedCallBack = args[0].selectedCall;
        this.selectMode = args[0].mode
        if (args[0].mode === 'select') {
            this.counterIndex = args[0].select.counterIndex
            this.formulaIndex = args[0].select.formulaIndex
        } else if (args[0].mode === 'combo') {
            this.unavailableFormulaList = args[0].combo.unavailableFormulaList
        }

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
            let node = this.tagContent.children[i];
            if (node.name && node.name == workplace[workIndex].toString()) {
                index = i;
                break;
            }
        }

        if (index == -1) index = 0;
        if (workplace[index] != null) {
            for (let i = 0; i < 12; ++i) {
                let node = this.tagContent.children[i];
                if (i == index) {
                    node.getComponent(cc.Toggle).isChecked = true;
                    node.getComponent(cc.Toggle).check();
                    this.onToggleEvent(node.getComponent(cc.Toggle));
                    break;
                }
            }
        }
    }

    onHide() {
        this.unscheduleAllCallbacks();
    }

    onToggleEvent(toggle: cc.Toggle) {
        if (toggle.isChecked) {
            let id = toggle.node.getComponent(MakeTagItem).getId();
            let tbl: FacilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
            OrderManager.s_instance.setCurrentPage(tbl.Formula[0]);
            if (id > 1000) {
                this.refreshFormulaList(id);
            }
        }
    }

    @message(EventName.formulaUpgrade)
    formulaUpgrade(id: number) {
        let workplace = FacilityManager.s_instance.getWorkingProcessFacility();
        let index = workplace.findIndex(facilityId => GameDataManager.s_instance.getConfigPool().getFacilityTblById(facilityId).Formula.indexOf(id) > -1);
        if (index != -1) {
            this.refreshFormulaList(workplace[index]);
        }
    }
    @message([EventName.refProductionMakeItem])
    refItemByid(id: number) {
        this.refreshFormulaList(this.curPageId)
    }
    getFormulaCondition() {
        let ret = { unavailable: [], Available: [] }
        ret.Available = SaleStationBuffHelper.getComboAvailableFormula()
        if (this.selectMode === 'select') {
            let tempEdit = SalesStationManager.s_instance.getTempEditStationInfo()
            let unRepeat: number[] = [];
            tempEdit.stationInfo.forEach((station, idx) => {
                if (station.isUnlock) {
                    station.formulaIdList.forEach((item, idx2) => {
                        if (item.id > 0 && item.count > 0) {
                            if (!(idx === this.counterIndex && idx2 === this.formulaIndex)) {
                                unRepeat.push(item.id)
                            }
                        }
                    })
                }
            })
            ret.unavailable = unRepeat
        } else if (this.selectMode === 'combo') {
            ret.unavailable = [...ret.unavailable, ...this.unavailableFormulaList]
        }

        return ret
    }
    refreshFormulaList(id: number) {
        let condition = this.getFormulaCondition()
        this.curPageId = id
        this.goodsList.forEach(item => item.node.active = false)
        let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
        tbl.Formula.filter(item => FormulaManager.s_instance.checkUnlockCondition(item)).forEach((formula, idx) => {
            if (!this.goodsList[idx]) {
                let node = cc.instantiate(this.makeItemPrefab);
                node.parent = this.goodsContent
                this.goodsList[idx] = node.getComponent(FormulaSelectedListitem)
            }
            this.goodsList[idx].init(formula, {
                call_back: this.onClickCallback.bind(this),
                disable: condition.unavailable.includes(formula) || !condition.Available.includes(formula),
                needSelectCount: this.selectMode === 'select'
            });
            this.goodsList[idx].node.name = formula.toString();
            this.goodsList[idx].node.active = true;
        })
    }
    onClickCallback(itemArr: ItemData[]) {
        if (itemArr.length > 0 && this.selectedCallBack) {
            this.selectedCallBack(itemArr)
        }
        this.onCloseBtnClicked(null, 'FormulaSelectedWindow')
    }
}