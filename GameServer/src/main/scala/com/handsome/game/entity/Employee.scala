package com.handsome.game.entity

import com.handsome.game.table.{EmployeeTbl, GIndex, GTable}
import com.fasterxml.jackson.annotation.JsonIgnore
import com.handsome.common.GameErrorInfo.Employee.{EmployeeMaxBreak, EmployeeMaxLevel}
import com.handsome.common.{GameConstant, GameErrorInfo, GameAssert}
import com.handsome.game.util.RandomUtil

import scala.util.Random

class Employee(var uniqueId: Int, var id: Int) {

    import Employee._

    var offset: Seq[Int] = Seq.empty // 默认值非合法，需要初始化
    var grow: Seq[Double] = Seq.empty // 默认值非合法，需要初始化
    var level: Int = 0
    var breakLevel: Int = 1
    var currentPower: Double = 0.0
    var skills: Seq[Int] = Seq.empty // 默认值非合法，需要初始化
    var resetBase: Int = 10
    var lastPowerRefreshTime: Long = 0L
    var star: Int = 0
    var godList: Seq[Employee.GodItem] = Seq.fill(6)(Employee.GodItem.empty)
    var surmount: Employee.Surmount = Employee.Surmount()

    def copy(): Employee = {
        val e = new Employee(uniqueId, id)
        e.offset = offset
        e.grow = grow
        e.level = level
        e.breakLevel = breakLevel
        e.currentPower = currentPower
        e.skills = skills
        e.resetBase = resetBase
        e.lastPowerRefreshTime = lastPowerRefreshTime
        e.star = star
        e.godList = godList
        e.surmount = surmount
        e
    }

    /** 初始化数据 */
    def dataInit(): Unit = {
        if (offset.isEmpty || grow.isEmpty) {
            val initData = randomInitProperty(id)
            offset = initData._1
            grow = initData._2
        }
        if (skills.isEmpty) {
            skills = initSkill(id)
        }
    }

    def maxLv: Int = if (isEmployeeSurmount) {
        GIndex.employee.employeeMaxLevelByQuality(tbl.quality)
    } else {
        GIndex.employee.employeeSurmountMaxLevelByQuality(tbl.quality)
    } - 1

    @JsonIgnore
    def isMaxLv: Boolean = level >= maxLv

    def expRequire: Int = if (isMaxLv) -1 else GIndex.employee.employeeExpRequireByQualityAndLevel.get(tbl.quality, level + 1)

    def maxStar: Int = if (tbl.quality < 3) 0
    else if (isEmployeeSurmount) 6
    else 5

    @JsonIgnore
    def isMaxStar: Boolean = star >= maxStar

    /** 升级，不会扣除材料，需要外部自行判断材料消耗 */
    def upgrade(playerLevel: Int): Unit = {
        GameAssert.expect(!isMaxLv && GIndex.mission.missionLvTblByLevel(playerLevel).levelMax - 1 >= level, EmployeeMaxLevel)
        level += 1
    }

    def maxBreak: Int = {
        val fragTbl = GIndex.employee.employeeFragTblByQuality(tbl.quality)
        if (isEmployeeSurmount) {
            fragTbl.lv.size
        } else {
            Math.min(6, fragTbl.lv.size)
        }
    }

    @JsonIgnore
    def isMaxBreak: Boolean = breakLevel >= maxBreak

    /** 突破，不会扣除材料，需要外部自行判断材料消耗 */
    def break(): Int = {
        GameAssert.expect(!isMaxBreak, EmployeeMaxBreak)
        breakLevel += 1
        val t = tbl
        val skillCount = t.skillGet.count(breakRequire => breakLevel - 1 >= breakRequire) + (if (t.specialSkill.nonEmpty && t.specialSkill(0) > 0) 1 else 0)
        if (skills.size >= skillCount) {
            -1
        } else {
            val newSkill = RandomUtil.randomElement(t.skills)
            skills = skills.appended(newSkill)
            newSkill
        }
    }

