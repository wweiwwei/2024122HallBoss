import KnapsackListItem from "../../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../../Scripts/DataManager/KnapsackManager";
import RadarConfigHelper from "../../../Scripts/DataManager/Radar/RadarConfigHelper";
import RadarManager, { RadarOrderEvent } from "../../../Scripts/DataManager/Radar/RadarManager";
import { CLICKLOCK } from "../../../Scripts/Framework/Decorator";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../../Scripts/Helper/WindowHelper";
import Loader from "../../../Scripts/Utils/Loader";
import WindowName from "../WindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RadarPowerRecoverWindow extends BaseWindow {

    @property(cc.Label)
    roleName: cc.Label = null;

    @property(cc.Label)
    dialogueText: cc.Label = null;

    @property(sp.Skeleton)
    spine: sp.Skeleton = null;

    @property(cc.Node)
    rewardContainer: cc.Node = null;

    @property(cc.Node)
    requireContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    private count: number;
    private data: RadarOrderEvent;

    onShown(args?: [RadarOrderEvent]) {
        this.data = args[0];
        const textTbl = GameDataManager.s_instance.getConfigPool().getRadarOrderTextTblById(this.data.textId);
        const orderTbl = GameDataManager.s_instance.getConfigPool().getRadarOrderTblById(this.data.id);
        const enteredData = RadarManager.s_instance.getCurrentEnteredMission();
        const rewards = RadarConfigHelper.s_instance.getOrderReward(orderTbl, enteredData.star);
        rewards.forEach(data => {
            const item = cc.instantiate(this.itemPrefab);
            item.getComponent(KnapsackListItem).init(data.id, data.count);
            this.rewardContainer.addChild(item);
        })
        this.roleName.string = textTbl.title;
        this.dialogueText.string = textTbl.text;
        Loader.loadEmployeeSpine(textTbl.img, (img: sp.SkeletonData) => {
            this.spine.skeletonData = img;
            this.spine.animation = "idle";
        })
        this.data.require.forEach(data => {
            const item = cc.instantiate(this.itemPrefab);
            item.getComponent(KnapsackListItem).init(data.id, data.count);
            this.requireContainer.addChild(item);
            const storage = KnapsackManager.s_instance.getGoodsById(data.id);
            if (storage < data.count) {
                item.getComponent(KnapsackListItem).showRedCount();
            }
        })
    }

    onHide() {

    }

    @CLICKLOCK(0.5, false)
    handleConfirm() {
        const lackItem = this.data.require.some(item => {
            const storage = KnapsackManager.s_instance.getGoodsById(item.id);
            return storage < item.count;
        })
        if (lackItem) {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_1)
        } else {
            WindowHelper.s_instance.closeWnd(WindowName.RadarOrder, () => {
                this.data.require.forEach(item => {
                    KnapsackManager.s_instance.subGoods(item.id, item.count);
                })
                RadarManager.s_instance.completeEvent();
            });
        }
    }

}
