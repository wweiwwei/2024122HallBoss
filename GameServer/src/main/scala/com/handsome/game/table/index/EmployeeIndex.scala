package com.handsome.game.table.index

import com.google.common.collect.{HashBasedTable, Table}
import com.handsome.game.table._

private[table] object EmployeeIndex extends BaseIndex {
    /** 以员工品质查找EmployeeFragTbl */
    val employeeFragTblByQuality: Map[Int, EmployeeFragTbl] = makeIndexMap[Int, EmployeeFragTbl](GTable.employeeFragTblList, t => t.quality)
    /** 以员工品质和星级查找StarBattleTbl */
    val starBattleTblByQualityAndStar: Table[Int, Int, StarBattleTbl] = makeIndexTable(GTable.starBattleTblList, t => (t.quality, t.star))
    /** 从碎片id查找员工表 */
    val fragIdToEmployeeTbl: Map[Int, EmployeeTbl] = GTable.employeeTblList.filter(t => t.frag.nonEmpty).map(t => (t.frag(0), t)).toMap
    /** 以员工品质和等级查找所需经验值 */
    val employeeExpRequireByQualityAndLevel: Table[Int, Int, Int] = {
        val config = GConfig.employee.expByQualityRatio
        val res = HashBasedTable.create[Int, Int, Int]()
        for (quality <- 0 to 4) {
            GTable.employeeExpTblList.foreach(t => {
                val qualityIndex = if (quality > 3) 3 else quality
                res.put(quality, t.level, Math.floor(t.expRequire.toDouble * config(qualityIndex).toDouble / 10000.0).toInt)
            })
        }
        res
    }
    /** 以员工品质查找最大等级 */
    val employeeMaxLevelByQuality: Map[Int, Int] = {
        val config = GConfig.employee.levelLimit
        val seq = for (quality <- 0 to 4) yield (quality, config(if (quality > 3) 3 else quality))
        seq.toMap
    }
    /** 以员工品质查找上限突破后的最大等级 */
    val employeeSurmountMaxLevelByQuality: Map[Int, Int] = {
        val config = GConfig.employee.levelLimitAfterSurmount
        val seq = for (quality <- 0 to 4) yield (quality, config(if (quality > 3) 3 else quality))
        seq.toMap
    }
    /** 以员工品质和等级查找员工解雇是返还的经验石 */
    val employeeDismissReturnExpByQualityAndLevel: Table[Int, Int, Int] = {
        val res = HashBasedTable.create[Int, Int, Int]()
        for (quality <- 0 to 4) {
            val expByLevel = employeeExpRequireByQualityAndLevel.row(quality)
            val keySet = expByLevel.keySet
            val levels: Array[Int] = new Array[Int](keySet.size())
            var i = 0
            keySet.forEach(e => {
                levels(i) = e
                i += 1
            })
            levels.appended(levels.max + 1).foreach(lv => {
                var stone = 0
                levels.filter(_ < lv).foreach(stone += expByLevel.get(_))
                res.put(quality, lv, stone)
            })
        }
        res
    }
    /** 以员工品质和等级查找员工解雇时返还的商业宝典，注意升星和解雇不同 */
    val employeeDismissReturnBookByQualityAndBreakLevel: Table[Int, Int, Int] = {
        val res = HashBasedTable.create[Int, Int, Int]()
        GTable.employeeFragTblList.foreach(t => {
            val zip = t.require.zipWithIndex
            zip.foreach(ele => {
                val (require, i) = ele
                res.put(t.quality, i + 1, t.fragReturn + zip.filter(e => e._2 < i).map(_._1).sum)
            })
        })
        res
    }
    /** 以员工品质和等级查找员工作为升星材料时返还的商业宝典，注意升星和解雇不同 */
    val employeeUpStarReturnBookByQualityAndBreakLevel: Table[Int, Int, Int] = {
        val res = HashBasedTable.create[Int, Int, Int]()
        GTable.employeeFragTblList.foreach(t => {
            val zip = t.require.zipWithIndex
            zip.foreach(ele => {
                val (require, i) = ele
                res.put(t.quality, i + 1, zip.filter(e => e._2 < i).map(_._1).sum)
            })
        })
        res
    }
    /** 以员工星级查找UpStarTbl */
    val upStarTblByStar: Map[Int, UpStarTbl] = makeIndexMap[Int, UpStarTbl](GTable.upStarTblList, t => t.star)
    /** 以员工星级查找作为升星材料的价值 */
    val employeeAsUpStarCostByStar: Map[Int, Int] = {
        val upStarTbl = GTable.upStarTblList
        upStarTbl.map(t => (t.star, 1 + upStarTbl.filter(_.number <= t.number).map(_.number).sum)).appended((0, 1)).toMap
    }
}
