

//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
package com.handsome.game.table

import com.handsome.common.GameAssert
import com.handsome.game.entity.Item

object GConfig {

    object employee {
        /** 员工品质经验值系数 */
        val expByQualityRatio: Seq[Int] = get("employee/expByQualityRatio")
        /** 员工品质等级上限 */
        val levelLimit: Seq[Int] = get("employee/levelLimit")
        /** 初始员工 */
        val initEmployee: Seq[Int] = get("employee/initEmployee")
        /** 员工突破后品质等级上限 */
        val levelLimitAfterSurmount: Seq[Int] = get("employee/levelLimitAfterSurmount")
    }
    object base {
        /** 初始金币 */
        val initCoin: Int = get("base/initCoin")
        /** 初始钻石 */
        val initDiamond: Int = get("base/initDiamond")
        /** 初始奖杯 */
        val initTrophy: Int = get("base/initTrophy")
    }
    object formula {
        /** 初始制作槽 */
        val initSlot: Int = get("formula/initSlot")
        /** 加速制作花费钻石 */
        val accelerateCookDiamond: Int = get("formula/accelerateCookDiamond")
        /** 扩展槽位花费金币 */
        val slotExtendCoin: Seq[Int] = get("formula/slotExtendCoin")
        /** 扩展槽位花费钻石 */
        val slotExtendDiamond: Seq[Int] = get("formula/slotExtendDiamond")
    }
    object order {
        /** 地鼠订单配置（初始间隔|增加间隔|次数） */
        val hamsterInterval: Seq[Int] = get("order/hamsterInterval")
    }
    object radar {
        /** 雷达各星级任务基础刷出权重（信号达不到的品质权重为0） */
        val missionQualityWeight: Seq[Int] = get("radar/missionQualityWeight")
        /** 各星级任务完成后获得的雷达信号经验 */
        val missionExp: Seq[Int] = get("radar/missionExp")
        /** 达到特定雷达信号所需要的总经验值 */
        val signalExpRequire: Seq[Int] = get("radar/signalExpRequire")
        /** 增加信号等级所需的钻石 */
        val signalDiamondRequire: Int = get("radar/signalDiamondRequire")
        /** 雷达最大能量上限 */
        val maxPower: Int = get("radar/maxPower")
        /** 雷达能量恢复间隔（秒） */
        val powerRecoverInterval: Int = get("radar/powerRecoverInterval")
        /** 雷达任务能量消耗 */
        val missionPowerCost: Int = get("radar/missionPowerCost")
        /** 每一点雷达能量所需要的钻石 */
        val powerRecoverDiamondRequire: Int = get("radar/powerRecoverDiamondRequire")
        /** 雷达钻石恢复能量每日购买上限 */
        val diamondPowerRecoverDailyLimit: Int = get("radar/diamondPowerRecoverDailyLimit")
        /** 雷达可完成任务次数上限 */
        val dailyMaxMission: Int = get("radar/dailyMaxMission")
        /** 雷达任务刷新品质消耗钻石 */
        val missionRefreshDiamondRequire: Int = get("radar/missionRefreshDiamondRequire")
        /** 雷达钻石刷新品质时增加的星级任务基础权重 */
        val refreshQualityWeightAdd: Seq[Int] = get("radar/refreshQualityWeightAdd")
        /** 雷达战斗，交菜，对话生成概率权重 */
        val missionTypeWeight: Seq[Int] = get("radar/missionTypeWeight")
        /** 雷达星级任务对应关卡数量 */
        val missionEventCount: Seq[Int] = get("radar/missionEventCount")
        /** 雷达同时刷出的任务数量上限 */
        val missionLimit: Int = get("radar/missionLimit")
    }
    object saleStation {
        /** 售卖站初始可用菜品id */
        val initialAvailableComboFormula: Seq[Int] = get("saleStation/initialAvailableComboFormula")
        /** 售卖站初始收银时间（毫秒） */
        val initialCashierTimeCost: Int = get("saleStation/initialCashierTimeCost")
        /** 售卖站初始顾客进入时间间隔（毫秒） */
        val initialCustomerInterval: Int = get("saleStation/initialCustomerInterval")
        /** 售卖站初始套餐等级上限 */
        val initialComboLvLimit: Int = get("saleStation/initialComboLvLimit")
        /** 售卖站初始商品上架数量 */
        val initialStorageLimit: Int = get("saleStation/initialStorageLimit")
    }
    object peakArena {
        /** 巅峰竞技场竞猜奖励 */
        val betReward: Seq[Item] = get("peakArena/betReward")
        /** 巅峰竞技场预选赛参与奖励 */
        val trialReward: Seq[Item] = get("peakArena/trialReward")
    }
    object facility {
        /** 初始建筑 */
        val initFacility: Seq[Int] = get("facility/initFacility")
        /** 初始地图 */
        val initMap: Seq[Int] = get("facility/initMap")
        /** 累计视频奖励 */
        val videoAccReward: Seq[Int] = get("facility/videoAccReward")
        /** 入驻建筑员工等级需求 */
        val employeeWorkLevelRequire: Seq[Int] = get("facility/employeeWorkLevelRequire")
    }

    private def get(path: String) = GTable.gameConfigTblList.find(_.configPath == path) match {
        case Some(t) => t.config
        case None => GameAssert.crash(s"game config $path not found")
    }

    private implicit def aInt(origin: Seq[String]): Int = origin.map(_.toInt)(0)
    private implicit def aIntArr(origin: Seq[String]): Seq[Int] = origin.map(_.toInt)
    private implicit def aLong(origin: Seq[String]): Long = origin.map(_.toLong)(0)
    private implicit def aLongArr(origin: Seq[String]): Seq[Long] = origin.map(_.toLong)
    private implicit def aDouble(origin: Seq[String]): Double = origin.map(_.toDouble)(0)
    private implicit def aDoubleArr(origin: Seq[String]): Seq[Double] = origin.map(_.toDouble)
    private implicit def aString(origin: Seq[String]): String = origin(0)
    private implicit def aStringArr(origin: Seq[String]): Seq[String] = origin
    private implicit def aItem(origin: Seq[String]): Item = Item.fromItemArray(origin.map(_.toLong))(0)
    private implicit def aItemArr(origin: Seq[String]): Seq[Item] = Item.fromItemArray(origin.map(_.toLong))

}

