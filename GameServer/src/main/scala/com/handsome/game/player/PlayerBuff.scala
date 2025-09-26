package com.handsome.game.player

import com.handsome.common.GameAssert
import com.handsome.game.table.{GIndex, GTable}
import com.handsome.game.util.CalculateUtil
import com.handsome.game.util.CalculateUtil.FormulaAst

object PlayerBuff {

    @inline private val debug = false

    def getBuffInt(ctx: PlayerDataManager, buffType: Int, targetId: Int = 0, employeeUniqueId: Int = -1): Int = {
        val f = GIndex.buff.buffFormula(buffType)
        val finalRes = f.evalInt(BuffParam(ctx, buffType, targetId, employeeUniqueId))
        if (debug) println(s"debug buff 计算完成 type${buffType} ${debugTypeInfo(buffType)} 最终值:${finalRes} targetId:${targetId} employeeId:${employeeUniqueId}")
        finalRes
    }

    def getBuffDouble(ctx: PlayerDataManager, buffType: Int, targetId: Int = 0, employeeUniqueId: Int = -1): Double = {
        val f = GIndex.buff.buffFormula(buffType)
        val finalRes = f.evalDouble(BuffParam(ctx, buffType, targetId, employeeUniqueId))
        if (debug) println(s"debug buff 计算完成 type${buffType} ${debugTypeInfo(buffType)} 最终值:${finalRes} targetId:${targetId} employeeId:${employeeUniqueId}")
        finalRes
    }

    case class BuffParam(ctx: PlayerDataManager, buffType: Int, targetId: Int, employeeUniqueId: Int)

    object BuffType {
        val DORMITORY = 1 //宿舍容量
        val PRODUCE_FACILITY = 2 //原材料产量
        val FORMULA_MANUFACTURE_TIME = 3 //食物制作耗时减少
        val ENTERTAINMENT = 4 //装饰物产量
        val RUBBISH_REWARD = 5 //垃圾收益
        val RUBBISH_WEIGHT = 6 //垃圾钻石概率
        val THIEF_REWARD = 7 //小偷收益
        val THIEF_WEIGHT = 8 //小偷钻石概率
        val EMPLOYEE_HIT_THIEF = 9 //员工打小偷
        val EMPLOYEE_PICK_RUBBISH = 10 //员工捡垃圾
        val MATERIAL_SHOP_DISCOUNT = 11 //商店折扣
        val MINE_DOUBLE_PROBABILITY = 12 //挖矿双倍收益
        val EXPLORE_PRODUCE = 13 //探险收益
        val RARE_ITEM = 14 //某类收益产出概率提升（挖矿、垃圾、小偷、探险）
        val EMPLOYEE_POWER_RECOVER = 15 //员工体力回复
        val EXPLORE_SPECIAL_ITEM = 16 //出差特殊材料获取概率
        val EXPLORE_NOTE = 17 //出差事件概率
        val FACILITY_UPGRADE_REQUIRE = 18 //建筑升级金币需求
        val FORMULA_MANUFACTURE_CRIT = 19 //食物暴击
        val FORMULA_MATERIAL_FREE = 20 //制作食物不消耗材料概率
        val EXPLORE_CRIT = 21 //出差收益翻倍概率
        val MINE_REWARD = 22 //挖矿结算收益提升
        val ORDER_PRICE = 23 //订单价格
        val ITEM_PRICE = 24 //物品价格
        val HAMSTER_ORDER_INTERVAL = 25 //员工订单间隔
        val RARE_EMPLOYEE_REFRESH = 26 //S级员工刷新概率
        val FACILITY_CAPACITY = 27 //原材料和娱乐设施建筑容量
        val FACILITY_CRIT = 28 //原材料和娱乐设施产出翻倍概率
        val FACILITY_TIME = 29 //原材料和娱乐设施生产间隔
        val EXPLORE_TIME = 30 //探险时间减少
        val FORMULA_MANUFACTURE_MATERIALS_REDUCE = 31 // 制作材料减少
        val ORDER_TROPHY = 32 //订单奖杯
        val EMPLOYEE_POWER_RECOVER_TIME_REDUCE = 33 // 员工恢复体力间隔降低
        val REDUCE_LUCKY_ITEM_COST = 34 // 减少幸运物品消耗
        val REDUCE_LUCKY_COIN_COST = 35 // 减少幸运物制作金币消耗
        val PRODUCE_RANK2_LUCKY_ITEM = 36 // 概率制作出二级幸运物
        val FORMULA_SUBMIT_RATIO = 37 // 做菜多倍交付倍率(需称号达标后开启)
        val AUTOMAKE_LIST_COUNT = 38 //一键自动做菜最大队列数(需解锁)
        val MINE_AUTO_FIGHT = 39 //古井挖矿自动战斗,暂时废弃
        val BOSS_ORDER_SCALE = 40 //boss订单倍率
    }


    object Parser {

