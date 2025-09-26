package com.handsome.game.table.index

import com.google.common.collect.{HashBasedTable, Table}
import com.handsome.game.table.{BaseIndex, GTable}

private[table] object KnapsackIndex extends BaseIndex {

    /** 由knapsackManager存储的物品id集合 */
    val knapsackItemIdSet: Set[Int] = GTable.materialTblMap.keys
        .concat(GTable.treasureChestTblMap.keys)
        .concat(Array(0, 1, 2)).toSet
    /** 合法的物品id集合 */
    val legalItemIdSet: Set[Int] = GTable.materialTblMap.keys
        .concat(GTable.treasureChestTblMap.keys)
        .concat(GTable.statueItemTblMap.keys)
        .concat(GTable.collectionTblMap.keys)
        .concat(Array(0, 1, 2))
        .toSet
    /**
     * 物品交换表
     * fromId:用作交换材料的物品id
     * toId:转换产物的物品id
     * count:多少个材料可以转换一个产物
     * */
    val itemExchangeTableByFromIdAndToId: Table[Int, Int, Int] = {
        val res: Table[Int, Int, Int] = HashBasedTable.create()
        GTable.materialTblList.foreach(tbl => {
            if (tbl.comp.length > 1) {
                res.put(tbl.id, tbl.comp(1), tbl.comp(0))
            }
            if (tbl.compReverse.length > 1) {
                res.put(tbl.id, tbl.compReverse(1), tbl.compReverse(0))
            }
        })
        res
    }

    val skinIdSet: Set[Int] = Set(30026, 30027, 30028, 30030)
    val globalSkinIdSet: Set[Int] = Set(30076, 30077)
}
