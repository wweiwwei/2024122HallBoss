import WindowName from "../Window/WindowName";
import { ManorWareHouseEnum, ManorStateEnum, ManorVegetativeState, ManorPlantType } from "../aaa/GEnum";
import { ManorItem } from "../Components/UI/Knapsack/KnapsackListItem";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Item } from "../Entity/Item";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import { BattleProperty } from "../Helper/Battle/BattleObject";
import DataHelper from "../Helper/DataHelper";
import GetRewardHelper from "../Helper/GetRewardHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { GreenHouseUnlockTbl } from "../tblDataManager/GreenHouseUnlockTbl";
import { PlantUnlockTbl } from "../tblDataManager/PlantUnlockTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import ProbabilityTool from "../Utils/ProbabilityTool";
import EmployeeManager from "./EmployeeManager";
import GameDataManager from "./GameDataManager";
import MissionManager from "./MissionManager";
import PlayerManager from "./PlayerManager";
import FacilityManager from "./FacilityManager";
import { PetSeedlingTbl } from "../tblDataManager/PetSeedlingTbl";
import { ItemData } from "./NewBossOrderManager";
import ForceGuideManorManager from "./ForceGuideManorManager";
import Global from "../Utils/Global";
import BuffHelper from "../Helper/BuffHelper";
import KnapsackManager from "./KnapsackManager";
import GoodsAwards from "../Components/UI/GoodsAward";
import EditSelectWindow from "../Window/SalesStation/EditSelectWindow";
import numToString from "../Utils/numToString";

//数据过滤相关接口
type manorManagerPickBy<Base, TargetType> = {
    [Key in keyof Base]: Base[Key] extends TargetType ? Key : never;
}[keyof Base];

// 属性管理
export default class ManorManager extends BaseMgr {
    protected id: string = "Manor";
    protected localDataKey = "Manor";
    private static _instance: ManorManager = null;
    private _manorData: ManorData;
    // private privilegeOfTime = 4

    public static colorArr: string[] = ["#72F292", "#73B3F6", "#C17DFE", "#FDCA5C", "#ED5857"]; // 属性颜色

    public coinLackStopPrivilege: boolean = false

    public static get s_instance(): ManorManager {
        if (!ManorManager._instance) {
            ManorManager._instance = new ManorManager();
        }
        return ManorManager._instance;
    }

    constructor() {
        super()
        this._manorData = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
        this.refMapMatrix();
    }
    static release() {
        this._instance = null;
    }

