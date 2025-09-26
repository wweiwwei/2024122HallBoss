

//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
package com.handsome.game.player.generated

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.common.GameAssert
import com.handsome.game.player.{BaseGameData, BaseManager}

object MgrDataInit {

    def getKey(mgr: BaseManager[_]): String = mgr match {
        case _: com.handsome.game.player.manager.TimeManager => "time"
        case _: com.handsome.game.player.manager.GMManager => "gm"
        case _: com.handsome.game.player.manager.ChargeManager => "charge"
        case _: com.handsome.game.player.manager.CumulativeRechargeManager => "cumulativerecharge"
        case _: com.handsome.game.player.manager.KnapsackManager => "knapsack"
        case _: com.handsome.game.player.manager.MissionManager => "mission"
        case _: com.handsome.game.player.manager.SkinManager => "skin"
        case _: com.handsome.game.player.manager.FacilityManager => "facility"
        case _: com.handsome.game.player.manager.FormulaManager => "formula"
        case _: com.handsome.game.player.manager.EmployeeManager => "employee"
        case _: com.handsome.game.player.manager.DailyManager => "daily"
        case _: com.handsome.game.player.manager.CardPoolManager => "cardpool"
        case _: com.handsome.game.player.manager.CollectionManager => "collection"
        case _: com.handsome.game.player.manager.TreasureChestManager => "treasurechest"
        case _ => GameAssert.crash(s"manager key init fail $mgr")
    }

    def getData(mgr: BaseManager[_], saveDataJson: JsonNode): BaseGameData = mgr match {
        case _: com.handsome.game.player.manager.TimeManager => BaseGameData.parseGameData("time", saveDataJson, classOf[com.handsome.game.player.data.TimeData])
        case _: com.handsome.game.player.manager.GMManager => BaseGameData.parseGameData("gm", saveDataJson, classOf[com.handsome.game.player.data.GMData])
        case _: com.handsome.game.player.manager.ChargeManager => BaseGameData.parseGameData("charge", saveDataJson, classOf[com.handsome.game.player.data.ChargeData])
        case _: com.handsome.game.player.manager.CumulativeRechargeManager => BaseGameData.parseGameData("cumulativerecharge", saveDataJson, classOf[com.handsome.game.player.data.CumulativeRechargeData])
        case _: com.handsome.game.player.manager.KnapsackManager => BaseGameData.parseGameData("knapsack", saveDataJson, classOf[com.handsome.game.player.data.KnapsackData])
        case _: com.handsome.game.player.manager.MissionManager => BaseGameData.parseGameData("mission", saveDataJson, classOf[com.handsome.game.player.data.MissionData])
        case _: com.handsome.game.player.manager.SkinManager => BaseGameData.parseGameData("skin", saveDataJson, classOf[com.handsome.game.player.data.SkinData])
        case _: com.handsome.game.player.manager.FacilityManager => BaseGameData.parseGameData("facility", saveDataJson, classOf[com.handsome.game.player.data.FacilityData])
        case _: com.handsome.game.player.manager.FormulaManager => BaseGameData.parseGameData("formula", saveDataJson, classOf[com.handsome.game.player.data.FormulaData])
        case _: com.handsome.game.player.manager.EmployeeManager => BaseGameData.parseGameData("employee", saveDataJson, classOf[com.handsome.game.player.data.EmployeeData])
        case _: com.handsome.game.player.manager.DailyManager => BaseGameData.parseGameData("daily", saveDataJson, classOf[com.handsome.game.player.data.DailyData])
        case _: com.handsome.game.player.manager.CardPoolManager => BaseGameData.parseGameData("cardpool", saveDataJson, classOf[com.handsome.game.player.data.CardPoolData])
        case _: com.handsome.game.player.manager.CollectionManager => BaseGameData.parseGameData("collection", saveDataJson, classOf[com.handsome.game.player.data.CollectionData])
        case _: com.handsome.game.player.manager.TreasureChestManager => BaseGameData.parseGameData("treasurechest", saveDataJson, classOf[com.handsome.game.player.data.TreasureChestData])
        case _ => GameAssert.crash(s"manager data init fail $mgr")
    }

}
