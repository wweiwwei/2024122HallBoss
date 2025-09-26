import KnapsackListItem from "../../Components/UI/Knapsack/KnapsackListItem";
import GameDataManager from "../../DataManager/GameDataManager";
import BaseWindow from "../../Framework/UI/BaseWindow";
import GetRewardHelper from "../../Helper/GetRewardHelper";
import { RaceRankRewardTbl } from "../../tblDataManager/RaceRankRewardTbl";
import ArrayTool from "../../Utils/ArrayTool";
import RaceData from "../Data/RaceData";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class RaceChampionRewardWindow extends BaseWindow {

    @property(cc.Node)
    rewardContainer: cc.Node = null;

    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    onShown(args?: any[]) {
        const tbls: RaceRankRewardTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRaceRankRewardTbl());
        const tbl = tbls.filter(tbl => tbl.Rank[0] === 0 && tbl.Level === RaceData.s_instance.getConfig().getRaceLevel())[0];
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

    onHide() {

    }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceChampionReward);
    }

}