import HamsterOrderSumItem from "../../Scripts/Components/UI/HamsterOrderSumItem";
import EventName from "../../Scripts/Config/EventName";
import OrderManager, { HamsterOrder } from "../../Scripts/DataManager/OrderManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import BuffHelper from "../../Scripts/Helper/BuffHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import ScrollOptimizer from "../../Scripts/Utils/ScrollOptimizer";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/HamsterOrderSumWindow")
export default class HamsterOrderSumWindow extends BaseWindow {

    @property(cc.Prefab)
    HamsterOrderSumItemPrefab: cc.Prefab = null;

    @property(cc.Node)
    scrollNode: cc.Node = null;

    @property(cc.Node)
    contentNode: cc.Node = null;

    @property(cc.Toggle)
    ratioToggleNode: cc.Toggle = null;

    @property(cc.Label)
    ratioLabel: cc.Label = null;

    onShown(args?: any[]) {
        this.framingLoad();
        this.updateToggle();
    }

    onHide() {

    }

    updateToggle() {
        let bshow = OrderManager.s_instance.isOpenSubmitRatio()
        this.ratioToggleNode.node.active = bshow;
        let Check = OrderManager.s_instance.getSubmitRatioCheck()
        let ratio = OrderManager.s_instance.isOpenSubmitRatio() ? BuffHelper.getFORMULASUBMITRATIOBuff() : 1;
        this.ratioLabel.string = `${ratio}倍交付`
        if (Check) {
            this.ratioToggleNode.check()
        }
        else {
            this.ratioToggleNode.uncheck()
        }
    }
    onToggleClick(event: cc.Event) {
        OrderManager.s_instance.changeSubmitRatio(this.ratioToggleNode.isChecked)
        this.updateToggle();
    }
    @message(EventName.addHamsterOrder)
    addHamsterOrderNew(order: HamsterOrder) {
        this._initItem(order);
    }

    _initItem(order: HamsterOrder) {
        const item = cc.instantiate(this.HamsterOrderSumItemPrefab);
        item.getComponent(HamsterOrderSumItem).init(order);
        this.contentNode.addChild(item);
    }

    private * _getItemGenerator() {
        let hamsterOrders = OrderManager.s_instance.getHamsterOrders();
        for (let i = 0; i < hamsterOrders.length; ++i) {
            yield this._initItem(hamsterOrders[i])
        }
    }

    /**
    *  实现分帧加载
    */
    async framingLoad() {
        await this.executePreFrame(this._getItemGenerator(), 1);
    }

    /**
     * 分帧执行 Generator 逻辑
     *
     * @param generator 生成器
     * @param duration 持续时间（ms）
     *          每次执行 Generator 的操作时，最长可持续执行时长。
     *          假设值为8ms，那么表示1帧（总共16ms）下，分出8ms时间给此逻辑执行
     */
    private executePreFrame(generator: Generator, duration: number) {
        return new Promise<void>((resolve, reject) => {
            let gen = generator;
            // 创建执行函数
            let execute = () => {

                // 执行之前，先记录开始时间戳
                let startTime = new Date().getTime();

                // 然后一直从 Generator 中获取已经拆分好的代码段出来执行
                for (let iter = gen.next(); ; iter = gen.next()) {

                    // 判断是否已经执行完所有 Generator 的小代码段
                    // 如果是的话，那么就表示任务完成
                    if (iter == null || iter.done) {
                        resolve();
                        return;
                    }

                    // 每执行完一段小代码段，都检查一下是否
                    // 已经超过我们分配给本帧，这些小代码端的最大可执行时间
                    if (new Date().getTime() - startTime > duration) {

                        // 如果超过了，那么本帧就不在执行，开定时器，让下一帧再执行
                        this.scheduleOnce(() => {
                            execute();
                        });
                        return;
                    }
                }
            };

            // 运行执行函数
            execute();
        });
    }

    onCloseBtnClicked(event: any, data: any) {
        WindowHelper.s_instance.closeWnd(WindowName.HamsterOrderSum);
    }

    private ScrollOptimizer: ScrollOptimizer;

    initOnLoad(): void {
        this.ScrollOptimizer = new ScrollOptimizer(this.scrollNode);
    }
}