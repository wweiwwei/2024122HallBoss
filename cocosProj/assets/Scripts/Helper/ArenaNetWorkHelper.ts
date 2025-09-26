import GameDef from "../Config/GameDef";
import EmployeeManager from "../DataManager/EmployeeManager";
import GameDataManager from "../DataManager/GameDataManager";
import NetworkManager, { FriendData } from "../DataManager/NetworkManager";
import PlayerManager from "../DataManager/PlayerManager";
import DateTool from "../Utils/DateTool";
import BattleNetWorkHelper from "./BattleNetWorkHelper";
import ToastHelper from "./ToastHelper";

export default class ArenaNetWorkHelper {
	static isArenaEnable = !GameDef.SystemInclude.isIntelligent;

	/**
	 * 是否当前是否可挑战
	 *
	 */
	static isChallengeableTime() {
		// return true;
		const passTime = DateTool.getDayTime(
			GameDataManager.s_instance.getPerformTime()
		);
		return passTime > DateTool.OneHour * 5 && passTime < DateTool.OneHour * 23;
	}

	/**
	 * 获取玩家当前信息
	 *
	 */
	static ArenaInfo() {
		return new Promise<ArenaInfoResult>((resolve, reject) => {
			if (!this.isArenaEnable) {
				reject();
				return;
			}
			NetworkManager.post(
				"/ArenaInfo",
				{
					id: GameDataManager.s_instance.getUserId(),
				},
				(e) => {
					console.log("ArenaInfo");
					console.log(e);
					if (e.data.errCode === 0) {
						resolve(e.data);
					} else {
						// ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
						reject();
					}
				},
				() => {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
					reject();
				}
			);
		});
	}

	/**
	 * 购买竞技场的挑战次数，前端应该先判断剩余购买次数是否足够
	 * @param count 购买的次数
	 *
	 */
	static ArenaPurchase(count: number) {
		return new Promise<void>((resolve, reject) => {
			if (!this.isArenaEnable) {
				reject();
				return;
			}
			NetworkManager.post(
				"/ArenaPurchase",
				{
					id: GameDataManager.s_instance.getUserId(),
					count: count,
				},
				(e) => {
					console.log("ArenaPurchase");
					console.log(e);
					if (e.data.errCode === 0) {
						resolve();
					} else {
						ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_2);
						reject();
					}
				},
				() => {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_2);
					reject();
				}
			);
		});
	}

	/**
	 * 获取top100的玩家信息
	 *
	 */
	static ArenaTop100() {
		return new Promise<ArenaTop100Result>((resolve, reject) => {
			if (!this.isArenaEnable) {
				reject();
				return;
			}
			NetworkManager.post(
				"/ArenaTop100_v2",
				{
					id: GameDataManager.s_instance.getUserId(),
				},
				(e) => {
					console.log("ArenaTop100_v2");
					console.log(e);
					if (e.data.errCode === 0) {
						resolve(e.data);
					} else {
						ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
						reject();
					}
				},
				() => {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
					reject();
				}
			);
		});
	}

	/**
	 * 获取随机敌人
	 *
	 */
	static ArenaEnemy() {
		return new Promise<ArenaEnemyResult>((resolve, reject) => {
			if (!this.isArenaEnable) {
				reject();
				return;
			}
			NetworkManager.post(
				"/ArenaEnemy_v3",
				{
					id: GameDataManager.s_instance.getUserId(),
				},
				(e) => {
					console.log("ArenaEnemy_v3", e);
					if (e.data.errCode === 0) {
						resolve(e.data);
					} else {
						ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
						reject();
					}
				},
				() => {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
					reject();
				}
			);
		});
	}

	/**
	 * 刷新敌人获取
	 *
	 */
	static ArenaRefreshEnemy() {
		return new Promise<ArenaEnemyResult>((resolve, reject) => {
			if (!this.isArenaEnable) {
				reject();
				return;
			}
			NetworkManager.post(
				"/ArenaRefreshEnemy_v2",
				{
					id: GameDataManager.s_instance.getUserId(),
				},
				(e) => {
					console.log("ArenaRefreshEnemy", e);
					if (e.data.errCode === 0) {
						resolve(e.data);
					} else {
						ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
						reject();
					}
				},
				() => {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
					reject();
				}
			);
		});
	}

	/**
	 * 获取战斗历史记录
	 *
	 */
	static ArenaBattleHistory() {
		return new Promise<ArenaBattleHistoryResult>((resolve, reject) => {
			if (!this.isArenaEnable) {
				reject();
				return;
			}
			NetworkManager.post(
				"/ArenaBattleHistory",
				{
					id: GameDataManager.s_instance.getUserId(),
				},
				(e) => {
					console.log("ArenaBattleHistory");
					console.log(e);
					if (e.data.errCode === 0) {
						resolve(e.data);
					} else {
						ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
						reject();
					}
				},
				() => {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
					reject();
				}
			);
		});
	}

	/**
	 * 获取敌方防守阵容
	 * @param targetId 挑战的玩家Id
	 *
	 */
	static ArenaEnemyGuardInfo(targetId: number) {
		return new Promise<ArenaEnemyGuardInfoResult>((resolve, reject) => {
			if (!this.isArenaEnable) {
				reject();
				return;
			}
			NetworkManager.post(
				"/ArenaEnemyGuardInfo",
				{
					id: GameDataManager.s_instance.getUserId(),
					targetId: targetId,
				},
				(e) => {
					console.log("ArenaEnemyGuardInfo");
					console.log(e);
					if (e.data.errCode === 0) {
						resolve(e.data);
					} else {
						ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
						reject();
					}
				},
				() => {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
					reject();
				}
			);
		});
	}

	/**
	 * 发起一次挑战
	 * @param targetId 挑战的玩家Id
	 * @param guard 发起挑战的队伍
	 */
	static ArenaChallenge(targetId: number, guard: string) {
		return new Promise<ArenaChallengeResult>((resolve, reject) => {
			if (!this.isArenaEnable) {
				reject();
				return;
			}
			NetworkManager.post(
				"/ArenaChallenge",
				{
					id: GameDataManager.s_instance.getUserId(),
					targetId: targetId,
					guard: guard,
				},
				(e) => {
					console.log("ArenaChallenge");
					console.log(e);
					if (e.data.errCode === 0) {
						resolve(e.data);
					} else {
						ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
						reject();
					}
				},
				() => {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
					reject();
				}
			);
		});
	}

	/**
	 * 发起一次挑战
	 * @param targetId 挑战的玩家Id
	 * @param guard 发起挑战的队伍
	 */
	static ArenaRevenge(targetId: number, guard: string, historyId: string) {
		return new Promise<ArenaChallengeResult>((resolve, reject) => {
			if (!this.isArenaEnable) {
				reject();
				return;
			}
			NetworkManager.post(
				"/ArenaRevenge",
				{
					id: GameDataManager.s_instance.getUserId(),
					targetId: targetId,
					guard: guard,
					historyId: historyId,
				},
				(e) => {
					console.log("ArenaRevenge");
					console.log(e);
					if (e.data.errCode === 0) {
						resolve(e.data);
					} else {
						ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
						reject();
					}
				},
				() => {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
					reject();
				}
			);
		});
	}

	/**
	 * 更换防守队伍
	 * @param uids 防守阵容的员工uid列表
	 */
	static ArenaChangeGuard(uids: number[]) {
		return new Promise<void>((resolve, reject) => {
			if (!this.isArenaEnable) {
				reject();
				return;
			}
			NetworkManager.post(
				"/ArenaChangeGuard",
				{
					id: GameDataManager.s_instance.getUserId(),
					guard: BattleNetWorkHelper.GuardDataToString(
						uids.map((uid) =>
							EmployeeManager.s_instance
								.getEmployeeExpDataById(uid)
								.getBattleObject()
						)
					),
					uids: uids.join(","),
				},
				(e) => {
					console.log("ArenaChangeGuard");
					console.log(e);
					if (e.data.errCode === 0) {
						resolve();
					} else {
						if (ArenaErrorCode[e.data.errCode]) {
							ToastHelper.showTip(ArenaErrorCode[e.data.errCode]);
						} else {
							ToastHelper.showTip(
								MultilingualAllCode.GameDef.ErrorTips_Arena_1
							);
						}
						reject();
					}
				},
				() => {
					ToastHelper.showTip(MultilingualAllCode.GameDef.ErrorTips_Arena_1);
					reject();
				}
			);
		});
	}

	//判断是否达到竞技场解锁条件
	static checkIsUnLock() {
		return PlayerManager.s_instance.getLevel() >= GConfig.systemUnlock.arena;
	}
}
var ArenaErrorCode = {
	6001: "竞技场未初始化",
	6002: "非挑战时间",
	6003: "可购买次数不足",
	6004: "竞技场挑战次数不足",
	6005: "无法复仇",
} as const;

