import EventName from "../../Config/EventName";
import PackManager from "../../DataManager/Pack/PackManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import TimePackBtn from "./TimePackBtn";

const { ccclass, property } = cc._decorator;

@ccclass
export default class TimePackBtns extends BaseComp {

    @property(cc.Node)
    btnContainer: cc.Node = null;

    @property(cc.Prefab)
    btnPrefab: cc.Prefab = null;

    private btnMap: Map<number, cc.Node> = new Map();

    start() {
        if (!HandsomeMiniGameSDK.isShowPay) return;
        const list = PackManager.s_instance.getTimePackList();
        list.forEach(info => {
            const btn = cc.instantiate(this.btnPrefab);
            btn.getComponent(TimePackBtn).init(info);
            this.btnContainer.addChild(btn);
            this.btnMap.set(info.ruleCode, btn);
        })
    }

    @message([EventName.BuyTimePack, EventName.ShowTimePack])
    checkShow() {
        if (!HandsomeMiniGameSDK.isShowPay) return;
        const list = PackManager.s_instance.getTimePackList();
        const map: Map<number, { packId: number[], endTime: number, ruleCode: number }> = new Map();
        list.forEach(info => {
            map.set(info.ruleCode, info);
        })
        // 删除不显示
        this.btnMap.forEach((btn, ruleCode) => {
            const info = map.get(ruleCode);
            if (!info) {
                btn.destroy();
                this.btnMap.delete(ruleCode);
            }
        })
        // 添加新的
        map.forEach((info, ruleCode) => {
            if (!this.btnMap.get(ruleCode)) {
                const btn = cc.instantiate(this.btnPrefab);
                btn.getComponent(TimePackBtn).init(info);
                this.btnContainer.addChild(btn);
                this.btnMap.set(ruleCode, btn);
            }
        })
    }


}