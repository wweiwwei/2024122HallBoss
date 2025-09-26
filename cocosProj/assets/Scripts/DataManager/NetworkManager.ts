import GameDef from "../Config/GameDef";
import { Item } from "../Entity/Item";
import Secure from "../Framework/Secure/Secure";
import { RoundSide } from "../Helper/Battle/BattleProcessor";
import { BattleObjectInfo } from "../Helper/BattleNetWorkHelper";
import ToastHelper from "../Helper/ToastHelper";
import VersionControl from "../HotUpdate/VersionControl";
import Global from "../Utils/Global";
import { EmailData } from "./EmailManager";
import GameDataManager from "./GameDataManager";
import SDKManager from "./SDKManager";

const serverMap = {
    "test": "https://test.handsome.fun/",
    "domestic": "https://helloboss.handsome.fun/",
    "mars": "https://slwggame.emaygames.cn/",
    "local": "http://192.168.31.129:9001/",
}

export default class NetworkManager {

    private static address: string = serverMap[GameDef.SystemInclude.serverCode]
    public static get addressServer() { return this.address };

    static setServer(key: string) {
        this.address = serverMap[key];
        GameDef.SystemInclude.serverCode = key
    }

    static async getServerTime() {
        // const response = await fetch(NetworkManager.address + "game/time" + `?${new Date().getTime()}`);
        // const data: number = await response.json();
        // const beforeRequest = Date.now();
        const data: number = await GHttp.requestAsync(
            NetworkManager.address + "game/time" + `?${Date.now()}`,
            {},
            { requestType: "GET" });
        const lastUpdateTime = GameDataManager.s_instance.getDateNow();
        const clientTime = GameDataManager.s_instance.getPerformTime();
        if (lastUpdateTime && clientTime) {
            // const afterRequest = Date.now();
            const interval = data - lastUpdateTime;
            const offset = clientTime - data;
            // console.log(`delay:${afterRequest - beforeRequest} offset:${offset} interval:${interval} scale:${offset / interval}`)
            if (interval > 0 && offset > 2000 && offset / interval > 1) {
                this.request("game/report", { tag: "gameTimeError", data: `offset:${offset} interval:${interval} scale:${offset / interval}` })
            }
        }
        GameDataManager.s_instance.setDateNow(data);
        return data;
    }

    static async getServerConfig() {
        const data = await GHttp.requestAsync(
            NetworkManager.address + "game/config" + `?${Date.now()}`,
            {},
            { requestType: "GET" });
        GameDef.serverConfig = data
        console.log("获取到了远程配置", GameDef.serverConfig)
        return data
    }

    /**
     * 登陆后才可以调用，向服务器请求数据，在添加新的请求类型时需要修改RequestType
     * @param path 请求路径
     * @param data 请求数据
     */
    static request<T extends keyof RequestType>(
        path: T,
        data: RequestType[T]["request"],
        option: {
            autoTip: boolean,
        } = {
                autoTip: true,
            }) {
        return new Promise<RequestType[T]["response"]>((resolve, reject) => {
            this.postEncode(path, data, (res: RequestType[T]["response"]) => {
                console.log(path, res);
                if (option.autoTip) {
                    if (res.errCode === 0) {
                        resolve(res);
                    } else {
                        ToastHelper.showTip(res.errMessage);
                        reject(res);
                    }
                } else {
                    resolve(res);
                }
            }, (res) => {
                ToastHelper.showTip(MultilingualAllCode.Global.toasttip.nettip2)
                reject(res);
            });
        });
    }

