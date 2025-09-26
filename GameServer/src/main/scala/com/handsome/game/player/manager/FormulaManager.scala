package com.handsome.game.player.manager

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.common.GameAssert
import com.handsome.common.GameErrorInfo.Formula.{OrderNotComplete, OrderNotFount, SlotMaxLevel}
import com.handsome.common.annotation.{Handle, PartialUpdate, Update}
import com.handsome.game.entity.Item
import com.handsome.game.player.data.FormulaData
import com.handsome.game.player.data.FormulaData.{FormulaExp, Order}
import com.handsome.game.player.{BaseManager, CachePath, PlayerDataManager}
import com.handsome.game.table.{GConfig, GIndex}

import scala.collection.mutable

class FormulaManager(private val ctx: PlayerDataManager, saveDataJson: JsonNode)
    extends BaseManager[FormulaData](saveDataJson) {

    override def initData(): Unit = {}
    override def dailyRefresh(): Unit = {}
    def unlockedFormula: Set[Int] = Set.empty

    private def formulaExpById(id: Int): FormulaExp = {
        data.level.get(id) match {
            case Some(exp) => exp
            case None =>
                val exp = new FormulaExp(id, 0, 0)
                data.level += (id -> exp)
                exp
        }
    }

    private def addExp(id: Int, exp: Int): Unit = {
        val e = formulaExpById(id)
        var remain = exp
        while (remain > 0) {
            val limit = formulaLevelLimit
            if (e.level >= limit) {
                remain = 0
            } else {
                val tbl = GIndex.formula.formulaAttrTblByFormulaIdAndLevel.get(id, e.level + 1)
                if (tbl == null) {
                    remain = 0
                } else {
                    val require = tbl.condition(0)
                    if (e.exp + remain >= require) {
                        remain -= require - e.exp
                        e.level += 1
                        e.exp = 0
                    } else {
                        e.exp += remain
                    }
                }
            }
        }
        ctx.emit(CachePath.formulaLevel, id)
    }

    @PartialUpdate(path = "formulaLevel")
    def formulaLevel: Map[Int, FormulaExp] = data.level

    @Update(path = "slotLevel")
    def slotLevel: Int = data.slotLevel

    @PartialUpdate(path = "manufactureList")
    def manufactureList: mutable.HashMap[Int, FormulaData.Order] = data.manufactureList

    private def formulaLevelLimit: Long = ctx.missionManager.levelTbl.fomulaLv - 1

    @Handle(path = "makeFood")
    def makeFood(id: Int): Unit = {
        must(unlockedFormula.contains(id), s"make food unlock $id")
        if (data.manufactureList.size >= data.slotLevel) {
            // 先收菜
            val now = ctx.now
            val canGather = data.manufactureList.find(e => e._2.canComplete(now))
            canGather match {
                case Some(e) =>
                    _gatherFood(e._2)
                    _addOrder(id)
                case None => raise(OrderNotComplete)
            }
        } else {
            _addOrder(id)
        }
    }

    private def _addOrder(id: Int): Unit = {
        // todo 暴击buff
        val item = Item(id, 1)
        val begin = ctx.now
        // todo 时间buff
        val duration = 1000
        val k = (0 until data.slotLevel).find(i => data.manufactureList.contains(i))
        k match {
            case Some(i) =>
                data.manufactureList.put(i, new Order(i, item, begin, duration))
                addExp(id, 1)
                ctx.emit(CachePath.manufactureList, i)
            case None => crash("can not insert order")
        }
    }

    private def _gatherFood(order: Order): Unit = {
        data.manufactureList.remove(order.orderId)
        ctx.knapsackManager.addItem(order.item)
        ctx.emit(CachePath.manufactureList, order.orderId)
    }

    @Handle(path = "gatherFood")
    def gatherFood(index: Int): Unit = {
        data.manufactureList.get(index) match {
            case Some(o) =>
                val now = ctx.now
                expect(o.canComplete(now), OrderNotComplete)
                _gatherFood(o)
            case None => raise(OrderNotFount)
        }
    }

    @Handle(path = "accMakeFood")
    def accMakeFood(index: Int): Unit = {
        data.manufactureList.get(index) match {
            case Some(o) =>
                val cost = GConfig.formula.accelerateCookDiamond
                ctx.knapsackManager.subItem(Item(1, cost))
                o.begin = 0L
                ctx.emit(CachePath.manufactureList, index)
            case None => raise(OrderNotFount)
        }
    }

    @Handle(path = "accMakeFoodAndAddOrder")
    def accMakeFoodAndAddOrder(id: Int): Unit = {
        val o = data.manufactureList.maxBy(o => o._2.begin + o._2.timer)
        accMakeFood(o._1)
        makeFood(id)
    }

    @Handle(path = "upgradeSlot")
    def upgradeSlot(isDiamond: Boolean): Unit = {
        expect(GConfig.formula.slotExtendCoin.size > data.slotLevel, SlotMaxLevel)
        if (isDiamond) {
            val cost = GConfig.formula.slotExtendDiamond(data.slotLevel)
            ctx.knapsackManager.subItem(Item(1, cost))
            data.slotLevel += 1
            ctx.emit(CachePath.slotLevel)
        } else {
            val cost = GConfig.formula.slotExtendCoin(data.slotLevel)
            ctx.knapsackManager.subItem(Item(0, cost))
            data.slotLevel += 1
            ctx.emit(CachePath.slotLevel)
        }
    }

    @Handle(path = "batchMakeFood")
    def batchMakeFood(): Unit = {
        // todo
    }

    @Handle(path = "setAutoMakeTask")
    def setAutoMakeTask(target: Item): Unit = {
        // todo
    }

    @Handle(path = "gatherAutoMakeTask")
    def gatherAutoMakeTask(index: Int): Map[String, Any] = {
        // todo
        Map()
    }


}
