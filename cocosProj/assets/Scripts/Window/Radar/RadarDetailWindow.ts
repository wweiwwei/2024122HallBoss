import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../../Scripts/Config/EventName";
import RadarManager, { RadarMission } from "../../../Scripts/DataManager/Radar/RadarManager";
import { message, CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import WindowName from "../WindowName";
import RadarMissionItem from "./RadarMissionItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RadarDetailWindow extends BaseWindow {

    @property(cc.Node)
    missionItemContainer: cc.Node = null;

    @property(cc.Prefab)
    missionItem: cc.Prefab = null;

    @property(cc.Node)
    rewardContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    @property(cc.Prefab)
    statueItemPrefab: cc.Prefab = null;

    private _data: RadarMission;

    onShown(args?: any[]) {
        this._data = args[0];
        RadarManager.s_instance.initMission(this._data.uid);
        const maybeReward = RadarManager.s_instance.getMaybeReward(this._data.uid).map(data => data.id);
        maybeReward.forEach(id => {
            const item = cc.instantiate(this.itemPrefab);
            item.getComponent(KnapsackListItem).init(id, 1);
            item.getComponent(KnapsackListItem).hideCount();
            this.rewardContainer.addChild(item);
        })
        this.refreshItem();
    }

    onHide() {

    }

    @message(EventName.changeRadarMission)
    changeMission(data: RadarMission) {
        this._data = data;
        RadarManager.s_instance.initMission(this._data.uid);
        this.rewardContainer.removeAllChildren();
        const maybeReward = RadarManager.s_instance.getMaybeReward(this._data.uid).map(data => data.id);
        maybeReward.forEach(id => {
            const item = cc.instantiate(this.itemPrefab);
            item.getComponent(KnapsackListItem).init(id, 1);
            item.getComponent(KnapsackListItem).hideCount();
            this.rewardContainer.addChild(item);
        })
        this.refreshItem();
    }

    refreshItem() {
        this.missionItemContainer.removeAllChildren();
        const item = cc.instantiate(this.missionItem);
        item.getComponent(RadarMissionItem).init(this._data);
        item.getComponent(cc.Button).enabled = false;
        this.missionItemContainer.addChild(item);
    }

    @CLICKLOCK(0.5, false)
    handleRefresh() {
        WindowHelper.s_instance.openWnd("RadarRefresh", null, [this._data]);
    }

    @CLICKLOCK(0.5, false)
    handleGoto() {
        if (RadarManager.s_instance.isMissionLimit()) {
            ToastHelper.showTip(MultilingualAllCode.RadarTips_ch.text4);
            return;
        }
        if (RadarManager.s_instance.beginMission(this._data.uid)) {
            WindowHelper.s_instance.closeWnd(WindowName.RadarDetail, () => {
                WindowHelper.s_instance.openWnd("RadarMap", null, [this._data]);
            });
        } else {
            ToastHelper.showTip(MultilingualAllCode.RadarTips_ch.text5);
        }
    }

}
