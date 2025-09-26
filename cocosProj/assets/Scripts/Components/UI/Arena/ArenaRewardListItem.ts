import BaseComp from "../../../Framework/UI/BaseComp";
import RaceRankStar from "../../../Race/Components/RaceRankStar";
import { ArenaDailyPointRewardTbl } from "../../../tblDataManager/ArenaDailyPointRewardTbl";
import { ArenaPointRewardTbl } from "../../../tblDataManager/ArenaPointRewardTbl";
import { PeakArenaRewardTbl } from "../../../tblDataManager/PeakArenaRewardTbl";
import KnapsackListItem from "../Knapsack/KnapsackListItem";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ArenaRewardListItem extends BaseComp {
    @property(RaceRankStar)
    Star: RaceRankStar = null;

    @property(cc.Node)
    rewardContainer: cc.Node = null;

    @property(cc.Node)
    rank: cc.Node = null;

    @property(cc.Label)
    minVal: cc.Label = null;

    @property(cc.Label)
    maxVal: cc.Label = null;

    @property(cc.Prefab)
    rewardPrefab: cc.Prefab = null;

    init(info: ArenaPointRewardTbl | ArenaDailyPointRewardTbl | PeakArenaRewardTbl) {
        this.setReward(info);
        if (!(info instanceof PeakArenaRewardTbl)) {
            this.minVal.string = info.Point[1].toString();
            this.maxVal.string = info.Point[0].toString();
        }
        else {
            switch (info.Win) {
                case 0:
                    this.minVal.string = `16`;
                    this.maxVal.string = `9`;
                    break;
                case 1:
                    this.minVal.string = `8`;
                    this.maxVal.string = `5`;
                    break;
                case 2:
                    this.minVal.string = `4`;
                    this.maxVal.string = `3`;
                    break;
                case 3:
                    this.minVal.string = `2`;
                    this.maxVal.string = `2`;
                    break;
                case 4:
                    this.minVal.string = `1`;
                    this.maxVal.string = `1`;
                    break;
            }
        }

    }

    private setReward(tbl: ArenaPointRewardTbl | ArenaDailyPointRewardTbl | PeakArenaRewardTbl) {
        this.rewardContainer.removeAllChildren();
        const setReward = (id: number, count: number) => {
            const node = cc.instantiate(this.rewardPrefab);
            node.getComponent(KnapsackListItem).init(id, count, false);
            node.scale = 0.66;
            this.rewardContainer.addChild(node);
        }
        if (tbl.Coin > 0) {
            setReward(0, tbl.Coin);
        }
        if (tbl.Diamond > 0) {
            setReward(1, tbl.Diamond);
        }
        if (tbl.Item.length > 0) {
            for (let i = 0; i < tbl.Item.length; i += 2) {
                setReward(tbl.Item[i], tbl.Item[i + 1]);
            }
        }
        // if (tbl.Chest.length > 1) {
        //     for (let i = 0; i < tbl.Chest.length; i += 2) {
        //         setReward(tbl.Chest[i], tbl.Chest[i + 1]);
        //     }
        // }
    }

}
