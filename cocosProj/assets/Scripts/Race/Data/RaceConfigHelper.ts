import GameDataManager from "../../DataManager/GameDataManager";
import { MissionLvTbl } from "../../tblDataManager/MissionLvTbl";
import { MissionTbl } from "../../tblDataManager/MissionTbl";
import { RaceCaveTbl } from "../../tblDataManager/RaceCaveTbl";
import ArrayTool from "../../Utils/ArrayTool";

export default class RaceConfigHelper {

    private config: RaceConfig;
    private lvTbl: MissionLvTbl;
    private caveTbls: RaceCaveTbl[];
    private missionInfo;

    constructor(config: {
        level: string;
        mission: string;
    }) {
        this.config = config;
        this.refConfig();
    }

    private ScienceFormulaSet: Set<number>;

    refConfig() {
        this.ScienceFormulaSet = new Set();
        const MissionTbls: MissionTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMissionTbl());
        MissionTbls.forEach(tbl => {
            if (tbl.Level <= Number(this.config.level)) {
                if (tbl.UnlockFomulaId > 0) {
                    this.ScienceFormulaSet.add(tbl.UnlockFomulaId);
                }
            }
        })
        const MissionLvTbls: MissionLvTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMissionLvTbl());
        this.lvTbl = MissionLvTbls.filter(tbl => tbl.Level === Number(this.config.level))[0];
        this.missionInfo = JSON.parse(this.config.mission);
        this.caveTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRaceCaveTbl());
        this.caveTbls = this.caveTbls.filter(tbl => tbl.level == this.getRaceLevel());
    }

    isFormulaScienceUnlock(formulaId: number) {
        return this.ScienceFormulaSet.has(formulaId);
    }

    getMaxFloor() {
        return 7;
    }

    getInitFacilityStock() {
        return [110001, 110002, 110003, 110004, 110005, 120001, 120002, 120003, 120004, 120005, 120006, 120007, 140006, 140007, 140008, 140009, 140010, 140011, 140012, 140013, 140014, 140015];
    }

    getFacilityLevelLimit() {
        return this.lvTbl.FacilityLv;
    }

    getFormulaLevelLimit() {
        return this.lvTbl.FomulaLv;
    }

    getMissionInfo(id: number) {
        return this.missionInfo[id];
    }

    getRaceLevel() {
        return Number(this.config.level);
    }

    getAllCaveTbl() {
        return this.caveTbls;
    }

}

export class RaceConfig {
    level: string;
    mission: string;
}