    initData() {
        let nowTime = GameDataManager.s_instance.getDateNow();
        if ((GameDef.SystemInclude.isResetManorAndguide && GameDef.isBrowserTest)) {
            this._manorData = null;
        }
        if (this._manorData == null || this._manorData.clearFlag !== 2) {
            this._manorData = new ManorData(nowTime);
            this.setManorValue(1000016, 1)
        }
        Object.keys(this._manorData.maturePetsStorage).forEach((key) => {
            const data: PetsData = this._manorData.maturePetsStorage[key];
            if (data == null) return;
            Reflect.setPrototypeOf(data, PetsData.prototype);
            data.dataFix();
            if (!this._manorData.hasResetPet) {
                data.atkQuality = (new Array(data.star)).fill(10000)
                data.hpQuality = (new Array(data.star)).fill(10000)
            }
        })
        this._manorData.hasResetPet = true
        Object.keys(this._manorData.decoration).forEach((key) => {
            const data: PetsData = this._manorData.decoration[key];
            if (data == null) return;
            Reflect.setPrototypeOf(data, BouquetData.prototype);
            data.dataFix();
        })
        if (Object.keys(this._manorData.map).length > 0 && this._manorData.Opened === undefined) {
            this.set('Opened', true)
            ForceGuideManorManager.s_instance.getData().curGuideId = -1
        }

        // this._manorData.selectData = null
        // this._manorData.privilegeCard1Data = null
        // this._manorData.privilegeCard2Data = null
        // this._manorData.isAuto = null
        // this._manorData.lastAutoRefreshStamp = null
        // this._manorData.privilegeStatTime = null

        if (this._manorData.selectData == null) {
            this._manorData.selectData = {}
            for (let i = 0; i < 4; i++) {
                if (!this._manorData.selectData[i]) {
                    this._manorData.selectData[i] = []
                }
            }
        }
        if (this._manorData.bait == null) {
            this._manorData.bait = {}

        }
        if (this._manorData.fishingRod == null) {
            this._manorData.fishingRod = {}
        }
        if (this._manorData.isAuto == null)
            this._manorData.isAuto = false // 是否开启自动
        if (this._manorData.lastAutoRefreshStamp == null)
            this._manorData.lastAutoRefreshStamp = 0//GameDataManager.s_instance.getPerformTime()  // 上次自动结算时间
        if (this._manorData.privilegeStatTime == null)
            this._manorData.privilegeStatTime = 0//GameDataManager.s_instance.getPerformTime()//权限开始时间

        if (!this._manorData.privilegeCard1Data) {
            this._manorData.privilegeCard1Data = new PrivilegeCard()
        }
        if (!this._manorData.privilegeCard2Data) {
            this._manorData.privilegeCard2Data = new PrivilegeCard()
        }

        // this.saveData()
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this._manorData);
    }

    getData() {
        return this._manorData;
    }
    resetManor() {
        const origin = this._manorData
        this._manorData = null;
        this.initData();
        this._manorData.seed_petEggsStorage = origin.seed_petEggsStorage
        this._manorData.seedlings_youngPetStorage = origin.seedlings_youngPetStorage
        if (this.getManorValue(1000016) < 1) {
            this.setManorValue(1000016, 1)
        }
        this.refMapMatrix();
    }
    /**
     * 是否打开过页面，标志首次打开
     * @returns 
     */
    isOpened() {
        return this._manorData.Opened
    }
    setOpen(b: boolean) {
        this.set('Opened', b)
    }
    checkIsNextDay() {
        const isNextDay = DateTool.IsNextDay(this._manorData.stamp, GameDataManager.s_instance.getDateNow());
        if (isNextDay) {
            this._manorData.stamp = GameDataManager.s_instance.getDateNow();
            this._manorData.shop = {};
        }
    }

    /**获取玩家的数据       
      * @param key 要获取的属性
      * @example
      * this.get("Money");
      */
    get<T extends keyof typeof this._manorData>(key: T): typeof this._manorData[T] {
        this.checkIsNextDay();
        return this._manorData[key];
    }

    /**设置玩家的数据
     * @param key 要设置的属性
     * @param value 要设置的值
     * @example
     * this.set("Money", 100);
     */
    set<T extends keyof typeof this._manorData>(key: T, value: typeof this._manorData[T]) {
        this._manorData[key] = value;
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
    change(key: manorManagerPickBy<typeof this._manorData, number>, changes: number, canNegative = false) {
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

    /**
     * 根据id判断是属于哪个
     * @param id 
     */
    public getIdByManorWareHouseEnum(id: number): ManorWareHouseEnum {
        let _enum = null;
        if (GTable.getSeedTblById(id)) {
            _enum = ManorWareHouseEnum.SEED;
        } else if (GTable.getPetEggsTblById(id)) {
            _enum = ManorWareHouseEnum.PETEGGS;
        } else if (GTable.getPlantSeedlingTblById(id)) {
            _enum = ManorWareHouseEnum.SEEDLINGS;
        } else if (GTable.getFlowerTblById(id)) {
            _enum = ManorWareHouseEnum.FLOWERS;
        } else if (GTable.getPetSeedlingTblById(id)) {
            _enum = ManorWareHouseEnum.YOUNG;
        } else if (GTable.getPetTblById(id)) {
            _enum = ManorWareHouseEnum.MATUREPETS;
        } else if (GTable.getManorMakeFormulaTblById(id)) {
            _enum = ManorWareHouseEnum.DECORATION;
        } else {
            console.error(id, "错误");
        }
        // TODO 目前只有花和宠物
        return _enum;
    }
    materialReturnCheck() {
        if (!this._manorData.materialReturn) {
            const allTbl: PlantUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllPlantUnlockTbl())
            let mtr: ItemData[] = []
            allTbl.filter(tbl => tbl.Type === 2).forEach(tbl => {
                if (this.getBuildingSatate(tbl.id) === "hasBuild") {
                    let items = GetRewardHelper.getRewardListByList(tbl.materialReturn)
                    mtr = [...mtr, ...items]
                }
            })
            if (mtr.length > 0) {
                WindowHelper.s_instance.openWnd("Congratulation", () => {
                }, [{ reward: mtr, titleLabel: MultilingualAllCode.Global.toasttip.mtrReturn }]);
            }
        }
        this._manorData.materialReturn = true;
    }

    public getTblById(id: number) {
        let tbl = null;
        if (GTable.getSeedTblById(id)) {
            // 种子
            tbl = GTable.getSeedTblById(id);
        } else if (GTable.getPetEggsTblById(id)) {
            // 宠物蛋
            tbl = GTable.getPetEggsTblById(id);
        } else if (GTable.getPlantSeedlingTblById(id)) {
            // 幼苗
            tbl = GTable.getPlantSeedlingTblById(id);
        } else if (GTable.getFlowerTblById(id)) {
            // 成熟的花
            tbl = GTable.getFlowerTblById(id);
        } else if (GTable.getPetSeedlingTblById(id)) {
            // 宠物苗
            tbl = GTable.getPetSeedlingTblById(id);
        } else if (GTable.getPetTblById(id)) {
            // 宠物
            tbl = GTable.getPetTblById(id);
        } else if (GTable.getManorMakeFormulaTblById(id)) {
            // 装饰
            tbl = GTable.getManorMakeFormulaTblById(id);
        }
        return tbl;
    }

    public getManorValue(id: number, Quality?: number) {
        if (this._manorData.seed_petEggsStorage[id]) {
            return this.getValue(this._manorData.seed_petEggsStorage[id].key, this._manorData.seed_petEggsStorage[id].num);
        } else if (this._manorData.seedlings_youngPetStorage[id]) {
            return this.getValue(this._manorData.seedlings_youngPetStorage[id].key, this._manorData.seedlings_youngPetStorage[id].num);
        } else if (this._manorData.manorprops[id]) {
            return this.getValue(this._manorData.manorprops[id].key, this._manorData.manorprops[id].num);
        } else if (this._manorData.flowersStorage[id]) {
            return this.getValue(this._manorData.flowersStorage[id].key, this._manorData.flowersStorage[id].num);
        } else {
            return null;
        }
    }

    /**
     * 修改庄园
     * @param id 
     * @param changeCount 
     */
    public setManorValue(id: number, changeCount: number = 0): boolean {
        // 判断表
        // 判断里面是否有当前的id
        // 是否可以修改该值
        let count = this.getManorValue(Number(id));
        let isAdd = false;
        if (count == null) {
            // 当前没有这个id的值 不需要检测 changeCount
            if (changeCount > 0) {
                if (GTable.getSeedTblById(id) || GTable.getPetEggsTblById(id)) {
                    this._manorData.seed_petEggsStorage[id] = this.setValue(changeCount);
                    isAdd = true;
                } else if (GTable.getPlantSeedlingTblById(id) || GTable.getPetSeedlingTblById(id)) {
                    this._manorData.seedlings_youngPetStorage[id] = this.setValue(changeCount);

                    isAdd = true;
                } else if (GTable.getFlowerTblById(id)) {
                    this._manorData.flowersStorage[id] = this.setValue(changeCount);
                    isAdd = true;
                }
            }
        } else {
            let newCount = changeCount + count;
            if (newCount >= 0) {
                if (GTable.getSeedTblById(id) || GTable.getPetEggsTblById(id)) {
                    this._manorData.seed_petEggsStorage[id] = this.setValue(count + changeCount);
                    isAdd = true;
                } else if (GTable.getPlantSeedlingTblById(id) || GTable.getPetSeedlingTblById(id)) {
                    this._manorData.seedlings_youngPetStorage[id] = this.setValue(count + changeCount);
                    isAdd = true;
                } else if (GTable.getFlowerTblById(id)) {
                    this._manorData.flowersStorage[id] = this.setValue(count + changeCount);
                    isAdd = true;
                }
            }
        }
        if (isAdd) {
            Dispatcher.dispatchEvent(EventName.refManorStorage, [id])
            this.saveData();
        }
        return isAdd;
    }

    /** 购买地块，成功时resolve，否则reject */
    buyLand(id: number): Promise<void> {
        return new Promise((resolve, reject) => {
            const tbl = GTable.getPlantUnlockTblById(id)
            const lv = PlayerManager.s_instance.getLevel()
            const lvTbl = MissionManager.s_instance.getMissionLvTbl(tbl.unlicklv)
            if (lv < tbl.unlicklv) {
                reject()
                ToastHelper.showTip(`晋升${lvTbl.LevelName}称号可解锁`);
                return
            }
            if (tbl.Precondition > 0 && !this._manorData.map[tbl.Precondition]) {
                reject()
                const pretbl = GTable.getPlantUnlockTblById(tbl.Precondition)
                const allTbl: PlantUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllPlantUnlockTbl())
                const allPreTypeTbl = allTbl.filter(t => t.Type === pretbl.Type)
                const index = allPreTypeTbl.findIndex(t => t.id == pretbl.id)
                if (pretbl.Type === 1) {
                    ToastHelper.showTip(`建造${index + 1}块肥沃的土地之后可解锁`)
                } else if (pretbl.Type === 2) {
                    ToastHelper.showTip(`建造${index + 1}个温暖的小窝之后可解锁`)
                }
                return
            }
            Dispatcher.dispatchEvent(EventName.manorBuyLand, [id])
            WindowHelper.s_instance.openWnd("PlotUnlockWindow", null, [id, (isTrue: boolean) => {
                if (isTrue) {
                    this._manorData.buildingStorage.push(id)
                    resolve()
                } else {
                    reject()
                }
            }]);
        })
    }

    /** 
     * 检查是否可建造或者移动，参数为建筑id和建筑左下角格子坐标
     * ok 可以
     * overEdge 超出可建造区域
     * hasOtherBuilding 有其他建筑
     */
    checkBuildable(id: number, x: number, y: number): "ok" | "overEdge" | "hasOtherBuilding" {
        if (x < 0 ||
            y < 0 ||
            x >= GameDef.ManorBlock.horizontal ||
            y >= GameDef.ManorBlock.vertical) {
            return "overEdge"
        }
        const tbl = GTable.getPlantUnlockTblById(id)
        const width = tbl.area[0]
        const height = tbl.area[1]
        if (x + width > GameDef.ManorBlock.horizontal ||
            y + height > GameDef.ManorBlock.vertical
        ) {
            return "overEdge"
        }
        const map = this.mapMatrix
        for (let i = y; i < y + height; i++) {
            for (let j = x; j < x + width; j++) {
                if (map[i][j] !== -1 && map[i][j] !== id) return "hasOtherBuilding"
            }
        }
        return "ok"
    }

    /** 建造或者移动地块，参数为建筑id和建筑左下角格子坐标 */
    buildLand(id: number, x: number, y: number) {
        const state = this.checkBuildable(id, x, y)
        if (state === "ok") {
            this._manorData.map[id] = { x, y }
            this.refMapMatrix()
            GameDataManager.s_instance.saveToServer()
        }
    }

    /** 回收地块 */
    removeLand(id: number) {
        if (!this._manorData.map[id]) return // 没有建造
        const tbl = GTable.getPlantUnlockTblById(id)
        if (tbl.Type !== 4) return // 只有装饰物可以收回
        delete this._manorData.map[id]
        this.refMapMatrix()
    }

    /** 升级地块 */
    upgradeLand(id: number) {
        // todo
    }

    /** 获取地块数据 */
    getLandData(id: number): Cropland {
        const data = this._manorData.land[id]
        if (data) return data
        this._manorData.land[id] = new Cropland(id, null, 1)
        return this._manorData.land[id]
    }

    /** 设置土地数据 */
    setLandData(id: number, data: Cropland) {
        this._manorData.land[id] = data
    }

    /** 
     * 获取当前建筑的状态
     * hasBuild 已建造
     * canBuy 可以购买（但材料不一定够）
     * canBuild 可以建造
     * notUnlock 未能解锁购买（等级不足或者前置不满足）
     */
    getBuildingSatate(id: number): "hasBuild" | "canBuy" | "canBuild" | "notUnlock" {
        if (this._manorData.map[id]) return "hasBuild"
        if (this._manorData.buildingStorage.indexOf(id) > -1) return "canBuild"
        const tbl = GTable.getPlantUnlockTblById(id)
        const lv = PlayerManager.s_instance.getLevel()
        if (lv < tbl.unlicklv || (tbl.Precondition > 0 && this._manorData.buildingStorage.indexOf(tbl.Precondition) === -1)) return "notUnlock"
        return "canBuy"
    }

    /** 获取建筑包围盒 */
    getBuildingRect(id: number) {
        const tbl = GTable.getPlantUnlockTblById(id)
        const width = GameDef.ManorBlock.width * tbl.area[0]
        const height = GameDef.ManorBlock.height * tbl.area[1]
        return new cc.Rect(-width / 2, -height / 2, width, height)
    }

    /** 将map数据展开为二维数组 */
    private refMapMatrix() {
        const map = this._manorData.map;
        const mapArr: number[][] = []
        for (let i = 0; i < GameDef.ManorBlock.vertical; i++) {
            mapArr.push(new Array(GameDef.ManorBlock.horizontal).fill(-1))
        }
        Object.keys(map).map(x => Number(x)).forEach(id => {
            const tbl = GTable.getPlantUnlockTblById(id)
            const pos = map[id]
            for (let x = 0; x < tbl.area[0]; x++) {
                for (let y = 0; y < tbl.area[1]; y++) {
                    mapArr[pos.y + y][pos.x + x] = id
                }
            }
        })
        this._mapMatrixCache = mapArr
    }
    private _mapMatrixCache: number[][] = null

    /** 获取展开成二维数组后的map */
    get mapMatrix(): number[][] {
        return this._mapMatrixCache
    }

    /** 格子坐标的原点（左下角）位置 */
    private zeroPoint = {
        x: -((GameDef.ManorBlock.horizontal - 1) / 2) * GameDef.ManorBlock.width,
        y: -((GameDef.ManorBlock.vertical - 1) / 2) * GameDef.ManorBlock.height
    }

    /** 游戏坐标系转格子坐标系（不取整） */
    gamePosToBlockPos(p: { x: number, y: number }): { x: number, y: number } {
        const relatePos = { x: p.x - this.zeroPoint.x, y: p.y - this.zeroPoint.y }
        return { x: relatePos.x / GameDef.ManorBlock.width, y: relatePos.y / GameDef.ManorBlock.height }
    }

    /** 格子坐标系转游戏坐标系（不取整） */
    blockPosToGamePos(p: { x: number, y: number }): { x: number, y: number } {
        const relatePos = { x: p.x * GameDef.ManorBlock.width, y: p.y * GameDef.ManorBlock.height }
        return { x: relatePos.x + this.zeroPoint.x, y: relatePos.y + this.zeroPoint.y }
    }

    /** 用建筑左下角坐标和建筑id算出建筑中心坐标（纯格子坐标系转换） */
    leftBottomToCenter(id: number, p: { x: number, y: number }): { x: number, y: number } {
        const tbl = GTable.getPlantUnlockTblById(id)
        const centerPos = { x: p.x + (tbl.area[0] - 1) * 0.5, y: p.y + (tbl.area[1] - 1) * 0.5 }
        return centerPos
    }

    /** 用建筑中心坐标和建筑id算出左下角坐标（会取整） */
    centerToLeftBottom(id: number, p: { x: number, y: number }): { x: number, y: number } {
        const tbl = GTable.getPlantUnlockTblById(id)
        const leftTop = { x: p.x - (tbl.area[0] - 1) * 0.5, y: p.y - (tbl.area[1] - 1) * 0.5 }
        return { x: Math.round(leftTop.x), y: Math.round(leftTop.y) }
    }

    /** 格子节点坐标上的建筑id */
    getPosId(p: { x: number, y: number }): number {
        const { x, y } = p
        if (!this.mapMatrix[Math.round(y)]) return -1
        const id = this.mapMatrix[Math.round(y)][Math.round(x)]
        return id ? id : -1
    }

    /** 商店购买物品 */
    shopBuy(id: number, maxNumber: number = -1): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            const tbl = GTable.getManorShopTblById(id)
            const cost = Item.fromItemArray(tbl.price)
            console.log("cost:", cost[0].count);
            let _maxNumbers = [];
            cost.forEach(item => {
                if (item.id === 0) {
                    _maxNumbers.push(Math.floor(PlayerManager.s_instance.getMoney() / item.count));
                } else if (item.id === 1) {
                    _maxNumbers.push(Math.floor(PlayerManager.s_instance.getDiamond() / item.count));
                } else if (item.id === 2) {
                    _maxNumbers.push(Math.floor(PlayerManager.s_instance.getTrophy() / item.count));
                } else if (GTable.getMaterialTblById(item.id)) {
                    _maxNumbers.push(Math.floor(KnapsackManager.s_instance.getGoodsById(item.id) / item.count));
                } else if (GTable.getTreasureChestTblById(item.id)) {
                    throw "宝箱不应该通过这个方法扣除"
                } else if (ManorManager.s_instance.getTblById(item.id)) {
                    _maxNumbers.push(Math.floor(ManorManager.s_instance.getManorValue(item.id) / item.count));
                } else {
                    throw `错误的id，${item.id}`
                }
            })
            // 根据以上找出最大的数字 排序找出最小的数字
            let _maxNumber = _maxNumbers.sort()[0];

            if (_maxNumber == 0) {
                ToastHelper.showTip(`${GetRewardHelper.GetItemName(cost[0].id)}不足`);
                reject();
            } else {
                WindowHelper.s_instance.openWnd("QuantityControlWindow", null, [
                    1,
                    maxNumber == -1 ? _maxNumber : _maxNumber >= maxNumber ? maxNumber : _maxNumber,
                    (number: number) => {
                        // 消耗
                        cost.forEach(m => {
                            m.count *= number;
                        })
                        console.log("cost:", cost);

                        if (Item.subItem(cost)) {
                            const hasBuy = this._manorData.shop[id] || 0;
                            this._manorData.shop[id] = hasBuy + number;
                            console.log("hasBuy + number:", hasBuy + number);
                            const reward = Item.fromItemArray(tbl.item);
                            const item = reward[0]
                            GetRewardHelper.getItemReward(item.id, item.count * number);
                            resolve()
                        }
                    },
                    MultilingualAllCode.Global.common_tip.mul_select,
                ]);

            }
        })
    }

    /** 获取商店物品库存 */
    getShopItemRemain(id: number): number {
        this.checkIsNextDay()
        const hasBuy = this._manorData.shop[id] || 0
        const tbl = GTable.getManorShopTblById(id)
        return tbl.limit - hasBuy
    }

    /** 用id获取花束 */
    getBouquetByUniqueId(uId: number): BouquetData {
        return this._manorData.decoration[uId]
    }

    /** 用id获取宠物 */
    getPetByUniqueId(uId: number): PetsData {
        return this._manorData.maturePetsStorage[uId]
    }

    /** 获取所有花束的列表 */
    getBouquetList(): BouquetData[] {
        return ArrayTool.ObjectToArray(this._manorData.decoration)
    }

    /** 获取所有宠物的列表 */
    getPetList(): PetsData[] {
        return ArrayTool.ObjectToArray(this._manorData.maturePetsStorage)
    }
    plantBuildCheck() {
        const tbls: PlantUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllPlantUnlockTbl())
        // 种植和养殖地，显示还没被建造的
        const plantTbl = tbls.find(t => t.Type === 1 && ManorManager.s_instance.getBuildingSatate(t.id) !== "hasBuild")
        if (plantTbl) {
            let cost = Item.fromItemArray(plantTbl.unlickCondition);
            if (Item.checkStorage(cost)) {
                return true;
            }
        }
        const petTbl = tbls.find(t => t.Type === 2 && ManorManager.s_instance.getBuildingSatate(t.id) !== "hasBuild")
        if (petTbl) {
            let cost = Item.fromItemArray(petTbl.unlickCondition);
            if (Item.checkStorage(cost)) {
                return true;
            }
        }
        return false;
    }
    petOrPlantGrouth1() {//宠物或者幼苗第一阶段成熟
        const tbls: GreenHouseUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllGreenHouseUnlockTbl())
        let plantgrowth = tbls.filter(t => t.type === 1).some(t => {
            const greenHouseData = ManorManager.s_instance.getGreenHouseDataById(t.id)
            if (greenHouseData.data) {
                let _tbl = ManorManager.s_instance.getTblById(greenHouseData.data.id);
                let startTime = greenHouseData.data.startTime;
                let surplusTime = GameDataManager.s_instance.getPerformIntSecond() - startTime;
                return surplusTime >= Math.round(_tbl.GrowthTime * BuffHelper.getManorTime())
            }
        })
        if (plantgrowth) {
            return true;
        }
        let petgrowth = tbls.filter(t => t.type === 2).some(t => {
            const greenHouseData = ManorManager.s_instance.getGreenHouseDataById(t.id)
            if (greenHouseData.data) {
                let _tbl = ManorManager.s_instance.getTblById(greenHouseData.data.id);
                let startTime = greenHouseData.data.startTime;
                let surplusTime = GameDataManager.s_instance.getPerformIntSecond() - startTime;
                return surplusTime >= Math.round(_tbl.GrowthTime * BuffHelper.getManorTime())
            }
        })
        if (petgrowth) {
            return true;
        }
        return false;
    }
    petOrPlantGrouth2() {
        const map = ManorManager.s_instance.get("map")
        let anygrown = Object.keys(map).map(x => Number(x)).some(id => {
            const tbl = GTable.getPlantUnlockTblById(id)
            if (tbl.Type === 1 || tbl.Type === 2) {
                let data = ManorManager.s_instance.getLandData(tbl.id);
                if (data.manorData) {
                    let _tbl = ManorManager.s_instance.getTblById(data.manorData.id)
                    if (_tbl) {
                        let startTime = data.manorData.startTime;
                        let nowTime = GameDataManager.s_instance.getPerformIntSecond();
                        let remian = nowTime - startTime;
                        if (Math.round(_tbl.GrowthTime[ManorStateEnum.GORWTH - 1] * BuffHelper.getManorTime()) <= remian) {
                            return true;
                        }
                    }
                }
            }
        })
        return anygrown
    }
    /** 添加花束 */
    addBouquet(id: number, qualification: number) {
        const uId = this._manorData.uniqueId++
        const bouquet = new BouquetData(uId, id, qualification)
        this._manorData.decoration[uId] = bouquet
        let data = this._manorData.isUnlockDecoration
        const tbl = GTable.getManorMakeFormulaTblById(id)
        if (!data.includes(tbl.id)) data.push(tbl.id);
        WindowHelper.s_instance.openWnd("ManorBouquetDetailWindow", null, [bouquet, true])
        // 做完花束立刻保存
        GameDataManager.s_instance.saveToServer()
    }

    /** 添加宠物 */
    addPet(id: number, qualification: number, count: number): PetsData[] {
        const res: PetsData[] = []
        for (let i = 0; i < count; i++) {
            const uId = this._manorData.uniqueId++
            const pet = new PetsData(uId, id, qualification)
            this._manorData.maturePetsStorage[uId] = pet
            res.push(pet)
        }
        // 添加宠物立刻保存
        GameDataManager.s_instance.saveToServer()
        res.forEach(d => Global.s_instance.petRedTip.add(d.uniqueId))
        return res
    }

    setPetNull(uniqueId: number) {
        delete this._manorData.maturePetsStorage[uniqueId]
        GameDataManager.s_instance.saveToServer()
    }

    sellPet(uniqueId: number) {
        const pet = this.getPetByUniqueId(uniqueId)
        if (pet) {
            if (!pet.isFree()) {
                EmployeeManager.s_instance.getEmployeeExpDataById(pet.relationUid).releasePet()
            }
            delete this._manorData.maturePetsStorage[uniqueId]
            Dispatcher.dispatchEvent(EventName.sellPet, [uniqueId])
            const tbl = pet.tbl
            WindowHelper.s_instance.openWnd("Congratulation", null, [
                { reward: Item.fromItemArray(tbl.SellingPrice) }
            ])
        }
    }

    sellBouquet(uniqueId: number) {
        const bouquet = this.getBouquetByUniqueId(uniqueId)
        if (bouquet) {
            if (!bouquet.isFree()) {
                FacilityManager.s_instance.removeAdormentInFacility(bouquet.relationUid, uniqueId)
            }
            delete this._manorData.decoration[uniqueId]
            Dispatcher.dispatchEvent(EventName.sellBouquet, [uniqueId])
            const tbl = GTable.getManorMakeFormulaTblById(bouquet.id)
            WindowHelper.s_instance.openWnd("Congratulation", null, [
                { reward: Item.fromItemArray(tbl.SellingPrice) }
            ])
        }
    }

    upgradePetStar(uid: number, costId: number[]) {
        const data = this.getPetByUniqueId(uid)
        const costData = costId.map(id => id >= 0 ? this.getPetByUniqueId(id) : -id)
        if (data.isEnoughForUpgradeStar(costData)) {
            costData.forEach(d => {
                if (d instanceof PetsData) {
                    if (d.relationUid !== -1) {
                        const exp = EmployeeManager.s_instance.getEmployeeExpDataById(d.relationUid)
                        exp.releasePet()
                    }
                    delete this._manorData.maturePetsStorage[d.uniqueId]
                } else {
                    // 万能材料
                    Item.subItem([new Item(d, 1)])
                }
            })
            data.upgradeStar()
            GameDataManager.s_instance.saveToServer()
            WindowHelper.s_instance.closeWnd(WindowName.PetUpgradeWindow)
            WindowHelper.s_instance.closeWnd(WindowName.PetUpgradeDetailWindow)
            WindowHelper.s_instance.openWnd("PetCongratsWindow", null, [data])
        }
    }

    oneClickUpgrade(dataList: {
        base: PetsData,
        material: (number | PetsData)[],
        res: PetsData,
    }[]) {
        dataList.forEach(e => {
            if (e.base.isEnoughForUpgradeStar(e.material)) {
                e.material.forEach(d => {
                    if (d instanceof PetsData) {
                        if (d.relationUid !== -1) {
                            const exp = EmployeeManager.s_instance.getEmployeeExpDataById(d.relationUid)
                            exp.releasePet()
                        }
                        delete this._manorData.maturePetsStorage[d.uniqueId]
                    } else {
                        // 万能材料
                        Item.subItem([new Item(d, 1)])
                    }
                })
            }
            e.base.upgradeStar()
        })
        GameDataManager.s_instance.saveToServer()
        WindowHelper.s_instance.closeWnd(WindowName.PetUpgradeWindow)
        WindowHelper.s_instance.closeWnd(WindowName.PetOneClickWindow)
        const list: ManorItem[] = dataList.map(e => { return { type: "manorPet", data: e.base } })
        WindowHelper.s_instance.openWnd(
            "Congratulation",
            () => { WindowHelper.s_instance.openWnd("PetUpgradeWindow") },
            [{ reward: [], manorReward: list, skipObtain: true }])
    }

    /** 获取温室数据 */
    getGreenHouseDataById(greenHouseId: number): GreenHouseData {
        if (!this._manorData.greenHouseData[greenHouseId]) {
            this._manorData.greenHouseData[greenHouseId] = new GreenHouseData(greenHouseId)
        }
        return this._manorData.greenHouseData[greenHouseId]
    }

    getSelectArr(selectId: number) {
        if (!this._manorData.selectData) {
            this._manorData.selectData = {}
        }
        if (!this._manorData.selectData[selectId]) {
            this._manorData.selectData[selectId] = []
        }
        return this._manorData.selectData[selectId]
    }

    setSelectArr(selectId, arr) {
        this._manorData.selectData[selectId] = arr
    }

    /** 设置幼苗或者幼崽到温室中 */
    setGreenHousePlant(greenHouseId: number, seedId: number, plantTime: number = 0, nullData: boolean = false): boolean {
        console.log("test- setGreenHousePlant")
        const greenHouseData = this.getGreenHouseDataById(greenHouseId)
        if (!greenHouseData.data) {
            console.log("上一个无种子一次 !!! if greenHouseData.data")
        }
        if (!nullData) {
            if (greenHouseData.data) {
                console.log("!!! if greenHouseData.data")
                return false
            }
        }
        let tbl = ManorManager.s_instance.getTblById(seedId);
        // 扣金币
        if (!PlayerManager.s_instance.subMoney(tbl.CostGold)) {
            this.coinLackStopPrivilege = true

            Dispatcher.dispatchEvent(EventName.ManorUpdatePriviegeBtn)
            console.log("!!!扣金币")
            return false
        }
        if (!this.setManorValue(seedId, -1)) {
            console.log("!!!setManorValue 数量不足")
            return false
        }

        const data = new ManorPlant()
        data.landId = greenHouseId;
        data.quality = tbl.Quality;
        data.qualification = 0;
        data.qualificationTime = 0;
        var time = GameDataManager.s_instance.getPerformIntSecond();

        data.startTime = time
        data.vegetativeState = [];
        data.vegetativeStateUpTime = time;
        data.useConsumeCount = [0, 0];
        data.id = seedId
        data.state = ManorStateEnum.SEED
        this._manorData.greenHouseData[greenHouseId].data = data
        return true
    }

    /** 温室收获 */
    harvestGreenHouse(greenHouseId: number) {
        this._manorData.greenHouseData[greenHouseId].data = null
    }

    /**
     * 
     * @param landId 
     * @param callFunc 
     * @returns 
     */
    harvestLand(landId: number): ManorItem {
        // asda
        const data = this._manorData.land[landId]
        if (!data || !data.manorData) return null
        const landTbl = GTable.getPlantUnlockTblById(data.id)
        const tbl = this.getTblById(data.manorData.id)
        if (data.manorData.state == ManorStateEnum.GROWN) {
            console.log("可以领取花朵");
            let getId = null;
            let count = 0;
            if (landTbl.Type === 1) {
                const weight = tbl.Aptitudes.map((n, i) => i === 1 ? n + data.manorData.qualification : n)
                getId = ArrayTool.randomByWeight(tbl.MadeUpArticlesID, weight);
                console.log("test- getId =", getId)
                count = ArrayTool.randomInt(tbl.YieldCount);
                // 清空
                data.manorData = null;
                // 保存花朵
                ManorManager.s_instance.setManorValue(getId, count);
                return { type: "manorBase", id: getId, count }
            } else if (landTbl.Type === 2) {
                getId = tbl.MadeUpArticlesID;

                // let getTargetTbl: PetTbl = ManorManager.s_instance.getTblById(this.tbl.MadeUpArticlesID);
                // 求出资质
                let _random = ArrayTool.randomInt(tbl.Aptitudes);
                console.log(`宠物收获，随机资质：${_random}，扣除：${data.manorData.qualification}`)
                if (_random - data.manorData.qualification >= tbl.Aptitudes[0]) {
                    _random -= data.manorData.qualification;
                } else {
                    _random = tbl.Aptitudes[0];
                }
                console.log(`宠物收获，最终资质${_random}`)
                count = ArrayTool.randomInt(tbl.YieldCount);
                // 清空
                data.manorData = null;
                let pets = ManorManager.s_instance.addPet(getId, _random, count)
                return { type: "manorPet", data: pets[0] }
            }
        }
        return null
    }

    /** 一键收获 */
    harvestAll() {
        const rewardList: ManorItem[] = Object.keys(this._manorData.land)
            .map(k => Number(k))
            .map(landId => this.harvestLand(landId))
            .filter(i => i !== null)
        if (rewardList.length > 0) {
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [], manorReward: rewardList }])
            Dispatcher.dispatchEvent(EventName.updateManorLand)
        }
    }

    unlockGreenHouse(greenHouseId: number): Promise<void> {
        return new Promise((resolve, reject) => {
            // 等级判断
            const tbl = GTable.getGreenHouseUnlockTblById(greenHouseId)
            const lv = PlayerManager.s_instance.getLevel()
            const lvTbl = MissionManager.s_instance.getMissionLvTbl(tbl.unlockLv)
            if (lv < tbl.unlockLv) {
                reject()
                ToastHelper.showTip(`晋升${lvTbl.LevelName}称号可解锁`);
                return
            }
            if (tbl.pre > 0 && !this.getGreenHouseDataById(tbl.pre).hasUnlock) {
                reject()
                const pretbl = GTable.getGreenHouseUnlockTblById(tbl.pre)
                const allTbl: GreenHouseUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllGreenHouseUnlockTbl())
                const allPreTypeTbl = allTbl.filter(t => t.type === pretbl.type)
                const index = allPreTypeTbl.findIndex(t => t.id == pretbl.id)
                if (pretbl.type === 1) {
                    ToastHelper.showTip(`解锁${index + 1}个花盆之后可解锁`)
                } else if (pretbl.type === 2) {
                    ToastHelper.showTip(`解锁${index + 1}个花盆之后可解锁`)
                }
                return
            }
            WindowHelper.s_instance.openWnd("GreenHouseUnlockWindow", null, [greenHouseId, (ok: boolean) => {
                if (ok) {
                    const data = this.getGreenHouseDataById(greenHouseId)
                    data.hasUnlock = true
                    resolve()
                } else {
                    reject()
                }
            }])
        })
    }

    buyMonthCard1() {
        const time = DateTool.getTodayWeeHourPass();
        this._manorData.privilegeCard1Data.begin.push(time);
        this.refreshMonthCardEndTimeCache();
    }

    buyMonthCard2() {
        // if (this.isMonthCard1) {
        //     const length = this._manorData.privilegeCard1Data.begin.length
        //     const time2 = this._manorData.privilegeCard1Data.begin[length - 1]
        //     this._manorData.privilegeCard2Data.begin.push(time2);
        // }
        const time = DateTool.getTodayWeeHourPass();
        this._manorData.privilegeCard2Data.begin.push(time);
        this.refreshMonthCardEndTimeCache();
    }

    private refreshMonthCardEndTimeCache() {
        this.cacheEnd1 = PrivilegeCard.endTime(this._manorData.privilegeCard1Data);
        this.cacheEnd2 = PrivilegeCard.endTime(this._manorData.privilegeCard2Data);
    }

    //检查1会员剩余时间
    get getPrivilege1RemainDay() {
        return PrivilegeCard.remainDay(this._manorData.privilegeCard1Data);
    }
    //检查2会员剩余时间
    get getPrivilege2RemainDay() {
        return PrivilegeCard.remainDay(this._manorData.privilegeCard2Data);
    }

    private cacheEnd1 = -1;
    //月卡1是否到期
    get isMonthCard1() {
        this.refreshMonthCardEndTimeCache();
        const now = GameDataManager.s_instance.getDateNow();
        return this.cacheEnd1 >= now;
    }

    private cacheEnd2 = -1;
    //月卡2是否到期
    get isMonthCard2() {
        this.refreshMonthCardEndTimeCache()
        const now = GameDataManager.s_instance.getDateNow();
        return this.cacheEnd2 >= now;
    }

    /** 开启自动 */
    turnOnAuto() {
        let isSetSelectData = () => {
            for (let i = 0; i < 4; i++) {
                if (this._manorData.selectData &&
                    this._manorData.selectData[i] &&
                    this._manorData.selectData[i].length > 0) {
                    return true;
                }
            }
            return false;
        }

        if (this.isMonthCard1 || this.isMonthCard2) {
            if (this._manorData.isAuto) {
                this._manorData.isAuto = false;
                this.saveData();
                this.coinLackStopPrivilege = false;
                Dispatcher.dispatchEvent(EventName.ManorUpdatePriviegeBtn)
            }
            else {
                if (!isSetSelectData()) {
                    ToastHelper.showTip(MultilingualAllCode.Manor.isSetSelectData);
                    return;
                }
                this._manorData.privilegeStatTime = GameDataManager.s_instance.getPerformTime();
                this._manorData.isAuto = true;
                this.saveData();
            }
            // console.log("test-目前特权等级 =", this._manorData.privilegeVipType)
        }
        else {
            console.log("test-未购买特权");
        }
    }

    refreshAutoTime() {
        if (!this._manorData.isAuto)
            return;
        let strTime: string = "00:00:00";
        const time = GameDataManager.s_instance.getPerformTime() - this._manorData.privilegeStatTime;
        if (time >= DateTool.OneHour * GameDef.privilegeAutoMaxTime) {
            //期限到了
            this._manorData.privilegeStatTime = 0;
            this._manorData.isAuto = false;
            this.saveData();
            Dispatcher.dispatchEvent(EventName.ManorRefreshAutoTime, [strTime]);
        }
        else {
            if (time <= 0) {
                Dispatcher.dispatchEvent(EventName.ManorRefreshAutoTime, [strTime]);
                return;
            }
            var sTime = (DateTool.OneHour * GameDef.privilegeAutoMaxTime) - time;
            Dispatcher.dispatchEvent(EventName.ManorRefreshAutoTime, [DateTool.formatColonToDDHHMMSS(sTime)]);
        }
    }

    /**
     * 在线收益
     * @returns 
     */
    onlineRevenue() {
        if (this.isMonthCard1 && !this.isMonthCard2) {
            ManorAutoReap.s_instance.onLineGreenHouse()
            return;
        }
        ManorAutoReap.s_instance.onLineLand()
        ManorAutoReap.s_instance.onLineGreenHouse()
    }

    //离线收益
    offlineBenefits(remainTime) {
        console.log("离线时间 remainTime =", remainTime)
        if (this.isMonthCard1 && !this.isMonthCard2) {
            console.log("test- getOffLineGreenHouse data=", ManorAutoReap.s_instance.getOffLineGreenHouse(remainTime))
            return
        }
        console.log("test- getOffLineLand data=", ManorAutoReap.s_instance.getOffLineLand(remainTime))
        console.log("test- getOffLineGreenHouse data=", ManorAutoReap.s_instance.getOffLineGreenHouse(remainTime))
    }

    refreshAuto() {
        const offLineTime = GameDataManager.s_instance.getPerformTime() - this._manorData.lastAutoRefreshStamp;

        if (this._manorData.isAuto) {
            if (offLineTime > DateTool.OneMinute) {
                // 离线逻辑
                console.log("test-离线逻辑");
                let remainTime = offLineTime
                if (offLineTime > DateTool.OneHour * GameDef.privilegeAutoMaxTime) {
                    remainTime = DateTool.OneHour * GameDef.privilegeAutoMaxTime;
                    this._manorData.isAuto = false;
                    this.saveData();
                }
                this.offlineBenefits(remainTime);
            } else {  // 在线逻辑 
                console.log("test-在线逻辑");
                this.onlineRevenue();
            }
        }
        this._manorData.lastAutoRefreshStamp = GameDataManager.s_instance.getPerformTime();
    }

    // 获取技能描述富文本
    static getManorSkillDetailText(type: "pet" | "bouquet", id: number) {
        const skillTbl = type === "pet" ? GTable.getPetSkillTblById(id) : GTable.getFlowerSkillTblById(id)
        if (skillTbl.Description[1]) {
            const str = LanguageTool.paramAppend(skillTbl.Description[0], [`<outline color=#206e28 width=3><color=#94eb63>${skillTbl.Description[1]}</color></outline>`])
            return `<color=#5C3C2D>${str}</color>`
        } else {
            return `<color=#5C3C2D>${skillTbl.Description[0]}</color>`
        }
    }

}

