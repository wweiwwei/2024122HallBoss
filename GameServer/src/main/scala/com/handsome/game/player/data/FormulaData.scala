package com.handsome.game.player.data

import com.fasterxml.jackson.annotation.JsonIgnore
import com.fasterxml.jackson.databind.annotation.JsonDeserialize
import com.handsome.game.entity.Item
import com.handsome.game.player.BaseGameData
import com.handsome.game.player.data.FormulaData.{FormulaExp, Order}
import com.handsome.game.table.GConfig

import scala.collection.mutable

class FormulaData extends BaseGameData {
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[FormulaExp])
    var level: Map[Int, FormulaExp] = Map.empty
    var slotLevel: Int = FormulaData.defaultSlotLevel
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[Order])
    var manufactureList: mutable.HashMap[Int, Order] = mutable.HashMap.empty

}

object FormulaData {
    class Order(val orderId: Int, val item: Item, var begin: Long, val timer: Long) {
        def canComplete(now: Long): Boolean = now >= begin + timer
    }
    class FormulaExp(val id: Int, var exp: Int, var level: Int)
    private val defaultSlotLevel = GConfig.formula.initSlot
}


