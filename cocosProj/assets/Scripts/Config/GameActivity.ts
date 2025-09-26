import GameDataManager from "../DataManager/GameDataManager";
import DateTool, { GameDate } from "../Utils/DateTool";

export default class GameActivity {

    static get ExchangeTaskConfig() {
        if (GameDataManager.s_instance.getDateNow() > 1677340800000) {
            return {
                1: {//兑换商店
                    get ActiveName() {
                        const date = new GameDate()
                        return `${date.getFullYear()}_${date.getMonth() + 1}_M11`
                    }, //改名会重置活动
                    get StartTime() {
                        const date = new GameDate()
                        return date.thisMonthTimeByDay(9)
                    },//起始时间
                    get TaskEndTime() {
                        const date = new GameDate()
                        return date.thisMonthTimeByDay(12) - 1
                    },//任务有效期时间
                    get EndTime() {
                        const date = new GameDate()
                        return date.thisMonthTimeByDay(13) - 1
                    },//结束时间
                    commonItemId: 30091,//普通道具奖励ID
                },
                2: {//兑换商店
                    get ActiveName() {
                        const date = new GameDate()
                        return `${date.getFullYear()}_${date.getMonth() + 1}_M22`
                    }, //改名会重置活动
                    get StartTime() {
                        const date = new GameDate()
                        return date.thisMonthTimeByDay(25)
                    },//起始时间
                    get TaskEndTime() {
                        const date = new GameDate()
                        return date.thisMonthTimeByDay(28) - 1
                    },//任务有效期时间
                    get EndTime() {
                        const date = new GameDate()
                        return date.thisMonthTimeByDay(29) - 1
                    },//结束时间
                    commonItemId: 30102,//普通道具奖励ID
                },
            }
        } else {
            return {
                1: {//兑换商店
                    ActiveName: '兑换活动M3',//改名会重置活动
                    StartTime: 1675785600000,//起始时间
                    TaskEndTime: 1678352760000,//任务有效期时间
                    EndTime: 1676044799000,//结束时间
                    commonItemId: 30091,//普通道具奖励ID
                },
                2: {//兑换商店
                    ActiveName: '兑换活动2M3',//改名会重置活动
                    StartTime: 1676649600000,//起始时间
                    TaskEndTime: 1678352760000,//任务有效期时间
                    EndTime: 1676908799000,//结束时间
                    commonItemId: 30102,//普通道具奖励ID
                },
            }
        }
    };

    static get CatVendorTaskConfig() {
        // return {//兑换商店
        //     ActiveName: '贩卖机7',//改名会重置活动
        //     StartTime: 1684598400000,//起始时间
        //     TaskEndTime: 1684771199000,//任务有效期时间
        //     EndTime: 1684857599000,//结束时间
        //     commonItemId: 30109,//普通道具奖励ID
        // }
        return {
            1: {//兑换商店
                get ActiveName() {
                    const date = new GameDate()
                    return `${date.getFullYear()}_${date.getMonth() + 1}_M11`
                }, //改名会重置活动
                get StartTime() {
                    const date = new GameDate()
                    return date.thisMonthTimeByDay(17)
                },//起始时间
                get TaskEndTime() {
                    const date = new GameDate()
                    return date.thisMonthTimeByDay(20) - 1
                },//任务有效期时间
                get EndTime() {
                    const date = new GameDate()
                    return date.thisMonthTimeByDay(21) - 1
                },//结束时间
                commonItemId: 30109,//普通道具奖励ID
            }
        }
    };

    //雷达
    static get radarTaskConfig() {
        return {
            1: {//兑换商店
                get ActiveName() {
                    const date = new GameDate()
                    return `${date.getFullYear()}_${date.getMonth() + 1}_M11`
                }, //改名会重置活动
                get StartTime() {
                    const date = new GameDate()
                    return date.thisMonthTimeByDay(13)
                },//起始时间
                get TaskEndTime() {
                    const date = new GameDate()
                    return date.thisMonthTimeByDay(16) - 1
                },//任务有效期时间
                get EndTime() {
                    const date = new GameDate()
                    return date.thisMonthTimeByDay(17) - 1
                },//结束时间
                // commonItemId: 30091,//普通道具奖励ID
            }
        }
    }
    //全民竞技
    static get athleticsTaskConfig() {
        return {
            1: {//兑换商店
                get ActiveName() {
                    const date = new GameDate()
                    return `${date.getFullYear()}_${date.getMonth() + 1}_M11`
                }, //改名会重置活动
                get StartTime() {
                    const date = new GameDate()
                    return date.thisMonthTimeByDay(5)
                },//起始时间
                get TaskEndTime() {
                    const date = new GameDate()
                    return date.thisMonthTimeByDay(8) - 1
                },//任务有效期时间
                get EndTime() {
                    const date = new GameDate()
                    return date.thisMonthTimeByDay(9) - 1
                },//结束时间
                // commonItemId: 30091,//普通道具奖励ID
            }
        }
    }
    //全民制作人
    static get maskTaskConfig() {
        return {
            1: {//兑换商店
                get ActiveName() {
                    const date = new GameDate()
                    return `${date.getFullYear()}_${date.getMonth() + 1}_M11`
                }, //改名会重置活动
                get StartTime() {
                    const date = new GameDate()
                    return date.thisMonthTimeByDay(21)
                },//起始时间
                get TaskEndTime() {
                    const date = new GameDate()
                    return date.thisMonthTimeByDay(24) - 1
                },//任务有效期时间
                get EndTime() {
                    const date = new GameDate()
                    return date.thisMonthTimeByDay(25) - 1
                },//结束时间
                // commonItemId: 30091,//普通道具奖励ID
            }
        }
    }

