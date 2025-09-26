import ArenaHistoryListItem from "../../Scripts/Components/UI/Arena/ArenaHistoryListItem";
import EventName from "../../Scripts/Config/EventName";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ArenaNetWorkHelper, { ArenaBattleHistory, ArenaBattleHistoryResult } from "../../Scripts/Helper/ArenaNetWorkHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import ScrollOptimizer from "../../Scripts/Utils/ScrollOptimizer";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/ArenaHistoryWindow")
export default class ArenaHistoryWindow extends BaseWindow {
    @property(cc.Node)
    scrollNode: cc.Node = null;

    @property(cc.Node)
    contentNode: cc.Node = null;

    @property(cc.Prefab)
    ArenaHistoryListItemPrefab: cc.Prefab = null;

    onShown(args?: any[]) {
        this.contentNode.removeAllChildren();
        this.updateArenaBattleHistory();
    }

    onHide() {

    }

    @message(EventName.updateArenaBattleHistory)
    updateArenaBattleHistory() {
        ArenaNetWorkHelper.ArenaBattleHistory().then(info => {
            this.contentNode.removeAllChildren();
            this.framingLoad(info);
        })
    }

    private ScrollOptimizer: ScrollOptimizer;

    initOnLoad(): void {
        this.ScrollOptimizer = new ScrollOptimizer(this.scrollNode);
    }

    _initItem(data: ArenaBattleHistory) {
        const item = cc.instantiate(this.ArenaHistoryListItemPrefab);
        item.getComponent(ArenaHistoryListItem).init(data);
        item.setPosition(cc.v2(0, 0));
        this.contentNode.addChild(item);
    }

    private *_getItemGenerator(info: ArenaBattleHistoryResult) {
        info.data.reverse();
        for (let i = 0; i < info.data.length; i++) {
            yield this._initItem(info.data[i]);
        }
    }

    /**
    *  实现分帧加载
    */
    async framingLoad(info: ArenaBattleHistoryResult) {
        await this.executePreFrame(this._getItemGenerator(info), 1);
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

    onCloseBtnClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.ArenaHistoryWindow);
    }
}