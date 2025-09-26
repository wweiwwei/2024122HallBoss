package com.handsome.common

sealed class GameErrorInfo(val code: Int, val msg: String) {
    /** 是否成功 */
    def success: Boolean = code == 0
    /** 是否失败 */
    def fail: Boolean = code != 0
}

object GameErrorInfo {

    object Common {
        case object Ok extends GameErrorInfo(0, "")
        case object PathNotFound extends GameErrorInfo(404, "方法未找到")
        case object ServerError extends GameErrorInfo(500, "数据错误")
    }

    object Server {
        case object PermissionDenied extends GameErrorInfo(99001, "服务器权限错误")
    }

    object Item {
        case object ItemNotEnough extends GameErrorInfo(1001, "物品不足")
        case object FragCanOnlyComposeOneEmployee extends GameErrorInfo(1002, "已有该限定员工，无法合成")
        case object CanNotExchange extends GameErrorInfo(1003, "物品无法转化")
        case object NotSelectableChest extends GameErrorInfo(1004, "该物品不是可选宝箱")
        case object OverSelectableIndex extends GameErrorInfo(1005, "无效宝箱兑换索引")
    }

    object Facility {
        case object CanNotBuildHere extends GameErrorInfo(2001, "这个位置无法建造")
        case object DoNotHaveThisFacility extends GameErrorInfo(2002, "没有该建筑库存")
        case object HasOccupy extends GameErrorInfo(2003, "已经占领过这块领地")
        case object MapNotFound extends GameErrorInfo(2004, "没有这块领地")
        case object FloorNotExist extends GameErrorInfo(2005, "楼层不存在")
        case object NeedOccupyNearbyFloor extends GameErrorInfo(2006, "需要占领临近楼层")
        case object FacilityNotFound extends GameErrorInfo(2007, "没找到建筑")
        case object OccupyDoubleDiamondFail extends GameErrorInfo(2008, "获取双倍钻石失败")
        case object EmployeeIsWorking extends GameErrorInfo(2009, "员工已经在其他设施上班")
        case object EmployeeWorKingForAutoMake extends GameErrorInfo(2010, "店铺正在进行批量制作，无法下班")
        case object TypeCanNotSetEmployee extends GameErrorInfo(2011, "员工无法在该类型的设施上班")
        case object EmployeeLevelNotEnough extends GameErrorInfo(2012, "员工等级不足无法上班")
    }

    object Mission {
        case object HasNotCompleteAllMission extends GameErrorInfo(3001, "完成所有科技后才能升至下一级")
        case object LevelNotEnough extends GameErrorInfo(3002, "称号等级不足")
        case object ReachMaxLevel extends GameErrorInfo(3003, "已经达到最大称号等级")
        case object MissionHasGet extends GameErrorInfo(3004, "任务已完成")
        case object MissionCanNotFinish extends GameErrorInfo(3005, "任务未完成")
    }

    object Daily {
        case object VideoMaterialObtainLimit extends GameErrorInfo(4001, "今日视频获取材料次数已用尽")
    }

    object Employee {
        case object EmployeeNotExist extends GameErrorInfo(5001, "员工不存在")
        case object EmployeeMaxLevel extends GameErrorInfo(5002, "员工已达到最大等级")
        case object EmployeeMaxBreak extends GameErrorInfo(5003, "员工已达到最大突破")
        case object EmployeeMaxStar extends GameErrorInfo(5004, "员工已达到最大星级")
        case object EmployeeNoResetResultToSave extends GameErrorInfo(5005, "员工已达到最大星级")
        case object EmployeeCannotUseAsUpStarCost extends GameErrorInfo(5006, "员工无法作为升星消耗")
        case object EmployeeUpStarCostValueNotEnough extends GameErrorInfo(5007, "作为消耗的升星材料不足以升星")
        case object EmployeeCanNotDismiss extends GameErrorInfo(5008, "员工无法解雇")
        case object EmployeeSkillNotExist extends GameErrorInfo(5009, "员工技能不存在")
        case object SkillLockCountOverLimit extends GameErrorInfo(5010, "最多只能锁定两个技能")
        case object SkillResetResultNotExist extends GameErrorInfo(5011, "技能重置结果不存在")
        case object PropertyResetResultNotExist extends GameErrorInfo(5012, "属性重置结果不存在")
        case object SpecialSkillCanNotBeReset extends GameErrorInfo(5013, "专属技能无法重置")
    }

    object CardPool {
        case object OverDailyLimit extends GameErrorInfo(6001, "超过今日抽卡次数上限")
        case object HasObtainReward extends GameErrorInfo(6002, "已经领取过奖励")
        case object CanNotGetReward extends GameErrorInfo(6003, "还不能领取")
        case object NoActivity extends GameErrorInfo(6004, "暂时不在活动期间")
    }

    object Collection {
        case object ExpNotEnough extends GameErrorInfo(7001, "许愿牌碎片不足，无法升级")
        case object MaxLevel extends GameErrorInfo(7002, "许愿牌已经达到最大等级")
    }

    object TreasureChest {
        case object HasObtainAllPointReward extends GameErrorInfo(8001, "已经获得了所有宝箱积分奖励")
        case object PointNotEnough extends GameErrorInfo(8002, "分数不够")
    }

    object Skin {
        case object DoNotHaveSkin extends GameErrorInfo(9001, "未持有该皮肤")
        case object SkinNotEnough extends GameErrorInfo(9002, "皮肤数量不足")
    }

    object Formula {
        case object OrderNotFount extends GameErrorInfo(10001, "未找到对应的菜")
        case object OrderNotComplete extends GameErrorInfo(10002, "菜还没有做完")
        case object SlotMaxLevel extends GameErrorInfo(10003, "做菜队列已达到最大等级")
        case object ListFull extends GameErrorInfo(10004, "做菜队列已满，无法做菜")
    }

}
