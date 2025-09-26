import RaceRankTeamRewardListItem from "../../Components/UI/RaceRankTeamRewardListItem";
import GameDataManager from "../../DataManager/GameDataManager";
import BaseWindow from "../../Framework/UI/BaseWindow";
import { RaceTeamRewardTbl } from "../../tblDataManager/RaceTeamRewardTbl";
import ArrayTool from "../../Utils/ArrayTool";
import ScrollOptimizer from "../../Utils/ScrollOptimizer";
import RaceNetworkHelper from "../RaceNetworkHelper";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class RaceRankTeamRewardWindow extends BaseWindow {
    @property(cc.Node)
    scrollNode: cc.Node = null;

    @property(cc.Node)
    contentNode: cc.Node = null;

    @property(cc.Prefab)
    raceRankPrefab: cc.Prefab = null;

    @property(cc.Label)
    currentTotal: cc.Label = null;

    onShown(args?: any[]) {
        RaceNetworkHelper.RaceRank().then(res => {
            const count = res.data.length;
            const totalPoint = res.data.reduce((total, cur) => total + Number(cur.point), 0);
            this.currentTotal.string = totalPoint.toString();
            let tbls: RaceTeamRewardTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRaceTeamRewardTbl());
            const lv = RaceNetworkHelper.getRaceLv();
            tbls = tbls.filter(tbl => tbl.Level === lv).sort((a, b) => b.TeamPoint[0] - a.TeamPoint[0]);

            this.contentNode.removeAllChildren()

            tbls.forEach((tbl, i) => {
                const item = cc.instantiate(this.raceRankPrefab);
                item.getComponent(RaceRankTeamRewardListItem).init(tbl, count, i == tbls.length - 1);
                this.contentNode.addChild(item);
            })
        })
    }

    onHide() {

    }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceRankTeamRewardWindow);
    }

    private ScrollOptimizer: ScrollOptimizer;

    initOnLoad(): void {
        this.ScrollOptimizer = new ScrollOptimizer(this.scrollNode);
    }
}