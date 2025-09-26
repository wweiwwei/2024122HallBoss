package com.handsome.game.table.index

import com.google.common.collect.Table
import com.handsome.game.table._

private[table] object FacilityIndex extends BaseIndex {
    /** 以楼层查找BattleMapTbl，参数分别为y和x */
    val battleMapTblByFloor: Table[Int, Int, BattleMapTbl] = makeIndexTable(GTable.battleMapTblList, t => (t.floor(0), t.floor(1)))
    /** 所有需要占领的建筑 */
    val allNeedOccupyFacility: Set[Int] = GTable.battleMapTblList.filter(t => t.facility > 0).map(t => t.facility).toSet
    /** 用建筑id查找对应的BattleMapTbl */
    val battleMapTblByFacility: Map[Int, Seq[BattleMapTbl]] = GTable.battleMapTblList.filter(t => t.facility > 0).groupBy(t => t.facility)
    /** 用建筑id查找FacilityAttrTbl */
    val facilityAttrTblByFacilityId: Map[Int, FacilityAttrTbl] = makeIndexMap(GTable.facilityAttrTblList, (t: FacilityAttrTbl) => t.facilityId)
    /** 全部可建造建筑 */
    val buildableFacility: Set[Int] = GTable.facilityTblMap.keySet
        .diff(allNeedOccupyFacility)
        .diff(GConfig.facility.initMap.filter(_ > 1000).toSet)
}