    private static postEncode(path: string, data: Object, func: Function, fail: Function) {
        console.log("postEncode:" + NetworkManager.address + path)
        try {
            let xhr = new XMLHttpRequest();
            xhr.onreadystatechange = function () {
                if (xhr.readyState == 4 && (xhr.status >= 200 && xhr.status < 400)) {
                    var response = xhr.responseText;
                    func(JSON.parse(Secure.Base64Decode(response)));
                    Global.s_instance.LastSuccessLink = GameDataManager.s_instance.getPerformTime();
                }
            };
            xhr.onerror = function () {
                fail();
            }
            if (cc.sys.isNative || cc.sys.platform == cc.sys.BYTEDANCE_GAME || cc.sys.platform == cc.sys.WECHAT_GAME) {
                xhr.setRequestHeader("Content-Type", "application/json; charset=utf-8");
            }
            xhr.open("POST", NetworkManager.address + path + `?${new Date().getTime()}`, true);
            let params: any = {
                userid: GameDataManager.s_instance.getDeviceId(),
                qkChannel: SDKManager.s_instance.qkChannel,
                qkUid: SDKManager.s_instance.qkUid,
                qkuserName: SDKManager.s_instance.qkuserName,
                currentVersion: GameDef.remoteVersion,
                lang: LangugeConfig.myLanguge,
                data
            }
            if (SDKManager.s_instance.getChannel()) {
                params.channel = SDKManager.s_instance.getChannel().channel;
            }
            if (VersionControl.s_instance.getGameResVersion()) {
                params.gameResVersion = GameDef.remoteVersion;
            }
            if (VersionControl.s_instance.getTableVersion()) {
                params.tableVersion = VersionControl.s_instance.getTableVersion();
            }
            if (GameDataManager.s_instance.getUserId()) {
                params.id = GameDataManager.s_instance.getUserId();
            }
            const encodeStr = Secure.Base64Encode(JSON.stringify(params));
            xhr.send(JSON.stringify({ enc: encodeStr }));
        } catch (error) {
            if (fail) fail();
        }
    }

    /**
     * @deprecated 逐步替代为NetworkManager.request
     */
    static post(path: string, data: Object, func?: Function, fail?: Function) {
        console.log("post:" + NetworkManager.address + path)
        if (path[0] == "/") path = path.slice(1)
        try {
            let xhr = new XMLHttpRequest();
            xhr.onreadystatechange = function () {
                if (xhr.readyState == 4 && (xhr.status >= 200 && xhr.status < 400)) {
                    var response = xhr.responseText;
                    let res = JSON.parse(response);
                    if (func) func(res);
                    Global.s_instance.LastSuccessLink = GameDataManager.s_instance.getPerformTime();
                }
            };
            xhr.onerror = function () {
                if (fail) fail();
            }
            if (cc.sys.isNative || cc.sys.platform == cc.sys.BYTEDANCE_GAME || cc.sys.platform == cc.sys.WECHAT_GAME) {
                xhr.setRequestHeader("Content-Type", "application/json; charset=utf-8");
            }
            xhr.open("POST", NetworkManager.address + path + `?${new Date().getTime()}`, true);
            let params: any = {
                userid: GameDataManager.s_instance.getDeviceId(),
                qkChannel: SDKManager.s_instance.qkChannel,
                qkUid: SDKManager.s_instance.qkUid,
                qkuserName: SDKManager.s_instance.qkuserName,
                currentVersion: GameDef.remoteVersion,
                lang: LangugeConfig.myLanguge,
                data
            }
            if (SDKManager.s_instance.getChannel()) {
                params.channel = SDKManager.s_instance.getChannel().channel;
            }
            if (VersionControl.s_instance.getGameResVersion()) {
                params.gameResVersion = GameDef.remoteVersion;
            }
            if (VersionControl.s_instance.getTableVersion()) {
                params.tableVersion = VersionControl.s_instance.getTableVersion();
            }
            if (GameDataManager.s_instance.getUserId()) {
                params.id = GameDataManager.s_instance.getUserId();
            }
            let str = JSON.stringify(params);
            xhr.send(str);
        } catch (error) {
            if (fail) fail();
        }
    }

