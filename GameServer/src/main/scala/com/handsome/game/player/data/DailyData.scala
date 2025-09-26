package com.handsome.game.player.data

import com.fasterxml.jackson.databind.annotation.JsonDeserialize
import com.handsome.game.player.BaseGameData

import scala.collection.mutable

class DailyData extends BaseGameData {
    /** 每日时间戳 */
    var stamp: Long = 0L
    /** 日常小偷，挖矿，垃圾等渠道的钻石获取 */
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[Long])
    var diamondHasGet: mutable.HashMap[Int, Long] = mutable.HashMap.empty
    /** 视频获取基础材料 */
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[Int])
    var materialObtain: mutable.HashMap[Int, Int] = mutable.HashMap.empty

}

object DailyData {

    object DiamondKey {
        val Thief = 0
        val rubbish = 1
        val mine = 2
    }

    val materialObtainLimit = 10
}
