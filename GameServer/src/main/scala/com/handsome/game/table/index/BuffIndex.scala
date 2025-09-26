package com.handsome.game.table.index

import com.google.common.collect.{HashBasedTable, Table}
import com.handsome.game.player.PlayerBuff.BuffParam
import com.handsome.game.player.PlayerBuff.Parser.parseBuffFormula
import com.handsome.game.table._
import com.handsome.game.util.CalculateUtil
import com.handsome.game.util.CalculateUtil.FormulaAst

private[table] object BuffIndex {

    val missionTblByBuffType: Table[Int, Int, Seq[MissionTbl]] = {
        val res = HashBasedTable.create[Int, Int, Seq[MissionTbl]]()
        GTable.missionTblList.foreach(t => {
            if (t.buffReward.size == 3) {
                val arr = res.get(t.buffReward(0), t.buffReward(1))
                if (arr != null) {
                    res.put(t.buffReward(0), t.buffReward(1), arr.appended(t))
                } else {
                    res.put(t.buffReward(0), t.buffReward(1), Array(t))
                }
            }
        })
        res
    }

    val collectionIdByBuffType: Table[Int, Int, Seq[Int]] = {
        val res = HashBasedTable.create[Int, Int, Seq[Int]]()

        def add(buffSeq: Seq[Int], tblId: Int) = {
            val arr = res.get(buffSeq(0), buffSeq(1))
            if (arr != null && !arr.contains(tblId)) {
                res.put(buffSeq(0), buffSeq(1), arr.appended(tblId))
            } else {
                res.put(buffSeq(0), buffSeq(1), Array(tblId))
            }
        }

        GTable.collectionBuffTblList.foreach(t => {
            if (t.buff1.size == 3) add(t.buff1, t.collectionId)
            if (t.buff2.size == 3) add(t.buff2, t.collectionId)
            if (t.buff3.size == 3) add(t.buff3, t.collectionId)
        })
        res
    }

    val propertyEffectByBuffType: Map[Int, Seq[Int]] = {
        val sorted = GTable.employeePropertyEffectTblList.sortBy(_.section)
        val t = Seq(27, 13, 28, 19, 16, 17, 2, 3, 30)
        val b = t.map {
            case 27 => sorted.map(_.facilityCapacity)
            case 13 => sorted.map(_.exploreProduce)
            case 28 => sorted.map(_.facilityCrit)
            case 19 => sorted.map(_.makeCrit)
            case 16 => sorted.map(_.exploreProbability)
            case 17 => sorted.map(_.exploreProbability)
            case 2 => sorted.map(_.facilityTimeReduce)
            case 3 => sorted.map(_.makeTimeReduce)
            case 30 => sorted.map(_.exploreTimeReduce)
        }
        t.zip(b).toMap
    }

    val propertySection: Seq[Int] =
        GTable.employeePropertyEffectTblList
            .sortBy(_.section)
            .map(_.section)
            .appended(999999)

    val cumulativeRechargeTblByBuffType: Map[Int, Seq[CumulativeRechargeTbl]] =
        GTable.cumulativeRechargeTblList.filter(_.skills.size == 3).groupBy(_.skills(0))

    val buffFormula: Map[Int, FormulaAst[BuffParam]] =
        GTable.buffConfigTblList.map(t => (t.buffType, parseBuffFormula(t.config))).toMap

    val finalDataTypeMap: Map[Int, String] = {
        GTable.buffConfigTblList.map(t => (t.buffType, t.finalType)).toMap
    }

    val employeeEverExistSkillBuffType: Seq[Int] = {
        buffFormula.filter(e => CalculateUtil.containKey(e._2, "ee")).keys.toSeq
    }


}
