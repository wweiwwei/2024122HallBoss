import CollectionManager from "../DataManager/CollectionManager";
import GodManager from "../DataManager/GodManager";
import IntegralChestManager from "../DataManager/IntegralChestManager";
import KnapsackManager from "../DataManager/KnapsackManager";
import ManorManager from "../DataManager/ManorManager";
import PlayerManager from "../DataManager/PlayerManager";
import TreasureChestManager from "../DataManager/TreasureChestManager";
import ToastHelper from "./ToastHelper";

export default class GetRewardHelper {

    static getItemReward(
        id: number,
        count: number,
        options: {
            doNotShowToast?: boolean,
            showRewardDelayMillesecond?: number,
        } = {
                doNotShowToast: false,
                showRewardDelayMillesecond: 0
            }
    ) {
        const showReward = (id: number, count: number) => {
            if (!options.doNotShowToast) {
                if (options.showRewardDelayMillesecond) {
                    setTimeout(() => {
                        ToastHelper.showGoodsReward(id, count);
                    }, options.showRewardDelayMillesecond);
                } else {
                    ToastHelper.showGoodsReward(id, count);
                }
            }
        }
        if (id === 0) {
            PlayerManager.s_instance.addMoney(count);
            showReward(id, count);
            return;
        }
        if (id === 1) {
            PlayerManager.s_instance.addDiamond(count);
            showReward(id, count);
            return;
        }
        if (id === 2) {
            PlayerManager.s_instance.addTrophy(count);
            showReward(id, count);
            return;
        }
        if (GTable.getMaterialTblById(id)) {
            KnapsackManager.s_instance.addGoods(id, count);
            showReward(id, count);
            return;
        }
        if (GTable.getIntegralChestTblById(id)) {
            IntegralChestManager.s_instance.addIntegralChest([{ id, count }]);
            showReward(id, count);
            return;
        }
        if (GTable.getTreasureChestTblById(id)) {
            TreasureChestManager.s_instance.addChest(id, count);
            showReward(id, count);
            return;
        }
        if (GTable.getCollectionTblById(id)) {
            CollectionManager.s_instance.addCollection(id, count);
            return;
        }
        if (GTable.getStatueItemTblById(id)) {
            // count是作为level使用
            const lv = count % 100;
            const itemCount = Math.floor(count / 100);
            GodManager.s_instance.addStatueData(id, lv, itemCount);
            ToastHelper.showGoodsReward(id, itemCount, false, lv);
            return;
        }
        if (ManorManager.s_instance.getTblById(id)) {
            ManorManager.s_instance.setManorValue(id, count)
            showReward(id, count)
        }
    }

    static getItemRewardByList(rewardList: { id: number, count: number }[]) {
        const getReward = (id: number, count: number) => {
            const isReturn = id < 0;
            id = Math.abs(id);
            if (id === 0) {
                PlayerManager.s_instance.addMoney(count);
            } else if (id === 1) {
                if (isReturn) {
                    PlayerManager.s_instance.returnDiamond(count);
                } else {
                    PlayerManager.s_instance.addDiamond(count);
                }
            } else if (id === 2) {
                PlayerManager.s_instance.addTrophy(count);
            } else {
                if (GTable.getMaterialTblById(id)) {
                    if (isReturn) {
                        KnapsackManager.s_instance.returnItem(id, count);
                    } else {
                        KnapsackManager.s_instance.addGoods(id, count);
                    }
                } else if (GTable.getIntegralChestTblById(id)) {
                    IntegralChestManager.s_instance.addIntegralChest([{ id, count }]);
                } else if (GTable.getTreasureChestTblById(id)) {
                    TreasureChestManager.s_instance.addChest(id, count);
                } else if (GTable.getCollectionTblById(id)) {
                    CollectionManager.s_instance.addCollection(id, count);
                } else if (GTable.getStatueItemTblById(id)) {
                    // count是作为level使用
                    const lv = count % 100;
                    const itemCount = Math.floor(count / 100);
                    GodManager.s_instance.addStatueData(id, lv, itemCount);
                } else if (ManorManager.s_instance.getTblById(id)) {
                    ManorManager.s_instance.setManorValue(id, count)
                }
            }
        }
        rewardList.forEach(data => getReward(data.id, data.count));
    }

    static GetItemName(id: number, count?: number) {
        if (id == 0) {
            return MultilingualAllCode.GameDef.Coin;
        } else if (id == 1) {
            return MultilingualAllCode.GameDef.Diamond;
        } else if (id == 2) {
            return MultilingualAllCode.GameDef.Trophy;
        } else if (GTable.getStatueItemTblById(id)) {
            const name = GTable.getStatueItemTblById(id).Name;
            if (count) {
                const lv = count % 100;
                return `${name}lv${lv}`;
            } else {
                return name;
            }
        } else if (GTable.getMaterialTblById(id)) {
            return GTable.getMaterialTblById(id).Name
        } else if (GTable.getIntegralChestTblById(id)) {
            return GTable.getIntegralChestTblById(id).Name
        } else if (GTable.getTreasureChestTblById(id)) {
            return GTable.getTreasureChestTblById(id).Name
        } else {
            const tbl = ManorManager.s_instance.getTblById(id)
            return tbl.Name
        }
    }


    static GetItemCount(id: number, count: number) {
        if (GTable.getStatueItemTblById(id)) {
            const itemCount = Math.floor(count / 100);
            return itemCount;
        } else {
            return count;
        }
    }


    static getRewardListByString(rewardString: string) {
        const rewardData: { id: number, count: number }[] = [];
        const List = rewardString.split("|").map(str => Number(str));
        if (List.length > 1) {
            for (let i = 0; i < List.length / 2; i++) {
                rewardData.push({ id: List[2 * i], count: List[2 * i + 1] })
            }
        }
        return rewardData;
    }

    static getRewardListByList(reward: number[]) {
        const rewardData: { id: number, count: number }[] = [];
        if (reward.length > 1) {
            for (let i = 0; i < reward.length / 2; i++) {
                rewardData.push({ id: reward[2 * i], count: reward[2 * i + 1] })
            }
        }
        return rewardData;
    }


}