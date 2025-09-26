package com.handsome.game.player.data

import com.fasterxml.jackson.databind.annotation.JsonDeserialize
import com.handsome.game.player.BaseGameData
import com.handsome.game.table.GConfig

import scala.collection.mutable


class KnapsackData extends BaseGameData {
    /** 当前库存 */
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[Long])
    var storage: mutable.HashMap[Int, Long] = KnapsackData.defaultStorageMap
    /** 累计获取 */
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[Long])
    var acc: mutable.HashMap[Int, Long] = KnapsackData.defaultStorageMap
    /** 累计消耗 */
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[Long])
    var accCost: mutable.HashMap[Int, Long] = mutable.HashMap(0 -> 0L, 1 -> 0L, 2 -> 0L)

}

object KnapsackData {
    private def defaultStorageMap = mutable.HashMap(
        0 -> GConfig.base.initCoin.toLong,
        1 -> GConfig.base.initDiamond.toLong,
        2 -> GConfig.base.initTrophy.toLong)
}