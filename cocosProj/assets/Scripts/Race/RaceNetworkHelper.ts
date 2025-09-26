import GameDef from "../Config/GameDef";
import EmployeeManager from "../DataManager/EmployeeManager";
import GameDataManager from "../DataManager/GameDataManager";
import NetworkManager, { FriendData } from "../DataManager/NetworkManager";
import PlayerManager from "../DataManager/PlayerManager";
import ToastHelper from "../Helper/ToastHelper";
import Global from "../Utils/Global";

export default class RaceNetworkHelper {

    static isRaceEnable = !GameDef.SystemInclude.isIntelligent;

    static getRaceConfig() {
        return new Promise<RaceConfigResult>((resolve, reject) => {
            NetworkManager.post("/RaceConfig_v2", {
                id: GameDataManager.s_instance.getUserId(),
            }, (e) => {
                console.log("RaceConfig_v2");
                console.log(e);
                if (e.data.errCode === 0) {
                    resolve(e.data);
                } else {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip1);
                    reject();
                }
            }, () => {
                ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip1);
                reject();
            })
        })
    }

    static getRaceLv() {
        let lv = PlayerManager.s_instance.getLevel();
        if (lv < 6) {
            lv = 6;
        } else if (lv > 9) {
            lv = 9;
        }
        return lv;
    }

    static RaceInit(saveData: string) {
        return new Promise<RaceDefaultResult>((resolve, reject) => {
            if (!this.isRaceEnable) {
                reject();
                return;
            }
            NetworkManager.post("/RaceInit", {
                id: GameDataManager.s_instance.getUserId(),
                saveData: saveData,
                level: this.getRaceLv().toString(),
                PlayerName: Global.s_instance.avatar.playerName,
                PlayerIcon: Global.s_instance.avatar.playerIcon.toString(),
                nego: EmployeeManager.s_instance.getTotalNego().toString(),
            }, (e) => {
                console.log("RaceInit");
                console.log(e);
                if (e.data.errCode === 0) {
                    resolve(e.data);
                } else if (e.data.errCode === 5002) {
                    ToastHelper.showTip("报名失败，不在嘉年华的报名时间");
                    reject();
                } else {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip2);
                    reject();
                }
            }, () => {
                ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip2);
                reject();
            })
        })
    }

    static RaceSave(saveData: string, point: string) {
        return new Promise<RaceDefaultResult>((resolve, reject) => {
            if (!this.isRaceEnable) {
                reject();
                return;
            }
            NetworkManager.post("/RaceSave", {
                id: GameDataManager.s_instance.getUserId(),
                saveData: saveData,
                point: point,
                PlayerName: Global.s_instance.avatar.playerName,
                PlayerIcon: Global.s_instance.avatar.playerIcon.toString(),
                nego: EmployeeManager.s_instance.getTotalNego().toString(),
            }, (e) => {
                // console.log("RaceSave");
                // console.log(e);
                if (e.data.errCode === 0) {
                    resolve(e.data);
                } else if (e.data.errCode === 5003) {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip3);
                    reject();
                } else {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip4);
                    reject();
                }
            }, () => {
                ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip4);
                reject();
            })
        })
    }

    static LoadRaceData() {
        return new Promise<RaceLoadDataResult>((resolve, reject) => {
            if (!this.isRaceEnable) {
                reject();
                return;
            }
            NetworkManager.post("/LoadRaceData", {
                id: GameDataManager.s_instance.getUserId(),
            }, (e) => {
                console.log("RaceLoadData");
                console.log(e);
                if (e.data.errCode === 0) {
                    resolve(e.data);
                } else if (e.data.errCode === 5003) {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip3);
                    reject();
                } else {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip5);
                    reject();
                }
            }, () => {
                ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip5);
                reject();
            })
        })

    }

    static RaceRank() {
        return new Promise<RaceRankResult>((resolve, reject) => {
            if (!this.isRaceEnable) {
                reject();
                return;
            }
            NetworkManager.post("/RaceRank_v2", {
                id: GameDataManager.s_instance.getUserId(),
            }, (e) => {
                console.log("RaceRank");
                console.log(e);
                if (e.data.errCode === 0) {
                    resolve(e.data);
                } else if (e.data.errCode === 5003) {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip3);
                    reject();
                } else {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip6);
                    reject();
                }
            }, () => {
                ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip6);
                reject();
            })
        })

    }

    static RacePlaceInfo() {
        return new Promise<RacePlaceInfoResult>((resolve, reject) => {
            if (!this.isRaceEnable) {
                reject();
                return;
            }
            NetworkManager.post("/RacePlaceInfo", {
                id: GameDataManager.s_instance.getUserId(),
            }, (e) => {
                console.log("RacePlaceData");
                console.log(e);
                if (e.data.errCode === 0) {
                    resolve(e.data);
                } else if (e.data.errCode === 5004) {
                    ToastHelper.showTip("资源矿在保护时间内，无法占领");
                    reject();
                } else if (e.data.errCode === 5003) {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip3);
                    reject();
                } else {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip7);
                    reject();
                }
            }, () => {
                ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip7);
                reject();
            })
        })
    }

    static RaceCaveList() {
        return new Promise<RaceCaveListResult>((resolve, reject) => {
            if (!this.isRaceEnable) {
                reject();
                return;
            }
            NetworkManager.post("/Race/CaveList_v2", {}, (e) => {
                console.log("RaceCaveList", e);
                if (e.data.errCode === 0) {
                    resolve(e.data);
                } else if (e.data.errCode === 5003) {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip3);
                    reject();
                } else {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip7);
                    reject();
                }
            }, () => {
                ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip7);
                reject();
            })
        })
    }

    static RaceCaveBattleReport(caveId: number, damage: number) {
        return new Promise<RaceCaveBattleReportResult>((resolve, reject) => {
            if (!this.isRaceEnable) {
                reject();
                return;
            }
            NetworkManager.post("/Race/CaveBattle", { caveId, damage }, (e) => {
                console.log("/Race/CaveBattle", e);
                if (e.data.errCode === 0) {
                    resolve(e.data);
                } else if (e.data.errCode === 5003) {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip3);
                    reject();
                } else {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip7);
                    reject();
                }
            }, () => {
                ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip7);
                reject();
            })
        })
    }

    static RaceCaveUpdatePicking(picking: number[]) {
        return new Promise<RaceDefaultResult>((resolve, reject) => {
            if (!this.isRaceEnable) {
                reject();
                return;
            }
            NetworkManager.post("/Race/CaveUpdatePicking", { picking }, (e) => {
                console.log("/Race/CaveUpdatePicking", e);
                if (e.data.errCode === 0) {
                    resolve(e.data);
                } else if (e.data.errCode === 5003) {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip3);
                    reject();
                } else {
                    ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip7);
                    reject();
                }
            }, () => {
                ToastHelper.showTip(MultilingualAllCode.Global.nettip.nettip7);
                reject();
            })
        })
    }

}

export class RaceConfigResult {
    public config: {
        session: string;
        registEndTime: string;
        beginTime: string;
        endTime: string;
        nextRegistBegin: string;
    }
    public isRegistered: boolean;
    public stop: boolean;
    public errCode: number;
}

export class RaceLoadDataResult {
    public saveData: string;
    public errCode: number;
}

export type RacePlayerRankData = FriendData & { point: number }

export type RaceRankResult = {
    data: RacePlayerRankData[];
    errCode: number;
}

export class RacePlaceInfoResult {
    public info: {
        players: string;
        level: string;
        mission: string;
    }
    public errCode: number;
}

export class RaceDefaultResult {
    public errCode: number;
}

export type RaceCaveListResult = {
    errCode: number;
    cave: {
        id: number,
        bossLife: number,
        pickingPlayerCount: number,
    }[],
    ranking: RacePlayerRankData[],
}

export type RaceCaveBattleReportResult = {
    errCode: number;
    point: number;
}