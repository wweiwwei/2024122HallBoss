package com.handsome.game.player.manager

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.common.GameErrorInfo
import com.handsome.common.GameErrorInfo.TreasureChest.{HasObtainAllPointReward, PointNotEnough}
import com.handsome.common.annotation.{Handle, Update}
import com.handsome.game.entity.Item
import com.handsome.game.player.data.TreasureChestData
import com.handsome.game.player.{BaseManager, CachePath, PlayerDataManager}
import com.handsome.game.table.{GIndex, GTable}
import com.handsome.game.util.RandomUtil

import scala.collection.mutable.ArrayBuffer

class TreasureChestManager(private val ctx: PlayerDataManager, saveDataJson: JsonNode)
    extends BaseManager[TreasureChestData](saveDataJson) {

    override def initData(): Unit = {}

    override def dailyRefresh(): Unit = {}

    private def getOpenReward(chestId: Int, count: Int): Array[Item] = {
        val tbl = GTable.treasureChestTblMap(chestId)
        val arr = ArrayBuffer.empty[Item]
        for (_ <- 1 to count) {
            if (tbl.coin.length == 3 && RandomUtil.isHappened(tbl.coin(0) / 10000.0)) {
                val count = RandomUtil.randomInt(tbl.coin(1), tbl.coin(2))
                arr.addOne(Item(0, count))
            }
            if (tbl.diamond.length == 3 && RandomUtil.isHappened(tbl.diamond(0) / 10000.0)) {
                val count = RandomUtil.randomInt(tbl.diamond(1), tbl.diamond(2))
                arr.addOne(Item(1, count))
            }
            if (tbl.collection.length == 3 && RandomUtil.isHappened(tbl.collection(0) / 10000.0)) {
                val (cId, weight) = GIndex.collection.collectionWeightByChestId(chestId)
                val id = cId(RandomUtil.getHappenedIndex(weight))
                val count = RandomUtil.randomInt(tbl.collection(1), tbl.collection(2))
                arr.addOne(Item(id, count))
            }
            for (i <- tbl.materialProbability.indices) {
                val p = tbl.materialProbability(i) / 10000.0
                if (RandomUtil.isHappened(p)) {
                    val id = tbl.materialId(i)
                    val count = RandomUtil.randomInt(tbl.materialMin(i), tbl.materialMax(i))
                    arr.addOne(Item(id, count))
                }
            }
        }
        Item.combineItem(arr)
    }

    @Handle(path = "openChest")
    def openChest(id: Int): Array[Item] = {
        must(GTable.treasureChestTblMap.contains(id), s"$id not chest id")
        val remain = ctx.knapsackManager.getStorageById(id)
        val count = if (remain > 10) 10 else remain.toInt
        ctx.knapsackManager.subItem(Item(id, count))
        val tbl = GTable.treasureChestTblMap(id)
        data.chestPoint += count * tbl.point
        data.openedCount += count
        val reward = getOpenReward(id, count)
        ctx.knapsackManager.addItem(reward)
        ctx.emit(CachePath.treasureChestData)
        reward
    }

    @Handle(path = "obtainChestPointReward")
    def obtainChestPointReward(): Array[Item] = {
        val lv = ctx.missionManager.level
        val tbl = data.hasGetPointReward match {
            case GIndex.treasureChest.finalPointId => raise(HasObtainAllPointReward)
            case 0 => GTable.treasureChestPointTblMap(GIndex.treasureChest.firstPointId)
            case _@id => GIndex.treasureChest.nextPointRewardIdMap(id)
        }
        expect(data.chestPoint >= tbl.point, PointNotEnough)
        val reward = Item.fromItemArray(tbl.reward.map(_.toLong)).map(i => if (i.id == 0) Item(0, lv) else i)
        ctx.knapsackManager.addItem(reward)
        data.hasGetPointReward = tbl.id
        ctx.emit(CachePath.treasureChestData)
        reward
    }

    @Update(path = "treasureChestData")
    def clientTreasureChestData: Map[String, Any] = Map(
        "openedCount" -> data.openedCount,
        "chestPoint" -> data.chestPoint,
        "hasGetPointReward" -> data.hasGetPointReward,
    )

}