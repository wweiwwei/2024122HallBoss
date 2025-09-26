

//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
package com.handsome.game.player.generated

import com.handsome.common.GameErrorInfo
import com.handsome.common.MessageProtocol.MessageFromClient.{NotifyCacheMessage, NotifyErrorMessage, NotifyMessage, NotifyPartialCacheMessage}
import com.handsome.game.player.PlayerDataManager

class CacheHandler(val ctx: PlayerDataManager) {

    private var lastKeySet_storage = Set.empty[Any]
    private var lastKeySet_dailyMission = Set.empty[Any]
    private var lastKeySet_mission = Set.empty[Any]
    private var lastKeySet_skinInUse = Set.empty[Any]
    private var lastKeySet_facilityEmployeeWork = Set.empty[Any]
    private var lastKeySet_facilityMaterialStock = Set.empty[Any]
    private var lastKeySet_manufactureList = Set.empty[Any]
    private var lastKeySet_formulaLevel = Set.empty[Any]
    private var lastKeySet_employeePower = Set.empty[Any]
    private var lastKeySet_employeeData = Set.empty[Any]
    private var lastKeySet_employeeFormation = Set.empty[Any]
    private var lastKeySet_dailyVideoMaterialObtainRemain = Set.empty[Any]
    private var lastKeySet_collectionData = Set.empty[Any]

