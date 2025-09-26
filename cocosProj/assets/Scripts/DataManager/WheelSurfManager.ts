import DataHelper from "../Helper/DataHelper";
import DateTool from "../Utils/DateTool";
import GameDataManager from "./GameDataManager";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import GameActivityHelper from "./Pack/GameActivityHelper";
import Global from "../Utils/Global";
import KnapsackManager from "./KnapsackManager";
import NetworkManager from "./NetworkManager";
import ToastHelper from "../Helper/ToastHelper";

//数据过滤相关接口
type wheelSurfPickBy<Base, TargetType> = {
    [Key in keyof Base]: Base[Key] extends TargetType ? Key : never;
}[keyof Base];

// 属性管理
export default class WheelSurfManager extends BaseMgr {
    protected id: string = "WheelSurf";
    protected localDataKey = "WheelSurf";
    private static _instance: WheelSurfManager = null;
    private _wheelSurfData: WheelSurfData;

    public static get s_instance(): WheelSurfManager {
        if (!WheelSurfManager._instance) {
            WheelSurfManager._instance = new WheelSurfManager();
        }
        return WheelSurfManager._instance;
    }

    constructor() {
        super();
        this._wheelSurfData = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
    }
    static release() {
        this._instance = null;
    }

    initData() {
        let nowTime = GameDataManager.s_instance.getDateNow();
        if (this._wheelSurfData == null) {
            this._wheelSurfData = new WheelSurfData(nowTime);
        } else {
            if (!this._wheelSurfData["luckySpinFree"]) this._wheelSurfData["luckySpinFree"] = "0";
            if (!this._wheelSurfData["isRestore4"]) this._wheelSurfData["isRestore4"] = false;
        }
    }

    saveData() {
        GameDataManager.s_instance.saveToServer();
    }

    getData() {
        return this._wheelSurfData;
    }

    checkIsNextDay() {
        const isNextDay = DateTool.IsNextDay(this._wheelSurfData.stamp, GameDataManager.s_instance.getDateNow());
        if (isNextDay) {
            this._wheelSurfData.stamp = GameDataManager.s_instance.getDateNow();
            this._wheelSurfData.luckySpinFree = "0";
        }
    }

    /**获取玩家的数据       
      * @param key 要获取的属性
      * @example
      * this.get("Money");
      */
    get<T extends keyof typeof this._wheelSurfData>(key: T): typeof this._wheelSurfData[T] {
        this.checkIsNextDay();
        return this._wheelSurfData[key];
    }

    /**设置玩家的数据
     * @param key 要设置的属性
     * @param value 要设置的值
     * @example
     * this.set("Money", 100);
     */
    set<T extends keyof typeof this._wheelSurfData>(key: T, value: typeof this._wheelSurfData[T]) {
        this._wheelSurfData[key] = value;
        this.saveData();
        //可以添加其他逻辑，如：发射事件出去，改变ui表现，实现数据和表现的绑定
    }

    /**改变玩家数值类型的数据，返回当前的数值  
     * @param key 要改变的属性
     * @param changes 变化值  >0表示增加  <0表示减小
     * @param canNegative 改变后的值是否能为负数，可选，默认不能为负数
     * @example
     * //通用：
     * this.change("Money", -100); // 改变后的值如果为负数则会报错，并且改变不生效
     * //特殊：
     * this.change("Money", -100, true); // 改变后的值可以为负数了，改变直接生效
     */

    change(key: wheelSurfPickBy<typeof this._wheelSurfData, number>, changes: number, canNegative = false) {
        let oldData = this.get(key);
        //数据类型检查
        if (typeof oldData == "number") {
            let newData: number = oldData + changes;
            //数据范围检查
            if (canNegative || newData >= 0) {
                this.set(key, <any>newData);
                this.saveData();
            } else {
                console.error("数值变化后为不合法的负数，此次改变不生效!");
            }
        } else {
            console.error("要改变值不是数字类型!");
        }
        // | this.get(key)
        return this.get(key);
    }