export class ArenaInfoResult {
	challengeTimes: number; // 剩余挑战次数
	remainPurchase: number; // 剩余购买次数
	rank: number; // 玩家排名
	point: number; // 玩家积分
	seasonTime: number; //赛季时间
	defendUids: number[]; //防守阵容的员工uid列表
}

export class ArenaTop100Result {
	data: AreanaPlayerInfo[];
}

export class ArenaEnemyResult {
	data: AreanaPlayerInfo[];
}

export type AreanaPlayerInfo = FriendData & {
	rank: number; // 玩家排名
	point: number; // 玩家积分
	defendNego: number; // 防守阵容的战力
};

export class ArenaBattleHistoryResult {
	data: ArenaBattleHistory[];
}

export type ArenaBattleHistory = FriendData & {
	side: ArenaBattleHistorySide; //玩家是哪一方
	pointChange: number; //积分变化
	revengeType: ArenaRevengeType; //复仇类型
	historyId: string; //历史记录的id
	isRevenge: boolean; //是否复仇
};

export enum ArenaBattleHistorySide {
	Attack = 0, //进攻方
	Defend = 1, //防守方
}

export enum ArenaRevengeType {
	None = 0, //无，一般作为攻方为这个,或者作为守方胜利
	Revengeable = 1, //可复仇，作为防守方输给敌方
	HasRevenged = 2, //已复仇， 已经复仇成功
	UnRevengeable = 3, //不可复仇，对方复仇成功，不可循环复仇
	HasRevengedFail = 4, //已复仇， 已经复仇失败
}

export class ArenaEnemyGuardInfoResult {
	data: string; //base64加密的敌方阵容
}

export class ArenaChallengeResult {
	seed: number;
	guard: string; //base64加密的敌方阵容
	pointChange: number;
}
