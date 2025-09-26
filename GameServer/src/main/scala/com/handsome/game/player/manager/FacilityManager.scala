package com.handsome.game.player.manager

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.common.GameConstant
import com.handsome.common.GameErrorInfo.Facility._
import com.handsome.common.GameErrorInfo.Mission.LevelNotEnough
import com.handsome.common.annotation.{Handle, PartialUpdate, Update}
import com.handsome.game.entity.Item
import com.handsome.game.player.data.FacilityData
import com.handsome.game.player.data.FacilityData.MaterialStock
import com.handsome.game.player.{BaseManager, CachePath, PlayerDataManager}
import com.handsome.game.table.{GConfig, GIndex, GTable}
import com.handsome.game.util.{CalculateUtil, RandomUtil}

class FacilityManager(private val ctx: PlayerDataManager, saveDataJson: JsonNode)
    extends BaseManager[FacilityData](saveDataJson) {

    override def initData(): Unit = {
        // 初始化，数据校验修正
        val facilitySet = data.map.flatten.filter(_ > 1000).toSet
        // 初始化等级未初始化的建筑
        facilitySet.foreach(f => if (!data.level.contains(f)) data.level += (f -> 1))
        val hasBuildProduceFacility = facilitySet.filter(id => {
            val k = GTable.facilityTblMap(id).kind
            k == 0 || k == 2
        })
        val now = ctx.now
        hasBuildProduceFacility.foreach(id => {
            if (!data.materialStock.contains(id)) data.materialStock += (id -> new MaterialStock(id, 0L, now))
        })
        data.materialStock.keySet.diff(hasBuildProduceFacility).foreach(id => data.materialStock -= id)
    }

    override def dailyRefresh(): Unit = {}

    override def tick(): Unit = {
        refreshMaterialStock()
    }

    // 建筑的产量和最大库存
    private def produceInfo(id: Int): (Long, Long) = {
        val tbl = GTable.facilityTblMap(id)
        val attrTbl = GIndex.facility.facilityAttrTblByFacilityId(id)
        val lv = facilityLevelById(id)
        if (tbl.kind != 2) {
            // todo buff
            val capacityBuff = 1.0
            val produceBuff = 1.0
            val output = CalculateUtil.eval(attrTbl.attribute(0).replace("lv", lv.toString)) * produceBuff
            val maxStock = CalculateUtil.eval(attrTbl.attribute(1).replace("lv", lv.toString)) * capacityBuff
            (Math.floor(output).toLong, Math.floor(maxStock).toLong)
        } else {
            // todo buff
            val entertainmentBuff = 1.0
            val output = CalculateUtil.eval(attrTbl.attribute(0).replace("lv", lv.toString)) * entertainmentBuff
            val maxStock = output * GameConstant.Facility.coinFacilityCapacityLimit
            (Math.floor(output).toLong, Math.floor(maxStock).toLong)
        }
    }

    /** 刷新材料生产建筑的库存 */
    def refreshMaterialStock(): Unit = {
        val now = ctx.now
        val interval = GameConstant.Facility.stockFreshInterval
        var refreshKey = Set.empty[Int]
        data.materialStock.foreach(e => {
            val data = e._2
            val times = ((now - data.stamp) / interval).toInt
            if (times > 0) {
                // todo buff
                val crit = 0.0
                val produceTime = times + RandomUtil.happenedCount(crit, times)
                val (output, maxStock) = produceInfo(data.id)
                data.stock += produceTime * output
                data.stamp += times * interval
                refreshKey += data.id
                if (data.stock > maxStock) data.stock = maxStock
            }
        })
        if (refreshKey.nonEmpty) ctx.emit(CachePath.facilityMaterialStock, refreshKey)
    }

    /** 获取可建造建筑列表 */
    def facilityStock: Set[Int] = {
        GIndex.facility.buildableFacility.diff(facilityLevel.filter(_._2 > 0).keySet)
    }

    /** 检查目标位置是否可建造 */
    private def checkBuildable(facilityId: Int, x: Int, y: Int): Boolean = {
        val validPos = Set(4, 5, facilityId)
        val tbl = GTable.facilityTblMap(facilityId)
        if (tbl.area == 1) {
            validPos.contains(data.map(y)(x))
        } else {
            validPos.contains(data.map(y)(x)) && validPos.contains(data.map(y)(x + 1))
        }
    }

    /** 建筑升级消耗 */
    private def facilityUpgradeCost(facilityId: Int, level: Int): Array[Item] = {
        val attrTbl = GIndex.facility.facilityAttrTblByFacilityId(facilityId)
        val coin = Item(0, attrTbl.upgradeCoin(level))
        if (attrTbl.upgradeMaterial.nonEmpty) {
            must(attrTbl.upgradeMaterial.length == attrTbl.upgradeCount.length, "facility attr tbl upgradeMaterial and upgradeCount should equal")
            val halfLength = attrTbl.upgradeMaterial.length / 2
            var arr = Array(coin)
            if (attrTbl.upgradeMaterial(level) > -1) {
                arr = arr :+ Item(attrTbl.upgradeMaterial(level), attrTbl.upgradeCount(level))
            }
            if (attrTbl.upgradeMaterial(level + halfLength) > -1) {
                arr = arr :+ Item(attrTbl.upgradeMaterial(level + halfLength), attrTbl.upgradeCount(level + halfLength))
            }
            arr
        } else {
            Array(coin)
        }
    }

    /** 建造建筑 */
    @Handle(path = "buildFacility")
    def buildFacility(facilityId: Int, x: Int, y: Int): Unit = {
        val stock = facilityStock
        expect(stock.contains(facilityId), DoNotHaveThisFacility)
        expect(checkBuildable(facilityId, x, y), CanNotBuildHere)
        val cost = facilityUpgradeCost(facilityId, 0)
        ctx.knapsackManager.subItem(cost)
        val tbl = GTable.facilityTblMap(facilityId)
        if (tbl.area == 1) {
            data.map(y)(x) = facilityId
        } else {
            data.map(y)(x) = facilityId
            data.map(y)(x + 1) = facilityId
        }
        if (tbl.kind == 0 || tbl.kind == 2) {
            val now = ctx.now
            data.materialStock += (facilityId -> new MaterialStock(facilityId, 0L, now))
        }
        if (tbl.kind == 0) {
            val attrTbl = GIndex.facility.facilityAttrTblByFacilityId(facilityId)
            data.materialStock(facilityId).stock += attrTbl.upgradeReward(0)
        }
        data.level += (facilityId -> 1)
        ctx.emit(CachePath.facilityMap)
        ctx.emit(CachePath.facilityLevel)
    }

    /** 移动建筑 */
    @Handle(path = "moveFacility")
    def moveFacility(facilityId: Int, x: Int, y: Int): Unit = {
        must(facilityLevelById(facilityId) > 0, s"move a facility not exist $facilityId $x $y")
        expect(checkBuildable(facilityId, x, y), CanNotBuildHere)
        data.map.foreach(r => {
            for (i <- r.indices) {
                if (r(i) == facilityId) r(i) = defaultCaveId(i)
            }
        })
        val tbl = GTable.facilityTblMap(facilityId)
        if (tbl.area == 1) {
            data.map(y)(x) = facilityId
        } else {
            data.map(y)(x) = facilityId
            data.map(y)(x + 1) = facilityId
        }
        ctx.emit(CachePath.facilityMap)
    }

    /** 升级建筑 */
    @Handle(path = "upgradeFacility")
    def upgradeFacility(facilityId: Int): Unit = {
        must(facilityLevelById(facilityId) > 0, s"upgrade a facility not exist $facilityId")
        val curLv = data.level(facilityId)
        expect(curLv + 1 <= facilityLevelLimit, LevelNotEnough)
        val cost = facilityUpgradeCost(facilityId, curLv)
        ctx.knapsackManager.subItem(cost)
        val tbl = GTable.facilityTblMap(facilityId)
        if (tbl.kind == 0) {
            val attrTbl = GIndex.facility.facilityAttrTblByFacilityId(facilityId)
            data.materialStock(facilityId).stock += attrTbl.upgradeReward(curLv)
        }
        data.level += (facilityId -> (curLv + 1))
        ctx.emit(CachePath.facilityLevel)
    }

    /** 建筑等级限制 */
    private def facilityLevelLimit: Int = {
        val level = ctx.missionManager.level
        val tbl = GIndex.mission.missionLvTblByLevel(level)
        tbl.facilityLv
    }

    /** 可占领楼层限制 */
    private def floorOccupyLimit: Int = {
        val level = ctx.missionManager.level
        val tbl = GIndex.mission.missionLvTblByLevel(level)
        tbl.unlockFloor
    }

    private def defaultCaveId(x: Int) = if (x % 2 == 0) 4 else 5

    /** 占领楼层双倍钻石可获取的数量 */
    private var occupyDoubleDiamond = 0

    /** 占领楼层 */
    @Handle(path = "occupyMap")
    def occupyMap(x: Int, y: Int): Unit = {
        must(y < floorOccupyLimit, s"exceed occupy limit $floorOccupyLimit $y")
        must(GIndex.facility.battleMapTblByFloor.contains(y, x), s"floor not exist $x $y")
        if (data.completeStage.contains(y)) {
            val floor = data.completeStage(y)
            must(floor.contains(x + 1) && floor.contains(x - 1), s"need occupy near by floor $x $y")
        } else {
            val completeLastFloor = y == 2 || (data.completeStage.contains(y - 1) && data.completeStage(y - 1).length == 9)
            must(completeLastFloor && data.map(y)(x) == 3, s"need occupy near by floor $x $y")
        }
        if (!data.completeStage.contains(y)) data.completeStage += (y -> Array())
        must(!data.completeStage(y).contains(x), s"has occupy, $x $y")
        val tbl = GIndex.facility.battleMapTblByFloor.get(y, x)
        if (tbl.facility > 0) {
            val tblList = GIndex.facility.battleMapTblByFacility(tbl.facility)
            tblList.foreach(t => {
                data.completeStage += (y -> data.completeStage(y).appended(t.floor(1)))
                data.map(y)(t.floor(1)) = tbl.facility
            })
        } else {
            data.completeStage += (y -> data.completeStage(y).appended(x))
            data.map(y)(x) = defaultCaveId(x)
        }
        if (data.completeStage(y).contains(1)) {
            data.map(y)(0) = 1
        }
        if (data.completeStage(y).contains(9)) {
            data.map(y)(10) = 2
        }
        val rewardItem = Item.fromCoinDiamondItem(tbl.coin, tbl.diamond, tbl.item.concat(tbl.chest).map(_.toLong))
        occupyDoubleDiamond = tbl.diamond
        ctx.knapsackManager.addItem(rewardItem)
        ctx.emit(CachePath.facilityMapOccupied)
    }

    /** 占领楼层双倍钻石 */
    @Handle(path = "occupyMapDoubleDiamond")
    def occupyMapDoubleDiamond(): Item = {
        expect(occupyDoubleDiamond > 0, OccupyDoubleDiamondFail)
        val item = Item(1, occupyDoubleDiamond)
        occupyDoubleDiamond = 0
        ctx.knapsackManager.addItem(item)
        item
    }

    /** 战斗队伍最大人数 */
    def maxTeamCount: Int = data.level.keys.map(fId =>
        GTable.facilityTblMap(fId).kind match {
            case 4 => 1
            case 5 => 2
            case _ => 0
        }
    ).sum

    /** 生产建筑生产库存 */
    def materialStock: Map[Int, FacilityData.MaterialStock] = data.materialStock

    @PartialUpdate(path = "facilityMaterialStock")
    def clientMaterialStock: Map[Int, Long] = data.materialStock.map(e => e._1 -> e._2.stock)

    /** 完成的关卡 */
    @Update(path = "facilityMapOccupied")
    def completeStage: Map[Int, Array[Int]] = data.completeStage

    /** 员工上班情况 */
    @PartialUpdate(path = "facilityEmployeeWork")
    def employeeWork: Map[Int, Int] = data.employeeWork

    /** 地图 */
    @Update(path = "facilityMap")
    def map: Array[Array[Int]] = data.map

    /** 特定建筑的建筑等级 */
    def facilityLevelById(facilityId: Int): Int = if (data.level.contains(facilityId)) data.level(facilityId) else 0

    /** 全部建筑的等级 */
    @Update(path = "facilityLevel")
    def facilityLevel: Map[Int, Int] = data.level

    /** 看视频可以获取多少材料 */
    def videoMaterialObtainItemById(facilityId: Int): Item = {
        val tbl = GTable.facilityTblMap(facilityId)
        val attrTbl = GIndex.facility.facilityAttrTblByFacilityId(facilityId)
        val lv = facilityLevelById(facilityId)
        val count = CalculateUtil.eval(attrTbl.vedioCount(0).replace("lv", lv.toString))
        Item(tbl.formula(0), count)
    }

    /** 设置员工上班 */
    @Handle(path = "setEmployeeWork")
    def setEmployeeWork(facilityId: Int, employeeUniqueId: Int): Unit = {
        expect(facilityLevelById(facilityId) > 0, FacilityNotFound)
        if (employeeUniqueId == -1) {
            // todo 离线制作无法下班逻辑
            data.employeeWork += (facilityId -> employeeUniqueId)
        } else {
            val exp = ctx.employeeManager.getEmployeeByUniqueId(employeeUniqueId)
            expect(exp.level + 1 >= facilityWorkLevelRequire(facilityId), EmployeeLevelNotEnough)
            data.employeeWork.find(_._2 == employeeUniqueId) match {
                case Some(e) => {
                    data.employeeWork += (e._1 -> -1)
                    ctx.emit(CachePath.facilityEmployeeWork, e._1)
                }
                case None =>
            }
            // todo 离线制作无法下班逻辑
            data.employeeWork += (facilityId -> employeeUniqueId)
            ctx.emit(CachePath.facilityEmployeeWork, facilityId)
        }

    }

    /** 上班员工需要的最低等级 */
    private def facilityWorkLevelRequire(facilityId: Int): Int = {
        val lv = facilityLevelById(facilityId)
        if (lv < 1) return 0
        val lvLimitList = GConfig.facility.employeeWorkLevelRequire
        lvLimitList(lv - 1)
    }

    /** 收获库存 */
    @Handle(path = "harvestMaterial")
    def harvestMaterial(facilityId: Int): Item = {
        val stockData = data.materialStock(facilityId)
        val tbl = GTable.facilityTblMap(facilityId)
        val stock = stockData.stock
        if (stock > 0) {
            stockData.stock = 0
            val item = if (tbl.kind == 2) {
                Item(1, stock)
            } else {
                Item(tbl.formula(0), stock)
            }
            ctx.knapsackManager.addItem(item)
            item
        } else {
            Item.free
        }
    }

    /** 一键收菜 */
    @Handle(path = "harvestAllMaterial")
    def harvestAllMaterial(): Array[Item] = {
        // todo 无权限使用一键收菜
        val res = data.materialStock.map(e => {
            val (facilityId, stockData) = e
            val tbl = GTable.facilityTblMap(facilityId)
            val stock = stockData.stock
            if (stock > 0) {
                stockData.stock = 0
                val item = if (tbl.kind == 2) {
                    Item(1, stock)
                } else {
                    Item(tbl.formula(0), stock)
                }
                ctx.knapsackManager.addItem(item)
                item
            } else {
                Item.free
            }
        })
        res.toArray
    }

    /** 返回最大层数的index，而非层数 */
    def maxFloor: Int = {
        if (data.completeStage.isEmpty) {
            1
        } else {
            1 + data.completeStage.size
        }
    }
}
