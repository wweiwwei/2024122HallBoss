import JigsawPngItem from "../../Scripts/Components/UI/NewYear/JigsawPngItem";
import JigsawRewardItem from "../../Scripts/Components/UI/NewYear/JigsawRewardItem";
import EventName from "../../Scripts/Config/EventName";
import NewYearManager from "../../Scripts/DataManager/NewYearManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import numToString from "../../Scripts/Utils/numToString";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/JigsawGameWindow")
export default class JigsawGameWindow extends BaseWindow {

    @property(cc.Prefab) JigsawRewardItem: cc.Prefab = null;
    @property([cc.Node]) rewardList: cc.Node[] = [];
    @property(cc.Label) haveLab: cc.Label = null;
    @property(cc.Label) reachLab: cc.Label = null;
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Prefab) JigsawPngItem: cc.Prefab = null;
    @property(cc.ProgressBar) progressBar1: cc.ProgressBar = null;
    @property(cc.ProgressBar) progressBar2: cc.ProgressBar = null;
    onShown(args?: any[]) {
        this.init();
        this.updateInfo();
    }

    @message([EventName.openPngUnlock])
    updateInfo() {
        let pngUnlockSum = NewYearManager.s_instance.getPngUnlockSum();
        let tigerIconSum = NewYearManager.s_instance.getTigerIconSum()

        this.haveLab.string = "gkey_5781" + numToString.s_instance.getNumString(tigerIconSum);
        this.reachLab.string = "gkey_5782" + pngUnlockSum + "/36";

        let info1 = NewYearManager.s_instance.getJigsawTbByIndex(1);
        let info2 = NewYearManager.s_instance.getJigsawTbByIndex(2);
        let info3 = NewYearManager.s_instance.getJigsawTbByIndex(3);

        this.progressBar1.progress = 0;
        this.progressBar2.progress = 0;

        if (pngUnlockSum >= info3.Achieve) {
            this.progressBar1.progress = 1;
            this.progressBar2.progress = 1;
            return;
        }

        if (pngUnlockSum >= info2.Achieve) {
            this.progressBar1.progress = 1;
            let val = pngUnlockSum - info2.Achieve;
            this.progressBar2.progress = val / (info3.Achieve - info2.Achieve);
            return;
        }

        if (pngUnlockSum >= info1.Achieve) {
            let val = pngUnlockSum - info1.Achieve;
            this.progressBar1.progress = val / (info2.Achieve - info1.Achieve);
        }
    }

    init() {
        //奖励
        for (let i = 0; i < this.rewardList.length; i++) {
            this.rewardList[i].removeAllChildren();
            const item = cc.instantiate(this.JigsawRewardItem);
            item.getComponent(JigsawRewardItem).init(i + 1);
            item.setPosition(cc.v2(0, 0));
            this.rewardList[i].addChild(item);
        }

        this.content.removeAllChildren();
        this.framingLoad();
    }

    private _initItem(index) {
        const item = cc.instantiate(this.JigsawPngItem);
        item.getComponent(JigsawPngItem).init(index + 1);
        this.content.addChild(item);
    }

    private * _getItemGenerator() {
        //拼图
        for (let i = 0; i < 36; i++) {
            yield this._initItem(i);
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

    onHide() {

    }

    @message([EventName.closeAllNewYearPanel])
    onCloseBtnClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.JigsawGame);
    }
}