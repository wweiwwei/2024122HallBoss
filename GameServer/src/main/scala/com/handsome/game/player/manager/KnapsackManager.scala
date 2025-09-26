package com.handsome.game.player.manager

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.common.GameConstant
import com.handsome.common.GameErrorInfo.Item.{CanNotExchange, FragCanOnlyComposeOneEmployee, ItemNotEnough}
import com.handsome.common.annotation.{Handle, PartialUpdate}
import com.handsome.game.entity.Item
import com.handsome.game.player.data.KnapsackData
import com.handsome.game.player.{BaseManager, CachePath, PlayerDataManager}
import com.handsome.game.table.{GIndex, GTable}

import scala.collection.mutable

class KnapsackManager(private val ctx: PlayerDataManager, saveDataJson: JsonNode)
    extends BaseManager[KnapsackData](saveDataJson) {

    override def initData(): Unit = {
        // 初始拥有全局皮肤
        if (!data.storage.contains(30076)) {
            data.storage(30076) = 1
            data.acc(30076) = 1
            data.accCost(30076) = 0
        }
    }
    override def dailyRefresh(): Unit = {}

    /** 添加物品 */
    def addItem(item: Item): Unit = {
        if (item.count == 0L) return
        if (GTable.collectionTblMap.contains(item.id)) {
            ctx.collectionManager.addCollection(item.id, item.count.toInt)
        } else if (GTable.statueItemTblMap.contains(item.id)) {
            // todo 适配幸运物
        } else if (GIndex.knapsack.knapsackItemIdSet.contains(item.id)) {
            if (data.storage.contains(item.id)) {
                data.storage(item.id) += item.count
                data.acc(item.id) += item.count
            } else {
                data.storage(item.id) = item.count
                data.acc(item.id) = item.count
                data.accCost(item.id) = 0L
            }
            ctx.emit(CachePath.storage, item.id)
        } else crash(s"can not add item $item")
    }

    /** 批量添加物品 */
    def addItem(itemList: Iterable[Item]): Unit = {
        itemList.foreach(i => addItem(i))
    }

    /** 检查库存是否足够 */
    def checkStorage(item: Item): Boolean = getStorageById(item.id) >= item.count

    /** 检查库存是否足够，参数为列表 */
    def checkStorage(itemList: Iterable[Item]): Boolean = itemList.forall(i => checkStorage(i))

    /** 消耗物品 */
    def subItem(item: Item): Unit = {
        if (item.count == 0L) return
        if (GTable.statueItemTblMap.contains(item.id)) {
            // todo 适配幸运物
        } else if (GIndex.knapsack.knapsackItemIdSet.contains(item.id)) {
            must(data.storage.contains(item.id), "sub item before storage init, param: " + item.toString)
            expect(checkStorage(item), ItemNotEnough)
            data.storage(item.id) -= item.count
            data.accCost(item.id) += item.count
            ctx.emit(CachePath.storage, item.id)
        } else crash(s"can not sub item $item")
    }

    /** 批量消耗物品 */
    def subItem(itemList: Iterable[Item]): Unit = {
        val combineItem = Item.combineItem(itemList)
        val enough = checkStorage(combineItem)
        if (enough) combineItem.foreach(i => subItem(i))
        else raise(ItemNotEnough)
    }

    /** 获取库存 */
    def getStorageById(id: Int): Long = data.storage.getOrElse(id, 0L)

    /** 获取累计消耗 */
    def getAccCostById(id: Int): Long = data.accCost.getOrElse(id, 0L)

    /** 获取累计获取 */
    def getAccById(id: Int): Long = data.acc.getOrElse(id, 0L)

    /** 获取库存数据 */
    @PartialUpdate(path = "storage")
    def getAllStorage: mutable.Map[Int, Long] = data.storage

    /** 碎片合成员工，并返回合成后员工的uniqueId */
    @Handle(path = "composeEmployeeFrag")
    def composeEmployeeFrag(fragId: Int): Int = {
        val employeeTbl = GIndex.employee.fragIdToEmployeeTbl(fragId)
        val allEmployee = ctx.employeeManager.allEmployee
        if (employeeTbl.unique > 0) {
            val hasEmployee = allEmployee.exists(e => e._2.id == employeeTbl.id)
            if (hasEmployee) raise(FragCanOnlyComposeOneEmployee)
        }
        subItem(Item(fragId, employeeTbl.frag(1)))
        ctx.employeeManager.addEmployeeById(employeeTbl.id) match {
            case Left(_) => crash("compose employee should not enter this case")
            case Right(e) => e.uniqueId
        }
    }

    /** 兑换物品 */
    @Handle(path = "exchangeItem")
    def exchangeItem(fromId: Int, toId: Int, count: Long): Item = {
        val canConvert = GIndex.knapsack.itemExchangeTableByFromIdAndToId.contains(fromId, toId)
        if (!canConvert) raise(CanNotExchange)
        val exchangeRate = GIndex.knapsack.itemExchangeTableByFromIdAndToId.get(fromId, toId)
        subItem(Item(fromId, count * exchangeRate))
        val reward = Item(toId, count)
        addItem(reward)
        reward
    }

    /** 开启可选宝箱 */
    @Handle(path = "openSelectableChest")
    def openSelectableChest(cost: Item, selectIndex: Int): Item = {
        val tbl = GTable.materialTblMap(cost.id)
        must(tbl.selectableReward.length >= 2, s"illegal chest id $Item $selectIndex")
        val selectableItems = Item.fromItemArray(tbl.selectableReward.map(_.toLong))
        must(selectIndex < selectableItems.length, s"illegal chest index $Item $selectIndex")
        subItem(cost)
        val reward = selectableItems(selectIndex).mul(cost.count)
        addItem(reward)
        reward
    }

    /** 万能碎片兑换员工碎片 */
    @Handle(path = "exchangeEmployeeFrag")
    def exchangeEmployeeFrag(fromId: Int, toId: Int, count: Long): Item = {
        val employeeTbl = GIndex.employee.fragIdToEmployeeTbl(toId)
        must(employeeTbl.quality == 3 && fromId == GameConstant.SFragId
            || employeeTbl.quality == 4 && fromId == GameConstant.SSFragId,
            "exchange quality not match")
        subItem(Item(fromId, count))
        val reward = Item(toId, count)
        addItem(reward)
        reward
    }

}
