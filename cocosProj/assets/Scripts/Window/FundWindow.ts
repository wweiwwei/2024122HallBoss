import FundItem from "../../Scripts/Components/UI/Fund/FundItem";
import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import { message, CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ArrayTool from "../../Scripts/Utils/ArrayTool";
import DateTool from "../../Scripts/Utils/DateTool";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class FundWindow extends BaseWindow {
    @property(cc.Node)
    chargeNode: cc.Node = null; // 购买按钮

    @property(cc.Node)
    unlockNode: cc.Node = null; // 锁

    @property(cc.Node)
    fundItemParent: cc.Node = null;

    @property(cc.Prefab)
    fundItem: cc.Prefab = null;

    @property(cc.ProgressBar)
    progress: cc.ProgressBar = null;

    @property(cc.ScrollView)
    scrollView: cc.ScrollView = null;

    @property(cc.Node)
    weekShowFundItem: cc.Node = null;

    @property(cc.Label)
    moneyLabel: cc.Label = null;

    @property(cc.Label)
    valueLabel: cc.Label = null;

    @property(cc.Label)
    diamondLabel: cc.Label = null;

    public tbl: any = [];
    public ceilDay: number = 0;
    private cb_close: Function = null;
    onShown(args?: any[]) {
        console.log(new Date(GameDataManager.s_instance.getDateNow()).getDay());
        console.log(GameDataManager.s_instance.getDateNow());

        this.ceilDay = this.getPassDay(); // 相差几天

        // TODO
        if (PropertyManager.s_instance.get("freeFundChargeData").length === 28 &&
            this.ceilDay > 28 && PropertyManager.s_instance.get("fundChargeCount") >= 0 &&
            PropertyManager.s_instance.get("isFundCharge") == 0) {
            PropertyManager.s_instance.change("fundChargeCount", 1);
            PropertyManager.s_instance.set("freeFundChargeData", []);
            PropertyManager.s_instance.set("topupFundChargeData", []);
            PropertyManager.s_instance.set("isFundCharge", 0);

            let nowTime = GameDataManager.s_instance.getDateNow();
            // 要开启第二次
            PropertyManager.s_instance.set("fundChargeTIme", nowTime - DateTool.getDayTime(nowTime));
            this.ceilDay = this.getPassDay(); // 相差几天
            PropertyManager.s_instance.saveData();
        } else if (PropertyManager.s_instance.get("freeFundChargeData").length === 28 &&
            PropertyManager.s_instance.get("topupFundChargeData").length === 28 &&
            this.ceilDay > 28 && PropertyManager.s_instance.get("fundChargeCount") >= 0 &&
            PropertyManager.s_instance.get("isFundCharge") == 1) {

            PropertyManager.s_instance.change("fundChargeCount", 1);
            PropertyManager.s_instance.set("freeFundChargeData", []);
            PropertyManager.s_instance.set("topupFundChargeData", []);
            PropertyManager.s_instance.set("isFundCharge", 0);

            let nowTime = GameDataManager.s_instance.getDateNow();
            // 要开启第二次
            PropertyManager.s_instance.set("fundChargeTIme", nowTime - DateTool.getDayTime(nowTime));
            this.ceilDay = this.getPassDay(); // 相差几天
            PropertyManager.s_instance.saveData();
        }

        if (PropertyManager.s_instance.get("fundChargeCount") == 0) {
            this.tbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllFundtableTbl());
        } else {
            this.tbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllFundtable2Tbl());
        }

        this.framingLoad();
        this.setData();
    }

    onHide() {
        this.scrollView.node.off("scrolling");
    }

    eventScrollView() {
        if (this.scrollView.getScrollOffset().y < 275) {
            this.weekShowFundItem.active = true;
            this.weekShowFundItem.getComponent(FundItem).setData(this.tbl[6], 0, this.ceilDay);
        } else if (this.scrollView.getScrollOffset().y < 1600) {
            this.weekShowFundItem.active = true;
            this.weekShowFundItem.getComponent(FundItem).setData(this.tbl[13], 0, this.ceilDay);
        } else if (this.scrollView.getScrollOffset().y < 2960) {
            this.weekShowFundItem.active = true;
            this.weekShowFundItem.getComponent(FundItem).setData(this.tbl[20], 0, this.ceilDay);
        } else if (this.scrollView.getScrollOffset().y < 4453) {
            this.weekShowFundItem.active = true;
            console.log("test- this.ceilDay =", this.ceilDay);
            this.weekShowFundItem.getComponent(FundItem).setData(this.tbl[27], 0, this.ceilDay);
        } else {
            this.weekShowFundItem.active = false;
        }
    }

    private *_getItemGenerator() {
        for (let i = 0; i < this.tbl.length; i++) {
            yield this._initItem(i);
        }
    }

    private _initItem(index) {
        let _fundItem = cc.instantiate(this.fundItem);
        _fundItem.parent = this.fundItemParent;
        _fundItem.getComponent(FundItem).setData(this.tbl[index], index, this.ceilDay);
        _fundItem.on(cc.Node.EventType.TOUCH_END, () => {
            this.getAward(index);
        }, this);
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

    /**
     * 计算天数
     * @returns 
    */
    getPassDay() {
        // 与注册时间相差几天（向上取整）
        return Math.ceil(DateTool.getDayPass(PropertyManager.s_instance.get("fundChargeTIme"), GameDataManager.s_instance.getDateNow()));
    }

    @message(EventName.fundCharge)
    setData() {
        this.ceilDay = this.getPassDay();

        this.chargeNode.active = PropertyManager.s_instance.get("isFundCharge") == 0;
        this.unlockNode.active = PropertyManager.s_instance.get("isFundCharge") == 0;
        this.chargeNode.on(cc.Node.EventType.TOUCH_END, this.chargeFunc, this);

        // 进度条
        this.updateProgressUi();
        this.scrollView.node.on('scrolling', this.eventScrollView, this);
        this.eventScrollView();

        if (this.fundItemParent.childrenCount == 28) {
            this.fundItemParent.children.forEach((_fundItem, index) => {
                _fundItem.getComponent(FundItem).setData(this.tbl[index], index, this.ceilDay);
            })
        } else {
            this.fundItemParent.children.forEach((_fundItem, index) => {
                _fundItem.getComponent(FundItem).updateUi();
            })
        }
        var diamond = 0;
        this.tbl.forEach(m => {
            if (m.freeDiamond > 0) {
                diamond += m.freeDiamond;
            }
            if (m.topupDiamond > 0) {
                diamond += m.topupDiamond;
            }
        })
        let moneyTbl = PlayerManager.s_instance.getDiamondChargeTbl().filter(m => m.id == 2016)[0];
        this.moneyLabel.string = moneyTbl.PriceLabel;
        this.valueLabel.string = `${LanguageTool.getCurrencyUnit()}${moneyTbl.Price * 10 * 0.01}`;
        this.diamondLabel.string = `${diamond}`;
    }

    updateProgressUi() {
        let sum = 5150;// 写死
        this.progress.node.width = sum;
        this.progress.totalLength = sum;
        this.progress.progress = (this.getPassDay() - 1) * 1 / 27;
    }

    /**
     * 购买方法
     */
    chargeFunc() {
        if (PropertyManager.s_instance.get("isFundCharge") == 0) {
            PlayerManager.s_instance.chargeDiamond(2016);
        }
    }

    /**
     * 领取奖励
     * @param id 
     */
    @CLICKLOCK(0.5)
    getAward(index: number) {
        this.fundItemParent.children[index].getComponent(FundItem).isGetAward();
    }
    popUp(showFunc?: Function) {
        if (showFunc) {
            showFunc()
        }
    }
    popDown(closeFunc: Function) {
        if (closeFunc) {
            closeFunc()
        }
    }
    show(showFunc: Function) {
        if (showFunc) {
            showFunc()
        }
    }
    setCloseCallBack(cb: Function) {
        this.cb_close = cb
    }
    onClose() {
        if (this.cb_close) {
            this.cb_close()
        } else {
            this.onCloseBtnClicked(null, 'Fund')
        }
    }
}
