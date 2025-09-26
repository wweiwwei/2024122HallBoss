package com.handsome.game.player.manager

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.common.GameErrorInfo.Server.PermissionDenied
import com.handsome.common.GameErrorInfo.Skin.{DoNotHaveSkin, SkinNotEnough}
import com.handsome.common.annotation.{Handle, PartialUpdate, Update}
import com.handsome.game.entity.Item
import com.handsome.game.player.data.{SkinData, TimeData}
import com.handsome.game.player.{BaseManager, CachePath, PlayerDataManager}

class SkinManager(private val ctx: PlayerDataManager, saveDataJson: JsonNode)
    extends BaseManager[SkinData](saveDataJson) {

    override def initData(): Unit = {}
    override def dailyRefresh(): Unit = {}

    @Update(path = "globalSkinInUse")
    def globalSkinInUse: Int = data.globalSkinInUse
    @PartialUpdate(path = "skinInUse")
    def skinInUse: Map[Int, Int] = data.skinInUse

    @Handle(path = "setGlobalSkin")
    def setGlobalSkin(id: Int): Unit = {
        val storage = ctx.knapsackManager.getStorageById(id)
        expect(storage > 0, DoNotHaveSkin)
        data.globalSkinInUse = id
        ctx.emit(CachePath.globalSkinInUse)
    }

    @Handle(path = "setFloorSkin")
    def setFloorSkin(id: Int, floor: Int): Unit = {
        must(floor > ctx.facilityManager.maxFloor, s"can not set floor $floor id $id")
        val storage = ctx.knapsackManager.getStorageById(id)
        val hasUse = data.skinInUse.count(e => e._2 == id)
        expect(storage > hasUse, SkinNotEnough)
        data.skinInUse += (floor -> id)
        ctx.emit(CachePath.skinInUse, floor)
    }

}
