package com.handsome.game.table.index

import com.google.common.collect.{HashBasedTable, Table}
import com.handsome.game.table.{BaseIndex, CollectionBuffTbl, GTable}

private[table] object CollectionIndex extends BaseIndex{
    /** 按id和等级查询对应的buff表格 */
    val collectionBuffTblByIdAndLv: Table[Int, Int, CollectionBuffTbl] = makeIndexTable(GTable.collectionBuffTblList, t=>(t.collectionId,t.lv))
    /** 按品质和等级查询升级需要的经验值 */
    val expByQualityAndLv: Table[Int,Int,Int] = {
        val res:Table[Int,Int,Int] = HashBasedTable.create()
        GTable.collectionExpTblList.foreach(t=>{
            res.put(t.quality,t.lv,t.exp)
        })
        res
    }
    /** key:宝箱id value:(许愿牌id列表，权重列表) */
    val collectionWeightByChestId: Map[Int,(Seq[Int],Seq[Int])] = {
        val hasCollectionChest = GTable.collectionTblList.flatMap(_.treasureChest).toSet
        hasCollectionChest.map(chestId=>{
            val collectionTbl = GTable.collectionTblList.filter(_.treasureChest.contains(chestId))
            val weight = collectionTbl.map(cTbl=>cTbl.weight(cTbl.treasureChest.indexOf(chestId)))
            (chestId,(collectionTbl.map(_.id),weight))
        }).toMap
    }
}