    /**
     * 向服务器请求数据，在登录前调用的方法
     */
    static postWithoutDefaultParam(path: string, data: Object, func?: Function, fail?: Function) {
        console.log("postWithoutDefaultParam:" + NetworkManager.address + path + " " + data)
        try {
            let xhr = new XMLHttpRequest();
            xhr.onreadystatechange = function () {
                if (xhr.readyState == 4 && (xhr.status >= 200 && xhr.status < 400)) {
                    var response = xhr.responseText;
                    let res = JSON.parse(response);
                    if (func) func(res);
                }
            };
            xhr.onerror = function () {
                if (fail) fail();
            }
            if (cc.sys.isNative || cc.sys.platform == cc.sys.BYTEDANCE_GAME || cc.sys.platform == cc.sys.WECHAT_GAME) {
                xhr.setRequestHeader("Content-Type", "application/json; charset=utf-8");
            }
            xhr.open("POST", NetworkManager.address + path + `?${new Date().getTime()}`, true);
            let params: any = {
                data
            }
            let str = JSON.stringify(params);
            xhr.send(str);
        } catch (error) {
            if (fail) fail();
        }
    }

    static postWithoutDefaultParamPromise(path: string, data: Object,) {
        return new Promise<any>((resolve, reject) => {
            this.postWithoutDefaultParam(path, data, resolve, reject);
        });
    }

    // static getTime(succ?: Function, fail?: Function) {
    //     this.post("getTime", null, succ, fail);
    // }
}

export type BaseNetworkRes = { errCode: number, errMessage: string };

export type RequestType = GameRequest & LuckyRollingRequest & FriendsRequest & RaceRequest & ArenaRequest & TestServerRequest & PeakAreanRequest & BanquetRequest & RadarRequest;

//#region 游戏基础接口

export type MailRewardData = {
    coin: number
    diamond: number
    other: string
}

type GameRequest = {
    "game/checkLogin_v2": { request: {}, response: BaseNetworkRes }, // 检查登录
    "game/weather": {
        // 获取天气
        request: {},
        response: {
            /**当前天气，一个介于0-9999之间的整数*/
            currentWeather: number,
            /**下一次天气发生变化的时间戳*/
            nextChangeTime: number,
        } & BaseNetworkRes
    },
    "game/report": { request: { tag: string, data: string }, response: BaseNetworkRes },
    "game/setHeadFrame": { request: { headFrame: number }, response: BaseNetworkRes }, // 设置头像框
    "game/getEmailList": { request: {}, response: { list: EmailData[] } & BaseNetworkRes },
    "game/obtainEmailReward": { request: { emailId: number | string }, response: { reward: EmailData } & BaseNetworkRes },
    "game/obtainAllEmailReward": { request: {}, response: { reward: EmailData[] } & BaseNetworkRes },
    "game/obtainCdKeyReward": { request: { key: string }, response: { reward: MailRewardData } & BaseNetworkRes },
    "game/login": {
        request: {},
        response: {
            playerId: number,
            gameServerUrl: string,
            time: number,
            playerGroup: number,
            newUser: boolean,
            showQQ?: boolean,
            tip?: string,
        } & BaseNetworkRes
    },
    "game/userData": {
        request: {
            uuid: string,
        },
        response: {
            data: string,
        }
    },
    "track/ttocean": {
        request: any,
        response: any,
    }
    // todo 以下接口迁移

    // "game/setPlayerName": { request: {}, response: BaseNetworkRes },
    // "game/setPlayerIcon": { request: {}, response: BaseNetworkRes },
    // "game/getAnnouncement": { request: {}, response: BaseNetworkRes },
    // "game/towerRanking": { request: {}, response: BaseNetworkRes },
    // "game/versionInfo": { request: {}, response: BaseNetworkRes },
    // "game/packageInfo": { request: {}, response: BaseNetworkRes },
}

//#endregion 游戏基础接口

//#region 幸运转盘接口

