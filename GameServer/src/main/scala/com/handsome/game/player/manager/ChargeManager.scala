package com.handsome.game.player.manager

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.game.player.data.{ChargeData, CumulativeRechargeData}
import com.handsome.game.player.{BaseManager, PlayerDataManager}

class ChargeManager(private val ctx: PlayerDataManager, saveDataJson: JsonNode)
    extends BaseManager[ChargeData](saveDataJson) {

    override def initData(): Unit = {}
    override def dailyRefresh(): Unit = {}

    def isMonthCard1 = true
    def isMonthCard2 = true

}
