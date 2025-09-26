/**
 * 仓库枚举
 */
export enum ManorWareHouseEnum {
    NULL = 0,
    SEED = 1, // 种子
    SEEDLINGS = 2,// 幼苗
    FLOWERS = 3,// 成品花
    PETEGGS = 4,// 宠物蛋
    YOUNG = 5, // 幼崽
    MATUREPETS = 6,//成熟期宠物
    MANORPROPS = 7, // 庄园道具
    DECORATION = 8 // 装饰
}

/**
 * 当前的状态
 */
export enum ManorStateEnum {
    SEED = 0, // 种子 幼崽
    YOUNG = 1, // 幼小 
    GORWTH = 2, // 成长期
    GROWN = 3, // 成熟
}

export enum ManorVegetativeState {
    PEST = 1, // 害虫
    HYDROPENIA = 2,//缺水
    HYPOALIMENTATION = 3, // 营养不足
}

export enum ManorPlantType {
    PET = 2,//窝
    PLANT = 1,//土地
}