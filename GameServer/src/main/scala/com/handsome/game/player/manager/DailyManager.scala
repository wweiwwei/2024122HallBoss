package com.handsome.game.player.manager

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.common.GameErrorInfo.Daily.VideoMaterialObtainLimit
import com.handsome.common.annotation.{Handle, PartialUpdate}
import com.handsome.game.entity.Item
import com.handsome.game.player.data.DailyData
import com.handsome.game.player.{BaseManager, PlayerDataManager}

class DailyManager(private val ctx: PlayerDataManager, saveDataJson: JsonNode)
    extends BaseManager[DailyData](saveDataJson) {

    override def initData(): Unit = {}
    override def dailyRefresh(): Unit = {}

    def getDayStamp: Long = data.stamp
    def setDayStamp(stamp: Long): Unit = data.stamp = stamp

    @Handle(path = "videoMaterialObtain")
    def videoMaterialObtain(facilityId: Int): Item = {
        if (data.materialObtain.contains(facilityId)) {
            expect(data.materialObtain(facilityId) < DailyData.materialObtainLimit, VideoMaterialObtainLimit)
            data.materialObtain(facilityId) += 1
        } else {
            data.materialObtain(facilityId) = 1
        }
        val reward = ctx.facilityManager.videoMaterialObtainItemById(facilityId)
        ctx.knapsackManager.addItem(reward)
        reward
    }

    @PartialUpdate(path = "dailyVideoMaterialObtainRemain")
    def materialObtainRemain: Map[Int, Int] = data.materialObtain.toMap
}