type LuckyRollingRequest = {
    "luckyRolling/roll": { // 抽奖
        request: {
            /**上传幸运值*/ lucky: number,
        },
        response: {
            /**是否获得水晶*/ cristal: boolean
        } & BaseNetworkRes,
    },
    "luckyRolling/reportCrystal": { // 上报水晶获取
        request: {},
        response: BaseNetworkRes,
    },
    "luckyRolling/crystalHistory": { // 全服水晶历史记录
        request: {},
        response: { history: { playerName: string, time: number }[] } & BaseNetworkRes,
    },
    "luckyRolling/reportError": { // 上报异常
        request: {},
        response: BaseNetworkRes,
    },
}

//#endregion 幸运转盘接口

//#region 宴会接口

type BanquetRequest = {
    "banquet/ranking": { // 获取排名
        request: {},
        response: {
            playerRanking: number, // 自身排名
            topPlayer: { playerName: string, count: number }[] // top玩家
        } & BaseNetworkRes,
    },
    "banquet/report": { // 上报数量
        request: { count: number },
        response: BaseNetworkRes,
    },
    "banquet/teamBuy": { // 购买团购物品，返回是否成功
        request: { teamBuyId: number },
        response: { success: boolean } & BaseNetworkRes,
    },
    "banquet/teamHasBuy": { // 是否已经买了
        request: { teamBuyId: number },
        response: { hasBuy: boolean } & BaseNetworkRes,
    },
    "banquet/teamBuyCount": { // 获取团购购买数量
        request: { teamBuyId: number },
        response: { count: number, discount: number } & BaseNetworkRes,
    },
}

//#endregion 宴会接口

//#region 好友接口

export type FriendData = {
    playerIcon: number,
    playerName: string,
    playerId: number,
    battlePoint: number,
    level: number,
    lastOnLineTime: number,
    headFrame: number,
}

type FriendsRequest = {
    "friends/friendList": { // 获取好友列表
        request: {},
        response: { friends: FriendData[] } & BaseNetworkRes,
    },
    "friends/friendRecommend": { // 获取推荐好友列表
        request: {},
        response: { recommend: FriendData[] } & BaseNetworkRes,
    },
    "friends/friendApplicationList": { // 获取好友申请列表
        request: {},
        response: { application: FriendData[] } & BaseNetworkRes,
    }
    "friends/sendFriendApplication": { // 发送好友申请
        request: { friendId: number },
        response: BaseNetworkRes,
    },
    "friends/acceptFriendApplication": { // 同意好友申请
        request: { friendId: number },
        response: BaseNetworkRes,
    },
    "friends/acceptAllFriendApplication": { // 同意所有好友申请
        request: {},
        response: BaseNetworkRes,
    },
    "friends/rejectFriendApplication": { // 拒绝好友申请
        request: { friendId: number },
        response: BaseNetworkRes,
    },
    "friends/rejectAllFriendApplication": { // 拒绝所有好友申请
        request: {},
        response: BaseNetworkRes,
    },
    "friends/searchPlayer": { // 搜索玩家
        request: { query: string },
        response: { friends: FriendData[] } & BaseNetworkRes,
    },
    "friends/deleteFriend": { // 删除好友
        request: { friendId: number },
        response: BaseNetworkRes,
    },
    "friends/getBlackList": { // 获取黑名单
        request: {},
        response: { friends: FriendData[] } & BaseNetworkRes,
    },
    "friends/addBlackList": { // 添加到黑名单，如果原来是好友，会同时移除好友，解除黑名单需要重新申请，另外会同时删除该用户的好友申请
        request: { friendId: number },
        response: BaseNetworkRes,
    },
    "friends/deleteBlackList": { // 删除黑名单
        request: { friendId: number },
        response: BaseNetworkRes,
    },
    "friends/getFriendTeam": { // 获取好友的阵容
        request: { friendId: number },
        response: { team: BattleObjectInfo[] } & BaseNetworkRes,
    },
}

//#endregion 好友接口

