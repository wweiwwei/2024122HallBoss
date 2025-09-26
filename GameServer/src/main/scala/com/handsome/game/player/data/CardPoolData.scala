package com.handsome.game.player.data

import com.handsome.game.player.BaseGameData

import scala.collection.mutable
import scala.util.Random

class CardPoolData extends BaseGameData {
    var free: Int = 0
    var half: Int = 0
    var guaranteeTotal: Int = 0
    var drawCardTotal: Int = 0
    var mustGold: Array[Int] = CardPoolData.mustGold
    var recruitActivityData: CardPoolData.RecruitActivityData = new CardPoolData.RecruitActivityData()
    var nextSSFrag: Int = -1
    var dailyDrawCardCount: Int = 0
}

object CardPoolData {
    private def mustGold: Array[Int] = Array(5, Random.between(6, 11), Random.between(11, 21))
    class RecruitActivityData {
        var recruit: mutable.HashMap[Int, Int] = mutable.HashMap.empty
        var hasGet: Array[Int] = Array()
        var recruitNewPlayerStamp: Long = -1L
    }
    case class CardInfo(id: Int, isNew: Boolean, isFrag: Boolean, fragCount: Long)
}




