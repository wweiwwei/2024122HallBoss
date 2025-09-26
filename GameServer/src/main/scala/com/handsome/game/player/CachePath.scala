package com.handsome.game.player

// 全量更新key
case class UpdateKey(path: String)
// 部分更新key
case class PartialUpdateKey(path: String)

object CachePath {

    // 背包模块
    val storage = PartialUpdateKey("storage")

    // 地图、建筑模块
    val facilityEmployeeWork = PartialUpdateKey("facilityEmployeeWork")
    val facilityMaterialStock = PartialUpdateKey("facilityMaterialStock")
    val facilityMap = UpdateKey("facilityMap")
    val facilityMapOccupied = UpdateKey("facilityMapOccupied")
    val facilityLevel = UpdateKey("facilityLevel")

    // 员工模块
    val employeeData = PartialUpdateKey("employeeData")
    val employeePower = PartialUpdateKey("employeePower")
    val employeeFormation = PartialUpdateKey("employeeFormation")

    // 等级和任务模块
    val level = UpdateKey("level")
    val achievementMission = UpdateKey("achievementMission")
    val mission = PartialUpdateKey("mission")
    val dailyMission = PartialUpdateKey("dailyMission")

    // 许愿树模块
    val collectionData = PartialUpdateKey("collectionData")

    // 皮肤模块
    val skinInUse = PartialUpdateKey("skinInUse")
    val globalSkinInUse = UpdateKey("globalSkinInUse")

    // 做菜模块
    val formulaLevel = PartialUpdateKey("formulaLevel")
    val manufactureList = PartialUpdateKey("manufactureList")
    val slotLevel = UpdateKey("slotLevel")

    // 宝箱模块
    val treasureChestData = UpdateKey("treasureChestData")

    // 卡池模块
    val cardPoolInfo = UpdateKey("cardPoolInfo")

    // 每日模块
    val dailyVideoMaterialObtainRemain = PartialUpdateKey("dailyVideoMaterialObtainRemain")


}