//#region 竞速接口
export type playerstate = "inTeam" | "hasInvite" | "inOtherTeam" | "canInvite" | "levelNotMatch" | "blackList"
export type RaceTeamFriendData = FriendData & { state: playerstate }
export type RaceInvite = { invitations: (FriendData & { teamId: number })[] } & BaseNetworkRes
type RaceRequest = {
    "race/team/quitTeam": { request: {}, response: BaseNetworkRes }, // 离开队伍
    "race/team/setLeader": { request: { targetId: number }, response: BaseNetworkRes }, // 转让队长
    "race/team/kickPlayer": {
        request: {
            /**踢掉的玩家id*/ targetId: number,
            /**是否永久踢掉(无法再进入队伍)*/ addBlackList: boolean
        },
        response: BaseNetworkRes
    }, // 踢出队伍
    "race/team/teamInfo": {
        request: {},
        response: { team: FriendData[], leaderId: number } & BaseNetworkRes,
    }, // 队伍信息
    "race/team/inviteFriend": { request: { friendId: number }, response: BaseNetworkRes }, // 邀请好友
    "race/team/invitationList": {
        request: {},
        response: RaceInvite,
    }, // 获取竞速邀请列表
    "race/team/acceptInvitation": { request: { friendId: number, teamId: number }, response: BaseNetworkRes }, // 同意邀请
    "race/team/refuseInvitation": { request: { friendId: number, teamId: number }, response: BaseNetworkRes }, // 拒绝邀请
    "race/team/refuseAllInvitation": { request: {}, response: BaseNetworkRes }, // 拒绝所有邀请，待定
    "race/team/friendList": {
        request: {},
        response: { friends: RaceTeamFriendData[] } & BaseNetworkRes
    }, // 获取竞速好友列表

    // todo 以下接口迁移
    "race/game/initData": {
        request: { level: number, saveData: string },
        response: BaseNetworkRes
    }, // 竞速报名
    "race/game/saveData": {
        request: { point: number, saveData: string },
        response: BaseNetworkRes
    }, // 竞速保存
    "race/game/loadData": {
        request: {}, response: { saveData: string } & BaseNetworkRes
    }, // 竞速加载数据
    "race/game/rankList": {
        request: {},
        response: {
            data: (FriendData & { point: number })[]
        } & BaseNetworkRes
    }, // 竞速名次
    "race/game/placeInfo": {
        request: {},
        response: {
            info: { players: string, level: string, mission: string }
        } & BaseNetworkRes
    }, // 竞速场次信息
    "race/game/caveList": {
        request: {},
        response: {
            cave: { id: number, bossLife: number, pickingPlayerCount: number }[],
            ranking: (FriendData & { point: number })[],
        } & BaseNetworkRes
    }, // 竞速资源矿信息
    "race/game/caveBattle": {
        request: { caveId: number, damage: number },
        response: { point: number } & BaseNetworkRes,
    }, // 竞速资源矿战斗
    "race/game/caveUpdatePicking": {
        request: { picking: number[] },
        response: BaseNetworkRes,
    } // 竞速资源矿采集更新
}

//#endregion 竞速接口

//#region 竞技场接口

type ArenaRequest = {
    // todo 接口迁移
}

//#endregion 竞技场接口

//#region 测试服接口

type TestServerRequest = {
    "testServer/charge": {
        request: { itemId: number },
        response: BaseNetworkRes,
    }
}

//#endregion 测试服接口


//#region 巅峰竞技场接口


export enum PeakArenaGroup {
    NewStar = 1, // 新星赛
    Peak = 2, // 巅峰赛
}
export type PeakArenaTrialRespInfo = {
    stage: number,  // 已经进行的对战次数，0代表已经发生0次战斗，以此类推
    nextBattleBeginTime: number, // 下一场战斗开始的时间
    playerInfo: PeakArenaTrialPlayerInfo, // 玩家自身的信息
    opponentInfo: PeakArenaTrialPlayerInfo, // 当前对手的信息
    // 处理方式，使用BattleNetWorkHelper.infoObjectToData转换为BattleObject
    playerTeam: BattleObjectInfo[], // 玩家自己的队伍
    opponentTeam: BattleObjectInfo[], // 对手的队伍
    side: RoundSide, // 玩家是进攻方还是防守方，进攻方为先手
    seed: number, // 战斗随机种子，战斗回放方式BattleHelper.s_instance.replayBattle
} & BaseNetworkRes;

