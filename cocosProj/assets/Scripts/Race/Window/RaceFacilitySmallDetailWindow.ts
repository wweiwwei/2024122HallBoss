import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseWindow from "../../Framework/UI/BaseWindow";
import RaceEventName from "../Event/RaceEventName";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
export default class RaceFacilitySmallDetailWindow extends BaseWindow {
    @property(cc.Label)
    titleLbl: cc.Label = null;

    @property(cc.Label)
    descriptLbl: cc.Label = null;

    @property(cc.Label)
    infoLbl: cc.Label = null;

    @property(cc.Node)
    topNode: cc.Node = null;

    @property(cc.Node)
    bottomNode: cc.Node = null;

    @property(cc.Node)
    knapsackNode: cc.Node = null;

    @property(cc.Node)
    exploreNode: cc.Node = null;

    private id: number = 0;

    popUp(showFunc?: Function) {
        this.topNode.scale = this.bottomNode.scale = 0;
        cc.tween(this.topNode)
            .to(0.12, { scale: 1.1 }, { easing: 'sineInOut' })
            .to(0.16, { scale: 1 }, { easing: 'sineInOut' })
            .call(showFunc)
            .start();

        cc.tween(this.bottomNode)
            .to(0.12, { scale: 1.1 }, { easing: 'sineInOut' })
            .to(0.16, { scale: 1 }, { easing: 'sineInOut' })
            .start();

    }

    onShown(args?: any[]) {
        let id = args[0];
        if (isNaN(id)) {
            console.error("FacilityDetail args error", id);
            return;
        }
        this.id = id;
        this.refreshInfo();
        this.node.children[0].active = false;
        this.schedule(() => {
            this.node.children[0].active = true;
        }, 0.15);


    }

    refreshInfo() {
        let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(this.id);

        this.titleLbl.string = tbl.Name;
        this.descriptLbl.string = tbl.Description;

        if (tbl.Type === 4) {
            this.infoLbl.string = MultilingualAllCode.GameDef.FacilityDetail0;
            this.knapsackNode.active = false;
            this.exploreNode.active = false;
        } else if (tbl.Type === 5) {
            this.infoLbl.string = MultilingualAllCode.GameDef.FacilityDetail1;
            this.knapsackNode.active = false;
            this.exploreNode.active = false;
        } else if (tbl.Type == 3) {
            if (tbl.id == GameDef.FacilityId.Knapsack) {
                this.knapsackNode.active = true;
                this.exploreNode.active = false;
                this.infoLbl.string = MultilingualAllCode.GameDef.FacilityDetail2;
            }
        } else if (tbl.id == GameDef.FacilityId.Cave) {
            this.knapsackNode.active = false;
            this.exploreNode.active = true;
            this.infoLbl.string = MultilingualAllCode.GameDef.FacilityDetail3;
        }
    }

    onHide() {
    }

    onMoveBtnClicked() {
        let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(this.id);
        RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceFacilitySelect, null, [this.id, tbl.Area, true]);
        this.onClose();
    }

    onKnapsackClicked() {
        RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceKnapsack);
        this.onClose();
    }

    // onExploreClicked(){
    //     RaceWindowHelper.s_instance.openWnd(RaceWindowName.Explore);
    //     this.onClose();
    // }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceFacilitySmallDetail, () => {
            Dispatcher.dispatchEvent(RaceEventName.closeFacilityDetail);
        })
    }

    onNextClick() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceFacilitySmallDetail, () => {
            Dispatcher.dispatchEvent(RaceEventName.switchFacilityDetail, [this.id, true]);
        })
    }

    onPrevClick() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceFacilitySmallDetail, () => {
            Dispatcher.dispatchEvent(RaceEventName.switchFacilityDetail, [this.id, false]);
        })
    }

}