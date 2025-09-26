package com.handsome.game.player.manager

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.common.GameErrorInfo.Server.PermissionDenied
import com.handsome.common.annotation.Handle
import com.handsome.game.entity.Item
import com.handsome.game.player.data.GMData
import com.handsome.game.player.{BaseManager, PlayerDataManager}

class GMManager(private val ctx: PlayerDataManager, saveDataJson: JsonNode)
    extends BaseManager[GMData](saveDataJson) {

    override def initData(): Unit = {}
    override def dailyRefresh(): Unit = {}

    @Handle(path = "addItem")
    def addItem(item: Item): Unit = {
        must(ctx.playerGroup == 99, "Authorization denied")
        ctx.knapsackManager.addItem(item)
    }

    @Handle(path = "subItem")
    def subItem(item: Item): Unit = {
        must(ctx.playerGroup == 99, "Authorization denied")
        ctx.knapsackManager.subItem(item)
    }

    @Handle(path = "addTime")
    def addTime(time: Long): Unit = {
        must(ctx.playerGroup == 99, "Authorization denied")
        ctx.timeManager.addOffset(time)
    }

    @Handle(path = "addEmployee")
    def addEmployee(id: Int): Unit = {
        must(ctx.playerGroup == 99, "Authorization denied")
        ctx.employeeManager.addEmployeeById(id)
    }

    @Handle(path = "getSaveData")
    def getSaveData(): String = {
        must(ctx.playerGroup == 99, "Authorization denied")
        ctx.onGetSaveDataJsonString
    }

    @Handle(path = "testError")
    def testError(): String = {
        must(ctx.playerGroup == 99, "Authorization denied")
        raise(PermissionDenied)
    }

}
