package com.handsome.game.player.manager

import com.handsome.game.table.{GIndex, GTable}
import com.fasterxml.jackson.databind.JsonNode
import com.handsome.common.GameErrorInfo.Employee.{EmployeeCanNotDismiss, EmployeeMaxBreak, EmployeeMaxLevel, EmployeeMaxStar, EmployeeNotExist, EmployeeUpStarCostValueNotEnough, PropertyResetResultNotExist, SkillResetResultNotExist}
import com.handsome.common.annotation.{Handle, PartialUpdate}
import com.handsome.common.{GameConstant, GameErrorInfo, GameException}
import com.handsome.game.entity.Employee.EmployeeEntity
import com.handsome.game.player.{BaseGameData, BaseManager, CachePath, PlayerBuff, PlayerDataManager}
import com.handsome.game.player.data.{EmployeeData, FacilityData}
import com.handsome.game.entity.{Employee, Item}

import scala.collection.mutable

class EmployeeManager(private val ctx: PlayerDataManager, saveDataJson: JsonNode)
    extends BaseManager[EmployeeData](saveDataJson) {

    override def initData(): Unit = {
        refEverExistEmployeeBuff()
    }
    override def dailyRefresh(): Unit = {
        data.dailyResetSkillTimes = 0
        data.dailyResetPropertyTimes = 0
    }

    override def tick(): Unit = {
        refreshEmployeePower()
    }

    def refreshEmployeePower(): Unit = {
        // todo BUFF
        val now = ctx.now
        val buff = 1
        var refreshKey = Set.empty[Int]
        data.employee.foreach(e => {
            val data = e._2
            // todo BUFF
            val recoverInterval = GameConstant.Employee.powerRecoverInterval
            val recoverTimes = (now - data.lastPowerRefreshTime) / recoverInterval
            if (recoverTimes > 0) {
                data.lastPowerRefreshTime += recoverTimes * recoverInterval
                val recover = recoverTimes * buff
                data.addPower(recover.toInt)
                refreshKey += data.uniqueId
            }
        })
        ctx.emit(CachePath.employeePower, refreshKey)
    }
    @PartialUpdate(path = "employeeFormation")
    def employeeFormation: Map[String, Array[Int]] = data.employeeFormationMap

    /** 所有员工数据 */
    def allEmployee: Map[Int, Employee] = data.employee
    @PartialUpdate(path = "employeeData")
    def clientEmployeeData: Map[Int, EmployeeEntity] = allEmployee.map(e => (e._1, e._2.toEmployeeEntity))
    @PartialUpdate(path = "employeePower")
    def clientEmployeePower: Map[Int, Double] = allEmployee.map(e => (e._1, e._2.currentPower))
    /** 对应该uniqueId的员工是否存在 */
    def isEmployeeExist(uniqueId: Int): Boolean = data.employee.contains(uniqueId)

    /** 通过uniqueId获取员工，默认找不到员工则抛出异常，defaultNull为true的时候返回null */
    def getEmployeeByUniqueId(uniqueId: Int, defaultNull: Boolean = false): Employee = {
        val e = data.employee.getOrElse(uniqueId, null)
        if (e == null) {
            if (defaultNull) null else raise(EmployeeNotExist)
        } else {
            e
        }
    }

    /** 通过员工类型id来添加一个员工，如果员工转换为碎片，则返回一个碎片的item，如果员工正常获取，则返回员工的类 */
    def addEmployeeById(employeeId: Int): Either[Item, Employee] = {
        val tbl = GTable.employeeTblMap(employeeId)
        if (tbl.quality >= 3) {
            data.accRareEmployee += 1
            // todo 更新任务进度
        }
        if (tbl.unique == 0 || data.employee.forall(e => e._2.id != employeeId)) {
            val exp = generateEmployeeExp(employeeId)
            addEmployee(exp)
            Right(exp)
        } else {
            val item = Item(tbl.frag(0), tbl.frag(1))
            ctx.knapsackManager.addItem(item)
            Left(item)
        }
    }

    /** 为了集中管理副作用，所有的员工添加都应该经过这个方法 */
    private def addEmployee(exp: Employee): Unit = {
        // todo 更新任务进度
        data.employee = data.employee + (exp.uniqueId -> exp)
        data.collectedEmployee += exp.id
        ctx.emit(CachePath.employeeData, exp.uniqueId)
        ctx.emit(CachePath.employeePower, exp.uniqueId)
        refEverExistEmployeeBuff()
    }

    /** 该员工对玩家来说是不是新的 */
    def isNew(id: Int): Boolean = !data.collectedEmployee.contains(id)

    /** 生成一个员工实例数据 */
    private def generateEmployeeExp(id: Int): Employee = {
        data.uniqueId += 1
        val exp = new Employee(data.uniqueId, id)
        exp.dataInit()
        exp
    }

    @Handle(path = "upgradeEmployee")
    def upgradeEmployee(uniqueId: Int): Unit = {
        // todo 任务进度
        val employee = getEmployeeByUniqueId(uniqueId)
        val lv = ctx.missionManager.level
        val currentMaxLv = GIndex.mission.missionLvTblByLevel(lv).levelMax
        expect(employee.level + 1 < currentMaxLv, EmployeeMaxLevel)
        val expStone = employee.expRequire
        expect(expStone > 0, EmployeeMaxLevel)
        ctx.knapsackManager.subItem(Item(GameConstant.expStoneId, expStone))
        ctx.emit(CachePath.employeeData, uniqueId)
        employee.upgrade(ctx.missionManager.level)
    }

    @Handle(path = "breakEmployee")
    def breakEmployee(uniqueId: Int): Int = {
        // todo 任务进度
        val employee = getEmployeeByUniqueId(uniqueId)
        val book = employee.breakRequire
        expect(book > 0, EmployeeMaxBreak)
        ctx.knapsackManager.subItem(Item(GameConstant.booKId, book))
        ctx.emit(CachePath.employeeData, uniqueId)
        employee.break()
    }

    @Handle(path = "upStarEmployee")
    def upStarEmployee(upStarUniqueId: Int, costType: String, costUniqueId: Array[Int]): Map[String, Any] = {
        // todo 任务进度
        must(data.employee.contains(upStarUniqueId) && costUniqueId.forall(data.employee.contains(_)), "employee not exist")
        val employee = data.employee(upStarUniqueId)
        expect(!employee.isMaxStar, EmployeeMaxStar)
        val upStarTbl = GIndex.employee.upStarTblByStar(employee.star + 1)
        costType match {
            case "employeeFrag" =>
                val employeeFragId = employee.tbl.frag(0)
                if (employee.tbl.quality == 3) {
                    ctx.knapsackManager.subItem(Item(employeeFragId, upStarTbl.ups))
                } else {
                    ctx.knapsackManager.subItem(Item(employeeFragId, upStarTbl.upss))
                }
                ctx.emit(CachePath.employeeData, upStarUniqueId)
                employee.upStar(1)
                Map("upCount" -> 1, "reward" -> Array())
            case "employee" =>
                val costEmployee = costUniqueId.map(data.employee(_))
                must(costEmployee.forall(_.id == employee.id), "up star cost not match")
                val costValue = costEmployee.map(e => GIndex.employee.employeeAsUpStarCostByStar(e.star)).sum
                var cost = upStarTbl.number
                expect(cost <= costValue, EmployeeUpStarCostValueNotEnough)
                ctx.emit(CachePath.employeeData, upStarUniqueId)
                var upCount = 1
                while (costValue >= cost && employee.star + upCount < employee.maxStar) {
                    cost += GIndex.employee.upStarTblByStar(employee.star + upCount).number
                    if (costValue >= cost) upCount += 1
                }
                employee.upStar(upCount)
                costUniqueId.foreach(uId => data.employee -= uId)
                val reward = costEmployee.flatMap(e => e.upStarReturn)
                Map("upCount" -> upCount, "reward" -> Item.combineItem(reward))
            case _ => crash(s"cost type error, cost type:$costType")
        }
    }

    private def isEmployeeCanDismiss(uniqueId: Int): Boolean = {
        val employee = getEmployeeByUniqueId(uniqueId)
        if (employee.tbl.unique > 0) return false
        // todo 其他不能解雇的情况检查
        true
    }

    @Handle(path = "dismissEmployee")
    def dismissEmployee(uniqueId: Int): Array[Item] = {
        val employee = getEmployeeByUniqueId(uniqueId)
        expect(isEmployeeCanDismiss(uniqueId), EmployeeCanNotDismiss)
        data.employee -= uniqueId
        ctx.emit(CachePath.employeeData, uniqueId)
        refEverExistEmployeeBuff()
        employee.dismissReturn
    }

    @Handle(path = "batchDismissEmployee")
    def batchDismissEmployee(quality: Array[Int]): Array[Item] = {
        val dismissEmployee = quality.flatMap(q => data.employee.values.filter(_.tbl.quality == q)).filter(e => isEmployeeCanDismiss(e.uniqueId))
        dismissEmployee.foreach(e => data.employee -= e.uniqueId)
        val reward = dismissEmployee.flatMap(_.dismissReturn)
        ctx.emit(CachePath.employeeData, dismissEmployee.map(_.uniqueId))
        refEverExistEmployeeBuff()
        Item.combineItem(reward)
    }

    @Handle(path = "setTeam")
    def setTeam(uniqueId: Array[Int], teamKey: String): Unit = {
        must(uniqueId.forall(!data.employee.contains(_)), s"try to set a employee not exist ${uniqueId.mkString("Array(", ", ", ")")}, $teamKey")
        data.employeeFormationMap += (teamKey -> uniqueId)
        ctx.emit(CachePath.employeeFormation, teamKey)
    }

    private def resetSkillCost: Item = {
        if (data.dailyResetSkillTimes == 0)
        // todo 免广告特权
            Item(1, GameConstant.Employee.resetSkillRequire)
        else
            Item(1, GameConstant.Employee.resetSkillRequire)
    }

    private var resetSkillEmployeeUniqueId: Int = -1
    private var resetSkillRes: Seq[Int] = null

    @Handle(path = "resetSkill")
    def resetSkill(uniqueId: Int, lockIndex: Array[Int]): Seq[Int] = {
        val employee = getEmployeeByUniqueId(uniqueId)
        must(lockIndex.forall(employee.skills.indices.contains(_)), s"lock skill not exist $uniqueId ${lockIndex.mkString("Array(", ", ", ")")}")
        must(lockIndex.length <= 2, s"lock skill count over limit ${lockIndex.length}")
        must(!(employee.tbl.quality >= 3 && lockIndex.contains(0)), s"try to reset special skill $uniqueId ${lockIndex.mkString("Array(", ", ", ")")}")
        ctx.knapsackManager.subItem(Array(resetSkillCost, Item(GameConstant.SkillLockTickId, lockIndex.length)))
        data.dailyResetSkillTimes += 1
        data.totalResetSkillTimes += 1
        resetSkillEmployeeUniqueId = uniqueId
        resetSkillRes = employee.resetSkillResult(lockIndex)
        resetSkillRes
    }

    @Handle(path = "resetSkillConfirm")
    def resetSkillConfirm(): Unit = {
        expect(resetSkillEmployeeUniqueId > -1 && resetSkillRes != null, SkillResetResultNotExist)
        val employee = getEmployeeByUniqueId(resetSkillEmployeeUniqueId)
        employee.saveSkillResult(resetSkillRes)
        ctx.emit(CachePath.employeeData, resetSkillEmployeeUniqueId)
        resetSkillEmployeeUniqueId = -1
        resetSkillRes = null
    }

    private def resetPropertyCost: Item = {
        if (data.dailyResetSkillTimes == 0)
        // todo 免广告特权
            Item(1, GameConstant.Employee.resetPropertyRequire)
        else
            Item(1, GameConstant.Employee.resetPropertyRequire)
    }

    private var resetPropertyEmployeeUniqueId: Int = -1
    private var resetPropertyRes: (Seq[Int], Seq[Double]) = null

    @Handle(path = "resetProperty")
    def resetProperty(uniqueId: Int): Map[String, Any] = {
        val employee = getEmployeeByUniqueId(uniqueId)
        ctx.knapsackManager.subItem(resetPropertyCost)
        data.dailyResetPropertyTimes += 1
        data.totalResetPropertyTimes += 1
        resetPropertyEmployeeUniqueId = uniqueId
        resetPropertyRes = employee.resetPropertyResult()
        Map("offset" -> resetPropertyRes._1, "grow" -> resetPropertyRes._2)
    }

    @Handle(path = "resetPropertyConfirm")
    def resetPropertyConfirm(): Unit = {
        expect(resetPropertyEmployeeUniqueId > -1 && resetPropertyRes != null, PropertyResetResultNotExist)
        getEmployeeByUniqueId(resetPropertyEmployeeUniqueId).savePropertyResult(resetPropertyRes)
        ctx.emit(CachePath.employeeData, resetPropertyEmployeeUniqueId)
        resetPropertyEmployeeUniqueId = -1
        resetPropertyRes = null
    }

    private val everExistEmployeeBuff = mutable.HashMap.empty[Int, Int]
    private def refEverExistEmployeeBuff(): Unit = {
        GIndex.buff.employeeEverExistSkillBuffType.foreach(t => {
            var res = 0
            allEmployee.foreach(it => {
                var temp = 0
                val e = it._2
                e.skills.foreach(sId => {
                    val tbl = GTable.skillsTblMap(sId)
                    if (tbl.buffType(0) == t && tbl.buffType(1) == 0) {
                        if (tbl.buffType(2) > temp) temp = tbl.buffType(2)
                    }
                })
                if (temp > res) res = temp
            })
            everExistEmployeeBuff(t) = res
        })
    }
    def getEverExistEmployeeBuff(buffType: Int): Int = {
        everExistEmployeeBuff(buffType)
    }

}