    /** 突破需求，达到最大突破时返回-1 */
    def breakRequire: Int = if (isMaxBreak) -1
    else GIndex.employee.employeeFragTblByQuality(tbl.quality).require(breakLevel)

    /** 升星 */
    def upStar(count: Int): Unit = star += count

    /** 保存重置属性的结果 */
    def savePropertyResult(res: (Seq[Int], Seq[Double])): Unit = {
        offset = res._1
        grow = res._2
    }

    /** 获取一次重置属性的结果，不会改变属性，但保底会被刷新 */
    def resetPropertyResult(): (Seq[Int], Seq[Double]) = {
        val t = tbl
        val o = t.propertyOffset.map(o => RandomUtil.randomInt(0, o))
        val qualityList = Array(0, 0, 0, 0).map(q => resetBase + RandomUtil.randomInt(0, 100 - resetBase))
        val g = qualityList.zipWithIndex.map(e => {
            val min = t.propertyGrowMin(e._2)
            val max = t.propertyGrowMax(e._2)
            val quality = e._1.toDouble / 100.0
            (RandomUtil.randomInt(min, max).toDouble * quality) / 100.0
        })
        if (qualityList.exists(q => q >= 90)) {
            resetBase = 10
        } else {
            resetBase += 5
        }
        (o, g)
    }

    /** 保存重置技能的结果 */
    def saveSkillResult(skillList: Seq[Int]): Unit = skills = skillList

    /** 获取一次重置技能的结果，不会改变任何数据 */
    def resetSkillResult(lockIndex: Seq[Int]): Seq[Int] = {
        val t = tbl
        skills.zipWithIndex.map(e => {
            val originSkill = e._1
            val index = e._2
            if (index == 0 && t.specialSkill.nonEmpty) {
                originSkill
            } else if (lockIndex.contains(index)) {
                originSkill
            } else {
                RandomUtil.randomElement(t.skills)
            }
        })
    }

    /** 技能附加属性 */
    private def skillProperty: EmployeeProperty = {
        val res = Array(0, 0, 0, 0, 0) // 索引0用不上
        skills.foreach(s => {
            val skillTbl = GTable.skillsTblMap(s)
            if (skillTbl.buffType(0) == 0L) {
                res(skillTbl.buffType(1)) += skillTbl.buffType(2)
            }
        })
        EmployeeProperty(res(1), res(2), res(3), res(4))
    }

    /** 基础属性 */
    private def baseProperty: EmployeeProperty = {
        val t = tbl
        val fragTbl = GIndex.employee.employeeFragTblByQuality(t.quality)
        val growScale = fragTbl.grow(if (breakLevel == 0) 0 else breakLevel - 1).toDouble / 10000.0
        EmployeeProperty(
            (t.baseProperty(0) + offset(0) + level * grow(0) * growScale).round.toInt,
            (t.baseProperty(1) + offset(1) + level * grow(1) * growScale).round.toInt,
            (t.baseProperty(2) + offset(2) + level * grow(2) * growScale).round.toInt,
            (t.baseProperty(3) + offset(3) + level * grow(3) * growScale).round.toInt,
        )
    }

    /** 获取力量，智力，速度这些基础属性 */
    def property: EmployeeProperty = baseProperty.add(skillProperty)

    /** 获取表格 */
    def tbl: EmployeeTbl = GTable.employeeTblMap(id)

    @JsonIgnore
    def isOpenSurMount: Boolean = level >= 49 && tbl.quality >= 3 && star >= 5 && breakLevel >= 6

    @JsonIgnore
    def isEmployeeSurmount: Boolean = surmount.surmountLevel >= 10

    /** 解雇返还，注意与升星返还不同 */
    def dismissReturn: Array[Item] = Array(
        Item(GameConstant.expStoneId, GIndex.employee.employeeDismissReturnExpByQualityAndLevel.get(tbl.quality, level + 1)),
        Item(GameConstant.booKId, GIndex.employee.employeeDismissReturnBookByQualityAndBreakLevel.get(tbl.quality, breakLevel)),
    )

