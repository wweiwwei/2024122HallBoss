import GameDef from "../Config/GameDef";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import { BuffType } from "../Helper/BuffHelper";
import DataHelper from "../Helper/DataHelper";
import { NewsTbl } from "../tblDataManager/NewsTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import ProbabilityTool from "../Utils/ProbabilityTool";
import GameDataManager from "./GameDataManager";

export default class NewsManager extends BaseMgr {
    private static _instance: NewsManager;
    protected id = "news";
    protected localDataKey = GameDef.NewsData;

    public static get s_instance(): NewsManager {
        if (!NewsManager._instance) {
            NewsManager._instance = new NewsManager();
        }
        return NewsManager._instance;
    }

    private newsData: NewsData;
    private probabilityList: number[];
    private newsTbls: NewsTbl[];


    constructor() {
        super();
        this.newsData = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
    }
    static release() {
        this._instance = null;
    }
    initData() {
        this.newsTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllNewsTbl());
        let TotalWeight = 0;
        this.newsTbls.forEach(tbl => {
            TotalWeight += tbl.Weight;
        })
        this.probabilityList = [];
        this.newsTbls.forEach(tbl => {
            this.probabilityList.push(tbl.Weight / TotalWeight);
        })

        this.setNews();
    }

    getData() {
        return this.newsData;
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.newsData);
    }

    private setNews() {
        if ((!this.newsData) || DateTool.getHourPass(this.newsData.startTime, GameDataManager.s_instance.getDateNow()) >= 8) {
            const index = ProbabilityTool.getHappendIndex(this.probabilityList);
            const tbl = this.newsTbls[index];
            const TodayZeroHourTime = GameDataManager.s_instance.getDateNow() - DateTool.getDayTime(GameDataManager.s_instance.getDateNow());
            const TodayHour = DateTool.getDayTime(GameDataManager.s_instance.getDateNow()) / DateTool.OneHour;
            let startTime = TodayZeroHourTime;
            if (TodayHour >= 16) {
                startTime = TodayZeroHourTime + DateTool.OneHour * 16;
            } else if (TodayHour >= 8) {
                startTime = TodayZeroHourTime + DateTool.OneHour * 8;
            }
            const Scales: number[] = [];
            for (let i = 1; i <= 5; i++) {
                const range: number[] = tbl["Scale" + i];
                if (range[0]) {
                    Scales.push(ProbabilityTool.getRandomInt(range[0], range[1]) / 10000);
                } else {
                    Scales.push(1);
                }
            }
            this.newsData = new NewsData(startTime, tbl.id, Scales);
            this.saveData();
        }
    }

    getNewsData() {
        this.setNews();
        return this.newsData;
    }

    getNewsRemainTime() {
        return this.newsData.startTime + DateTool.OneHour * 8 - GameDataManager.s_instance.getDateNow();
    }

    getNewsText() {
        const newTbl = GameDataManager.s_instance.getConfigPool().getNewsTblById(this.newsData.newsId);
        return newTbl.Description;
    }

    isDuringEvent() {
        const systemUnlock = GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.news);
        const tbl = GameDataManager.s_instance.getConfigPool().getNewsTblById(this.newsData.newsId);
        const eventBeginTime = this.newsData.startTime + tbl.Start * DateTool.OneMinute;
        const eventEndTime = this.newsData.startTime + (tbl.Start + tbl.Duration) * DateTool.OneMinute;
        const now = GameDataManager.s_instance.getDateNow();
        return systemUnlock && now >= eventBeginTime && now <= eventEndTime;
    }

    getNewsBuff(type: BuffType, TargetId: number) {
        let buff = 1;
        if (this.isDuringEvent()) {
            const tbl = GameDataManager.s_instance.getConfigPool().getNewsTblById(this.newsData.newsId);
            tbl.TargetId.forEach((Type, index) => {
                if (Type > 100) {
                    if (type === BuffType.ITEM_PRICE && TargetId === Type) {
                        buff = this.newsData.scales[tbl.ScaleType[index] - 1];
                    }
                } else {
                    if (type === Type) {
                        buff = this.newsData.scales[tbl.ScaleType[index] - 1];
                    }
                }
            })
        }
        if (isNaN(Number(buff))) return 1;
        return buff;
    }

}

export class NewsData {
    constructor(
        public startTime: number,
        public newsId: number,
        public scales: number[]) {
    }
}
