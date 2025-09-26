package com.handsome.game.player.manager

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.game.player.data.TimeData
import com.handsome.game.player.{BaseManager, PlayerDataManager}

class TimeManager(private val ctx: PlayerDataManager, saveDataJson: JsonNode)
    extends BaseManager[TimeData](saveDataJson) {

    override def initData(): Unit = {}
    override def dailyRefresh(): Unit = {}

    def offset: Long = data.offset

    def addOffset(time: Long): Unit = data.offset += time

}