export class ManorData {
    constructor(
        public stamp: number = 0,
        public clearFlag: number = 2, // 清档记号
        public uniqueId: number = 1, // 宠物和花束唯一id
        public seed_petEggsStorage: { [id: number]: { num: number, key: number } } = {}, //  种子、宠物蛋
        public seedlings_youngPetStorage: { [id: number]: { num: number, key: number } } = {}, // 幼苗 幼崽
        public manorprops: { [id: number]: { num: number, key: number } } = {}, // 庄园道具
        // 成品花
        public flowersStorage: { [id: number]: { num: number, key: number } } = {},

        /** 宠物 */
        public maturePetsStorage: { [uniqueId: number]: PetsData } = {},
        /** 花束 */
        public decoration: { [uniqueId: number]: BouquetData } = {},
        // public GreenHouseSeed: ManorPlant[] = [], // 温室种子 （怕后续多个）
        // public GreenHousePetEggs: ManorPlant[] = [], // 温室宠物 （怕后续多个）
        public isUnlockDecoration: number[] = [],// 已解锁装饰（只会记录id）
        public buildingStorage: number[] = [], // 建筑库存id，该库存只增不删，通过过滤地图上已有建筑来获取可建造建筑
        /** 
         * 地图数据，记录每一个建筑左下角位置的坐标。
         * 格子坐标概述：
         * 地图被划分为若干格子，参数见GameDef.ManorBlock；
         * 地图的左下角为格子坐标原点（零点），向上为y轴方向，向右为x轴方向；
         * 进行各种操作的时候，应该注意坐标是建筑左下角的格子坐标，还是建筑中心的格子坐标，还是游戏坐标系的节点坐标；
         */
        public map: { [id: number]: { x: number, y: number } } = {}, // 地图数据，记录的位置为建筑左下角格子坐标
        public land: { [id: number]: Cropland } = {},  // 种植养殖地数据
        public shop: { [id: number]: number } = {}, // 商店已购买次数
        public greenHouseData: { [id: number]: GreenHouseData } = {},
        public materialReturn: boolean = true,
        public Opened: boolean = false,//首次打开标志位
        public hasResetPet: boolean = true, // 宠物是否已重置过升阶属性万分比
        public isAuto = false, // 是否开启自动
        public lastAutoRefreshStamp = 0, // 上次自动结算时间

        public privilegeStatTime = 0,//开始时间

        // public coinLackStopPrivilege: boolean = false,//金币不足停止培育室特权

        // public privilegeVipType = 0,//vip类型 1初级2高级

        public privilegeCard1Data: PrivilegeCard = new PrivilegeCard(),
        public privilegeCard2Data: PrivilegeCard = new PrivilegeCard(),

        public selectData: { [id: number]: [] } = {},//选择种子

        // public angleData: AngleData = new AngleData(),
        public fishingRod: { [uniqueId: number]: number } = {},//鱼竿
        public bait: { [uniqueId: number]: number } = {},//鱼
    ) { }
}


