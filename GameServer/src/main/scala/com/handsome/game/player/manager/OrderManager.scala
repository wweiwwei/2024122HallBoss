package com.handsome.game.player.manager


import com.fasterxml.jackson.databind.JsonNode
import com.handsome.game.player.data.OrderData
import com.handsome.game.player.{BaseGameData, BaseManager, PlayerDataManager}

class OrderManager(private val ctx: PlayerDataManager, saveDataJson: JsonNode)
    extends BaseManager[OrderData](saveDataJson) {

    override def initData(): Unit = {}
    override def dailyRefresh(): Unit = {
        data.todayHamsterRefreshTimes = 0
        data.todayRemainBossOrder = OrderData.bossOrderDailyCount
        data.bossOrderList = Map.empty
    }

}
