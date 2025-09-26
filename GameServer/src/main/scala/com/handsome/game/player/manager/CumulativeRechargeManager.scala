package com.handsome.game.player.manager

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.common.GameErrorInfo.Daily.VideoMaterialObtainLimit
import com.handsome.common.annotation.Handle
import com.handsome.game.entity.Item
import com.handsome.game.player.data.{CumulativeRechargeData, DailyData}
import com.handsome.game.player.{BaseManager, PlayerDataManager}

class CumulativeRechargeManager(private val ctx: PlayerDataManager, saveDataJson: JsonNode)
    extends BaseManager[CumulativeRechargeData](saveDataJson) {

    override def initData(): Unit = {}
    override def dailyRefresh(): Unit = {}

    def totalPay = 10000

}