/** 宠物 */
export class PetsData {
    public hp: number = 0;// 血量
    public atk: number = 0;// 攻击
    public skill: number[] = []; // 技能
    public hpQuality: number[] = []; // 生命升阶品质
    public atkQuality: number[] = []; // 攻击升阶品质
    public star: number = 0; // 星级
    public relationUid: number = -1;//宠物和员工相互持有id,若需要,从员工处解绑
    constructor(
        public uniqueId: number, //
        public id: number, // id
        public qualification: number, // 资质
    ) {
        if (qualification < 0) {
            qualification = 0
            this.qualification = 0
        }
        const tbl = GTable.getPetTblById(id)
        // this.hp = ProbabilityTool.getRandomInt(0, 10000)
        // this.atk = ProbabilityTool.getRandomInt(0, 10000)
        this.addUpStarQuality(0)
        const datas = tbl.Skils.map((id, i) => {
            const require = GTable.getPetSkillTblById(id).AptitudesRequire
            const weight = tbl.SkilsWeight[i]
            return { require, weight, id }
        }).filter(d => this.qualification >= d.require)
        const rdIndex = ProbabilityTool.getHappendIndexWitWeight(datas.map(d => d.weight))
        const skill = datas[rdIndex].id
        this.skill = [skill]
    };
    dataFix() {
        if (this.relationUid === undefined) {
            this.relationUid = -1
        }
    }
    releaseRelation() {
        this.relationUid = -1
    }
    isFree() {
        return this.relationUid === -1
    }
    setRelation(empuid: number) {
        this.relationUid = empuid
    }

