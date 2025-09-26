package com.handsome.game.table.index

import com.google.common.collect.{HashBasedTable, Table}
import com.handsome.game.table.{BaseIndex, CollectionBuffTbl, GTable, TreasureChestPointTbl}

private[table] object TreasureChestIndex extends BaseIndex{

    /** 第一个积分奖励表的id */
    val firstPointId:Int = GTable.treasureChestPointTblList.minBy(_.point).id
    /** 最后一个积分奖励表的id */
    val finalPointId:Int = GTable.treasureChestPointTblList.maxBy(_.point).id
    /** 下一个积分奖励表的id */
    val nextPointRewardIdMap:Map[Int,TreasureChestPointTbl] = {
        val sorted = GTable.treasureChestPointTblList.sortBy(_.point)
        (0 until (sorted.size - 1)).map(i => (sorted(i).id,sorted(i+1))).toMap
    }
}
