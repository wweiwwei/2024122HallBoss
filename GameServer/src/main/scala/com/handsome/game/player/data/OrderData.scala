package com.handsome.game.player.data

import com.fasterxml.jackson.databind.annotation.JsonDeserialize
import com.handsome.game.entity.Item
import com.handsome.game.player.BaseGameData
import com.handsome.game.player.data.OrderData.{BossOrder, HamsterOrder, TakeAwayOrder}

import scala.collection.immutable.ArraySeq

class OrderData extends BaseGameData {
    var hamsterOrderTimes: Int = 0
    var takeAwayOrderTimes: Int = 0
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[HamsterOrder])
    var hamsterOrderList: Map[Int, HamsterOrder] = Map.empty
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[TakeAwayOrder])
    var takeAwayOrder: Map[Int, TakeAwayOrder] = Map.empty
    var lastGiveUpStamp: Int = 0
    var todayHamsterRefreshTimes: Int = 0
    var todayRemainBossOrder: Int = OrderData.bossOrderDailyCount
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[TakeAwayOrder])
    var bossOrderList: Map[Int, BossOrder] = Map.empty
}

object OrderData {


    case class HamsterOrder(hamsterId: Int, require: Item)
    case class TakeAwayOrder(takeAwayId: Int, beginStamp: Long, finish: Boolean, require: ArraySeq[Item])
    case class BossOrder(bossOrderId: Int, beginStamp: Int, employeeId: Int, priceUp: Int, require: ArraySeq[Item])

    val bossOrderDailyCount = 30
    private val bossOrderActivity = 5
    private val bossOrderPriceUpProbability = 0.2
    private val bossOrderPriceUpRange = ArraySeq(10, 40)


}




