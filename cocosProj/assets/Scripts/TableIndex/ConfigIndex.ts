
import { Item } from "../Entity/Item"
import { GameConfigTbl } from "../tblDataManager/GameConfigTbl";
import ArrayTool from "../Utils/ArrayTool"

//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ConfigIndex {

    config: CommonConfig = (() => {
        const res: any = {}
        const arr: GameConfigTbl[] = ArrayTool.ObjectToArray(GTable.getAllGameConfigTbl());
        arr.forEach(t => {
            const [p1, p2] = t.configPath.split("/")
            if (!res[p1]) res[p1] = {}
            res[p1][p2] = adaptorMap[t.adaptor](t.config)
        })
        return res
    })()

}

export type CommonConfig = {
    peakArena: {
        /** 巅峰竞技场竞猜奖励 */
        betReward: Item[],
        /** 巅峰竞技场预选赛参与奖励 */
        trialReward: Item[],
    }
    radar: {
        /** 雷达各星级任务基础刷出权重（信号达不到的品质权重为0） */
        missionQualityWeight: number[],
        /** 各星级任务完成后获得的雷达信号经验 */
        missionExp: number[],
        /** 达到特定雷达信号所需要的总经验值 */
        signalExpRequire: number[],
        /** 增加信号等级所需的钻石 */
        signalDiamondRequire: number,
        /** 雷达最大能量上限 */
        maxPower: number,
        /** 雷达能量恢复间隔（秒） */
        powerRecoverInterval: number,
        /** 雷达任务能量消耗 */
        missionPowerCost: number,
        /** 每一点雷达能量所需要的钻石 */
        powerRecoverDiamondRequire: number,
        /** 雷达钻石恢复能量每日购买上限 */
        diamondPowerRecoverDailyLimit: number,
        /** 雷达可完成任务次数上限 */
        dailyMaxMission: number,
        /** 雷达任务刷新品质消耗钻石 */
        missionRefreshDiamondRequire: number,
        /** 雷达钻石刷新品质时增加的星级任务基础权重 */
        refreshQualityWeightAdd: number[],
        /** 雷达战斗，交菜，对话生成概率权重 */
        missionTypeWeight: number[],
        /** 雷达星级任务对应关卡数量 */
        missionEventCount: number[],
        /** 雷达同时刷出的任务数量上限 */
        missionLimit: number,
    }
    saleStation: {
        /** 售卖站初始可用菜品id */
        initialAvailableComboFormula: number[],
        /** 售卖站初始收银时间（毫秒） */
        initialCashierTimeCost: number,
        /** 售卖站初始顾客进入时间间隔（毫秒） */
        initialCustomerInterval: number,
        /** 售卖站初始套餐等级上限 */
        initialComboLvLimit: number,
        /** 售卖站初始商品上架数量 */
        initialStorageLimit: number,
    }
    base: {
        /** 初始金币 */
        initCoin: number,
        /** 初始钻石 */
        initDiamond: number,
        /** 初始奖杯 */
        initTrophy: number,
    }
    formula: {
        /** 初始制作槽 */
        initSlot: number,
        /** 加速制作花费钻石 */
        accelerateCookDiamond: number,
        /** 扩展槽位花费金币 */
        slotExtendCoin: number[],
        /** 扩展槽位花费钻石 */
        slotExtendDiamond: number[],
    }
    facility: {
        /** 初始建筑 */
        initFacility: number[],
        /** 初始地图 */
        initMap: number[],
        /** 累计视频奖励 */
        videoAccReward: number[],
        /** 入驻建筑员工等级需求 */
        employeeWorkLevelRequire: number[],
    }
    employee: {
        /** 员工品质经验值系数 */
        expByQualityRatio: number[],
        /** 员工品质等级上限 */
        levelLimit: number[],
        /** 初始员工 */
        initEmployee: number[],
        /** 员工突破1次后品质等级上限 */
        levelLimitAfterSurmount: number[],
        /** 员工突破2次后品质等级上限 */
        levelLimitAfterSurmount2: number[],
    }
    order: {
        /** 地鼠订单配置（初始间隔|增加间隔|次数） */
        hamsterInterval: number[],
    }
    systemUnlock: {
        /** 幸运转盘开启等级 */
        wheelSurf: number,
        /** 外敌入侵开启等级 */
        enemy: number,
        /** 咸鱼之王开启等级 */
        yearBeast: number,
        /** 谈判竞技场开启等级 */
        arena: number,
        /** 巅峰竞技场开启等级 */
        peakArena: number,
    }
}

/**
* aInt:转化为int
* aIntArr:转化为int数组
* aLong:转化为long
* aLongArr:转化为long数组
* aDouble:转化为double
* aDoubleArr:转化为double数组
* aString:转化为string
* aStringArr:转化为string数组
* aItem:转化为Item
* aItemArr:转化为Item数组
*/
const adaptorMap = {
    aInt: (origin: string[]) => origin.map(x => Number(x))[0],
    aIntArr: (origin: string[]) => origin.map(x => Number(x)),
    aLong: (origin: string[]) => origin.map(x => Number(x))[0],
    aLongArr: (origin: string[]) => origin.map(x => Number(x)),
    aDouble: (origin: string[]) => origin.map(x => Number(x))[0],
    aDoubleArr: (origin: string[]) => origin.map(x => Number(x)),
    aString: (origin: string[]) => origin[0],
    aStringArr: (origin: string[]) => origin,
    aItem: (origin: string[]) => Item.fromItemArray(origin.map(x => Number(x)))[0],
    aItemArr: (origin: string[]) => Item.fromItemArray(origin.map(x => Number(x))),
}