        private val symbolGetValue = (key: String, p: BuffParam) => {
            key match {
                case "mi" => getMissionBuff(p)
                case "co" => getCollectionBuff(p)
                case "es" => getEmployeeSkillBuff(p)
                case "ep" => getEmployeePropertyBuff(p)
                case "ee" => getEmployeeEverExistBuff(p)
                case "cu" => getCumulativeRechargeBuffAcc(p)
                case "ce" => getCumulativeRechargeBuffMax(p)
                case "mf" => getMonthCard1Buff(p)
                case "ms" => getMonthCard2Buff(p)
                case "sk" => getGlobalSkinBuff(p)
                case "he" => getHeadFrameBuff(p)
                case "lv" => getLevelBuff(p)
                case _ => GameAssert.crash(s"buff symbol error $this")
            }
        }

        private val symbolEvalInt: (String, BuffParam) => Int = (key: String, p: BuffParam) => {
            val res = symbolGetValue(key, p)
            if (debug) println(s"debug buff type${p.buffType} ${debugTypeInfo(p.buffType)} key ${key}:${debugSymbolInfo(key)}:${res} employeeId:${p.employeeUniqueId}")
            res
        }

        private val symbolEvalDouble: (String, BuffParam) => Double = (key: String, p: BuffParam) => {
            val res = symbolGetValue(key, p) * 0.0001
            if (debug) println(s"debug buff type${p.buffType} ${debugTypeInfo(p.buffType)} key ${key}:${debugSymbolInfo(key)}:${res} employeeId:${p.employeeUniqueId}")
            res
        }

        def parseBuffFormula(str: String): FormulaAst[BuffParam] = {
            val symbolKeyList = Array("mi", "co", "es", "ep", "ee", "cu", "ce", "mf", "ms", "sk", "he", "lv")
            val res = CalculateUtil.parseFormulaAst[BuffParam](str, symbolKeyList)
            CalculateUtil.bindIntFunc(res, symbolEvalInt)
            CalculateUtil.bindDoubleFunc(res, symbolEvalDouble)
            res
        }

        private def getMissionBuff(p: BuffParam): Int = {
            var res = 0
            val arr = GIndex.buff.missionTblByBuffType.get(p.buffType, p.targetId)
            if (arr != null) arr.foreach(t => if (p.ctx.missionManager.isMissionComplete(t.id)) res += t.buffReward(2))
            if (p.targetId != 0) {
                val arr2 = GIndex.buff.missionTblByBuffType.get(p.buffType, 0)
                arr2.foreach(t => if (p.ctx.missionManager.isMissionComplete(t.id)) res += t.buffReward(2))
            }
            res
        }

        private def getCollectionBuff(p: BuffParam): Int = {
            var res = 0
            def addBuff(arr: Seq[Int]): Unit = {
                if (arr.size == 3 && arr(0) == p.buffType && (arr(1) == p.targetId || arr(1) == 0)) {
                    res += arr(2)
                }
            }
            val arr = GIndex.buff.collectionIdByBuffType.get(p.buffType, p.targetId)
            if (arr != null) arr.foreach(id => {
                val exp = p.ctx.collectionManager.getCollectionDataById(id)
                if (exp.lv != 0) {
                    val buffTbl = GIndex.collection.collectionBuffTblByIdAndLv.get(id, exp.lv)
                    addBuff(buffTbl.buff1)
                    addBuff(buffTbl.buff2)
                    addBuff(buffTbl.buff3)
                }
            })
            res
        }

        private def getEmployeeSkillBuff(p: BuffParam): Int = {
            if (p.employeeUniqueId < 0) return 0
            val e = p.ctx.employeeManager.getEmployeeByUniqueId(p.employeeUniqueId, defaultNull = true)
            if (e == null) return 0
            var res = 0
            e.skills.foreach(sId => {
                val tbl = GTable.skillsTblMap(sId)
                if (tbl.buffType(0) == p.buffType && (tbl.buffType(1) == p.targetId || tbl.buffType(1) == 0)) {
                    res += tbl.buffType(2)
                }
            })
            res
        }

        private def getEmployeePropertyBuff(p: BuffParam): Int = {
            if (!GIndex.buff.propertyEffectByBuffType.contains(p.buffType)) return 0
            if (p.employeeUniqueId < 0) return 0
            val e = p.ctx.employeeManager.getEmployeeByUniqueId(p.employeeUniqueId, defaultNull = true)
            if (e == null) return 0
            val values = GIndex.buff.propertyEffectByBuffType(p.buffType)
            val section = GIndex.buff.propertySection
            val attr = p.buffType match {
                case 27 | 13 => e.property.strength
                case 28 | 19 | 16 | 17 => e.property.wit
                case 2 | 3 | 30 => e.property.speed
            }
            var res = 0
            for (i <- 0 until section.size - 1 if attr > section(i)) {
                if (attr > section(i + 1)) {
                    res += values(i) * (section(i + 1) - section(i))
                } else {
                    res += values(i) * (attr - section(i))
                }
            }
            res
        }