    /** 获取技能 */
    getSkills(): number[] {
        return this.skill.map(s => {
            const sTbl = GTable.getPetSkillTblById(s)
            const tbl = GIndex.pet.petSkillGroup.get(sTbl.skillCode, this.star)
            return tbl.id
        })
    }
    getEffect(): Map<BattleProperty, number> {
        const map = new Map<BattleProperty, number>();
        map.set(BattleProperty.Attack, this.getAtk())
        map.set(BattleProperty.Max_Life, this.getHp())
        return map
    }
    /** 升星 */
    upgradeStar() {
        this.star++
        this.addUpStarQuality(this.star)
    }
    getStar() {
        return this.star
    }

    minQualification() {
        const petSeedlingTbl = (ArrayTool.ObjectToArray(GTable.getAllPetSeedlingTbl()) as PetSeedlingTbl[]).find(t => t.MadeUpArticlesID === this.id)
        return petSeedlingTbl.Aptitudes[0]
    }

    maxQualification() {
        const petSeedlingTbl = (ArrayTool.ObjectToArray(GTable.getAllPetSeedlingTbl()) as PetSeedlingTbl[]).find(t => t.MadeUpArticlesID === this.id)
        return petSeedlingTbl.Aptitudes[1] + 90
    }

    private addUpStarQuality(star: number) {
        const petSeedlingTbl = (ArrayTool.ObjectToArray(GTable.getAllPetSeedlingTbl()) as PetSeedlingTbl[]).find(t => t.MadeUpArticlesID === this.id)
        let qPercent = (this.qualification - petSeedlingTbl.Aptitudes[0]) / (petSeedlingTbl.Aptitudes[1] + 90 - petSeedlingTbl.Aptitudes[0])
        if (qPercent < 0) qPercent = 0
        if (qPercent > 1) qPercent = 1
        qPercent *= 2
        const getQuality = (arr: number[]) => {
            const min = arr[0] * (1 + qPercent)
            const max = arr[1]
            const add = ProbabilityTool.getRandomInt(min, max)
            const quality = (add - arr[0]) / (arr[1] - arr[0])
            return Math.floor(quality * 10000)
        }
        if (star === 0) {
            const tbl = GTable.getPetTblById(this.id)
            const hpQuality = getQuality(tbl.hpRange)
            const atkQuality = getQuality(tbl.atkRange)
            this.hp = hpQuality
            this.atk = atkQuality
        } else {
            const upStarTbl = GIndex.pet.petRankUpCost.get(this.id, star)
            const hpQuality = getQuality(upStarTbl.hp)
            const atkQuality = getQuality(upStarTbl.atk)
            this.hpQuality[star - 1] = hpQuality
            this.atkQuality[star - 1] = atkQuality
        }
    }

    /** 攻击力 */
    getAtk() {
        const tbl = GTable.getPetTblById(this.id)
        const range = tbl.atkRange
        const qualityRate = this.atk
        let res = range[0] + Math.round(qualityRate * 0.0001 * (range[1] - range[0]))
        if (this.star === 0) return res
        const map = GIndex.pet.petRankUpCost.get(this.id)
        map.forEach(t => {
            if (t.rank <= this.star) {
                const arr = t.atk
                const quality = this.atkQuality
                res += Math.round(arr[0] + (arr[1] - arr[0]) * quality[t.rank - 1] * 0.0001)
            }
        })
        return res
    }
    /** 血量 */
    getHp() {
        const tbl = GTable.getPetTblById(this.id)
        const range = tbl.hpRange
        const qualityRate = this.hp
        let res = range[0] + Math.round(qualityRate * 0.0001 * (range[1] - range[0]))
        if (this.star === 0) return res
        const map = GIndex.pet.petRankUpCost.get(this.id)
        map.forEach(t => {
            if (t.rank <= this.star) {
                const arr = t.hp
                const quality = this.hpQuality
                res += Math.round(arr[0] + (arr[1] - arr[0]) * quality[t.rank - 1] * 0.0001)
            }
        })
        return res
    }
    get maxStar() { return GIndex.pet.maxPetStar.get(this.id) }
    get isMaxStar() { return this.star >= this.maxStar }
    get tbl() { return GTable.getPetTblById(this.id) }
    /** 是否有足够的材料升星 */
    get isHasEnoughMaterial(): boolean {
        if (this.isMaxStar) return false
        const petList: (PetsData | number)[] = ManorManager.s_instance.getPetList()
        GameDef.ManorPetMaterialId.forEach(id => {
            const s = Item.getStorage(id)
            const c = Math.min(s, 3)
            for (let i = 0; i < c; i++) {
                petList.push(id)
            }
        })
        return this.isEnoughForUpgradeStar(petList)
    }

    /** 获取材料测试函数 */
    getMaterialTestFuncList() {
        const t = GIndex.pet.petRankUpCost.get(this.id, this.star + 1)
        const uniqueTest = ArrayTool.chuncked(t.fixIdCost, 2).map(d => {
            return (data: PetsData) => data.uniqueId !== this.uniqueId && data.tbl.rankUpCode === d[0] && data.star === d[1]
        })
        const qualityTest = ArrayTool.chuncked(t.qualityCost, 2).map(d => {
            return (data: PetsData) => data.uniqueId !== this.uniqueId && data.tbl.Quality === d[0] && data.star === d[1]
        })
        const allTest = uniqueTest.concat(qualityTest)
        return allTest
    }

    /** 测试对象是否可以作为材料 */
    isCanUseAsMaterial(data: PetsData): boolean {
        if (this.isMaxStar) return false
        const allTest = this.getMaterialTestFuncList()
        return allTest.some(f => f(data))
    }
    /** 测试对象是否刚好可以用来升星 */
    isEnoughForUpgradeStar(dataList: (PetsData | number)[]) {
        if (this.isMaxStar) return false
        if (dataList.some(d => d === undefined || d === null)) return false
        const allTest = this.getMaterialTestFuncList()
        const matchList = allTest.map(d => 0)
        for (let i = 0; i < dataList.length; i++) {
            const data = dataList[i]
            if (!(data instanceof PetsData)) continue;
            const index = matchList.findIndex((m, ii) => {
                if (m === 0) {
                    return allTest[ii](data)
                } else {
                    return false
                }
            })
            if (index !== -1) matchList[index] = 1
            // 如果这里返回了，说明只是用宠物做材料已经足够
            if (matchList.every(i => i === 1)) return true
        }
        // 宠物材料不足，检查万能材料
        const upStarTbl = GIndex.pet.petRankUpCost.get(this.id, this.star + 1)
        const materialId = [
            upStarTbl.fixIdCost[1] === 0 ? this.tbl.Quality : -1,
            upStarTbl.qualityCost[1] === 0 ? upStarTbl.qualityCost[0] : -1,
            upStarTbl.qualityCost[3] === 0 ? upStarTbl.qualityCost[2] : -1
        ].map(q => q !== -1 ? GameDef.ManorPetMaterialId[q - 1] : -1)
        for (let i = 0; i < dataList.length; i++) {
            const id = dataList[i]
            if (id instanceof PetsData) continue;
            const index = matchList.findIndex((m, ii) => {
                if (m === 0) {
                    return materialId[ii] === id
                } else {
                    return false
                }
            })
            if (index !== -1) matchList[index] = 1
            if (matchList.every(i => i === 1)) return true
        }
        return false
    }
}

/** 培养中的植物数据 */
export class ManorPlant {
    constructor(
        public landId: number = -1, // 在哪一块土地
        public id: number = -1, // 物品id
        public quality: number = 0, // 当前品质并不代表最后生成的品质 
        public qualification: number = 0, // 扣除总资质
        public qualificationTime: number = 0,// 资质更新时间
        public startTime: number = 0,// 当前阶段开始种下的时间
        public state: ManorStateEnum = null, // 当前阶段
        public vegetativeState: { type: ManorVegetativeState, time: number }[] = [], // 状态
        public vegetativeStateUpTime: number = 0, // 状态更新时间
        public vegetativeStateCount: number[] = [0, 0, 0], // 每个状态播种后出现异常的单独次数
        public useConsumeCount: number[] = [0, 0], // 使用太阳和露水次数
    ) { }
}

/** 地块数据（种植地，养殖地） */
export class Cropland {
    constructor(
        public id: number, // 土地id
        public manorData: ManorPlant = null, // 信息
        public level: number = 1, // 等级
    ) { }
}

/** 花束 */
export class BouquetData {
    /** 花束技能 */
    public skill: number[] = []// 拥有的技能
    constructor(
        /** 每个花束的唯一编号 */
        public uniqueId: number,
        /** 花束类型id */
        public id: number,
        /** 花束资质 */
        public qualification: number,
        /** //装饰和建筑相互持有id,若需要,从建筑处解绑 */
        public relationUid: number = -1,
    ) {
        if (qualification < 0) {
            qualification = 0
            this.qualification = 0
        }
        const tbl = GTable.getManorMakeFormulaTblById(id)
        if (tbl.Skill[0] > 0) {
            const datas = tbl.Skill.map((id, i) => {
                const require = GTable.getFlowerSkillTblById(id).AptitudesRequire
                const weight = tbl.SkillWeight[i]
                return { require, weight, id }
            }).filter(d => this.qualification >= d.require)
            if (datas.length === 0) {
                this.skill = [] // 无技能
            } else {
                const rdIndex = ProbabilityTool.getHappendIndexWitWeight(datas.map(d => d.weight))
                const skill = datas[rdIndex].id
                this.skill = [skill]
            }
        } else {
            this.skill = [] // 无技能
        }
    };
    dataFix() {
        if (this.relationUid === undefined) {
            this.relationUid = -1
        }
    }
    getUid() {
        return this.uniqueId
    }
    getRelation() {
        return this.relationUid
    }
    releaseRelation() {
        this.relationUid = -1
    }
    isFree() {
        return this.relationUid === -1
    }
    setRelation(empuid: number) {
        this.relationUid = empuid
    }
    getSkills(): number[] {
        return this.skill
    }
    getBuffTypeList() {
        let bfs: { BuffType: number[] }[] = []
        this.skill.forEach((skillId, idx) => {
            let tbl = GTable.getFlowerSkillTblById(skillId)
            bfs.push(tbl)
        })
        return bfs
    }
}

export class GreenHouseData {

    constructor(
        public id: number, // 温室物件id
        public hasUnlock: boolean = false, // 是否已解锁
        public data: ManorPlant = null, // 当前植物
    ) { }
}

/** 月卡计算类 */
export class PrivilegeCard {
    constructor(
        public begin: number[] = [], // 每次购买月卡的时间
        public hasGet: number = 0, // 已经领取的月卡邮件数量
    ) { }

    // 使用静态方法，可以避免json.parse缺少原型链的麻烦

    /** 获取月卡结束时间 */
    static endTime(data: PrivilegeCard) {
        if (data.begin.length === 0) return -1
        let curEndTime = data.begin[0] + DateTool.OneDay * 30
        for (let i = 1; i < data.begin.length; i++) {
            if (data.begin[i] > curEndTime) {
                curEndTime = data.begin[i] + DateTool.OneDay * 30
            } else {
                curEndTime += DateTool.OneDay * 30
            }
        }
        return curEndTime
    }

    /** 剩余多少天 */
    static remainDay(data: PrivilegeCard) {
        const now = GameDataManager.s_instance.getDateNow();
        const endTime = PrivilegeCard.endTime(data)
        if (endTime - now <= 0) return 0
        return Math.ceil((endTime - now) / DateTool.OneDay)
    }