    /** 升星返还，注意与解雇返还不同 */
    def upStarReturn: Array[Item] = Array(
        Item(GameConstant.expStoneId, GIndex.employee.employeeDismissReturnExpByQualityAndLevel.get(tbl.quality, level + 1)),
        Item(GameConstant.booKId, GIndex.employee.employeeUpStarReturnBookByQualityAndBreakLevel.get(tbl.quality, breakLevel)),
    )

    def maxPower: Int = tbl.baseProperty(0)

    def toEmployeeEntity: EmployeeEntity = {
        EmployeeEntity(
            uniqueId = uniqueId,
            id = id,
            offset = offset,
            grow = grow,
            level = level,
            breakLevel = breakLevel,
            skills = skills,
            star = star,
            godList = godList,
            surmount = surmount
        )
    }

    def addPower(recover: Int): Unit = {
        val max = maxPower
        if (currentPower + recover > max) {
            currentPower = max
        } else {
            currentPower += recover
        }
    }

    //    /** 获取镜像 */
    //    def getMirrorByTargetId(targetId:Int):EmployeeExp = {
    //        val targetTbl = ConfigPool.EmployeeTblMap(targetId)
    //        val normalSkill = if(tbl.specialSkill.nonEmpty) skills.slice(1,skills.length) else skills.clone()
    //        val targetSkill = if(targetTbl.specialSkill.nonEmpty) Array(targetTbl.specialSkill(starCount)).concat(normalSkill) else normalSkill
    //        new EmployeeExp(999999,
    //            targetId,
    //            offset.clone(),
    //            grow.clone(),
    //            level,
    //            breakLevel,
    //            0.0,
    //            targetSkill,
    //            0,
    //            0,
    //            if(targetTbl.quality < 3) 0 else starCount,
    //            godList.clone(),
    //            surmounrt.clone()
    //        )
    //    }


}

object Employee {

    case class EmployeeEntity(uniqueId: Int,
                              id: Int,
                              offset: Seq[Int],
                              grow: Seq[Double],
                              level: Int,
                              breakLevel: Int,
                              skills: Seq[Int],
                              star: Int,
                              godList: Seq[Employee.GodItem],
                              surmount: Employee.Surmount
                             )

    case class GodItem(id: Int, lv: Int)

    object GodItem {
        val empty: GodItem = GodItem(-1, -1)
    }

    case class EmployeeProperty(power: Int, strength: Int, wit: Int, speed: Int) {
        def add(p: EmployeeProperty): EmployeeProperty =
            EmployeeProperty(power + p.power, strength + p.strength, wit + p.wit, speed + p.speed)
    }

    case class Surmount(attack: Int = 0, //攻击
                        max_Life: Int = 0, //生命
                        crit: Int = 0, //暴击
                        crit_Damage: Int = 0, //暴伤
                        crit_Immune: Int = 0, //韧性
                        agility: Int = 0, //闪避
                        hit: Int = 0, //命中
                        surmountLevel: Int = 0, //突破上限也需要玩家点击确认，在此记录
                       )

    private def randomInitProperty(id: Int): (Seq[Int], Seq[Double]) = {
        val t = GTable.employeeTblMap(id)
        val o = Seq.from(t.propertyOffset.map(RandomUtil.randomInt(0, _)))
        val qualityList = for (_ <- 1 to 4) yield RandomUtil.randomInt(0, 100)
        val g = qualityList.zipWithIndex.map(e => {
            val min = t.propertyGrowMin(e._2)
            val max = t.propertyGrowMax(e._2)
            val quality = e._1.toDouble / 100.0
            (RandomUtil.randomInt(min, max) * quality) / 100.0
        })
        (o, g)
    }

    private def initSkill(id: Int): Seq[Int] = {
        val t = GTable.employeeTblMap(id)
        if (t.specialSkill.nonEmpty && t.specialSkill(0) > 0) {
            Seq(t.specialSkill(0))
        } else {
            Seq()
        }
    }

    def fromUniqueIdAndId(uniqueId: Int, id: Int): Employee = {
        val data = new Employee(uniqueId, id)
        data.dataInit()
        data
    }

}

