package com.handsome.game.entity

import com.handsome.game.table.{GIndex, GTable}
import com.handsome.common.{GameAssert, GameException}

import scala.collection.mutable.ArrayBuffer

case class Item(id: Int, count: Long) {

    GameAssert.must(GIndex.knapsack.legalItemIdSet.contains(id), s"item id $id error")
    GameAssert.must(count >= 0, s"item count $count error")

    def mul(scale: Long): Item = {
        if (GTable.statueItemTblMap.contains(id)) {
            val c = count / 100L
            val lv = count % 100L
            Item(id, (c * scale) * 100 + lv)
        } else {
            Item(id, count * scale)
        }
    }

    def add(other: Item): Item = {
        GameAssert.must(other.id == id, s"can not add a item of different id $this $other")
        // todo 兼容幸运物
        Item(id, count + other.count)
    }

    def sub(other: Item): Item = {
        GameAssert.must(other.id == id, s"can not sub a item of different id $this $other")
        // todo 兼容幸运物
        Item(id, count - other.count)
    }

}

object Item {
    val free: Item = Item(0, 0)

    def fromCoinDiamondItem(coin: Long, diamond: Long, itemSeq: Seq[Long]): ArrayBuffer[Item] = {
        val res = ArrayBuffer[Item]()
        if (coin > 0) res.addOne(Item(0, coin))
        if (diamond > 0) res.addOne(Item(1, diamond))
        res.addAll(fromItemArray(itemSeq))
    }

    def fromItemArray(itemArray: Seq[Long]): Array[Item] =
        itemArray.grouped(2)
            .filter(_.length == 2)
            .map(arr => Item(arr(0).toInt, arr(1)))
            .toArray

    def combineItem(items: Iterable[Item]): Array[Item] = {
        val res: ArrayBuffer[Item] = ArrayBuffer()
        items.groupBy(i => i.id)
            .foreach(kv => {
                val (id, items) = kv
                if (GTable.statueItemTblMap.contains(id)) {
                    res.addAll(items)
                } else {
                    res.addOne(Item(id, items.map(_.count).sum))
                }
            })
        res.toArray
    }

    def fromIdAndCountArray(idSeq: Seq[Int], countSeq: Seq[Long]): Seq[Item] = {
        GameAssert.must(idSeq.length == countSeq.length, s"id array must has same length as count array, idArr = ${idSeq.mkString("Array(", ", ", ")")} countArr = ${countSeq.mkString("Array(", ", ", ")")} ")
        idSeq.zip(countSeq).map(e => Item(e._1, e._2))
    }
}