    /** 获取当前可领取邮件数 */
    static canGetReward(data: PrivilegeCard) {
        if (data.begin.length === 0) return 0
        if (data.hasGet >= data.begin.length * 30) return 0
        const now = GameDataManager.s_instance.getDateNow();
        let withoutMonthCardDay = 0 // 空档期
        let curEndTime = data.begin[0] + DateTool.OneDay * 30
        for (let i = 1; i < data.begin.length; i++) {
            if (data.begin[i] > curEndTime) {
                // 有空档期，累加
                withoutMonthCardDay += Math.round((data.begin[i] - curEndTime) / DateTool.OneDay)
                curEndTime = data.begin[i] + DateTool.OneDay * 30
            } else {
                // 没有空档期
                curEndTime += DateTool.OneDay * 30
            }
        }
        // console.log("空档期", withoutMonthCardDay)
        // 可领取天数为现在减去第一次买月卡时间再减中间的月卡空档期
        const totalCanGet = Math.min(Math.ceil((now - data.begin[0]) / DateTool.OneDay) - withoutMonthCardDay, data.begin.length * 30)
        // console.log("可得数量", totalCanGet)
        const curCanGet = totalCanGet - data.hasGet
        return curCanGet > 0 ? curCanGet : 0
    }
}

export class ManorAutoReap {
    private static _instance: ManorAutoReap = null;

    public static get s_instance(): ManorAutoReap {
        if (!ManorAutoReap._instance) {
            ManorAutoReap._instance = new ManorAutoReap();
        }
        return ManorAutoReap._instance;
    }
    /**------------------------------------------离线庄园 */
    private offLineLindTimeMap: Map<number, number> = null
    private offLineLindProfitMap: Map<number, LandProfit[]> = null

