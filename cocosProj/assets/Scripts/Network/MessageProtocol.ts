import { CardInfo } from "../DataManager/CardPoolManager"
import { Item } from "../Entity/Item"
import { NetWorkDataCache } from "./DataCache"

export type GameErrorInfo = { code: number, msg: string }

// 服务器响应的消息的基本类型
export type BaseGameServerResponse<T extends keyof GameServerMessageType> = {
    errInfo: GameErrorInfo,
    requestId: number,
    data: ReturnType<GameServerMessageType[T]>,
}
// 服务器主动推送的信息的基本类型
export type BaseGameServerNotify = CacheMessage | {
    kind: "game", // todo
    data: any
} | {
    kind: "error",
    data: GameErrorInfo
}

// 服务器推送的缓存更新信息
export type CacheMessage = {
    kind: "cache",
    path: keyof NetWorkDataCache,
    data: any,
    delKey?: any[],
    partial?: boolean
}

export type GameServerMessageType = GameMessage & KnapsackMessage & GMMessage
    & DailyMessage & FacilityMessage & MissionMessage & CardPoolMessage
    & EmployeeMessage & CollectionMessage & TreasureChestMessage & SkinMessage
    & FormulaMessage

type GameMessage = {
    // 初始化，请求玩家存档缓存
    initCache(x: { key: string[] }): void
}

type GMMessage = {
    addItem(x: { item: Item }): void
    subItem(x: { item: Item }): void
    addTime(x: { time: number }): void
    addEmployee(x: { id: number }): void
    getSaveData(): string
    testError(): void
}

type KnapsackMessage = {
    // 兑换物品，返回兑换获取到的物品
    exchangeItem(x: { fromId: number, toId: number, count: number }): Item
    // 兑换员工，返回员工的uniqueId
    composeEmployeeFrag(x: { fragId: number }): number
    // 打开可选宝箱，返回兑换获取到的物品
    openSelectableChest(x: { cost: Item, selectIndex: number }): Item
    // 万能碎片兑换员工碎片，返回兑换获取到的物品
    exchangeEmployeeFrag(x: { fromId: number, toId: number, count: number }): Item
}

type DailyMessage = {
    // 看视频获得材料，返回获得的材料
    videoMaterialObtain(x: { facilityId: number }): Item
}

type FacilityMessage = {
    // 建造建筑
    buildFacility(x: { facilityId: number, x: number, y: number }): void
    // 移动建筑
    moveFacility(x: { facilityId: number, x: number, y: number }): void
    // 升级建筑
    upgradeFacility(x: { id: number }): void
    // 占领地图
    occupyMap(x: { x: number, y: number }): void
    // 占领地图后点击双倍钻石
    occupyMapDoubleDiamond(): Item
    // 员工上班
    setEmployeeWork(x: { facilityId: number, employeeUniqueId: number }): void
    // 收获生产建筑库存
    harvestMaterial(x: { facilityId: number }): Item
    // 一键收获所有生产建筑库存
    harvestAllMaterial(): Item[]
}

type MissionMessage = {
    // 提升玩家等级
    upgradeLevel(): void
    // 完成主线任务，返回获得的物品
    completeAchievementMission(): Item[]
    // 完成日常任务，返回获得的物品
    completeDailyMission(x: { id: number }): Item[]
    // 完成科技
    completeMission(x: { id: number }): void
}

type CardPoolMessage = {
    // 抽卡，返回卡片信息
    drawCard(x: { count: number }): CardInfo[]
    // 获得抽卡活动的奖励
    obtainRecruitActivityReward(x: { id: number }): Item[]
}

type EmployeeMessage = {
    // 升级员工
    upgradeEmployee(x: { uniqueId: number }): void
    // 突破员工，返回解锁的技能，如果没有技能解锁，skill为-1 
    breakEmployee(x: { uniqueId: number }): number
    // 升星，返回升星的数量和返还的物品
    upStarEmployee(x: { upStarUniqueId: number, costType: "employeeFrag" | "employee", costUniqueId: number[] }): { upCount: number, reward: Item[] }
    // 解雇员工，返回开除的返还物品
    dismissEmployee(x: { uniqueId: number }): Item[]
    // 批量解雇员工，返回开除的返还物品
    batchDismissEmployee(x: { quality: number[] }): Item[]
    // 设置预设队伍
    setTeam(x: { uniqueId: number[], teamKey: string }): void
    // 重置技能，返回重置的技能
    resetSkill(x: { uniqueId: number, lockIndex: number[] }): number[]
    // 重置技能结果保存
    resetSkillConfirm(): void
    // 重置属性，返回重置的属性
    resetProperty(x: { uniqueId: number }): { offset: number[], grow: number[] }
    // 重置技能结果保存
    resetPropertyConfirm(): {}
}

type CollectionMessage = {
    // 升级许愿牌
    upgradeCollection(x: { id: number }): void
}

type TreasureChestMessage = {
    // 获取宝箱分数奖励
    obtainChestPointReward(): Item[]
    // 打开宝箱
    openChest(x: { id: number }): Item[]
}

type SkinMessage = {
    // 设置全局皮肤
    setGlobalSkin(x: { id: number }): void,
    // 设置楼层皮肤
    setFloorSkin(x: { id: number, floor: number }): void,
}

type FormulaMessage = {
    // 做菜，如果有自动收菜，返回收菜的奖励，没有收菜返回null
    makeFood(x: { id: number }): void
    // 收菜，返回收菜的奖励
    gatherFood(x: { index: number }): void
    // 加速做菜
    accMakeFood(x: { index: number }): void
    // 加速并做菜，返回收菜的奖励
    accMakeFoodAndAddOrder(x: { id: number }): void
    // 升级做菜列表
    upgradeSlot(x: { isDiamond: number }): void
    // 一键做菜，月卡特权
    batchMakeFood(): void
    // 添加做菜队列
    setAutoMakeTask(x: { target: Item }): void
    // 收获做菜队列
    gatherAutoMakeTask(x: { index: number }): { reward: Item[], material: Item[] }
}