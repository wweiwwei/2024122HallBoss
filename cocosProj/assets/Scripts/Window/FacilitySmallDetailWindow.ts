import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/FacilitySmallDetailWindow")
export default class FacilitySmallDetailWindow extends BaseWindow {
    @property(cc.Label) titleLbl: cc.Label = null;
    @property(cc.Label) descriptLbl: cc.Label = null;
    @property(cc.Label) infoLbl: cc.Label = null;
    @property(cc.Node) topNode: cc.Node = null;
    @property(cc.Node) bottomNode: cc.Node = null;
    @property(cc.Node) knapsackNode: cc.Node = null;
    @property(cc.Node) exploreNode: cc.Node = null;
    @property(cc.Node) transferNode: cc.Node = null;
    @property(cc.Node) convertNode: cc.Node = null;
    @property(cc.Node) ruintowerNode: cc.Node = null;
    @property(cc.Node) salesStationNode: cc.Node = null;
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
            } else if (tbl.id == GameDef.FacilityId.MaterialTransform) {
                this.transferNode.active = true;
                this.infoLbl.string = MultilingualAllCode.GameDef.FacilityDetail4;
            } else if (tbl.id == GameDef.FacilityId.MaterialConvert) {
                this.convertNode.active = true;
                this.infoLbl.string = MultilingualAllCode.GameDef.FacilityDetail5;
            } else if (tbl.id == GameDef.FacilityId.Ruintower) {
                this.ruintowerNode.active = true;
                this.infoLbl.string = MultilingualAllCode.GameDef.FacilityDetail6;
            } else if (tbl.id == GameDef.FacilityId.SalesStation) {
                this.salesStationNode.active = true;
                this.infoLbl.string = MultilingualAllCode.GameDef.FacilityDetail7;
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
        WindowHelper.s_instance.openWnd("FacilitySelect", null, [this.id, tbl.Area, true]);
        this.onClose();
    }

    onKnapsackClicked() {
        WindowHelper.s_instance.openWnd("Knapsack");
        this.onClose();
    }

    onExploreClicked() {
        WindowHelper.s_instance.openWnd("Explore");
        this.onClose();
    }

    onTransferClicked() {
        WindowHelper.s_instance.openWnd('MaterialTransformWindow');
        this.onClose();
    }
    onConvertClicked() {
        WindowHelper.s_instance.openWnd('MaterialConvertWindow');
        this.onClose();
    }
    onRuintowerClicked() {
        WindowHelper.s_instance.openWnd('TowerChallengeWindow');
        this.onClose();
    }
    onSalesStationClicked() {
        WindowHelper.s_instance.openWnd('SalesStationWindow');
        this.onClose();
    }
    onClose() {
        WindowHelper.s_instance.closeWnd(WindowName.FacilitySmallDetail, () => {
            Dispatcher.dispatchEvent(EventName.closeFacilityDetail);
        })
    }

    onNextClick() {
        WindowHelper.s_instance.closeWnd(WindowName.FacilitySmallDetail, () => {
            Dispatcher.dispatchEvent(EventName.switchFacilityDetail, [this.id, true]);
        })
    }

    onPrevClick() {
        WindowHelper.s_instance.closeWnd(WindowName.FacilitySmallDetail, () => {
            Dispatcher.dispatchEvent(EventName.switchFacilityDetail, [this.id, false]);
        })
    }

}