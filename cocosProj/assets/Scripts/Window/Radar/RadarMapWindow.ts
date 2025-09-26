import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../../Scripts/Config/EventName";
import RadarManager, { RadarMission } from "../../../Scripts/DataManager/Radar/RadarManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import WindowName from "../WindowName";
import RadarMapBase from "./RadarMapBase";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RadarMapWindow extends BaseWindow {

    @property(cc.Node)
    RewardContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    @property(cc.Node)
    mapContainer: cc.Node = null;

    @property(cc.Prefab)
    mapPrefab: cc.Prefab = null;

    @property(cc.Label)
    nothingRewardLabel: cc.Label = null;

    private _data: RadarMission;


    popUp(showFunc?: Function) {
        if (showFunc) showFunc();
    }

    popDown(closeFunc: Function) {
        if (closeFunc) closeFunc();
    }

    onShown(args?: any[]) {
        this._data = args[0];
        if (RadarManager.s_instance.checkCompleteMission()) return;
        this._data.events.forEach((e, i) => {
            const mapItem = cc.instantiate(this.mapPrefab);
            mapItem.getComponent(RadarMapBase).init(this._data, i);
            this.mapContainer.addChild(mapItem);
            const pos = e.pos;
            const x = Math.floor(pos / 100);
            const y = pos % 100;
            mapItem.x = x * 8;
            mapItem.y = y * 11;
        })
        this.refreshItem();
    }

    onHide() {

    }

    @message(EventName.refRadarEvent)
    refreshItem() {
        const rewards = RadarManager.s_instance.getCurrentReward(this._data.uid);
        this.RewardContainer.removeAllChildren();
        if (rewards.length === 0) {
            this.nothingRewardLabel.node.active = true;
        } else {
            this.nothingRewardLabel.node.active = false;
            rewards.forEach(data => {
                const item = cc.instantiate(this.itemPrefab);
                item.getComponent(KnapsackListItem).init(data.id, data.count);
                this.RewardContainer.addChild(item);
            })
        }
    }

    @CLICKLOCK(0.5, false)
    handleReturn() {
        WindowHelper.s_instance.closeWnd(WindowName.RadarMap);
    }


    @CLICKLOCK(0.5, false)
    handleRetreat() {
        WindowHelper.s_instance.openWnd("RadarRetreat", null, [this._data]);
    }


}