export type PeakArenaTrialPlayerInfo = FriendData & {
    point: number // 分数
    rank: number // 排名
}

// 存在一种特殊情况，玩家不战而胜，这种情况下playerId字段为-1
export type PeakArenaTrialHistoryItem = FriendData & {
    isWin: boolean, // 玩家是否胜利
    pointChange: number, // 分数变化
};
export type PeakArenaTrialHistory = { history: PeakArenaTrialHistoryItem[] } & BaseNetworkRes;
export type PeakArenaTrialRank = {
    top: PeakArenaTrialPlayerInfo[], // top16的排名信息
    player: PeakArenaTrialPlayerInfo // 玩家自己的排名信息
} & BaseNetworkRes;

// 巅峰竞技场有五种状态，暂不开放，等待报名阶段，报名阶段，预选赛阶段，决赛阶段，不同状态接口的可用情况不同
type PeakAreanRequest = {
    "peakarena/state": {
        // 获取比赛状态，可用阶段：任何时候
        request: {},
        response: PeakArenaConfigResult & BaseNetworkRes,
    },
    "peakarena/register": { // 报名参赛，可用阶段：报名阶段
        request: {
            uids: number[], // 队伍的uid
        },
        response: BaseNetworkRes,
    },
    "peakarena/trialInfo": {
        // 预选赛信息，可用阶段：预选赛 且 inRace
        request: {},
        response: PeakArenaTrialRespInfo,
    },
    "peakarena/trialRanking": {
        // 预选赛排名信息，可用阶段：预选赛 且 inRace
        request: {},
        response: PeakArenaTrialRank,
    },
    "peakarena/trialHistory": {
        // 预选赛战斗历史记录，可用阶段：预选赛 且 inRace
        request: {},
        response: PeakArenaTrialHistory,
    }
    "peakarena/finalsInfo": {
        // 决赛信息，可用阶段：决赛阶段
        request: {},
        response: { result: PeakArenaPlayerListResult } & BaseNetworkRes,
    },
    "peakarena/finalsPlayerGuardInfo": {
        // 决赛玩家自身的队伍信息，获取该信息用于编辑阵容，可用阶段：决赛阶段 且 inRace
        request: {},
        response: { uids: number[] } & BaseNetworkRes,
    },
    "peakarena/finalsChangeGuard": {
        // 决赛修改阵容，可用阶段：决赛阶段 且 inRace 且 在ajustTeamTime区间
        request: { uids: number[] },
        response: BaseNetworkRes,
    },
    "peakarena/finalsBet": {
        // 决赛下注，可用阶段：决赛阶段 且 在betTime区间
        request: { betId: number }, // 下注玩家id
        response: BaseNetworkRes,
    },
    "peakarena/finalsBattleReport": {
        // 决赛战报，可用阶段：决赛阶段
        request: {
            playerId: number, // 想查看战报的玩家id，一般显示的就是胜利的玩家
            stage: number, // 第几轮战斗的战报，16进8为第1轮，决赛为第4轮
            subStage: number, // 子阶段，可用阶段为1-5
        },
        response: { // 回放方式BattleHelper.s_instance.replayBattle
            attack: BattleObjectInfo[],
            defend: BattleObjectInfo[],
            seed: number,
        } & BaseNetworkRes,
    },
    "peakarena/finalsOtherPlayerGuardInfo": {
        // 决赛玩家队伍信息，可用阶段：决赛阶段
        request: { otherPlayerId: number },
        response: {
            // 处理方式，使用BattleNetWorkHelper.infoObjectToData转换为BattleObject
            otherPlayerGuardInfo: BattleObjectInfo[]
        } & BaseNetworkRes,
    },
}
export type PeakArenaConfigResult = PeakArenaStopInfo | PeakArenaWaitInfo | PeakArenaRegisterInfo | PeakArenaTrialInfo | PeakArenaFinalsInfo