    private landRewardArr: Array<ManorItem> = null
    private landRewardMap: Map<number, ManorItem> = null
    /**
   * 庄园获取离线收益  获取数据时已经扣除金币、消耗、产出增加
   * @param onLineTime 离线总时长
   * @returns
   */
    public getOffLineLand(onLineTime) {
        this.offLineLindTimeMap = new Map()
        this.offLineLindProfitMap = new Map()//查看数据是否对错
        this.landRewardArr = null
        this.landRewardArr = new Array()
        this.landRewardMap = null
        this.landRewardMap = new Map()

        //获取目前在中种值剩余时间
        const map = ManorManager.s_instance.get("map");
        Object.keys(map).map(x => Number(x)).forEach(landId => {
            // var landData = ManorManager.s_instance.getLandData(landid);
            const tbl = GTable.getPlantUnlockTblById(landId);
            let numObj = { num1: 0, num2: 0 };
            if (tbl.Type == ManorPlantType.PLANT) {
                numObj.num1++;

                this.offLineLindProfitMap.set(landId, this.getOffLinePLANT(landId, onLineTime, this.getLandTime(landId)))
            }
            else if (tbl.Type == ManorPlantType.PET) {
                numObj.num2++;

                this.offLineLindProfitMap.set(landId, this.getOffLinePET(landId, onLineTime, this.getLandTime(landId)))
            }
            else {
                return
            }
        })
        console.log("test- this.landRewardMap =", this.landRewardMap)

        this.landRewardMap && this.landRewardMap.forEach(element => {
            this.landRewardArr.push(element);
        });
        console.log("test- this.landRewardArr =", this.landRewardArr)
        if (this.landRewardArr.length > 0) {

            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [], manorReward: this.landRewardArr }]);
            ManorManager.s_instance.saveData(); Dispatcher.dispatchEvent(EventName.ManorUpdatePriviegeBtn)
        }

        return this.offLineLindProfitMap
    }

    /**
* 获取剩余发育时间
* @param landData
* @returns
*/
    private getLandTime(landId: any) {
        let landData = ManorManager.s_instance.getData().land[landId]; //this.getLandData(landid);
        if (!landData.manorData) {
            return 0
        }
        let tbl = ManorManager.s_instance.getTblById(landData.manorData.id);
        let startTime = landData.manorData.startTime;
        let ripeTime = Math.round(tbl.GrowthTime[ManorStateEnum.GORWTH - 1] * BuffHelper.getManorTime())
        let surplusTime = ripeTime - (ManorManager.s_instance.getData().lastAutoRefreshStamp - startTime);
        console.log("surplusTime =", surplusTime)
        let time = 0
        if (surplusTime > 0) {
            console.log("time =", time)
            time = surplusTime
        }
        else {
            console.log("test- 已经到达成熟")
            time = 0
        }
        // console.log("test- getGrowthTime to time =", time)
        return time
    }

    private getOffLinePLANT(landId: number, onLineTime: number, startTime: number) {
        let onLineLindArr: Array<LandProfit> = new Array()
        this.offLineLindTimeMap.set(landId, onLineTime - startTime)
        let data = ManorManager.s_instance.getData().land[landId]
        if (data.manorData && (onLineTime - startTime >= 0)) {
            // console.log("getOffLinePLANT data.manorData")
            // let tbl = ManorManager.s_instance.getTblById(data.manorData.id);
            // let startTime = data.manorData.startTime;
            // let nowTime = ManorManager.s_instance.getData().lastAutoRefreshStamp;
            // let remian = nowTime - startTime;
            // console.log("remian =", remian)
            // console.log("time2 =", Math.round(tbl.GrowthTime[ManorStateEnum.GORWTH - 1] * BuffHelper.getManorTime()))
            // if () {
            console.log("getOffLinePET 成熟")
            var manorItem = this.harvestLand(ManorPlantType.PLANT, data.manorData)
            console.log("getOffLinePET 成熟manorItem =", manorItem)
            this.landRewarMerge(manorItem, ManorPlantType.PLANT)
            ManorManager.s_instance.getData().land[landId].manorData = null
            Dispatcher.dispatchEvent(EventName.updateManorLand, [landId]);//刷新种植
            // }
        }

        while (this.offLineLindTimeMap.get(landId) >= 0) {
            let plantId = this.getPlantId(2, false)
            if (!plantId) {
                // console.error(landId + " 没有种子");
                this.offLineLindTimeMap.set(landId, -1)
                return
            }
            if (!ManorManager.s_instance.setManorValue(plantId, -1)) {
                // console.error(landId + " 扣除种子报错");
            }
            let _plantData: ManorPlant = new ManorPlant()
            _plantData.landId = landId; // 归属田的id
            _plantData.id = plantId; // id
            _plantData.state = ManorStateEnum.YOUNG; // 状态
            let time = ManorManager.s_instance.getData().lastAutoRefreshStamp + (onLineTime - this.offLineLindTimeMap.get(landId));// 种植时间
            _plantData.startTime = time;// 种植时间
            _plantData.qualification = 0; // 初始化资质
            _plantData.qualificationTime = time;

            let onlineLand = new LandProfit()
            onlineLand.manorPlantType = ManorPlantType.PLANT
            onlineLand.manorPlant = _plantData
            onlineLand.manorItem = null
            if (this.offLineLindTimeMap.get(landId) - this.getLandGrowthTime(onlineLand.manorPlant.id) >= 0) {
                onlineLand.manorItem = this.harvestLand(ManorPlantType.PLANT, _plantData)
            }
            onLineLindArr.push(onlineLand)

            this.landRewarMerge(onlineLand.manorItem, ManorPlantType.PLANT)

            this.offLineLindTimeMap.set(landId, this.offLineLindTimeMap.get(landId) - this.getLandGrowthTime(onlineLand.manorPlant.id))
            console.log("while end")
        }

        if (onLineLindArr.length > 0)//对最后一个数据赋值
        {
            console.log("对最后一个数据赋值")
            ManorManager.s_instance.getData().land[landId].manorData = onLineLindArr[onLineLindArr.length - 1].manorPlant
            Dispatcher.dispatchEvent(EventName.updateManorLand, [landId]);//刷新种植
        }

        return onLineLindArr
    }

    private getOffLinePET(landId: number, onLineTime: number, startTime: number) {
        let onLineLindArr: Array<LandProfit> = new Array()
        this.offLineLindTimeMap.set(landId, onLineTime - startTime)

        let data = ManorManager.s_instance.getData().land[landId]
        if (data.manorData && (onLineTime - startTime >= 0)) {
            // console.log("getOffLinePET data.manorData")
            // let tbl = ManorManager.s_instance.getTblById(data.manorData.id);
            // let startTime = data.manorData.startTime;
            // let nowTime = ManorManager.s_instance.getData().lastAutoRefreshStamp;
            // let remian = nowTime - startTime;
            // if (onLineTime - remian >= 0) {
            console.log("getOffLinePET 成熟")
            let manorItem = this.harvestLand(ManorPlantType.PET, data.manorData)
            console.log("getOffLinePET 成熟manorItem =", manorItem)
            this.landRewarMerge(manorItem, ManorPlantType.PET)
            ManorManager.s_instance.getData().land[landId].manorData = null
            Dispatcher.dispatchEvent(EventName.updateManorLand, [landId]);//刷新种植
            // }
        }

        while (this.offLineLindTimeMap.get(landId) >= 0) {
            let plantId = this.getPlantId(3, false)
            if (!plantId) {
                // console.log("没有种子");
                this.offLineLindTimeMap.set(landId, -1)
                return
            }
            if (!ManorManager.s_instance.setManorValue(plantId, -1)) {
                // console.error(landId + " 扣除种子报错");
            }
            let _plantData: ManorPlant = new ManorPlant()
            _plantData.landId = landId; // 归属田的id
            _plantData.id = plantId; // id
            _plantData.state = ManorStateEnum.YOUNG; // 状态
            let time = ManorManager.s_instance.getData().lastAutoRefreshStamp + (onLineTime - this.offLineLindTimeMap.get(landId));// 种植时间
            _plantData.startTime = time;// 种植时间
            _plantData.qualification = 0; // 初始化资质
            _plantData.qualificationTime = time;

            let onlineLand = new LandProfit()
            onlineLand.manorPlantType = ManorPlantType.PET
            onlineLand.manorPlant = _plantData
            onlineLand.manorItem = null
            if (this.offLineLindTimeMap.get(landId) - this.getLandGrowthTime(onlineLand.manorPlant.id) >= 0) {
                onlineLand.manorItem = this.harvestLand(ManorPlantType.PET, _plantData)
            }
            onLineLindArr.push(onlineLand)

            this.landRewarMerge(onlineLand.manorItem, ManorPlantType.PET)

            this.offLineLindTimeMap.set(landId, this.offLineLindTimeMap.get(landId) - this.getLandGrowthTime(onlineLand.manorPlant.id))
        }

        if (onLineLindArr.length > 0)//对最后一个数据赋值
        {
            ManorManager.s_instance.getData().land[landId].manorData = onLineLindArr[onLineLindArr.length - 1].manorPlant
            Dispatcher.dispatchEvent(EventName.updateManorLand, [landId]);//刷新种植
        }

        return onLineLindArr
    }

    /**
 * 合并单列
 * @param onlineLand 
 */
    private landRewarMerge(manorItem: ManorItem, manorPlantType: ManorPlantType) {
        if (!manorItem)
            return

        // console.log("1804 manorPlantType =", manorPlantType)
        // console.log("1806 manorItem =", manorItem)
        if (manorPlantType == 2) {
            this.landRewardArr.push(manorItem);//收货
            // console.log("1808 manorPlantType == 2")
        }
        else if (manorPlantType == 1) {
            // console.log("18011 manorPlantType == 1")
            if (manorItem.type == "manorBase") {
                if (!this.landRewardMap.get(manorItem.id)) {
                    this.landRewardMap.set(manorItem.id, { type: "manorBase", id: manorItem.id, count: manorItem.count });
                }
                else {
                    let count = 0;
                    let lastCount = this.landRewardMap.get(manorItem.id);
                    if (lastCount.type === "manorBase") {
                        count = lastCount.count + manorItem.count;
                    }
                    this.landRewardMap.set(manorItem.id, { type: "manorBase", id: manorItem.id, count: count });
                }
            }
        }
    }

    /**
    *
    * @param landId
    * @param callFunc
    * @returns
    */
    private harvestLand(manorPlantType: ManorPlantType, manorPlant: ManorPlant): ManorItem {
        console.log("test- manorPlant =", manorPlant)
        const tbl = ManorManager.s_instance.getTblById(manorPlant.id)
        let getId = null;
        let count = 0;
        if (manorPlantType == 1) {
            const weight = tbl.Aptitudes.map((n, i) => i === 1 ? n + manorPlant.qualification : n)
            getId = ArrayTool.randomByWeight(tbl.MadeUpArticlesID, weight);
            console.log("test- getId =", getId)
            count = ArrayTool.randomInt(tbl.YieldCount);
            ManorManager.s_instance.setManorValue(getId, count);
            return { type: "manorBase", id: getId, count: count }
        } else if (manorPlantType == 2) {
            getId = tbl.MadeUpArticlesID;
            // 求出资质
            let _random = ArrayTool.randomInt(tbl.Aptitudes);
            var qualification = manorPlant.qualification
            console.log(`宠物收获，随机资质：${_random}，扣除：${qualification}`)
            if (_random - qualification >= tbl.Aptitudes[0]) {
                _random -= qualification;
            } else {
                _random = tbl.Aptitudes[0];
            }
            console.log(`宠物收获，最终资质${_random}`)
            count = ArrayTool.randomInt(tbl.YieldCount);
            let pets = ManorManager.s_instance.addPet(getId, _random, count)
            return { type: "manorPet", data: pets[0] }
        }
    }

    private getLandGrowthTime(seddId) {
        var tbl = ManorManager.s_instance.getTblById(seddId);
        //培育时间30-remian
        return Math.round(tbl.GrowthTime[ManorStateEnum.GORWTH - 1] * BuffHelper.getManorTime()) //返回剩余时间
    }

    /**------------------------------------------离线温室 */

    private offLineGreenHouseTimeMap: Map<number, number> = null
    private offLineGreenHouseProfitMap: Map<number, GreenHouseProfit[]> = null


    private greenHousRewardMap: Map<number, ManorItem> = null
    private greenHousRewardArr: Array<ManorItem> = null

    private totalCostGold: number = 0
    /**
     * 温室获取离线收益  获取数据时已经扣除金币，和个数的增加
     * @param onLineTime
     * @returns
     */
    public getOffLineGreenHouse(onLineTime: number) {
        if (ManorManager.s_instance.coinLackStopPrivilege)
            return;
        this.offLineGreenHouseTimeMap = new Map()
        this.offLineGreenHouseProfitMap = new Map()

        this.greenHousRewardMap = new Map()
        this.greenHousRewardArr = new Array()

        this.totalCostGold = 0

        //种子
        const tbls: GreenHouseUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllGreenHouseUnlockTbl());
        tbls.filter(t => t.type === 1).forEach((t, idx) => {
            var greenHouseId = t.id;
            const greenHousData = ManorManager.s_instance.getGreenHouseDataById(greenHouseId);
            if (greenHousData.hasUnlock) {
                this.offLineGreenHouseProfitMap.set(greenHouseId, this.getGreenHouseSeed(greenHouseId, onLineTime, this.getGreenHouseTime(greenHouseId)))
            }
        })

        //蛋
        const tbls2: GreenHouseUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllGreenHouseUnlockTbl());
        tbls2.filter(t => t.type === 2).forEach((t, idx) => {
            var greenHouseId = t.id;
            const greenHousData = ManorManager.s_instance.getGreenHouseDataById(greenHouseId);
            if (greenHousData.hasUnlock) {
                this.offLineGreenHouseProfitMap.set(greenHouseId, this.getOffGreenHousePETEGGS(greenHouseId, onLineTime, this.getGreenHouseTime(greenHouseId)))
            }
        })

        this.greenHousRewardMap && this.greenHousRewardMap.forEach(element => {
            this.greenHousRewardArr.push(element);
        });
        if (this.greenHousRewardArr.length > 0) {
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [], manorReward: this.greenHousRewardArr }]);
        }
        if (this.totalCostGold > 0) {
            ToastHelper.showGoodsReward(0, -this.totalCostGold);
            ManorManager.s_instance.saveData(); Dispatcher.dispatchEvent(EventName.ManorUpdatePriviegeBtn)
        }

        return this.offLineGreenHouseProfitMap
    }

    /**
     * 获取第一个培育剩余时间
     * @param greenHouseId
     * @returns
     */
    private getGreenHouseTime(greenHouseId) {
        const greenHousData = ManorManager.s_instance.getGreenHouseDataById(greenHouseId)
        if (!greenHousData.data) {
            return 0;
        }
        let tbl = ManorManager.s_instance.getTblById(greenHousData.data.id);
        // 计算剩余时间
        let startTime = greenHousData.data.startTime;
        let ripeTime = Math.round(tbl.GrowthTime * BuffHelper.getManorTime())
        let surplusTime = ripeTime - (ManorManager.s_instance.getData().lastAutoRefreshStamp - startTime);
        var time = 0
        if (surplusTime > 0) {
            time = surplusTime
        }
        else {
            console.log("test- 已经到达成熟")
            time = 0
        }
        console.log("test- GHGetGrowthTime to time =", time)
        return time
    }

    /**
 * 合并单列
 * @param onlineLand 
 */
    private greenHousRewarMerge(manorItem: ManorItem) {
        if (!manorItem)
            return
        if (manorItem.type == "manorBase") {
            if (!this.greenHousRewardMap.get(manorItem.id)) {
                this.greenHousRewardMap.set(manorItem.id, { type: "manorBase", id: manorItem.id, count: manorItem.count });
            }
            else {
                var count = 0;
                var lastCount = this.greenHousRewardMap.get(manorItem.id);
                if (lastCount.type === "manorBase") {
                    count = lastCount.count + manorItem.count;
                }
                this.greenHousRewardMap.set(manorItem.id, { type: "manorBase", id: manorItem.id, count: count });
            }
        }
    }

    private getGreenHouseSeed(greenHouseId: number, onLineTime: number, startTime: number): GreenHouseProfit[] {
        let offLineGreenHouseArr: Array<GreenHouseProfit> = new Array()
        this.offLineGreenHouseTimeMap.set(greenHouseId, onLineTime - startTime)

        var greenHouseData = ManorManager.s_instance.getGreenHouseDataById(greenHouseId);
        if (greenHouseData.data && (onLineTime - startTime >= 0)) {
            // let tbl = ManorManager.s_instance.getTblById(greenHouseData.data.id);
            // // 计算剩余时间
            // let startTime = greenHouseData.data.startTime;
            // let surplusTime = ManorManager.s_instance.getData().lastAutoRefreshStamp - startTime;
            // if (onLineTime - surplusTime >= 0) {
            let manorItem = this.harvestGreenHouse(greenHouseData.data, greenHouseData.data.id)
            this.greenHousRewarMerge(manorItem)
            ManorManager.s_instance.getData().greenHouseData[greenHouseData.id].data = null
            Dispatcher.dispatchEvent(EventName.AutoShowFlowerpot, [0, greenHouseData.id, true]);//刷新种植
            // }
        }

        while (this.offLineGreenHouseTimeMap.get(greenHouseId) >= 0) {
            let plantId = this.getPlantId(0, false)
            if (!plantId) {
                // console.log("没有种子");
                this.offLineGreenHouseTimeMap.set(greenHouseId, -1)
                return
            }
            // console.log("该种子培育时间 seed=", this.getGreenHouseGrowthTime(plantId))
            let time = ManorManager.s_instance.getData().lastAutoRefreshStamp + (onLineTime - this.offLineGreenHouseTimeMap.get(greenHouseId));// 种植时间
            let getHouseGrowthData = this.getHouseGrowthData(greenHouseId, plantId, time)
            if (!getHouseGrowthData) {
                this.offLineGreenHouseTimeMap.set(greenHouseId, -1)
                return
            }

            this.totalCostGold += getHouseGrowthData.costGold

            let _plantData: ManorPlant = getHouseGrowthData.manorPlant

            let greenHouseProfit = new GreenHouseProfit()
            greenHouseProfit.type = ManorWareHouseEnum.SEED
            greenHouseProfit.manorPlant = _plantData
            greenHouseProfit.costGold = getHouseGrowthData.costGold
            greenHouseProfit.manorItem = null
            if (this.offLineGreenHouseTimeMap.get(greenHouseId) - this.getGreenHouseGrowthTime(greenHouseProfit.manorPlant.id) > 0) {
                greenHouseProfit.manorItem = this.harvestGreenHouse(_plantData, greenHouseProfit.manorPlant.id)
            }
            offLineGreenHouseArr.push(greenHouseProfit)

            this.greenHousRewarMerge(greenHouseProfit.manorItem)

            this.offLineGreenHouseTimeMap.set(greenHouseId, this.offLineGreenHouseTimeMap.get(greenHouseId) - this.getGreenHouseGrowthTime(greenHouseProfit.manorPlant.id))
        }

        if (offLineGreenHouseArr.length > 0)//对最后一个数据赋值
        {
            let manorPlant = offLineGreenHouseArr[offLineGreenHouseArr.length - 1].manorPlant
            ManorManager.s_instance.getData().greenHouseData[greenHouseId].data = manorPlant
            Dispatcher.dispatchEvent(EventName.AutoShowFlowerpot, [manorPlant.id, greenHouseId, true]);//刷新种植
        }

        return offLineGreenHouseArr
    }

    private getOffGreenHousePETEGGS(greenHouseId: number, onLineTime: number, startTime: number): GreenHouseProfit[] {
        let offLineGreenHouseArr: Array<GreenHouseProfit> = new Array()
        this.offLineGreenHouseTimeMap.set(greenHouseId, onLineTime - startTime)
        var greenHouseData = ManorManager.s_instance.getGreenHouseDataById(greenHouseId);
        if (greenHouseData.data && (onLineTime - startTime >= 0)) {
            console.log("greenHouseData.data")
            // let tbl = ManorManager.s_instance.getTblById(greenHouseData.data.id);
            // // 计算剩余时间
            // let startTime = greenHouseData.data.startTime;
            // let surplusTime = ManorManager.s_instance.getData().lastAutoRefreshStamp - startTime;
            // if (onLineTime - surplusTime >= 0) {
            let manorItem = this.harvestGreenHouse(greenHouseData.data, greenHouseData.data.id)
            this.greenHousRewarMerge(manorItem)
            ManorManager.s_instance.getData().greenHouseData[greenHouseData.id].data = null
            Dispatcher.dispatchEvent(EventName.AutoShowFlowerpot, [0, greenHouseData.id, true]);//刷新种植
            // }
        }
        while (this.offLineGreenHouseTimeMap.get(greenHouseId) >= 0) {
            let plantId = this.getPlantId(1, false)
            if (!plantId) {
                // console.log("没有种子");
                this.offLineGreenHouseTimeMap.set(greenHouseId, -1)
                return
            }
            console.log("该种子培育时间 PETEGGS=", this.getGreenHouseGrowthTime(plantId))
            let time = ManorManager.s_instance.getData().lastAutoRefreshStamp + (onLineTime - this.offLineGreenHouseTimeMap.get(greenHouseId));// 种植时间
            var getHouseGrowthData = this.getHouseGrowthData(greenHouseId, plantId, time)
            if (!getHouseGrowthData) {
                this.offLineGreenHouseTimeMap.set(greenHouseId, -1)
                return
            }

            this.totalCostGold += getHouseGrowthData.costGold

            var _plantData: ManorPlant = getHouseGrowthData.manorPlant
            var greenHouseProfit = new GreenHouseProfit()
            greenHouseProfit.type = ManorWareHouseEnum.PETEGGS
            greenHouseProfit.manorPlant = _plantData
            greenHouseProfit.costGold = getHouseGrowthData.costGold
            greenHouseProfit.manorItem = null
            if (this.offLineGreenHouseTimeMap.get(greenHouseId) - this.getGreenHouseGrowthTime(greenHouseProfit.manorPlant.id) > 0) {
                greenHouseProfit.manorItem = this.harvestGreenHouse(_plantData, greenHouseProfit.manorPlant.id)
            }
            offLineGreenHouseArr.push(greenHouseProfit)

            this.greenHousRewarMerge(greenHouseProfit.manorItem)

            this.offLineGreenHouseTimeMap.set(greenHouseId, this.offLineGreenHouseTimeMap.get(greenHouseId) - this.getGreenHouseGrowthTime(greenHouseProfit.manorPlant.id))
        }

        if (offLineGreenHouseArr.length > 0)//对最后一个数据赋值
        {
            var manorPlant = offLineGreenHouseArr[offLineGreenHouseArr.length - 1].manorPlant
            ManorManager.s_instance.getData().greenHouseData[greenHouseId].data = manorPlant
            Dispatcher.dispatchEvent(EventName.AutoShowFlowerpot, [manorPlant.id, greenHouseId, true]);//刷新种植
        }

        return offLineGreenHouseArr
    }

    private harvestGreenHouse(manorPlant: ManorPlant, plantId: number): ManorItem {
        var tbl = ManorManager.s_instance.getTblById(plantId);
        let weight: number[] = tbl.QualityWeight;
        // var greenHouseData = ManorManager.s_instance.getGreenHouseDataById(greenHouseId);
        // 求出当前使用了阳光和露水次数的总和
        let count = manorPlant.useConsumeCount[0] + manorPlant.useConsumeCount[1];

        // 计算出当前的权重
        for (let i = 0; i < count; i++) {
            weight.forEach((v, n) => {
                v += tbl.addQualityWeight[n];
            })
        }
        // 相加权重
        let getId = ArrayTool.randomByWeight(tbl.PlantSeedlingId, weight);
        ManorManager.s_instance.setManorValue(getId, 1);

        return { type: "manorBase", id: getId, count: 1 };
    }

    private getGreenHouseGrowthTime(seddId) {
        let tbl = ManorManager.s_instance.getTblById(seddId);
        return Math.round(tbl.GrowthTime * BuffHelper.getManorTime());
    }

    /** 设置幼苗或者幼崽到温室中 */
    private getHouseGrowthData(greenHouseId: number, seedId: number, time: number) {
        let tbl = ManorManager.s_instance.getTblById(seedId);
        // 扣金币
        if (!PlayerManager.s_instance.subMoney(tbl.CostGold)) {
            Dispatcher.dispatchEvent(EventName.ManorUpdatePriviegeBtn)
            console.log("!!! 金币不足")
            ManorManager.s_instance.coinLackStopPrivilege = true
            return null
        }
        if (!ManorManager.s_instance.setManorValue(seedId, -1)) {
            console.log("!!! 种子数量不足")
            return null
        }

        const data = new ManorPlant()
        data.landId = greenHouseId;
        data.quality = tbl.Quality;
        data.qualification = 0;
        data.qualificationTime = 0;
        data.startTime = time
        data.vegetativeState = [];
        data.vegetativeStateUpTime = time;
        data.useConsumeCount = [0, 0];
        data.id = seedId
        data.state = ManorStateEnum.SEED

        return { costGold: tbl.CostGold, manorPlant: data }
    }

    /**------------------------------------------在线庄园 */
    private onLineLandRewardArr: Array<ManorItem> = null
    public onLineLand() {
        this.onLineLandRewardArr = new Array()
        //获取目前在中种值剩余时间
        const map = ManorManager.s_instance.get("map");
        Object.keys(map).map(x => Number(x)).forEach(landId => {
            // var landData = ManorManager.s_instance.getLandData(landid);
            const tbl = GTable.getPlantUnlockTblById(landId);
            let numObj = { num1: 0, num2: 0 };
            if (tbl.Type == ManorPlantType.PLANT) {
                numObj.num1++;

                this.checkLand(landId, 2, tbl.Type)
            }
            else if (tbl.Type == ManorPlantType.PET) {
                numObj.num2++;

                this.checkLand(landId, 3, tbl.Type)
            }
            else {
                return
            }
        })
        if (this.onLineLandRewardArr.length > 0) {

            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [], manorReward: this.onLineLandRewardArr }]);
            ManorManager.s_instance.saveData(); Dispatcher.dispatchEvent(EventName.ManorUpdatePriviegeBtn)
        }
    }

    checkLand(landId: number, type: number, manorPlantType: ManorPlantType) {
        const data = ManorManager.s_instance.getData().land[landId]
        let plant = () => {
            let plantId = this.getPlantId(type, false)
            if (!plantId) {
                // console.error("没有种子");
                return
            }
            if (!ManorManager.s_instance.setManorValue(plantId, -1)) {
                // console.error(landId + " 扣除种子报错");
                return
            }
            let _plantData: ManorPlant = new ManorPlant()
            _plantData.landId = landId; // 归属田的id
            _plantData.id = plantId; // id
            _plantData.state = ManorStateEnum.YOUNG; // 状态
            let time = GameDataManager.s_instance.getPerformIntSecond();// 种植时间
            _plantData.startTime = time;// 种植时间
            _plantData.qualification = 0; // 初始化资质
            _plantData.qualificationTime = time;

            ManorManager.s_instance.getData().land[landId].manorData = _plantData
            Dispatcher.dispatchEvent(EventName.updateManorLand, [landId]);//刷新种植
        }
        if (!data.manorData) {
            plant()
            return
        }

        // 判断时间
        let tbl = ManorManager.s_instance.getTblById(data.manorData.id);
        let startTime = data.manorData.startTime;
        let nowTime = GameDataManager.s_instance.getPerformIntSecond();
        let remian = nowTime - startTime;
        if (remian >= Math.round(tbl.GrowthTime[ManorStateEnum.GORWTH - 1] * BuffHelper.getManorTime())) {
            this.onLineLandRewardArr.push(this.harvestLand(manorPlantType, data.manorData))
            ManorManager.s_instance.getData().land[landId].manorData = null
            Dispatcher.dispatchEvent(EventName.updateManorLand, [landId]);//刷新种植

            plant()
        }
    }

    /**------------------------------------------在线温室 */

    private onLineGreenHousRewardArr: Array<ManorItem> = null
    private onLinetotalCostGold: number = 0
    public onLineGreenHouse() {
        this.onLineGreenHousRewardArr = new Array()
        this.onLinetotalCostGold = 0
        //种子
        const tbls: GreenHouseUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllGreenHouseUnlockTbl());
        tbls.filter(t => t.type === 1).forEach((t, idx) => {
            var greenHouseId = t.id;
            const greenHousData = ManorManager.s_instance.getGreenHouseDataById(greenHouseId);
            if (greenHousData.hasUnlock) {
                this.checkGreenHouse(greenHousData, 0)
            }
        })

        //蛋
        const tbls2: GreenHouseUnlockTbl[] = ArrayTool.ObjectToArray(GTable.getAllGreenHouseUnlockTbl());
        tbls2.filter(t => t.type === 2).forEach((t, idx) => {
            var greenHouseId = t.id;
            const greenHousData = ManorManager.s_instance.getGreenHouseDataById(greenHouseId);
            if (greenHousData.hasUnlock) {
                this.checkGreenHouse(greenHousData, 1)
            }
        })

        if (this.onLineGreenHousRewardArr.length > 0) {
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: [], manorReward: this.onLineGreenHousRewardArr }]);
        }
        if (this.onLinetotalCostGold > 0) {
            ToastHelper.showGoodsReward(0, -this.onLinetotalCostGold);
            ManorManager.s_instance.saveData()
            Dispatcher.dispatchEvent(EventName.ManorUpdatePriviegeBtn)
        }
    }

    private checkGreenHouse(greenHousData: GreenHouseData, type: number) {
        if (ManorManager.s_instance.coinLackStopPrivilege)
            return;
        let cultivate = () => {
            let greenHouseId = greenHousData.id
            let plantId = this.getPlantId(type, false)
            if (!plantId) {
                // console.log("没有种子");
                return
            }
            let time = GameDataManager.s_instance.getPerformIntSecond();// 种植时间
            let getHouseGrowthData = this.getHouseGrowthData(greenHouseId, plantId, time)
            if (!getHouseGrowthData)
                return
            this.onLinetotalCostGold += getHouseGrowthData.costGold

            ManorManager.s_instance.getData().greenHouseData[greenHouseId].data = getHouseGrowthData.manorPlant
            Dispatcher.dispatchEvent(EventName.AutoShowFlowerpot, [plantId, greenHouseId, true]);//刷新种植
        }
        if (!greenHousData.data) {
            cultivate()
            return
        }
        let tbl = ManorManager.s_instance.getTblById(greenHousData.data.id);
        // 计算剩余时间
        let startTime = greenHousData.data.startTime;
        let surplusTime = GameDataManager.s_instance.getPerformIntSecond() - startTime;
        // console.log("surplusTime 1=", surplusTime)
        // console.log("surplusTime 2=", Math.round(tbl.GrowthTime * BuffHelper.getManorTime()))
        // console.log("surplusTime 3=", surplusTime >= Math.round(tbl.GrowthTime * BuffHelper.getManorTime()))
        if (surplusTime >= Math.round(tbl.GrowthTime * BuffHelper.getManorTime())) {
            this.onLineGreenHousRewardArr.push(this.harvestGreenHouse(greenHousData.data, greenHousData.data.id))
            ManorManager.s_instance.getData().greenHouseData[greenHousData.id].data = null
            Dispatcher.dispatchEvent(EventName.AutoShowFlowerpot, [0, greenHousData.id, true]);//刷新种植
            cultivate()
        }
    }

    //获取种子
    private getPlantId(type: number, isRandom: boolean = true) {
        var mwh: ManorWareHouseEnum = null, selectType = -1, data = null, seedStr = ""
        switch (type) {
            case 0:
                selectType = 0
                mwh = ManorWareHouseEnum.SEED
                data = ArrayTool.ObjectFilter(ManorManager.s_instance.get("seed_petEggsStorage"), (v, k) => {
                    const id = Number(k)
                    return ManorManager.s_instance.getIdByManorWareHouseEnum(id) === mwh
                });
                break;
            case 1:
                selectType = 1
                mwh = ManorWareHouseEnum.PETEGGS
                data = ArrayTool.ObjectFilter(ManorManager.s_instance.get("seed_petEggsStorage"), (v, k) => {
                    const id = Number(k)
                    return ManorManager.s_instance.getIdByManorWareHouseEnum(id) === mwh
                });
                break;
            case 2:
                selectType = 2
                mwh = ManorWareHouseEnum.SEEDLINGS
                data = ArrayTool.ObjectFilter(ManorManager.s_instance.get("seedlings_youngPetStorage"), (v, k) => {
                    const id = Number(k)
                    return ManorManager.s_instance.getIdByManorWareHouseEnum(id) === mwh
                });
                break;
            case 3:
                selectType = 3
                mwh = ManorWareHouseEnum.YOUNG
                data = ArrayTool.ObjectFilter(ManorManager.s_instance.get("seedlings_youngPetStorage"), (v, k) => {
                    const id = Number(k)
                    return ManorManager.s_instance.getIdByManorWareHouseEnum(id) === mwh
                });
                break;
        }

        if (!data) {
            return null
        }

        if (ManorManager.s_instance.getData().selectData && ManorManager.s_instance.getData().selectData[selectType]) {
            let selectData = ManorManager.s_instance.getData().selectData[selectType]
            for (let i = 0; i < selectData.length; i++) {
                if (selectData[i] && ManorManager.s_instance.getManorValue(Number(selectData[i])) > 0)
                    return parseInt(selectData[i])
            }
        }

        return null


        // var arr = []
        // Object.keys(data)
        //     .map(id => Number(id))
        //     .forEach(id => {
        //         if (id && ManorManager.s_instance.getManorValue(id) > 0)
        //             arr.push(id)
        //     })

        // return arr[Math.floor(Math.random() * arr.length)]
    }

}

export class LandProfit {
    manorPlant: ManorPlant = new ManorPlant();//地块it
    manorPlantType: ManorPlantType = null
    manorItem: ManorItem = null//培育收获
}

export class GreenHouseProfit {
    manorPlant: ManorPlant = new ManorPlant();//地块it
    type: ManorWareHouseEnum = 0;//地块id
    costGold: number = 0//培育金币
    manorItem: ManorItem = null//培育收获
}