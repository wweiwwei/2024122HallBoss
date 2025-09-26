import EventName from "../Config/EventName";
import { EmployeeEntity } from "../Entity/EmployeeEntity";
import { Mission } from "../Entity/Mission";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import ArrayTool from "../Utils/ArrayTool";
import { CacheMessage } from "./MessageProtocol";

export class DataCache {

    data = new NetWorkDataCache();

    private initedCb: Function = null

    waitInitCache(cb: Function) {
        this.initedCb = cb
    }

    handleUpdateMessage(m: CacheMessage) {
        if (m.partial) {
            this.partialUpdate(m.path, m.data, m.delKey)
        } else {
            this.update(m.path, m.data)
            const hasInit = Object.keys(this.data).filter(k => this.data[k] !== null).length
            const total = Object.keys(this.data).length
            console.log(`缓存初始化，${hasInit}/${total}, 缺少${Object.keys(this.data).filter(k => this.data[k] === null).join(",")}`)
            if (this.initedCb && Object.keys(this.data).every(k => this.data[k] !== null)) {
                this.initedCb();
                this.initedCb = null;
            }
        }
    }

    /** 完全更新某部分数据 */
    private update<Key extends keyof NetWorkDataCache>(key: Key, newData: NetWorkDataCache[Key]) {
        this.data[key] = newData;
        // 部分需要较多操作方法的数据，修改原型链
        if (key === "employeeData") {
            ArrayTool.ObjectForEach(this.data.employeeData, e => Reflect.setPrototypeOf(e, EmployeeEntity.prototype))
        }
        this.eventDispatch(key);
    }

    /** 更新某个键中的部分数据 */
    private partialUpdate<Key extends keyof NetWorkDataCache>(key: Key, newData: { [id: number | string]: any }, delKey: (string | number)[]) {
        // 部分需要较多操作方法的数据，修改原型链
        if (key === "employeeData") {
            ArrayTool.ObjectForEach(newData, e => Reflect.setPrototypeOf(e, EmployeeEntity.prototype))
        }
        Object.keys(newData).forEach(k =>
            this.data[key][k] = newData[k]
        )
        if (delKey) {
            delKey.forEach(k => {
                delete this.data[key][k]
            })
        }
        this.eventDispatch(key);
    }

    private eventDispatch(key: string) {
        // 发送对应的更新事件
        const events: string[] = eventMap[key];
        if (events) events.forEach(e => Dispatcher.dispatchEvent(e));
    }

}

const eventMap: {
    [P in keyof Partial<NetWorkDataCache>]: string[]
} = {
    storage: [
        EventName.refStorage,
        EventName.refChest,
        EventName.refDimaond,
        EventName.refMoney,
        EventName.refTrophy,
    ],
    cardPoolInfo: [EventName.refCardPool, EventName.refreshRecruitReward],
    employeeData: [EventName.refEmployee],
    collectionData: [EventName.refCollection],
    treasureChestData: [EventName.refChestPoint, EventName.refChestPointReward],
    level: [EventName.refLevel],
    facilityMaterialStock: [EventName.refreshFacilityMaterialStock],
    skinInUse: [EventName.SkinUseSuccess],
    globalSkinInUse: [EventName.switchGlobalSkin, EventName.SkinUseUi],
    slotLevel: [EventName.addSlot],
}

export class NetWorkDataCache {

    // 背包模块
    /** 物品库存 */
    storage: { [id: number]: number } = null

    // 地图、建筑模块
    /** 建筑等级 */
    facilityLevel: { [id: number]: number } = null
    /** 员工上班 */
    facilityEmployeeWork: { [id: number]: number } = null
    /** 生产建筑库存 */
    facilityMaterialStock: { [id: number]: number } = null
    /** 建筑地图 */
    facilityMap: number[][] = null
    /** 地图占领 */
    facilityMapOccupied: { [y: number]: number[] } = null

    // 员工模块
    /** 员工信息 */
    employeeData: { [id: number]: EmployeeEntity } = null
    /** 员工体力 */
    employeePower: { [id: number]: number } = null
    /** 预设阵容 */
    employeeFormation: { [key: string]: number[] } = null

    // 等级和任务模块
    /** 科技 */
    mission: { [id: number]: Mission } = null
    /** 玩家等级 */
    level: number = null
    /** 日常任务 */
    dailyMission: { [id: number]: Mission } = null
    /** 主线任务 */
    achievementMission: Mission = null

    // 许愿树模块
    /** 许愿树牌子 */
    collectionData: { [id: number]: { id: number, exp: number, lv: number } } = null

    // 皮肤模块
    /** 装备中的皮肤 */
    skinInUse: { [id: number]: number } = null
    /** 全局皮肤 */
    globalSkinInUse: number = null

    // 做菜模块
    /** 菜品的经验和等级 */
    formulaLevel: { [id: number]: { id: number, exp: number, level: number } }
    /** 做菜列表 */
    manufactureList: { [id: number]: { orderId: number, formulaId: number, stamp: number, timer: number } }
    /** 可用做菜槽数量 */
    slotLevel: number = null

    // 宝箱模块
    /** 宝箱打开统计和宝箱积分信息 */
    treasureChestData: {
        openedCount: number,
        chestPoint: number,
        hasGetPointReward: number
    } = null

    // 卡池模块
    /** 卡池信息 */
    cardPoolInfo: {
        singleType: 0 | 1 | 2,
        guarantee: number,
        dailyTotal: number,
        activityCode: number, // 活动编号，没有为-1
        hasGet: number[],
    } = null

    // 每日模块
    /** 每日视频材料获取 */
    dailyVideoMaterialObtainRemain: { [id: number]: number } = null








}