import GameDataManager from "../../DataManager/GameDataManager";
import BaseWindow from "../../Framework/UI/BaseWindow";
import { RaceChallengeRankingTbl } from "../../tblDataManager/RaceChallengeRankingTbl";
import ArrayTool from "../../Utils/ArrayTool";
import DateTool from "../../Utils/DateTool";
import ScrollOptimizer from "../../Utils/ScrollOptimizer";
import RaceRankItem from "../Components/RaceRankItem";
import RaceNetworkHelper from "../RaceNetworkHelper";
import RaceStateHelper from "../RaceStateHelper";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RaceRankWindow extends BaseWindow {

    @property(cc.Label)
    timeLabel: cc.Label = null;

    @property(cc.Node)
    rankItemContainer: cc.Node = null;

    @property(cc.Prefab)
    rankItem: cc.Prefab = null;

    @property(RaceRankItem)
    myRankItem: RaceRankItem = null;

    @property(cc.Node)
    scrollNode: cc.Node = null;

    private optimizer: ScrollOptimizer;

    onShown(args?: any[]) {
        this.refTime();
        this.schedule(() => {
            this.refTime();
        }, 1);
        this.setRank();
        this.optimizer = new ScrollOptimizer(this.scrollNode);
    }

    private setRank() {
        Promise.all([RaceNetworkHelper.RaceRank()]).then(e => {
            const data = e[0];
            // const challengeData = e[1];
            const rankTbls: RaceChallengeRankingTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRaceChallengeRankingTbl());
            let Tbls: { [rank: number]: RaceChallengeRankingTbl } = {};
            rankTbls.forEach(t => Tbls[t.Ranking] = t);
            // const ranks = Object.keys(challengeData.rankingData);
            const extraPoint: { [id: number]: number } = {};
            // ranks.forEach(rank => {
            //     const rankData = challengeData.rankingData[Number(rank)];
            //     extraPoint[rankData.id] = Tbls[Number(rank)].Point;
            // })
            const list = data.data
            list.sort((a, b) => {
                const bPoint = b.point;
                const aPoint = a.point;
                const bExPoint = extraPoint[b.playerId] ? extraPoint[b.playerId] : 0;
                const aExPoint = extraPoint[a.playerId] ? extraPoint[a.playerId] : 0;
                return (bPoint + bExPoint) - (aPoint + aExPoint);
            });
            let selfRank = 0;
            let selfdata;
            list.forEach((data, index) => {
                if (data.playerId === Number(GameDataManager.s_instance.getUserId())) {
                    selfRank = index + 1;
                    selfdata = data;
                }
                const rankItem = cc.instantiate(this.rankItem);
                rankItem.getComponent(RaceRankItem).init(data, index + 1, extraPoint[data.playerId] ? extraPoint[data.playerId] : 0);
                this.rankItemContainer.addChild(rankItem);
            })
            this.myRankItem.init(selfdata, selfRank, extraPoint[selfdata.id] ? extraPoint[selfdata.id] : 0);
        })
    }

    private refTime() {
        this.timeLabel.string = DateTool.formatMillisecondTohhmmss(RaceStateHelper.s_instance.getRemainTime());
    }

    onHide() {

    }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceRank);
    }

}

export class RacePlayer {
    constructor(
        public id: number,
        public icon: number,
        public name: string,
        public point: number,
        public battlePoint: number,
    ) { }
}