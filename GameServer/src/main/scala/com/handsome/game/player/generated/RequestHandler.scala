

//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
package com.handsome.game.player.generated

import com.handsome.common.{GameAssert, GameErrorInfo}
import com.handsome.game.player.PlayerDataManager
import com.handsome.game.util.JsonUtil

object RequestHandler {

    def handle(ctx: PlayerDataManager, path: String, param: Map[String, Any]): Any = {
        path match {
            case "addTime" =>
                val p_time = JsonUtil.convertValue(param("time"), classOf[Long])
                ctx.gmManager.addTime(p_time)
            case "addItem" =>
                val p_item = JsonUtil.convertValue(param("item"), classOf[com.handsome.game.entity.Item])
                ctx.gmManager.addItem(p_item)
            case "subItem" =>
                val p_item = JsonUtil.convertValue(param("item"), classOf[com.handsome.game.entity.Item])
                ctx.gmManager.subItem(p_item)
            case "getSaveData" =>

                ctx.gmManager.getSaveData()
            case "testError" =>

                ctx.gmManager.testError()
            case "addEmployee" =>
                val p_id = JsonUtil.convertValue(param("id"), classOf[Int])
                ctx.gmManager.addEmployee(p_id)
            case "exchangeItem" =>
                val p_fromId = JsonUtil.convertValue(param("fromId"), classOf[Int])
                val p_toId = JsonUtil.convertValue(param("toId"), classOf[Int])
                val p_count = JsonUtil.convertValue(param("count"), classOf[Long])
                ctx.knapsackManager.exchangeItem(p_fromId,p_toId,p_count)
            case "openSelectableChest" =>
                val p_cost = JsonUtil.convertValue(param("cost"), classOf[com.handsome.game.entity.Item])
                val p_selectIndex = JsonUtil.convertValue(param("selectIndex"), classOf[Int])
                ctx.knapsackManager.openSelectableChest(p_cost,p_selectIndex)
            case "exchangeEmployeeFrag" =>
                val p_fromId = JsonUtil.convertValue(param("fromId"), classOf[Int])
                val p_toId = JsonUtil.convertValue(param("toId"), classOf[Int])
                val p_count = JsonUtil.convertValue(param("count"), classOf[Long])
                ctx.knapsackManager.exchangeEmployeeFrag(p_fromId,p_toId,p_count)
            case "composeEmployeeFrag" =>
                val p_fragId = JsonUtil.convertValue(param("fragId"), classOf[Int])
                ctx.knapsackManager.composeEmployeeFrag(p_fragId)
            case "upgradeLevel" =>

                ctx.missionManager.upgradeLevel()
            case "completeMission" =>
                val p_id = JsonUtil.convertValue(param("id"), classOf[Int])
                ctx.missionManager.completeMission(p_id)
            case "completeAchievementMission" =>

                ctx.missionManager.completeAchievementMission()
            case "completeDailyMission" =>
                val p_id = JsonUtil.convertValue(param("id"), classOf[Int])
                ctx.missionManager.completeDailyMission(p_id)
            case "setGlobalSkin" =>
                val p_id = JsonUtil.convertValue(param("id"), classOf[Int])
                ctx.skinManager.setGlobalSkin(p_id)
            case "setFloorSkin" =>
                val p_id = JsonUtil.convertValue(param("id"), classOf[Int])
                val p_floor = JsonUtil.convertValue(param("floor"), classOf[Int])
                ctx.skinManager.setFloorSkin(p_id,p_floor)
            case "buildFacility" =>
                val p_facilityId = JsonUtil.convertValue(param("facilityId"), classOf[Int])
                val p_x = JsonUtil.convertValue(param("x"), classOf[Int])
                val p_y = JsonUtil.convertValue(param("y"), classOf[Int])
                ctx.facilityManager.buildFacility(p_facilityId,p_x,p_y)
            case "moveFacility" =>
                val p_facilityId = JsonUtil.convertValue(param("facilityId"), classOf[Int])
                val p_x = JsonUtil.convertValue(param("x"), classOf[Int])
                val p_y = JsonUtil.convertValue(param("y"), classOf[Int])
                ctx.facilityManager.moveFacility(p_facilityId,p_x,p_y)
            case "upgradeFacility" =>
                val p_facilityId = JsonUtil.convertValue(param("facilityId"), classOf[Int])
                ctx.facilityManager.upgradeFacility(p_facilityId)
            case "occupyMap" =>
                val p_x = JsonUtil.convertValue(param("x"), classOf[Int])
                val p_y = JsonUtil.convertValue(param("y"), classOf[Int])
                ctx.facilityManager.occupyMap(p_x,p_y)
            case "harvestMaterial" =>
                val p_facilityId = JsonUtil.convertValue(param("facilityId"), classOf[Int])
                ctx.facilityManager.harvestMaterial(p_facilityId)
            case "setEmployeeWork" =>
                val p_facilityId = JsonUtil.convertValue(param("facilityId"), classOf[Int])
                val p_employeeUniqueId = JsonUtil.convertValue(param("employeeUniqueId"), classOf[Int])
                ctx.facilityManager.setEmployeeWork(p_facilityId,p_employeeUniqueId)
            case "occupyMapDoubleDiamond" =>

                ctx.facilityManager.occupyMapDoubleDiamond()
            case "harvestAllMaterial" =>

                ctx.facilityManager.harvestAllMaterial()
            case "upgradeSlot" =>
                val p_isDiamond = JsonUtil.convertValue(param("isDiamond"), classOf[Boolean])
                ctx.formulaManager.upgradeSlot(p_isDiamond)
            case "accMakeFood" =>
                val p_index = JsonUtil.convertValue(param("index"), classOf[Int])
                ctx.formulaManager.accMakeFood(p_index)
            case "batchMakeFood" =>

                ctx.formulaManager.batchMakeFood()
            case "setAutoMakeTask" =>
                val p_target = JsonUtil.convertValue(param("target"), classOf[com.handsome.game.entity.Item])
                ctx.formulaManager.setAutoMakeTask(p_target)
            case "makeFood" =>
                val p_id = JsonUtil.convertValue(param("id"), classOf[Int])
                ctx.formulaManager.makeFood(p_id)
            case "gatherFood" =>
                val p_index = JsonUtil.convertValue(param("index"), classOf[Int])
                ctx.formulaManager.gatherFood(p_index)
            case "gatherAutoMakeTask" =>
                val p_index = JsonUtil.convertValue(param("index"), classOf[Int])
                ctx.formulaManager.gatherAutoMakeTask(p_index)
            case "accMakeFoodAndAddOrder" =>
                val p_id = JsonUtil.convertValue(param("id"), classOf[Int])
                ctx.formulaManager.accMakeFoodAndAddOrder(p_id)
            case "dismissEmployee" =>
                val p_uniqueId = JsonUtil.convertValue(param("uniqueId"), classOf[Int])
                ctx.employeeManager.dismissEmployee(p_uniqueId)
            case "breakEmployee" =>
                val p_uniqueId = JsonUtil.convertValue(param("uniqueId"), classOf[Int])
                ctx.employeeManager.breakEmployee(p_uniqueId)
            case "upgradeEmployee" =>
                val p_uniqueId = JsonUtil.convertValue(param("uniqueId"), classOf[Int])
                ctx.employeeManager.upgradeEmployee(p_uniqueId)
            case "resetSkill" =>
                val p_uniqueId = JsonUtil.convertValue(param("uniqueId"), classOf[Int])
                val p_lockIndex = JsonUtil.convertValue(param("lockIndex"), classOf[Array[Int]])
                ctx.employeeManager.resetSkill(p_uniqueId,p_lockIndex)
            case "upStarEmployee" =>
                val p_upStarUniqueId = JsonUtil.convertValue(param("upStarUniqueId"), classOf[Int])
                val p_costType = JsonUtil.convertValue(param("costType"), classOf[String])
                val p_costUniqueId = JsonUtil.convertValue(param("costUniqueId"), classOf[Array[Int]])
                ctx.employeeManager.upStarEmployee(p_upStarUniqueId,p_costType,p_costUniqueId)
            case "setTeam" =>
                val p_uniqueId = JsonUtil.convertValue(param("uniqueId"), classOf[Array[Int]])
                val p_teamKey = JsonUtil.convertValue(param("teamKey"), classOf[String])
                ctx.employeeManager.setTeam(p_uniqueId,p_teamKey)
            case "resetProperty" =>
                val p_uniqueId = JsonUtil.convertValue(param("uniqueId"), classOf[Int])
                ctx.employeeManager.resetProperty(p_uniqueId)
            case "batchDismissEmployee" =>
                val p_quality = JsonUtil.convertValue(param("quality"), classOf[Array[Int]])
                ctx.employeeManager.batchDismissEmployee(p_quality)
            case "resetSkillConfirm" =>

                ctx.employeeManager.resetSkillConfirm()
            case "resetPropertyConfirm" =>

                ctx.employeeManager.resetPropertyConfirm()
            case "videoMaterialObtain" =>
                val p_facilityId = JsonUtil.convertValue(param("facilityId"), classOf[Int])
                ctx.dailyManager.videoMaterialObtain(p_facilityId)
            case "obtainRecruitActivityReward" =>
                val p_id = JsonUtil.convertValue(param("id"), classOf[Int])
                ctx.cardPoolManager.obtainRecruitActivityReward(p_id)
            case "drawCard" =>
                val p_count = JsonUtil.convertValue(param("count"), classOf[Int])
                ctx.cardPoolManager.drawCard(p_count)
            case "upgradeCollection" =>
                val p_id = JsonUtil.convertValue(param("id"), classOf[Int])
                ctx.collectionManager.upgradeCollection(p_id)
            case "obtainChestPointReward" =>

                ctx.treasureChestManager.obtainChestPointReward()
            case "openChest" =>
                val p_id = JsonUtil.convertValue(param("id"), classOf[Int])
                ctx.treasureChestManager.openChest(p_id)
            case _ => GameAssert.raise(GameErrorInfo.Common.PathNotFound)
        }
    }

}

