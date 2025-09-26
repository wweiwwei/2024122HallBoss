import BaseComp from "../../Framework/UI/BaseComp";
import GetRewardHelper from "../../Helper/GetRewardHelper";
import { RaceTeamRewardTbl } from "../../tblDataManager/RaceTeamRewardTbl";
import KnapsackListItem from "./Knapsack/KnapsackListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class RaceRankTeamRewardListItem extends BaseComp {

    @property(cc.Node)
    rewardNode: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    @property(cc.Node)
    bg: cc.Node = null;

    @property(cc.Label)
    teamPoint: cc.Label = null;

    @property(cc.Label)
    personalPoint: cc.Label = null;

    init(tbl: RaceTeamRewardTbl, count: number, bol: boolean) {
        this.bg.active = bol;
        this.teamPoint.string = (tbl.TeamPoint[0] * count).toString();
        this.personalPoint.string = tbl.PersonPointRequire.toString();
        this.rewardNode.removeAllChildren();
        const setReward = (id: number, count: number) => {
            const item = cc.instantiate(this.itemPrefab);
            item.getComponent(KnapsackListItem).init(id, count, false);
            this.rewardNode.addChild(item);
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
