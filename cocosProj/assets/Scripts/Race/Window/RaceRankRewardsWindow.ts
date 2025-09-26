import RaceRankListItem from "../../Components/UI/RaceRankListItem";
import GameDataManager from "../../DataManager/GameDataManager";
import BaseWindow from "../../Framework/UI/BaseWindow";
import { RaceRankRewardTbl } from "../../tblDataManager/RaceRankRewardTbl";
import ArrayTool from "../../Utils/ArrayTool";
import ScrollOptimizer from "../../Utils/ScrollOptimizer";
import RaceNetworkHelper from "../RaceNetworkHelper";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RaceRankRewardsWindow extends BaseWindow {
    @property(cc.Node)
    scrollNode: cc.Node = null;

    @property(cc.Node)
    contentNode: cc.Node = null;

    @property(cc.Prefab)
    raceRankPrefab: cc.Prefab = null;

    onShown(args?: any[]) {
        let tbls: RaceRankRewardTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRaceRankRewardTbl());
        const lv = RaceNetworkHelper.getRaceLv();
        tbls = tbls.filter(tbl => tbl.Level === lv).sort((a, b) => b.Point[0] - a.Point[0]);

        this.contentNode.removeAllChildren()

        tbls.forEach((tbl, i) => {
            const item = cc.instantiate(this.raceRankPrefab);
            item.getComponent(RaceRankListItem).init(tbl, i == tbls.length - 1);
            this.contentNode.addChild(item);
        })
    }

    onHide() {

    }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceRankReward);
    }

    private ScrollOptimizer: ScrollOptimizer;

    initOnLoad(): void {
        this.ScrollOptimizer = new ScrollOptimizer(this.scrollNode);
    }
}