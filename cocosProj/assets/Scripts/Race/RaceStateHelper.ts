import GameDef from "../Config/GameDef";
import GameDataManager from "../DataManager/GameDataManager";
import PlayerManager from "../DataManager/PlayerManager";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import RaceData from "./Data/RaceData";
import RaceEventName from "./Event/RaceEventName";
import RaceNetworkHelper, { RaceConfigResult } from "./RaceNetworkHelper";

export default class RaceStateHelper {

    private static _instance: RaceStateHelper;

    public static get s_instance(): RaceStateHelper {
        if (!RaceStateHelper._instance) {
            RaceStateHelper._instance = new RaceStateHelper();
        }
        return RaceStateHelper._instance;
    }

    constructor() {

    }

    private config: RaceConfig;

    private infoInited = false;
    // private requesting = false;

    checkConfig(succ: Function) {
        RaceNetworkHelper.getRaceConfig().then(data => {
            this.config = new RaceConfig(data);
            this.infoInited = true;
            if (succ) succ();
        }, () => {
            this.infoInited = false;
        });
    }

    registerRace() {
        RaceNetworkHelper.RaceInit(RaceData.s_instance.getFirstInitData()).then(e => {
            PlayerManager.s_instance.subMoney(GameDef.RaceConfig.registerCost * (PlayerManager.s_instance.getLevel() + 1));
            this.config.isRegistered = true;
            Dispatcher.dispatchEvent(RaceEventName.RefRaceState);
        })
    }

    /**
     * 
     * 获取比赛开始了多长时间
     */
    getRacePassTime() {
        return GameDataManager.s_instance.getPerformTime() - this.config.beginTime;
    }

    getRemainTime() {
        const state = this.getRaceState();
        if (state === RaceState.CanRegister) {
            return this.config.registEndTime - GameDataManager.s_instance.getPerformTime();
        } else if (state === RaceState.WaitingForOpne) {
            return this.config.beginTime - GameDataManager.s_instance.getPerformTime();
        } else if (state === RaceState.InRace) {
            return this.config.endTime - GameDataManager.s_instance.getPerformTime();
        } else if (state === RaceState.WaitingForNextRegister) {
            return this.config.nextRegistBegin - GameDataManager.s_instance.getPerformTime();
        } else {
            return -1;
        }
    }

    isRegister() {
        return this.config.isRegistered;
    }

    getRaceState() {
        if (this.infoInited) {
            if (this.config.isStop) {
                return RaceState.Stop;
            }
            const now = GameDataManager.s_instance.getPerformTime();
            if (this.config.isRegistered) {
                if (now >= this.config.beginTime) {
                    if (now < this.config.endTime) {
                        return RaceState.InRace;
                    } else if (now > this.config.nextRegistBegin) {
                        this.infoInited = false;
                        this.checkConfig(null);
                        return RaceState.NotInit;
                    } else {
                        return RaceState.WaitingForNextRegister;
                    }
                } else if (now < this.config.beginTime) {
                    return RaceState.WaitingForOpne;
                }
            } else {
                if (now >= this.config.registEndTime) {
                    return RaceState.WaitingForNextRegister;
                } else {
                    return RaceState.CanRegister;
                }
            }
        } else {
            this.checkConfig(null);
            return RaceState.NotInit;
        }
    }

    WaitForRaceInited(succ: Function) {
        RaceStateHelper.s_instance.checkConfig(() => {
            if (RaceStateHelper.s_instance.getRaceState() === RaceState.InRace && this.isRegister() && !RaceData.s_instance.isInited()) {
                Promise.all([RaceNetworkHelper.LoadRaceData(), RaceNetworkHelper.RacePlaceInfo()]).then((e) => {
                    RaceData.s_instance.initData(e[0].saveData, e[1].info);
                    if (succ) succ();
                })
            } else {
                if (succ) succ();
            }
        });
    }

    getInRaceEmployeeSet() {
        if (this.getRaceState() !== RaceState.InRace || !this.isRegister()) {
            return new Set<number>();
        }
        const RaceEmployee = RaceData.s_instance.getManager("Employee");
        if (RaceEmployee) {
            return RaceEmployee.getLockedEmployeeSet();
        } else {
            return new Set<number>();
        }
    }

    getBeginTime() {
        return this.config.beginTime;
    }

}

class RaceConfig {
    public session: number;
    public registEndTime: number;
    public beginTime: number;
    public endTime: number;
    public nextRegistBegin: number;
    public isRegistered: boolean;
    public isStop: boolean;

    constructor(data: RaceConfigResult) {
        this.session = Number(data.config.session);
        this.registEndTime = Number(data.config.registEndTime);
        this.beginTime = Number(data.config.beginTime);
        this.endTime = Number(data.config.endTime);
        this.nextRegistBegin = Number(data.config.nextRegistBegin);
        this.isRegistered = data.isRegistered;
        this.isStop = data.stop;
    }
}

export enum RaceState {
    NotInit = 4,
    WaitingForNextRegister = 3,
    CanRegister = 0,
    WaitingForOpne = 1,
    InRace = 2,
    Stop = 5,
}