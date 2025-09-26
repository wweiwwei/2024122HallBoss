import KnapsackListItem from "../../Components/UI/Knapsack/KnapsackListItem";
import GameDataManager from "../../DataManager/GameDataManager";
import BaseComp from "../../Framework/UI/BaseComp";
import GetRewardHelper from "../../Helper/GetRewardHelper";
import { RaceTeamRewardTbl } from "../../tblDataManager/RaceTeamRewardTbl";
import ArrayTool from "../../Utils/ArrayTool";
import RaceNetworkHelper from "../RaceNetworkHelper";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/RaceBubble")
export default class RaceTeamRewardPreview extends BaseComp {

    @property(cc.Node)
    rewardContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    initOnLoad(): void {
        this.setReward();
    }

    private setReward() {
        const lv = RaceNetworkHelper.getRaceLv();
        const tbls: RaceTeamRewardTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRaceTeamRewardTbl());
        const tbl = tbls.filter(t => t.Level === lv).sort((a, b) => b.TeamPoint[0] - a.TeamPoint[0])[0];
        const setReward = (id: number, count: number) => {
            const item = cc.instantiate(this.itemPrefab);
            item.getComponent(KnapsackListItem).init(id, count, false);
            this.rewardContainer.addChild(item);
        }
        if (tbl.Coin > 0) {
            setReward(0, tbl.Coin);
        }
        if (tbl.Diamond > 0) {
            setReward(1, tbl.Diamond);
        }
        const rewardList = GetRewardHelper.getRewardListByList(tbl.Item);
        rewardList.forEach(data => {
            setReward(data.id, data.count);
        })
    }

}