type PeakArenaStopInfo = { state: "stop" } // 功能暂不开放

type PeakArenaWaitInfo = {
    state: "wait", // 比赛阶段，等待报名
    endTime: number, // 报名开始的时间，下一阶段为报名
}

type PeakArenaRegisterInfo = {
    state: "register", // 比赛阶段，报名阶段
    endTime: number, // 该阶段结束的时间，下一阶段为选拔赛
    hasRegistered: boolean, // 是否已报名，未报名
    group: PeakArenaGroup, // 玩家竞赛分组，玩家报名后才会有的字段
}

type PeakArenaTrialInfo = {
    state: "trial", // 比赛阶段，选拔赛
    endTime: number, // 该阶段结束时间，下一阶段为决赛
    stage: number, // 已经进行的对战次数，0代表已经发生0次战斗，以此类推，30为全部战斗结束
    nextBattleBeginTime: number, // 下次战斗开始的时间，当stage等于30的时候该值没有意义
    inRace: boolean, // 玩家是否参加了选拔赛
    group: PeakArenaGroup,  // 玩家竞赛分组，只有玩家参赛了才有该值
}

export type PeakArenaFinalsInfo = {
    state: "finals", // 比赛阶段，决赛
    endTime: number, // 该阶段结束时间，下一阶段为等待报名
    stage: number, // 当前的阶段，0代表已经发生0次战斗，以此类推，4为全部战斗结束
    subStage: number, // 当前阶段的5局3胜子阶段，0代表已经发生0次战斗，5代表战斗全部结束
    betTime: [number, number], // 下注起止时间，这段时间可以下注
    adjustTeamTime: [number, number], // 阵容调整起止时间，这段时间内可以调整阵容
    nextBattleBeginTime: number, // 下次战斗开始的时间，当stage等于4的时候该值没有意义
    inRace: boolean, // 玩家是否在决赛，如果已经战败或者所有战斗都结束了该值也会是false
    betHistory: { id: number, stage: number }[], // 玩家下注历史
    group: PeakArenaGroup, // 玩家竞赛分组，无论玩家是否报名都会有，代表玩家当前能看到的分组
}

export type PeakArenaPlayerListResult = PeakAreanaPlayerInfo[];


/** 决赛玩家信息 */
export type PeakAreanaPlayerInfo = FriendData & {
    win: number; // 获胜次数
    /**  每一决赛阶段的获胜次数，用二进制的位来存储是否获胜
    * 例如14的二进制1110代表玩家第一场失败，第二三四场战胜
    * 可以通过BitTool.to1IndexList来获取战胜的场次，例如1110会被转换成[1,2,3]代表玩家在第2，3，4场胜利
    */
    subWin: number[];
    index: number; //玩家在小组中的序号
    group: number; //玩家的分组
}
//#endregion 巅峰竞技场接口


//#region 雷达接口