    /**
    * 设置值
    * @param value
    */
    public setValue(value) {
        console.log("value:", value);
        let key = value * Math.random();
        let num = value ^ key;
        return { key: key, num: num }
    }

    /**
     * 获取值
     * @returns
     */
    public getValue(key, num) {
        return num ^ key;
    }

    /**哈哈还原 */
    public isRestore() {
        if (this._wheelSurfData.isRestore4) return;
        this._wheelSurfData.isRestore4 = true;
        // 1、获取订单
        let list = GameActivityHelper.s_instance.getOrderList();
        // list = [2170, 2171, 2172, 2173, 2176, 2176, 2177, 2177, 2177, 2177, 2177].map(item => { return { orderId: "test", time: Date.now(), itemId: item } });
        // console.log("list：", list);
        // 2、计算出粉钻当前值
        let fenZhuan = 0;
        let id = new Set([2170,
            2171,
            2172,
            2173,
            2174,
            2175,
            2176,
            2177,
        ])
        for (let i = 0; i < list.length; i++) {
            if (id.has(list[i].itemId)) {
                fenZhuan += GameDataManager.s_instance.getConfigPool().getChargeTblById(list[i].itemId).Price * 10;
            }
        }

        console.log("粉钻：", fenZhuan);
        let nowFenZhuan = KnapsackManager.s_instance.getGoodsById(30079); // 获取当前剩下的粉钻
        fenZhuan -= nowFenZhuan; // 剩下的粉钻
        let lotteryCount = 0; // 设置
        while (fenZhuan >= 100) {
            fenZhuan -= 100;
            lotteryCount++;
        }

        console.log("现在拥有的：", nowFenZhuan, "粉钻:", fenZhuan);
        console.log("lotteryCount:", lotteryCount);

        // 返回钻石
        let fenzhuanAddCount = lotteryCount * 40;
        KnapsackManager.s_instance.addGoods(30079, fenzhuanAddCount);
        ToastHelper.showTip(LanguageTool.paramAppend(MultilingualAllCode.Global.reptext.text5, [fenzhuanAddCount.toString()]));
        console.log(`幸运转盘抽取价格调整，现返还多消耗的${fenzhuanAddCount}粉钻。`);


        // 3、求出抽奖的次数+2
        let _twoThree = 1661184000000;
        let _twoFour = 1661270400000;
        let _twoFive = 1661356800000;

        let getNowTime = new Date(Global.s_instance.serverData.user["create_time"]).getTime(); // 注册事件
        console.log("getNowTime:", getNowTime);

        let count = 0;// 额外添加次数 
        if (getNowTime < _twoThree) count++;
        if (getNowTime < _twoFour) count++;
        if (getNowTime < _twoFive) count++;
        console.log("count :", count);

        console.log("lotteryCount:", lotteryCount);
        console.log("lucky:",);

        let sum = count + lotteryCount;
        while (sum >= 120) {
            sum -= 119;
            console.log("获得幸运水晶后lotteryCount:", sum);
        }

        if (fenZhuan != 0 || sum < this.getValue(this._wheelSurfData.luckyData.luckyCount.key, this._wheelSurfData.luckyData.luckyCount.num)) {
            console.log("本次计算为错误，封号处理");
            NetworkManager.request("luckyRolling/reportError", {});
        }
        // 4、还原幸运值
        this._wheelSurfData.luckyData.luckyCount = WheelSurfManager.s_instance.setValue(sum);
        this.saveData();
    }

}

export class WheelSurfData {
    constructor(
        public stamp: number = 0,
        public luckyData = {
            luckyCount: { num: 0, key: 0 },
            oneClickCount: { num: 0, key: 0 },
            fiveClickCount: { num: 0, key: 0 },
        }, // 个人幸运转盘数据
        public luckySpinFree: string = "0",
        public isRestore4: boolean = true,
    ) { }
}
