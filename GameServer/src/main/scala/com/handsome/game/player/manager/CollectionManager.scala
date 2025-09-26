package com.handsome.game.player.manager

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.common.GameErrorInfo.Collection.{ExpNotEnough, MaxLevel}
import com.handsome.common.annotation.{Handle, PartialUpdate}
import com.handsome.common.{GameErrorInfo, GameException}
import com.handsome.game.entity.Item
import com.handsome.game.player.data.CollectionData.CollectionExp
import com.handsome.game.player.data.{CardPoolData, CollectionData}
import com.handsome.game.player.{BaseManager, CachePath, PlayerDataManager}
import com.handsome.game.table.{GIndex, GTable}
import com.handsome.game.util.{DateUtil, RandomUtil}

import scala.util.Random

class CollectionManager(private val ctx: PlayerDataManager, saveDataJson: JsonNode)
    extends BaseManager[CollectionData](saveDataJson) {

    override def initData(): Unit = {}
    override def dailyRefresh(): Unit = {}

    def addCollection(id: Int, count: Int): Unit = {
        val exp = getCollectionDataById(id)
        exp.exp += count
        ctx.emit(CachePath.collectionData, id)
    }

    private def getUpgradeRequire(id: Int): Int = {
        val exp = getCollectionDataById(id)
        val tbl = GTable.collectionTblMap(id)
        val require = GIndex.collection.expByQualityAndLv.get(tbl.quality, exp.lv + 1)
        if (require != null) require else -1
    }

    @Handle(path = "upgradeCollection")
    def upgradeCollection(id: Int): Unit = {
        val exp = getCollectionDataById(id)
        val require = getUpgradeRequire(id)
        expect(require > 0, MaxLevel)
        expect(exp.exp >= require, ExpNotEnough)
        exp.exp -= require
        exp.lv += 1
        ctx.emit(CachePath.collectionData, id)
    }

    @PartialUpdate(path = "collectionData")
    def allCollection: Map[Int, CollectionExp] = data.collection

    def getCollectionDataById(id: Int): CollectionExp = {
        val exp = data.collection.getOrElse(id, null)
        if (exp == null) {
            val res = new CollectionExp(id, 0, 0)
            data.collection += (id -> res)
            res
        } else exp
    }

}