type RadarRequest = {
    "radar/info": {
        // 获取玩家雷达信息
        request: {},
        response: RadarPlayerInfo & BaseNetworkRes,
    },
    "radar/map": {
        // 获取玩家的雷达地图
        request: { playerId: number },
        response: RadarMapInfo & BaseNetworkRes,
    },
    "radar/mapList": {
        // 探查周围地图
        request: {},
        response: {
            /** 周围资源点 */
            mapList: RadarMapInfo[],
            /** 敌人资源点 */
            enemyList: RadarMapInfo[],
        } & BaseNetworkRes,
    },
    "radar/refreshMapList": {
        // 刷新周围地图
        request: {},
        response: BaseNetworkRes,
    },
    "radar/refreshResource": {
        // 刷新资源点
        request: {},
        response: BaseNetworkRes,
    },
    "radar/sendQueue": {
        // 派出队伍占领资源
        request: {
            /** 资源点id */
            resourceId: string,
            /** 英雄队伍 */
            hero: { uniqueId: number, id: number }[],
            /** 谈判力 */
            bp: number,
        },
        response: { queueId: string } & BaseNetworkRes,
    },
    "radar/appendQueue": {
        // 追加队伍的人数
        request: {
            queueId: string,
            /** 英雄队伍 */
            hero: { uniqueId: number, id: number }[],
            /** 最终谈判力 */
            bp: number,
        },
        response: BaseNetworkRes,
    }
    "radar/recallQueue": {
        // 召回占领队伍
        request: { queueId: string },
        response: {} & BaseNetworkRes,
    },
    "radar/attackBoss": {
        // 攻击boss
        request: { playerId: number, damage: number },
        response: {} & BaseNetworkRes,
    },
    "radar/callFriend": {
        // 邀请好友一起打boss
        request: {},
        response: {} & BaseNetworkRes,
    },
    "radar/getResourceReward": {
        // 获取资源点奖励
        request: {},
        response: { reward: Item[] } & BaseNetworkRes,
    },
    "radar/history": {
        // 日志
        request: {},
        response: {
            history:
            ({
                /** 玩家id */
                playerId: number,
                /** 资源玩家id */
                resourcePlayerId: number,
                /** 资源玩家名字 */
                resourcePlayerName: number,
                /** 资源点的表id */
                resourceTblId: number
                /** 完成时间 */
                stamp: number
            } & FriendData)[],
        } & BaseNetworkRes
    },
    "radar/invitationList": {
        // 邀请列表
        request: {},
        response: {
            invitationList: FriendData[],
        } & BaseNetworkRes
    },
    "radar/acceptInvitation": {
        // 接受邀请
        request: { playerId: number },
        response: {} & BaseNetworkRes
    },
    "radar/refuseInvitation": {
        // 拒绝邀请
        request: { playerId: number },
        response: {} & BaseNetworkRes
    },
    "radar/bossList": {
        // boss列表
        request: { playerId: number },
        response: { boss: RadarBossInfo[] } & BaseNetworkRes
    },
    "radar/generateBoss": {
        // 怪打完了，请求服务端生成boss
        request: {},
        response: {} & BaseNetworkRes
    }
}

export type RadarPlayerInfo = {
    power: number,
    queue: RadarQueueInfo[],
}

export type RadarQueueInfo = {
    /** 玩家id */
    playerId: number,
    /** 队列id */
    queueId: string,
    /** 前往的资源点 */
    resourceId: string,
    /** 资源点玩家id */
    resourcePlayerId: number,
    /** 资源点表id */
    resourceTblId: number,
    /** 英雄 */
    hero: { uniqueId: number, id: number }[],
    /** 出发时间 */
    beginStamp: number,
    /** 预计到达时间 */
    reachStamp: number,
    /** 战斗力/谈判力 */
    bp: number,
    /** 该队伍是否获胜 */
    win: boolean
} & FriendData

export type RadarBossInfo = {
    playerId: number,
    /** boss的位置 */
    pos: number,
    /** boss的id */
    id: number,
    /** boss的剩余生命值 */
    life: number,
    /** 排行榜 */
    rank: { id: number, damage: number }[],
    /** boss是否已经被激活 */
    active: boolean,
}


export type RadarMapInfo = {
    /** 玩家id */
    playerId: number,
    /** 资源信息 */
    resource: RadarResourceInfo[],
    /** boss信息 */
    boss: RadarBossInfo,
} & FriendData

export type RadarResourceInfo = {
    /** 资源点刷出的唯一标识id */
    resourceId: string,
    /** 资源点的位置 */
    pos: number,
    /** 资源点的表id */
    id: number,
    /** 采集这片资源点需要多长时间（毫秒） */
    timeRequire: number,
    /** 目前已派往该资源点的队伍信息 */
    queueInfo: RadarQueueInfo[]
}
//#endregion 雷达接口
