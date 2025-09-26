package com.handsome.game.player.data

import com.fasterxml.jackson.databind.annotation.JsonDeserialize
import com.handsome.game.entity.Employee
import com.handsome.game.player.BaseGameData

class EmployeeData extends BaseGameData {
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[Employee])
    var employee: Map[Int, Employee] = Map.empty
    var uniqueId: Int = 0
    @JsonDeserialize(keyAs = classOf[String], contentAs = classOf[Array[Int]])
    var employeeFormationMap: Map[String, Array[Int]] = Map.empty
    var collectedEmployee: Set[Int] = Set.empty
    var accRareEmployee: Int = 0
    var dailyResetSkillTimes: Int = 0
    var dailyResetPropertyTimes: Int = 0
    var totalResetSkillTimes: Int = 0
    var totalResetPropertyTimes: Int = 0
}

object EmployeeData {

}



