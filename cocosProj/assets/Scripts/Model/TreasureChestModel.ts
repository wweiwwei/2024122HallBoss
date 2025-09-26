import WindowHelper from "../Helper/WindowHelper"
import ArrayTool from "../Utils/ArrayTool"

export class TreasureChestModel {

    get data() { return GServer.cache.treasureChestData }
    get allTreasureChest(): { [key: number]: number } {
        return ArrayTool.ObjectFilter(GModel.knapsack.allStorage, (v, k) => { return GTable.getTreasureChestTblById(Number(k)) != null })
    }
    obtainChestPointReward() {
        GServer.request("obtainChestPointReward", {}).then(reward => {
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward }]);
        })
    }
    openChest(id: number) {
        GServer.request("openChest", { id }).then(reward => {
            WindowHelper.s_instance.openWnd("ChestGetReward", null, [reward, id]);
        })
    }
    isShowRedDot(): boolean { return Object.keys(this.allTreasureChest).some(id => this.allTreasureChest[id] > 0) }

}