    def handle(path: String, partial: Boolean, keySet: Set[Any]): NotifyMessage = {
        path match {
            case "storage" =>
                val v = ctx.knapsackManager.getAllStorage
                if (partial) {
                    val patch = v.filter(e => keySet.contains(e._1))
                    val curKeySet = v.keySet.asInstanceOf[Set[Any]]
                    val delKey = lastKeySet_storage.diff(curKeySet).toSeq
                    lastKeySet_storage = curKeySet
                    NotifyPartialCacheMessage(path, patch, delKey, partial)
                } else {
                    lastKeySet_storage = v.keySet.asInstanceOf[Set[Any]]
                    NotifyPartialCacheMessage(path, v, Seq.empty, partial)
                }
            case "dailyMission" =>
                val v = ctx.missionManager.dailyMissionData
                if (partial) {
                    val patch = v.filter(e => keySet.contains(e._1))
                    val curKeySet = v.keySet.asInstanceOf[Set[Any]]
                    val delKey = lastKeySet_dailyMission.diff(curKeySet).toSeq
                    lastKeySet_dailyMission = curKeySet
                    NotifyPartialCacheMessage(path, patch, delKey, partial)
                } else {
                    lastKeySet_dailyMission = v.keySet.asInstanceOf[Set[Any]]
                    NotifyPartialCacheMessage(path, v, Seq.empty, partial)
                }
            case "mission" =>
                val v = ctx.missionManager.missionData
                if (partial) {
                    val patch = v.filter(e => keySet.contains(e._1))
                    val curKeySet = v.keySet.asInstanceOf[Set[Any]]
                    val delKey = lastKeySet_mission.diff(curKeySet).toSeq
                    lastKeySet_mission = curKeySet
                    NotifyPartialCacheMessage(path, patch, delKey, partial)
                } else {
                    lastKeySet_mission = v.keySet.asInstanceOf[Set[Any]]
                    NotifyPartialCacheMessage(path, v, Seq.empty, partial)
                }
            case "skinInUse" =>
                val v = ctx.skinManager.skinInUse
                if (partial) {
                    val patch = v.filter(e => keySet.contains(e._1))
                    val curKeySet = v.keySet.asInstanceOf[Set[Any]]
                    val delKey = lastKeySet_skinInUse.diff(curKeySet).toSeq
                    lastKeySet_skinInUse = curKeySet
                    NotifyPartialCacheMessage(path, patch, delKey, partial)
                } else {
                    lastKeySet_skinInUse = v.keySet.asInstanceOf[Set[Any]]
                    NotifyPartialCacheMessage(path, v, Seq.empty, partial)
                }
            case "facilityEmployeeWork" =>
                val v = ctx.facilityManager.employeeWork
                if (partial) {
                    val patch = v.filter(e => keySet.contains(e._1))
                    val curKeySet = v.keySet.asInstanceOf[Set[Any]]
                    val delKey = lastKeySet_facilityEmployeeWork.diff(curKeySet).toSeq
                    lastKeySet_facilityEmployeeWork = curKeySet
                    NotifyPartialCacheMessage(path, patch, delKey, partial)
                } else {
                    lastKeySet_facilityEmployeeWork = v.keySet.asInstanceOf[Set[Any]]
                    NotifyPartialCacheMessage(path, v, Seq.empty, partial)
                }
            case "facilityMaterialStock" =>
                val v = ctx.facilityManager.clientMaterialStock
                if (partial) {
                    val patch = v.filter(e => keySet.contains(e._1))
                    val curKeySet = v.keySet.asInstanceOf[Set[Any]]
                    val delKey = lastKeySet_facilityMaterialStock.diff(curKeySet).toSeq
                    lastKeySet_facilityMaterialStock = curKeySet
                    NotifyPartialCacheMessage(path, patch, delKey, partial)
                } else {
                    lastKeySet_facilityMaterialStock = v.keySet.asInstanceOf[Set[Any]]
                    NotifyPartialCacheMessage(path, v, Seq.empty, partial)
                }
            case "manufactureList" =>
                val v = ctx.formulaManager.manufactureList
                if (partial) {
                    val patch = v.filter(e => keySet.contains(e._1))
                    val curKeySet = v.keySet.asInstanceOf[Set[Any]]
                    val delKey = lastKeySet_manufactureList.diff(curKeySet).toSeq
                    lastKeySet_manufactureList = curKeySet
                    NotifyPartialCacheMessage(path, patch, delKey, partial)
                } else {
                    lastKeySet_manufactureList = v.keySet.asInstanceOf[Set[Any]]
                    NotifyPartialCacheMessage(path, v, Seq.empty, partial)
                }
            case "formulaLevel" =>
                val v = ctx.formulaManager.formulaLevel
                if (partial) {
                    val patch = v.filter(e => keySet.contains(e._1))
                    val curKeySet = v.keySet.asInstanceOf[Set[Any]]
                    val delKey = lastKeySet_formulaLevel.diff(curKeySet).toSeq
                    lastKeySet_formulaLevel = curKeySet
                    NotifyPartialCacheMessage(path, patch, delKey, partial)
                } else {
                    lastKeySet_formulaLevel = v.keySet.asInstanceOf[Set[Any]]
                    NotifyPartialCacheMessage(path, v, Seq.empty, partial)
                }
            case "employeePower" =>
                val v = ctx.employeeManager.clientEmployeePower
                if (partial) {
                    val patch = v.filter(e => keySet.contains(e._1))
                    val curKeySet = v.keySet.asInstanceOf[Set[Any]]
                    val delKey = lastKeySet_employeePower.diff(curKeySet).toSeq
                    lastKeySet_employeePower = curKeySet
                    NotifyPartialCacheMessage(path, patch, delKey, partial)
                } else {
                    lastKeySet_employeePower = v.keySet.asInstanceOf[Set[Any]]
                    NotifyPartialCacheMessage(path, v, Seq.empty, partial)
                }
            case "employeeData" =>
                val v = ctx.employeeManager.clientEmployeeData
                if (partial) {
                    val patch = v.filter(e => keySet.contains(e._1))
                    val curKeySet = v.keySet.asInstanceOf[Set[Any]]
                    val delKey = lastKeySet_employeeData.diff(curKeySet).toSeq
                    lastKeySet_employeeData = curKeySet
                    NotifyPartialCacheMessage(path, patch, delKey, partial)
                } else {
                    lastKeySet_employeeData = v.keySet.asInstanceOf[Set[Any]]
                    NotifyPartialCacheMessage(path, v, Seq.empty, partial)
                }
            case "employeeFormation" =>
                val v = ctx.employeeManager.employeeFormation
                if (partial) {
                    val patch = v.filter(e => keySet.contains(e._1))
                    val curKeySet = v.keySet.asInstanceOf[Set[Any]]
                    val delKey = lastKeySet_employeeFormation.diff(curKeySet).toSeq
                    lastKeySet_employeeFormation = curKeySet
                    NotifyPartialCacheMessage(path, patch, delKey, partial)
                } else {
                    lastKeySet_employeeFormation = v.keySet.asInstanceOf[Set[Any]]
                    NotifyPartialCacheMessage(path, v, Seq.empty, partial)
                }
            case "dailyVideoMaterialObtainRemain" =>
                val v = ctx.dailyManager.materialObtainRemain
                if (partial) {
                    val patch = v.filter(e => keySet.contains(e._1))
                    val curKeySet = v.keySet.asInstanceOf[Set[Any]]
                    val delKey = lastKeySet_dailyVideoMaterialObtainRemain.diff(curKeySet).toSeq
                    lastKeySet_dailyVideoMaterialObtainRemain = curKeySet
                    NotifyPartialCacheMessage(path, patch, delKey, partial)
                } else {
                    lastKeySet_dailyVideoMaterialObtainRemain = v.keySet.asInstanceOf[Set[Any]]
                    NotifyPartialCacheMessage(path, v, Seq.empty, partial)
                }
            case "collectionData" =>
                val v = ctx.collectionManager.allCollection
                if (partial) {
                    val patch = v.filter(e => keySet.contains(e._1))
                    val curKeySet = v.keySet.asInstanceOf[Set[Any]]
                    val delKey = lastKeySet_collectionData.diff(curKeySet).toSeq
                    lastKeySet_collectionData = curKeySet
                    NotifyPartialCacheMessage(path, patch, delKey, partial)
                } else {
                    lastKeySet_collectionData = v.keySet.asInstanceOf[Set[Any]]
                    NotifyPartialCacheMessage(path, v, Seq.empty, partial)
                }
            case "level" =>
                NotifyCacheMessage(path, ctx.missionManager.level)
            case "achievementMission" =>
                NotifyCacheMessage(path, ctx.missionManager.achievementMissionData)
            case "globalSkinInUse" =>
                NotifyCacheMessage(path, ctx.skinManager.globalSkinInUse)
            case "facilityMap" =>
                NotifyCacheMessage(path, ctx.facilityManager.map)
            case "facilityLevel" =>
                NotifyCacheMessage(path, ctx.facilityManager.facilityLevel)
            case "facilityMapOccupied" =>
                NotifyCacheMessage(path, ctx.facilityManager.completeStage)
            case "slotLevel" =>
                NotifyCacheMessage(path, ctx.formulaManager.slotLevel)
            case "cardPoolInfo" =>
                NotifyCacheMessage(path, ctx.cardPoolManager.clientCardPoolInfo)
            case "treasureChestData" =>
                NotifyCacheMessage(path, ctx.treasureChestManager.clientTreasureChestData)
            case _ => NotifyErrorMessage(GameErrorInfo.Common.PathNotFound)
        }

    }
}

