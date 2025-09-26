import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Item } from "../Entity/Item";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import WindowHelper from "../Helper/WindowHelper";
import { StatueTbl } from "../tblDataManager/StatueTbl";
import { StatueUpLevelTbl } from "../tblDataManager/StatueUpLevelTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import GameDataManager from "./GameDataManager";
import KnapsackManager from "./KnapsackManager";
import PlayerManager from "./PlayerManager";

//数据过滤相关接口
type PickBy<Base, TargetType> = {
    [Key in keyof Base]: Base[Key] extends TargetType ? Key : never;
}[keyof Base];

// 属性管理
export default class GodManager extends BaseMgr {
    protected id: string = "God";
    protected localDataKey = GameDef.GodData;
    private static _instance: GodManager = null;
    private _godData: GodData;
    private curToNextUpLevel: Map<number, StatueUpLevelTbl> = new Map()
    private statueUpLevelTbl: StatueUpLevelTbl[] = null;
    public static get s_instance(): GodManager {
        if (!GodManager._instance) {
            GodManager._instance = new GodManager();
        }
        return GodManager._instance;
    }

    constructor() {
        super();
        this._godData = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
        this.statueUpLevelTbl = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllStatueUpLevelTbl())
        this.statueUpLevelTbl.forEach(item => {
            this.curToNextUpLevel.set(item.level, item);
        })
    }

    static release() {
        this._instance = null;
    }

    initData() {
        let nowTime = GameDataManager.s_instance.getDateNow();
        if (this._godData == null) {
            this._godData = new GodData(nowTime);
        } else {
            if (!this._godData["isEmpty4"]) {
                this._godData.isEmpty4 = true;
                for (const id in this._godData.StatueData) {
                    let _godData = this._godData.StatueData[id];
                    for (const level in _godData) {
                        let _godDataLevel = _godData[level];
                        _godDataLevel.employee = [];
                    }
                }
            }
        }
        this.dataFix();
    }

    dataFix() {
        const datas = this._godData.StatueData;
        for (const idStr in datas) {
            const id = Number(idStr);
            for (const levelStr in datas[id]) {
                const level = Number(levelStr);
                if (level > 100) {
                    delete this._godData.StatueData[id][level];
                }
            }
        }
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this._godData);
    }

    getData() {
        return this._godData;
    }

    checkIsNextDay() {
        const isNextDay = DateTool.IsNextDay(this._godData.stamp, GameDataManager.s_instance.getDateNow());
        if (isNextDay) {

        }
    }

    /**获取玩家的数据       
      * @param key 要获取的属性
      * @example
      * this.get("Money");
      */
    get<T extends keyof typeof this._godData>(key: T): typeof this._godData[T] {
        this.checkIsNextDay();
        return this._godData[key];
    }

    /**设置玩家的数据
     * @param key 要设置的属性
     * @param value 要设置的值
     * @example
     * this.set("Money", 100);
     */
    set<T extends keyof typeof this._godData>(key: T, value: typeof this._godData[T]) {
        this._godData[key] = value;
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
    change(key: PickBy<typeof this._godData, number>, changes: number, canNegative = false) {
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
     * 添加神像
     * @param id 添加的神像id
     * @param level 添加的神像等级
     */
    addStatueData(id: number, level: number, count: number = 1, idSaveData: boolean = true) {
        if (!this._godData["StatueData"]) this._godData["StatueData"] = {};
        if (!this._godData.StatueData[id]) {
            this._godData.StatueData[id] = {};
        }
        if (!this._godData.StatueData[id][level]) {
            this._godData.StatueData[id][level] = { count: 0, employee: [] };
        }
        this._godData.StatueData[id][level].count += count;
        if (idSaveData) this.saveData();
        Dispatcher.dispatchEvent(EventName.StatueChange)
    }

    /**
     * 删除
     * @param id 神像id 
     * @param level 神像等级
     * @param count 数量 默认是1
     */
    deleteStatueData(id: number, level: number, count: number = 1, idSaveData: boolean = true) {
        if (!this._godData["StatueData"]) this._godData["StatueData"] = {};
        if (this._godData.StatueData[id]) {
            if (this._godData.StatueData[id][level]) {
                let _count = this._godData.StatueData[id][level].count;
                console.log("删除:", count, _count);
                if (_count - count >= 0) {
                    this._godData.StatueData[id][level].count -= count;
                }
            }
        }
        if (idSaveData) this.saveData();
        Dispatcher.dispatchEvent(EventName.StatueChange)
    }

    /**
     * 員工升级神像
     * @param id 神仙ID
     * @param level 當前等級
     * @param delGodData 刪除的神仙數據[1,1] 刪除一個1級的 [1,2]刪除2個1級
     * @param employeeId 員工
     */
    updateStatueDataLevel(id: number, level: number, delGodData: number[], employeeId: number) {
        let _newLevel = level + 1; // 當前等級
        for (let index = 0; index < delGodData.length; index += 2) {
            this.deleteStatueData(id, delGodData[index], delGodData[index + 1], false);
        }
        //刪除員工
        this.delEmpStatueData(id, level, employeeId, false);
        // 添加神像
        this.addStatueData(id, _newLevel, 1, false);
        //添加到員工身上
        this.setEmpStatueData(id, _newLevel, employeeId);
        this.saveData();
        return _newLevel;
    }

    /**
     * 员工设置后 加入到数据里面
     * @param id 
     * @param level 
     */
    setEmpStatueData(id: number, level: number, employeeId: number, idSaveData: boolean = true) {
        if (!this._godData["StatueData"]) this._godData["StatueData"] = {};
        if (this._godData.StatueData[id]) {
            if (this._godData.StatueData[id][level]) {
                this._godData.StatueData[id][level].employee.push(employeeId);
            }
        }
        if (idSaveData) this.saveData();
    }

    /**
     * 删除员工神像
     * @param id 
     * @param level 
     * @param employeeId 
     */
    delEmpStatueData(id: number, level: number, employeeId: number, idSaveData: boolean = true) {
        if (!this._godData["StatueData"]) this._godData["StatueData"] = {};
        if (this._godData.StatueData[id]) {
            if (this._godData.StatueData[id][level]) {
                let count = this._godData.StatueData[id][level].employee.lastIndexOf(employeeId);
                if (count != -1) {
                    this._godData.StatueData[id][level].employee.splice(count, 1);
                    console.log("卸载成功:", id, level, employeeId);
                    console.log("卸载成功后数据:", this._godData.StatueData[id]);
                }
            }
        }
        if (idSaveData) this.saveData();
    }

    /**
     * 返回神像對應等級可用的個數
     * @param id 
     * @param level 
     */
    getStatueDataCount(id: number, level: number, idSaveData: boolean = true) {
        if (!this._godData["StatueData"]) this._godData["StatueData"] = {};
        if (this._godData.StatueData[id]) {
            if (this._godData.StatueData[id][level]) {
                let _count = this._godData.StatueData[id][level].count;
                let empCount = this._godData.StatueData[id][level].employee.length;
                if (idSaveData) this.saveData();
                return _count - empCount;
            }
        }
        if (idSaveData) this.saveData();
        return 0;
    }

    /**
        * 返回神像對應等級可用的個數
        * @param id 
        * @param level 
        */
    getStatueDataAllCount(id: number, level: number, idSaveData: boolean = true) {
        if (!this._godData["StatueData"]) this._godData["StatueData"] = {};
        if (this._godData.StatueData[id]) {
            if (this._godData.StatueData[id][level]) {
                let _count = this._godData.StatueData[id][level].count;
                if (idSaveData) this.saveData();
                return _count;
            }
        }
        if (idSaveData) this.saveData();
        return 0;
    }

    // 计算应该返还金币
    ExpendCion() {
        // if (GameDef.SystemInclude.isNewPackage) {
        //     if (!this._godData["isExpendEx"]) {
        //         this._godData["isExpendEx"] = true;
        //         let statuesData = this._godData.StatueData;
        //         let countArr = [1, 2, 4, 8, 16, 40, 80, 168, 336, 680, 1016, 1856, 2872, 4568, 6264, 9992, 13544, 19968, 25712, 36184];
        //         let allAddCoin = 0;
        //         for (const id in statuesData) {
        //             let userLevelCount = 0; // 用了多少1级的
        //             for (const level in statuesData[id]) {
        //                 userLevelCount += (statuesData[id][level].count * countArr[Number(level) - 1]);
        //             }
        //             let oldCoin = GameDataManager.s_instance.getConfigPool().getStatueItemTblById(Number(id)).oldMakeRequireCoin;
        //             let newCoin = GameDataManager.s_instance.getConfigPool().getStatueItemTblById(Number(id)).makeRequireCoin;
        //             allAddCoin += ((oldCoin - newCoin) * userLevelCount)
        //         }
        //         allAddCoin *= 0.7; // 返回7成
        //         // PlayerManager.s_instance.addMoney(allAddCoin);
        //         WindowHelper.s_instance.openWnd("Congratulation", () => {

        //         }, [[{ id: 0, count: allAddCoin }], null, null, null, null, "神像返还"]);
        //         this.saveData();
        //     }
        // }
    }

    isAddGodToEmp(godList): boolean {
        let statuesData = this._godData.StatueData;
        let idArr = [];
        godList.forEach(m => {
            if (m[0] != 0) {
                idArr.push(m[0]);
            }
        })

        console.log("检测:", godList.length, idArr.length);
        if (godList.length > idArr.length) {
            console.log("有空位:", godList.length, idArr);
            for (const id in statuesData) {
                for (const level in statuesData[id]) {
                    if (this.getStatueDataCount(Number(id), Number(level)) > 0 && idArr.indexOf(Number(id)) == -1) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    /**
         * 返回幸运物制作最大显示的等级
         */
    getStatueMaxLvShow(id: number) {
        if (!this._godData["StatueMaxLvShow"]) this._godData["StatueMaxLvShow"] = {};
        if (!this._godData["StatueMaxLvShow"][id]) {
            this._godData["StatueMaxLvShow"][id] = 6;
        }
        return this._godData["StatueMaxLvShow"][id];
    }
    /**
         * 幸运物制作最大显示的等级
         */
    setStatueMaxLvShow(id: number, maxLv: number) {
        if (!this._godData["StatueMaxLvShow"]) this._godData["StatueMaxLvShow"] = {};
        this._godData["StatueMaxLvShow"][id] = maxLv;
    }

    /**
         * 玩家拥有的最高等级幸运物
         */
    getStatueExistMaxLv(id: number) {
        let maxState = { maxLv: 0, count: 0 }
        if (this._godData.StatueData[id]) {
            let maxLv = 0;
            Object.keys(this._godData.StatueData[id]).forEach(level => {
                let data = this._godData.StatueData[id][Number(level)]
                if (data.count > 0) {
                    maxLv = Math.max(maxLv, Number(level))
                    maxState.maxLv = maxLv
                    maxState.count = data.count
                }
            })
        }
        return maxState;
    }
    getStatueList(id: number) {
        let items: { lv: number, count: number }[] = []
        if (this._godData.StatueData[id]) {
            Object.keys(this._godData.StatueData[id]).forEach(level => {
                let data = this._godData.StatueData[id][Number(level)]
                if (data.count > 0) {
                    items.push({ lv: Number(level), count: data.count })
                }
            })
        }
        return items;
    }
    addA2B(itemsA: Map<number, number>, itemsB: Map<number, number>) {
        itemsA.forEach((count, id) => {
            if (itemsB.has(id)) {
                itemsB.set(id, itemsB.get(id) + itemsA.get(id))
            } else {
                itemsB.set(id, itemsA.get(id))
                itemsB.set(id, itemsA.get(id))
            }
        })
    }
    //此等级幸运物等值为多少个一级幸运物（不计算其他基本材料）
    getLv1EquivalentCount(lv: number) {
        let Lv1EquivalentCount = 0;//金币等材料只有合成一级幸运物时才需，计算等值1级幸运物数量
        let demands: Map<number, number> = new Map();
        demands.set(lv, 1)
        while (demands.size > 0) {
            let basegodsCount = 0;
            let gods: Map<number, number> = new Map();
            demands.forEach((count, lv) => {
                if (lv === 1) {//一级使用基础材料，许愿牌buff预计算时减免
                    basegodsCount += count;
                }
                else if (lv !== 1 && this.curToNextUpLevel.has(lv)) {
                    for (let i = 0; i < 4; i++) {
                        if (!this.curToNextUpLevel.get(lv)[`upgradeItems_${i + 1}`].includes(NaN)) {
                            let needs: number[] = this.curToNextUpLevel.get(lv)[`upgradeItems_${i + 1}`]
                            this.addA2B(new Map<number, number>().set(needs[0], needs[1] * count), gods);//使用更低级的材料
                        }
                    }
                }
            })
            Lv1EquivalentCount += basegodsCount;
            demands = gods;
        }
        return Lv1EquivalentCount;
    }

    /**
     * 获取神像升级材料
     */
    getRaderUpgradeMaterials() {
        if (PlayerManager.s_instance.getData().IsGetRadarUpgradeMaterial) {
            return
        }
        let statueTbl = ArrayTool.ObjectToArray(
            GameDataManager.s_instance.getConfigPool().getAllStatueTbl()
        );
        // console.log("目前等级在 =", GodManager.s_instance.get("godLevel"))
        var statueTblArr: StatueTbl[] = statueTbl.filter((s) => s.level <= GodManager.s_instance.get("godLevel"));

        let allCoin: number = 0
        let itemMap: Map<number, number> = new Map()
        let ItemArray: Array<Item> = new Array()

        statueTblArr.forEach(element => {
            allCoin += element.coin;
            for (let i = 0; i < element.items.length; i += 2) {
                // console.log("test- element.items[i] =", element.items[i])
                // console.log("test- element.items[i+1] =", element.items[i + 1])
                let num = itemMap.get(element.items[i]) ? itemMap.get(element.items[i]) + element.items[i + 1] : element.items[i + 1];
                itemMap.set(element.items[i], num);
                // console.log("itemMap.get(element.items[i]) =", itemMap.get(element.items[i]))
            }
        });

        // console.log("itemMap =", itemMap)
        if (allCoin == 0) {
        }
        else {
            ItemArray.push(new Item(0, allCoin))
            KnapsackManager.s_instance.addGoods(ItemArray[0].id, ItemArray[0].count)
            itemMap.forEach((num, key) => {
                ItemArray.push(new Item(key, num))
            });
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: ItemArray }]);
        }

        PlayerManager.s_instance.getData().IsGetRadarUpgradeMaterial = true
        PlayerManager.s_instance.saveData()
    }
}

export class GodData {
    constructor(
        public stamp: number = 0, // 时间戳
        public godLevel: number = 0,// 神像等级
        // 神像数据
        public StatueData: {
            [id: number]: {
                [level: number]: {
                    count: number, employee: number[]
                }
            }
        } = {},
        public isEmpty4: boolean = true, // 清空
        public isExpendEx: boolean = true, // 金币计算
        public StatueMaxLvShow: {
            [id: number]: number,
        } = {},
    ) { }
}