    //限时促销,id对应charge表的id,注意，月份是0开始
    static PromotionRecharge = [
        { id: 2105, startTime: (new Date(2022, 5, 17, 0, 0, 0)).getTime(), endTime: (new Date(2022, 5, 24, 0, 0, 0)).getTime() },
        { id: 2106, startTime: (new Date(2022, 5, 24, 0, 0, 0)).getTime(), endTime: (new Date(2022, 5, 31, 0, 0, 0)).getTime() },
    ];
    //周末促销,id对应charge表的id
    static PromotionRechargeWeekDay = [
        { id: 2238 },
        { id: 2239 },
        { id: 2240 },
        { id: 2241 },
        { id: 2242 },
        { id: 2243 },
    ];

    static BanquetConfig = {
        ActiveName: '宴会活动4',//改名会重置活动
        openDayTime: 29,//每月几号
        taskEndLoogDay: 3,//活动天数
        endLoogDay: 4,//活动过期天数

        commonItemId: 30834,//普通道具奖励ID
        commonItemScore: 2,//消耗获得积分
        commonItemDailyMax: 5000,//普通道具一天最多消耗多少个
        rareItemId: 30835,//珍贵道具ID
        rareItemScore: 10,//消耗获得积分
        integrationId: 30836,//积分道具ID
    };

    // //宴会没用到
    // static newBanquetConfig() {
    //     return {
    //         1: {//兑换商店
    //             get ActiveName() {
    //                 const date = new GameDate()
    //                 return `${date.getFullYear()}_${date.getMonth() + 1}_M111`
    //             }, //改名会重置活动
    //             StartTime() {
    //                 const date = new GameDate()
    //                 return date.thisMonthTimeByDay(29)
    //             },//起始时间
    //             TaskEndTime() {
    //                 const date = new GameDate()
    //                 return date.thisMonthTimeByDay(2) - 1
    //             },//任务有效期时间
    //             EndTime() {
    //                 const date = new GameDate()
    //                 return date.thisMonthTimeByDay(3) - 1
    //             },//结束时间
    //             commonItemId: 30091,//普通道具奖励ID
    //             commonItemScore: 2,//消耗获得积分
    //             commonItemDailyMax: 2100,//普通道具一天最多消耗多少个
    //             rareItemId: 30823,//珍贵道具ID
    //             rareItemScore: 10,//消耗获得积分
    //             integrationId: 30824//积分道具ID
    //         }
    //     }
    // }


    //拼图活动
    static get newYearTaskConfig() {
        return {
            1: {//兑换商店
                get ActiveName() {
                    const date = new GameDate()
                    return `${date.getFullYear()}_${date.getMonth() + 1}_M11`
                }, //改名会重置活动
                get StartTime() {
                    const date = new GameDate()
                    return date.thisMonthTimeByDay(1)
                },//起始时间
                get TaskEndTime() {
                    const date = new GameDate()
                    return date.thisMonthTimeByDay(4) - 1
                },//任务有效期时间
                get EndTime() {
                    const date = new GameDate()
                    return date.thisMonthTimeByDay(5) - 1
                },//结束时间
                // commonItemId: 30091,//普通道具奖励ID
            }
        }
    }

    // 400抽活动奖励
    static recruitActivityReward = [
        { id: 1, Reward: [30958, 20], Count: 50 },
        { id: 2, Reward: [30958, 20], Count: 100 },
        { id: 3, Reward: [30958, 20], Count: 150 },
        { id: 4, Reward: [30958, 20], Count: 200 },
        { id: 5, Reward: [30958, 20], Count: 300 },
        { id: 6, Reward: [30958, 20], Count: 400 },
    ]
}