        private def getEmployeeEverExistBuff(p: BuffParam): Int = {
            p.ctx.employeeManager.getEverExistEmployeeBuff(p.buffType)
        }

        private def getCumulativeRechargeBuffAcc(p: BuffParam): Int = {
            val tbl = GIndex.buff.cumulativeRechargeTblByBuffType.getOrElse(p.buffType, null)
            if (tbl == null) return 0
            var res = 0
            val pay = p.ctx.cumulativeRechargeManager.totalPay
            tbl.foreach(t => if (pay >= t.chargeCumulative) res += t.skills(2))
            res
        }

        private def getCumulativeRechargeBuffMax(p: BuffParam): Int = {
            val tbl = GIndex.buff.cumulativeRechargeTblByBuffType.getOrElse(p.buffType, null)
            if (tbl == null) return 0
            var res = 0
            val pay = p.ctx.cumulativeRechargeManager.totalPay
            tbl.foreach(t => if (pay >= t.chargeCumulative && t.skills(2) > res) res = t.skills(2))
            res
        }

        private def getMonthCard1Buff(p: BuffParam): Int = {
            if (!p.ctx.chargeManager.isMonthCard1) return 0
            p.buffType match {
                case 2 | 4 => 1000
                case _ => 0
            }
        }

        private def getMonthCard2Buff(p: BuffParam): Int = {
            if (!p.ctx.chargeManager.isMonthCard2) return 0
            p.buffType match {
                case 31 => 1000
                case _ => 0
            }
        }

        private def getGlobalSkinBuff(p: BuffParam): Int = {
            p.buffType match {
                case 2 | 4 => p.ctx.skinManager.globalSkinInUse match {
                    case 30077 => 500
                    case _ => 0
                }
                case _ => 0
            }
        }

        private def getHeadFrameBuff(p: BuffParam): Int = {
            p.buffType match {
                case 2 | 4 => p.ctx.avatar.headFrame match {
                    case 30804 => 200
                    case 30805 => 100
                    case 30806 => 50
                    case _ => 0
                }
                case _ => 0
            }
        }

        private def getLevelBuff(p: BuffParam): Int = {
            p.buffType match {
                case 4 => p.ctx.missionManager.levelTbl.coinFacility
                case 31 => p.ctx.missionManager.levelTbl.materialReduce
                case _ => 0
            }
        }
    }


    private val debugTypeInfo = Map(
        1 -> "宿舍容量",
        2 -> "原材料产量",
        3 -> "食物制作耗时减少",
        4 -> "装饰物产量",
        5 -> "垃圾收益",
        6 -> "垃圾钻石概率",
        7 -> "小偷收益",
        8 -> "小偷钻石概率",
        9 -> "员工打小偷",
        10 -> "员工捡垃圾",
        11 -> "商店折扣",
        12 -> "挖矿双倍收益",
        13 -> "探险收益",
        14 -> "某类收益产出概率提升（挖矿、垃圾、小偷、探险）",
        15 -> "员工体力回复",
        16 -> "出差特殊材料获取概率",
        17 -> "出差事件概率",
        18 -> "建筑升级金币需求",
        19 -> "食物暴击",
        20 -> "制作食物不消耗材料概率",
        21 -> "出差收益翻倍概率",
        22 -> "挖矿结算收益提升",
        23 -> "订单价格",
        24 -> "物品价格",
        25 -> "员工订单间隔",
        26 -> "S级员工刷新概率",
        27 -> "原材料和娱乐设施建筑容量",
        28 -> "原材料和娱乐设施产出翻倍概率",
        29 -> "原材料和娱乐设施生产间隔",
        30 -> "探险时间减少",
        31 -> "制作材料减少",
        32 -> "订单奖杯",
        33 -> "员工恢复体力间隔降低",
        34 -> "减少幸运物品消耗",
        35 -> "减少幸运物制作金币消耗",
        36 -> "概率制作出二级幸运物",
        37 -> "做菜多倍交付倍率(需称号达标后开启)",
        38 -> "一键自动做菜最大队列数(需解锁)",
        39 -> "古井挖矿自动战斗,暂时废弃",
        40 -> "boss订单倍率",
    )

    private val debugSymbolInfo = Map(
        "mi" -> "科技",
        "co" -> "许愿树",
        "es" -> "员工技能（员工入驻，探险才生效）",
        "ep" -> "员工属性（员工入驻，探险才生效）",
        "ee" -> "员工全局技能（持有员工生效，拥有同类技能效果最大的生效）",
        "cu" -> "累充（将已解锁的叠加在一起）",
        "ce" -> "累充（已解锁的选取效果最大的生效）",
        "mf" -> "超值月卡",
        "ms" -> "至尊月卡",
        "sk" -> "全局皮肤",
        "he" -> "头像框",
        "lv" -> "等级加成",
    )

}