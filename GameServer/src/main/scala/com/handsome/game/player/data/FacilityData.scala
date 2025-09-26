package com.handsome.game.player.data

import com.fasterxml.jackson.databind.annotation.JsonDeserialize
import com.handsome.game.player.BaseGameData
import com.handsome.game.player.data.FacilityData.defaultMap
import com.handsome.game.table.GConfig

class FacilityData extends BaseGameData {
    /** 地图 */
    var map: Array[Array[Int]] = defaultMap
    /** 建筑等级 */
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[Int])
    var level: Map[Int, Int] = Map.empty
    /** 材料及金币建筑库存 */
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[FacilityData.MaterialStock])
    var materialStock: Map[Int, FacilityData.MaterialStock] = Map.empty
    /** 员工入驻 */
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[Int])
    var employeeWork: Map[Int, Int] = Map.empty
    /** 已完成关卡 */
    @JsonDeserialize(keyAs = classOf[Int])
    var completeStage: Map[Int, Array[Int]] = Map.empty

}

object FacilityData {

    private def defaultMap = GConfig.facility.initMap.grouped(11).filter(_.length == 11).map(_.toArray).toArray
    class MaterialStock(val id: Int, var stock: Long, var stamp: Long)
}


