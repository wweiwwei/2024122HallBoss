import GameDataManager from "../DataManager/GameDataManager";
import NetworkManager from "../DataManager/NetworkManager";
import BattleObject from "./Battle/BattleObject";
import BattleNetWorkHelper from "./BattleNetWorkHelper";
import ToastHelper from "./ToastHelper";

export default class PeakArenaNetworkHelper {

    /**
    * 获取巅峰竞技场配置信息
    */
    static PeakArenaConfig() {
        return new Promise<PeakArenaConfigResult>((resolve, reject) => {
            NetworkManager.post("/PeakArena/Config", {
                id: GameDataManager.s_instance.getUserId(),
            }, (e) => {
                console.log("/PeakArena/Config", e);
                if (e.data.errCode === 0) {
                    resolve(e.data);
                } else {
                    reject();
                }
            }, () => {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
                reject();
            })
        })
    }

    /**
    * 获取赛区列表
    */
    static PeakArenaAreaList() {
        return new Promise<string[]>((resolve, reject) => {
            NetworkManager.post("/PeakArena/AreaList", {
                id: GameDataManager.s_instance.getUserId(),
            }, (e) => {
                console.log("/PeakArena/AreaList", e);
                if (e.data.errCode === 0) {
                    resolve(e.data.data);
                } else {
                    reject();
                }
            }, () => {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
                reject();
            })
        })
    }

    /**
    * 获取该赛区玩家列表信息
    * @param area 赛区
    */
    static PeakArenaPlayerList(area: string) {
        return new Promise<PeakArenaPlayerListResult>((resolve, reject) => {
            NetworkManager.post("/PeakArena/PlayerList", {
                id: GameDataManager.s_instance.getUserId(),
                area: area,
            }, (e) => {
                console.log("/PeakArena/PlayerList", e);
                if (e.data.errCode === 0) {
                    resolve(e.data);
                } else {
                    reject();
                }
            }, () => {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
                reject();
            })
        })
    }

    /**
    * 更换防守队伍
    * @param uids 防守阵容的员工uid列表
    */
    static PeakArenaChangeGuard(uids: number[]) {
        return new Promise<void>((resolve, reject) => {
            NetworkManager.post("/PeakArena/ChangeGuard", {
                id: GameDataManager.s_instance.getUserId(),
                uids: uids,
            }, (e) => {
                console.log("/PeakArena/ChangeGuard", e);
                if (e.data.errCode === 0) {
                    resolve(e.data);
                } else {
                    reject();
                }
            }, () => {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
                reject();
            })
        })
    }

    /**
    * 获取玩家当前的防守阵容列表
    */
    static PeakArenaGuardInfo() {
        return new Promise<number[]>((resolve, reject) => {
            NetworkManager.post("/PeakArena/GuardInfo", {
                id: GameDataManager.s_instance.getUserId(),
            }, (e) => {
                console.log("/PeakArena/GuardInfo", e);
                if (e.data.errCode === 0) {
                    resolve(e.data.data);
                } else {
                    reject();
                }
            }, () => {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
                reject();
            })
        })
    }

    /**
    * 获取其他玩家当前的防守阵容列表
    */
    static PeakArenaOtherPlayerGuardInfo(otherPlayerId: number) {
        return new Promise<BattleObject[]>((resolve, reject) => {
            NetworkManager.post("/PeakArena/OtherPlayerGuardInfo", {
                otherPlayerId: otherPlayerId,
            }, (e) => {
                console.log("/PeakArena/OtherPlayerGuardInfo", e);
                if (e.data.errCode === 0) {
                    resolve(BattleNetWorkHelper.GuardStringToDatas(e.data.data));
                } else {
                    reject();
                }
            }, () => {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
                reject();
            })
        })
    }

}

type PeakArenaConfigResult = {
    beginTime: number, //巅峰竞技场解锁时间，不到这个时间无法请求巅峰竞技场数据
    endTime: number, // 巅峰竞技场结束时间，这个时间之后无法请求巅峰竞技场数据
    session: number, // 巅峰竞技场的届数
    area: string, // 玩家所在赛区
    stage: number, // 当前的阶段，0代表已经发生0次战斗，以此类推，4为全部战斗结束
    battleBeginTime: number, // 下次战斗开始的时间
    guardLockTime: number, // 阵容锁定时间，锁定后不可修改阵容
    isRacing: boolean, // 玩家是否在竞技场或者是否已经战败
}

type PeakArenaPlayerListResult = {
    playerList: PeakAreanaPlayerInfo[],
    battleBeginTime: number, // 下次战斗开始的时间
    guardLockTime: number, // 阵容锁定时间，锁定后不可修改阵容
    stage: number, // 当前的阶段，0代表已经发生0次战斗，以此类推，4为全部战斗结束
    area: string, // 赛区
}

type PeakAreanaPlayerInfo = {
    playerId: number; //玩家id
    playerIcon: number; //玩家icon
    playerName: string; //玩家名
    nego: number; // 玩家战力
    win: number; // 获胜次数
    index: number; //玩家在小组中的序号
    group: number; //玩家的分组
}

