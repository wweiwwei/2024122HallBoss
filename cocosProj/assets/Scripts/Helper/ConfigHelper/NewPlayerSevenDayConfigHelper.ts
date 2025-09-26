import GameDataManager from "../../DataManager/GameDataManager";
import { NewPlayerSevenDayConfigTbl } from "../../tblDataManager/NewPlayerSevenDayConfigTbl";
import { NewPlayerSevenDayMissionTbl } from "../../tblDataManager/NewPlayerSevenDayMissionTbl";
import { NewPlayerSevenDayRewardTbl } from "../../tblDataManager/NewPlayerSevenDayRewardTbl";
import ArrayTool from "../../Utils/ArrayTool";

export default class NewPlayerSevenDayConfigHelper {

    private static _instance: NewPlayerSevenDayConfigHelper;

    public static get s_instance(): NewPlayerSevenDayConfigHelper {
        if (!NewPlayerSevenDayConfigHelper._instance) {
            NewPlayerSevenDayConfigHelper._instance = new NewPlayerSevenDayConfigHelper();
        }
        return NewPlayerSevenDayConfigHelper._instance;
    }

    private _missionTblByCodeAndDay: { [activityCode: number]: { [day: number]: NewPlayerSevenDayMissionTbl[] } } = {};
    private _packageMissionMapByCode: { [activityCode: number]: { [packageId: number]: number[] } } = {};
    private _missionTblByCode: { [activityCode: number]: NewPlayerSevenDayMissionTbl[] } = {};
    private _rewardTblByCode: { [activityCode: number]: NewPlayerSevenDayRewardTbl[] } = {};
    private _configTblByCode: { [activityCode: number]: NewPlayerSevenDayConfigTbl } = {};
    private _newPlayerConfigTbl: NewPlayerSevenDayConfigTbl;
    private _configTbls: NewPlayerSevenDayConfigTbl[] = [];

    constructor() {
        const missionTbls: NewPlayerSevenDayMissionTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewPlayerSevenDayMissionTbl());
        missionTbls.forEach(tbl => {
            // 按天数分任务
            const code = tbl.activityCode;
            const day = tbl.day;
            if (!this._missionTblByCodeAndDay[code]) {
                this._missionTblByCodeAndDay[code] = {};
            }
            if (!this._missionTblByCodeAndDay[code][day]) {
                this._missionTblByCodeAndDay[code][day] = [];
            }
            this._missionTblByCodeAndDay[code][day].push(tbl);
            // 所有礼包任务的查询结构
            if (tbl.packageId > 0) {
                if (!this._packageMissionMapByCode[code]) {
                    this._packageMissionMapByCode[code] = {};
                }
                if (!this._packageMissionMapByCode[code][tbl.packageId]) {
                    this._packageMissionMapByCode[code][tbl.packageId] = [];
                }
                this._packageMissionMapByCode[code][tbl.packageId].push(tbl.id);
            }
            // 按活动代码查询任务
            if (!this._missionTblByCode[code]) {
                this._missionTblByCode[code] = [];
            }
            this._missionTblByCode[code].push(tbl);
        })
        const rewardTbls: NewPlayerSevenDayRewardTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewPlayerSevenDayRewardTbl());
        rewardTbls.forEach(tbl => {
            if (!this._rewardTblByCode[tbl.activityCode]) {
                this._rewardTblByCode[tbl.activityCode] = [];
            }
            this._rewardTblByCode[tbl.activityCode].push(tbl);
        })
        const configTbls: NewPlayerSevenDayConfigTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewPlayerSevenDayConfigTbl());
        configTbls.forEach(tbl => {
            this._configTblByCode[tbl.activityCode] = tbl;
        })
        this._newPlayerConfigTbl = configTbls.filter(t => t.type === "newPlayer")[0];
        this._configTbls = configTbls;
    }

    public getMissionTblByCodeAndDay(activityCode: number, day: number): NewPlayerSevenDayMissionTbl[] {
        return this._missionTblByCodeAndDay[activityCode][day];
    }

    public getMissionTblByCode(activityCode: number): NewPlayerSevenDayMissionTbl[] {
        return this._missionTblByCode[activityCode];
    }

    public getRewardTblByCode(activityCode: number): NewPlayerSevenDayRewardTbl[] {
        return this._rewardTblByCode[activityCode];
    }

    public getConfigTblByCode(activityCode: number): NewPlayerSevenDayConfigTbl {
        return this._configTblByCode[activityCode];
    }

    public getPackageMissionMapByCode(activityCode: number): { [packageId: number]: number[] } {
        return this._packageMissionMapByCode[activityCode];
    }

    public getNewPlayerConfigTbl(): NewPlayerSevenDayConfigTbl {
        return this._newPlayerConfigTbl;
    }

    public getCurrentTimeConfigTbl(): NewPlayerSevenDayConfigTbl {
        const now = GameDataManager.s_instance.getDateNow();
        const current = this._configTbls.find(t => Number(t.fundTime[0]) < now && Number(t.fundTime[1]) > now);
        return current;
    }


}