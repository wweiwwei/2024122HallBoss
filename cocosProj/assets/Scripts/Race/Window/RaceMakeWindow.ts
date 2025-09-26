import GameDataManager from "../../DataManager/GameDataManager";
import { message } from "../../Framework/Decorator";
import BaseWindow from "../../Framework/UI/BaseWindow";
import { FacilityTbl } from "../../tblDataManager/FacilityTbl";
import RaceMakeListItem from "../Components/RaceMakeListItem";
import RaceMakeLockItem from "../Components/RaceMakeLockItem";
import RaceMakeTagItem from "../Components/RaceMakeTagItem";
import RaceData from "../Data/RaceData";
import RaceEventName from "../Event/RaceEventName";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
export default class RaceMakeWindow extends BaseWindow {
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

    private manufactureNode: cc.Node = null;

    initOnLoad() {
        let workplace = RaceData.s_instance.getManager("Facility").getWorkingProcessFacility();
        workplace.sort((a, b) => a - b);
        // let showPage = OrderManager.s_instance.getCurrentPage();
        // if (showPage == 0) showPage = workplace[0];
        // let toggle: cc.Toggle = null;
        for (let i = 0; i < 12; ++i) {
            let node = cc.instantiate(this.tagPrefab);
            node.getComponent(RaceMakeTagItem).init(workplace[i]);
            let handler = new cc.Component.EventHandler();
            handler.target = this.node;
            handler.component = "RaceMakeWindow";
            handler.handler = "onToggleEvent";
            node.getComponent(cc.Toggle).checkEvents = [handler];
            this.tagListNode.addChild(node);
            // if (showPage == workplace[i]) toggle = node.getComponent(cc.Toggle);
        }
        // if (toggle) {
        //     this.onToggleEvent(toggle);
        //     this.scheduleOnce(() => {
        //         toggle.check();
        //     }, 0.1)
        // }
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
        if (typeof id != "number") id = RaceData.s_instance.getManager("Order").getCurrentPage();
        if (id != null) {
            let workplace = RaceData.s_instance.getManager("Facility").getWorkingProcessFacility();
            let index = workplace.findIndex(facilityId => GameDataManager.s_instance.getConfigPool().getFacilityTblById(facilityId).Formula.indexOf(id) > -1);
            if (index == -1) index = 0;
            if (workplace[index] != null) {
                this.refreshFormulaList(workplace[index]);
                for (let i = 0; i < 12; ++i) {
                    let node = this.tagListNode.children[i];
                    if (i == workplace[index]) {
                        node.getComponent(cc.Toggle).check();
                        break;
                    }
                }
            }
        }
    }

    onHide() {
        if (this.manufactureNode) {
            this.manufactureNode.parent = cc.find("Canvas/RaceScene/MainUI/Bottom/ManufactureListContainer");
            this.manufactureNode.y = 0;
            this.manufactureNode.x = 0;
        }
        this.unscheduleAllCallbacks();
    }

    onToggleEvent(toggle: cc.Toggle) {
        if (toggle.isChecked) {
            let id = toggle.node.getComponent(RaceMakeTagItem).getId();
            let tbl: FacilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
            RaceData.s_instance.getManager("Order").setCurrentPage(tbl.Formula[0]);
            if (id > 1000) {
                this.refreshFormulaList(id);
            }
        }
    }

    @message(RaceEventName.formulaUpgrade)
    formulaUpgrade(id: number) {
        let workplace = RaceData.s_instance.getManager("Facility").getWorkingProcessFacility();
        let index = workplace.findIndex(facilityId => GameDataManager.s_instance.getConfigPool().getFacilityTblById(facilityId).Formula.indexOf(id) > -1);
        if (index != -1) {
            this.refreshFormulaList(workplace[index]);
        }
    }

    refreshFormulaList(id: number) {
        this.goodsListNode.removeAllChildren();
        let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);

        for (let i = 0; i < tbl.Formula.length; ++i) {
            let formula: number = tbl.Formula[i];
            if (RaceData.s_instance.getManager("Formula").checkUnlockCondition(formula)) {
                let node = cc.instantiate(this.makeItemPrefab);
                node.getComponent(RaceMakeListItem).init(formula);
                this.goodsListNode.addChild(node);
                node.name = formula.toString();
            } else {
                let node = cc.instantiate(this.lockItemPrefab);
                node.getComponent(RaceMakeLockItem).init(formula);
                this.goodsListNode.addChild(node);
                node.name = formula.toString();
                // break;
            }
        }
    }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceMake);
    }
}