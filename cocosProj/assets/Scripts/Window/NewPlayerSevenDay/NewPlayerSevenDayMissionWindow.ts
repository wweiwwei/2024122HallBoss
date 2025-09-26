import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../../Scripts/Config/EventName";
import { ItemDataHelper } from "../../../Scripts/DataManager/NewBossOrderManager";
import NewPlayerSevenDayManager from "../../../Scripts/DataManager/NewPlayerSevenDayManager";
import { message } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import Loader from "../../../Scripts/Utils/Loader";
import NewPlayerSevenDayMissionItem from "./NewPlayerSevenDayMissionItem";
import NewPlayerSevenDayMissionTheme from "./NewPlayerSevenDayMissionTheme";

const { ccclass, property } = cc._decorator;

@ccclass
export default class NewPlayerSevenDayMissionWindow extends BaseWindow {

    @property(cc.Node)
    missionContainer: cc.Node = null;

    @property(cc.Node)
    rewardPreviewNode: cc.Node = null;

    @property(cc.Node)
    rewardPreviewContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    @property(cc.Prefab)
    missionPrefab: cc.Prefab = null;

    @property(cc.Node)
    toggleContainer: cc.Node = null;

    @property(cc.Node)
    themeContainer: cc.Node = null;
    private cb_close: Function = null;
    onShown(args?: any[]) {
        this.refreshToggle(1);
        const lockNodes = this.toggleContainer.children.map(node => node.getChildByName("img_common_unlock"));
        const day = NewPlayerSevenDayManager.s_instance.getCurrentDay();
        lockNodes.forEach((node, i) => node.active = i >= day);
        const configTbl = NewPlayerSevenDayManager.s_instance.getConfigTbl();
        Loader.loadPlayerSevenDayMissionPrefab(configTbl.theme).then(p => {
            const node = cc.instantiate(p);
            node.getComponent(NewPlayerSevenDayMissionTheme).setCloseCallBack(this.onClose.bind(this))
            this.themeContainer.addChild(node);
        })

    }

    onHide() {

    }

    refreshToggle(day: number) {
        const missionTbls = NewPlayerSevenDayManager.s_instance.getMissionTblByDay(day);
        const currentDay = NewPlayerSevenDayManager.s_instance.getCurrentDay();
        this.missionContainer.active = day <= currentDay;
        this.rewardPreviewContainer.active = day > currentDay;
        this.rewardPreviewNode.active = day > currentDay;
        if (day <= currentDay) {
            this.missionContainer.removeAllChildren();
            missionTbls.forEach(tbl => {
                const node = cc.instantiate(this.missionPrefab);
                node.getComponent(NewPlayerSevenDayMissionItem).setData(tbl.id);
                this.missionContainer.addChild(node);
            })
        } else {
            this.rewardPreviewContainer.removeAllChildren();
            const rewards = missionTbls
                .map(tbl => ItemDataHelper.formatItemsFromList(tbl.Reward))
                .reduce((a, b) => a.concat(b), []);
            ItemDataHelper.combineReward(rewards).forEach(item => {
                const node = cc.instantiate(this.itemPrefab);
                node.getComponent(KnapsackListItem).init(item.id, item.count);
                this.rewardPreviewContainer.addChild(node);
            })
        }
        this.refreshRedDot();
    }

    @message(EventName.refNewPlayerSevenDayMission)
    refreshRedDot() {
        const day = NewPlayerSevenDayManager.s_instance.getCurrentDay();
        const redDot = this.toggleContainer.children.map(node => node.getChildByName("redTip"));
        redDot.forEach((dot, i) => dot.active = day > i && NewPlayerSevenDayManager.s_instance.isShowRedDotByDay(i + 1));
    }

    onToggle(event: cc.Toggle, data) {
        const index = Number(data);
        this.refreshToggle(index + 1);
    }
    setCloseCallBack(cb: Function) {
        this.cb_close = cb
    }
    onClose() {
        if (this.cb_close) {
            this.cb_close()
        } else {
            this.onCloseBtnClicked(null, 'NewPlayerSevenDayMissionWindow')
        }
    }
}
