import GameDef from "../Config/GameDef";
import IntegralChestManager from "../DataManager/IntegralChestManager";
import KnapsackManager from "../DataManager/KnapsackManager";
import ManorManager from "../DataManager/ManorManager";
import PlayerManager from "../DataManager/PlayerManager";
import TreasureChestManager from "../DataManager/TreasureChestManager";
import GetRewardHelper from "../Helper/GetRewardHelper";
import { StatueQualityTbl } from "../tblDataManager/StatueQualityTbl";
import ArrayTool from "../Utils/ArrayTool";

const colors1 = ["#9DEA53", "#45BDED", "#9C7EDE", "#F8F0C7", "#ED5857"]
// const colors2 = ["#72F292", "#73B3F6", "#C17DFE", "#FDCA5C", "#ED5857"]
/** 
 * 这个类在服务器交互中会比较经常使用，不要写成员方法，因为JSON.parse出来的类原型是不正确的，
 * 有数据处理的需要可以添加静态方法 
 * */
export class Item {

    constructor(
        public id: number,
        public count: number,
    ) { }

    static mul(item: Item, scale: number) {
        if (GTable.getStatueItemTblById(item.id)) {
            const count = Math.floor(item.count / 100);
            const lv = Math.floor(item.count % 100);
            return { id: item.id, count: (count * scale) * 100 + lv };
        } else {
            return { id: item.id, count: item.count * scale };
        }
    }

    static fromItemArray(list: number[]): Item[] {
        if (!(list[0] >= 0)) return [];
        if (list.length % 2 !== 0) throw "item config error,list not match"
        const res = [];
        for (let i = 0; i < list.length; i += 2) {
            res.push(new Item(list[i], list[i + 1]));
        }
        return res;
    }

    static fromCoinDiamondItem(coin: number, diamond: number, list: number[]): Item[] {
        const res = this.fromItemArray(list)
        if (coin > 0) res.push(new Item(0, coin))
        if (diamond > 0) res.push(new Item(1, diamond))
        return res;
    }

    static combineItem(itemList: Item[]): Item[] {
        const res: Item[] = [];
        itemList.forEach(item => {
            let index = 0;
            if (!GTable.getStatueItemTblById(item.id) && res.some((obj, num) => {
                index = num;
                return obj.id === item.id;
            })) {
                res[index].count += item.count;
            } else {
                res.push(item);
            }
        })
        return res;
    }

    static fromIdAndCountArray(idArr: number[], countArr: number[]): Item[] {
        if (idArr.length !== countArr.length) throw "item config error,list not match"
        return idArr.map((id, index) => new Item(id, countArr[index]))
    }

    /** 获取当前库存数量 */
    static getStorage(id: number): number {
        if (GameDef.SystemInclude.serverSettlement) {
            return GModel.knapsack.getStorageById(id);
        } else {
            if (id === 0) {
                return PlayerManager.s_instance.getMoney()
            } else if (id === 1) {
                return PlayerManager.s_instance.getDiamond()
            } else if (id === 2) {
                return PlayerManager.s_instance.getTrophy()
            } else if (GTable.getMaterialTblById(id)) {
                return KnapsackManager.s_instance.getGoodsById(id)
            } else if (GTable.getIntegralChestTblById(id)) {
                return IntegralChestManager.s_instance.getIntegralChestStorage()[id] || 0
            } else if (GTable.getTreasureChestTblById(id)) {
                return TreasureChestManager.s_instance.getChestStorage()[id] || 0
            } else if (ManorManager.s_instance.getTblById(id)) {
                return ManorManager.s_instance.getManorValue(Number(id)) || 0;
            }
        }
    }

    /** 检查库存是否足够 */
    static checkStorage(cost: Item[]): boolean {
        if (GameDef.SystemInclude.serverSettlement) {

        } else {
            return cost.every(item => Item.getStorage(item.id) >= item.count)
        }
    }

    /** 扣除物品 */
    static subItem(cost: Item[]): boolean {
        // 服务端结算不应该存在
        if (!Item.checkStorage(cost)) return false
        cost.forEach(item => {
            if (item.id === 0) {
                PlayerManager.s_instance.subMoney(item.count)
            } else if (item.id === 1) {
                PlayerManager.s_instance.subDiamond(item.count)
            } else if (item.id === 2) {
                PlayerManager.s_instance.subTrophy(item.count)
            } else if (GTable.getMaterialTblById(item.id)) {
                console.log()
                KnapsackManager.s_instance.subGoods(item.id, item.count)
            } else if (GTable.getIntegralChestTblById(item.id)) {
                throw "积分宝箱不应该通过这个方法扣除"
            } else if (GTable.getTreasureChestTblById(item.id)) {
                throw "宝箱不应该通过这个方法扣除"
            } else if (ManorManager.s_instance.getTblById(item.id)) {
                ManorManager.s_instance.setManorValue(item.id, -item.count)
            } else {
                throw `错误的id，${item.id}`
            }
        })
        return true
    }

    /** 神像需要传入count字段才知道品质 */
    static getQuality(id: number, count?: number): number {
        let quality = -1
        if (id === 0) {
            return 0
        } else if (id === 1) {
            return 1
        } else if (id === 2) {
            return 3
        } else if (GTable.getMaterialTblById(id)) {
            return GTable.getMaterialTblById(id).Quality
        } else if (GTable.getIntegralChestTblById(id)) {
            return GTable.getIntegralChestTblById(id).Quality
        } else if (GTable.getTreasureChestTblById(id)) {
            return GTable.getTreasureChestTblById(id).Quality
        } else if (GTable.getCollectionTblById(id)) {
            return GTable.getCollectionTblById(id).Quality
        } else if (GTable.getStatueItemTblById(id)) {
            if (!count) throw `神像需要传入count`
            const lv = count % 100;
            const statueQualityTbls: StatueQualityTbl[] = ArrayTool.ObjectToArray(GTable.getAllStatueQualityTbl());
            statueQualityTbls.reverse().some(tbl => {
                if (tbl.level <= lv) {
                    quality = tbl.quality
                    return true;
                }
                return false;
            })
            return quality
        } else if (ManorManager.s_instance.getTblById(id)) {
            return ManorManager.s_instance.getTblById(id).Quality - 1
        } else {
            console.error(`错误的id，${id}`)
            let stack = (new Error()).stack
            console.log(stack)
        }
        return quality || 0
    }

    /** 获取品质颜色 */
    static getQualityColor(id: number, count?: number): cc.Color {
        let quality = Item.getQuality(id, count)
        if (ManorManager.s_instance.getTblById(id)) {
            return new cc.Color().fromHEX(ManorManager.colorArr[quality >= 0 ? quality : 0])
        } else {
            return new cc.Color().fromHEX(colors1[quality >= 0 ? quality : 0])
        }
    }

    /** 获取名字 */
    static getName(id: number, count?: number) {
        return GetRewardHelper.GetItemName(id, count)
    }


}
