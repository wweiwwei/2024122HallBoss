import { AncientTreeLevelTbl } from "../../tblDataManager/AncientTreeLevelTbl";
import { AncientTreePeriodTbl } from "../../tblDataManager/AncientTreePeriodTbl";
import ArrayTool from "../../Utils/ArrayTool";
import GameDataManager from "../GameDataManager";

export default class AncientTreeConfigHelper {

    private static _instance: AncientTreeConfigHelper;

    public static get s_instance(): AncientTreeConfigHelper {
        if (!AncientTreeConfigHelper._instance) {
            AncientTreeConfigHelper._instance = new AncientTreeConfigHelper();
        }
        return AncientTreeConfigHelper._instance;
    }

    private levelTblMap: {
        [period: number]: {
            [rank: number]: {
                [star: number]: AncientTreeLevelTbl
            }
        }
    } = {};
    private periodTbl: { [period: number]: AncientTreePeriodTbl } = {};
    private sortedLevelTbls: AncientTreeLevelTbl[];
    // 用来获取顺序的辅助表
    private levelLookUpMap: { [id: number]: number } = {};

    constructor() {
        const periodTbl: AncientTreePeriodTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllAncientTreePeriodTbl());
        periodTbl.forEach(tbl => {
            this.periodTbl[tbl.period] = tbl;
        })
        const levelTbl: AncientTreeLevelTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllAncientTreeLevelTbl());
        levelTbl.forEach(tbl => {
            if (!this.levelTblMap[tbl.period]) {
                this.levelTblMap[tbl.period] = {};
            }
            if (!this.levelTblMap[tbl.period][tbl.rank]) {
                this.levelTblMap[tbl.period][tbl.rank] = {};
            }
            this.levelTblMap[tbl.period][tbl.rank][tbl.star] = tbl;
        })
        this.sortedLevelTbls = levelTbl.sort((a, b) => {
            if (a.period != b.period) {
                return a.period - b.period;
            } else if (a.rank != b.rank) {
                return a.rank - b.rank;
            } else {
                return a.star - b.star;
            }
        });
        this.sortedLevelTbls.forEach((tbl, index) => {
            this.levelLookUpMap[tbl.id] = index;
        })
    }

    getIndexById(id: number) {
        return this.levelLookUpMap[id]
    }

    getLevelTblByPeriodRankAndStar(period: number, rank: number, star: number): AncientTreeLevelTbl {
        return this.levelTblMap[period][rank][star];
    }

    getPeriodTblByPeriod(period: number): AncientTreePeriodTbl {
        return this.periodTbl[period];
    }

    /**获取下一等级的表格，满级时为null*/
    getNextLevelTbl(period: number, rank: number, star: number): AncientTreeLevelTbl {
        const current = this.levelTblMap[period][rank][star];
        const nextLevelTbl = this.sortedLevelTbls[this.levelLookUpMap[current.id] + 1];
        return nextLevelTbl;
    }

    isMaxLevel(period: number, rank: number, star: number): boolean {
        return !this.getNextLevelTbl(period, rank, star);
    }

    getLevelTblsByPeriodAndRank(period: number, rank: number): AncientTreeLevelTbl[] {
        return ArrayTool.ObjectToArray(this.levelTblMap[period][rank]);
    }


}
