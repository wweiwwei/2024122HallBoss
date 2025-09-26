package com.handsome.game.entity

import com.handsome.common.GameErrorInfo.Mission.{MissionCanNotFinish, MissionHasGet}
import com.handsome.game.table.{AchievementMissionTbl, BanquetTaskTbl, BaseMissionTbl, DailyMissionTbl, GIndex, MissionTbl, NewPlayerSevenDayMissionTbl, NewYearMissionTbl, NewbieTaskTbl, SubAchievementMissionTbl}
import com.handsome.common.{GameAssert, GameException}
import com.handsome.game.player.PlayerDataManager

import scala.collection.mutable.ArrayBuffer

case class MissionParam(ctx: PlayerDataManager, demandType: Int, targetId: Int, count: Int)
class Mission(val id: Int, var progress: Int = 0, var hasGet: Boolean = false) {

    GameAssert.must(GIndex.mission.allMissionTblMap.contains(id), s"$id is not a legal mission id")

    import Mission._

    /** 任务的状态 */
    def state: MissionState.Value = {
        if (hasGet) {
            MissionState.HAVE_GET
        } else {
            val tbl = GIndex.mission.allMissionTblMap(id)
            if (tbl.require >= progress) {
                MissionState.FINISH
            } else {
                MissionState.UNFINISHED
            }
        }
    }

    def syncProgress(ctx: PlayerDataManager): Unit = {
        val tbl = GIndex.mission.allMissionTblMap(id)
        if (FixMissionMap.contains(tbl.demandType)) {
            val newProgress = FixMissionMap(tbl.demandType)(ctx, tbl)
            progress = newProgress
        }
    }

    def addProgress(p: MissionParam): Boolean = {
        val tbl = GIndex.mission.allMissionTblMap(id)
        if (p.demandType != tbl.demandType) return false
        if (state != MissionState.UNFINISHED) return false
        if (FixMissionMap.contains(tbl.demandType)) {
            val newProgress = FixMissionMap(tbl.demandType)(p.ctx, tbl)
            progress = newProgress
            return progress != newProgress
        } else {
            if (TargetMissionSet.contains(tbl.demandType)) {
                if (tbl.targetId == p.targetId) {
                    val newProgress = progress + p.count
                    progress = newProgress
                    return progress != newProgress
                }
            } else {
                val newProgress = progress + p.count
                progress = newProgress
                return progress != newProgress
            }
        }
        false
    }

    def obtainReward(): Array[Item] = {
        state match {
            case MissionState.HAVE_GET => GameAssert.raise(MissionHasGet)
            case MissionState.UNFINISHED => GameAssert.raise(MissionCanNotFinish)
            case MissionState.FINISH =>
                hasGet = true
                val reward: Array[Item] = GIndex.mission.allMissionTblMap(id) match {
                    case tbl: MissionTbl => Array()
                    case tbl: AchievementMissionTbl => Array(Item(0, tbl.rewardCount(0)), Item(2, tbl.rewardCount(1)))
                    case tbl: SubAchievementMissionTbl => Array(Item(0, tbl.rewardCount(0)), Item(2, tbl.rewardCount(1)))
                    case tbl: DailyMissionTbl => {
                        val res: ArrayBuffer[Item] = ArrayBuffer()
                        if (tbl.rewardCount(0) > 0) res.addOne(Item(0, tbl.rewardCount(0))) // todo
                        if (tbl.rewardCount(1) > 0) res.addOne(Item(1, tbl.rewardCount(1)))
                        if (tbl.rewardCount(2) > 0) res.addOne(Item(tbl.rewardCount(2), 1))
                        res.toArray
                    }
                    case tbl: NewYearMissionTbl => Array() // todo
                    case tbl: NewbieTaskTbl => Array() // todo
                    case tbl: NewPlayerSevenDayMissionTbl => Array() // todo
                    case tbl: BanquetTaskTbl => Array() // todo
                    case _@tbl => GameAssert.crash("unknown mission tbl " + tbl.toString)
                }
                reward
        }
    }
}

object Mission {

    object MissionState extends Enumeration {
        val UNFINISHED, FINISH, HAVE_GET = Value
    }

    object MissionType {
        val NO_MISSION = 0 //没有任务
        val UPGRADE_FACILITY = 1 //升级某个建筑
        val GET_FACILITY = 2 //获得某个建筑
        val GET_CHARACTER = 3 //获得某个角色
        val UPGRADE_CHARACTER = 4 //升级某个角色
        val UPGRADE_FOOD = 5 //升级某种食物
        val UNLOCK_FOOD = 6 //解锁某种食物
        val COMPLETE_NORMAL_ORDER = 7 //普通订单
        val COMPLETE_BOSS_ORDER = 8 //Boss订单
        val COMPLETE_RIDER_ORDER = 9 //骑手订单
        val BUSINESS_TRIP = 10 //出差
        val MAKE_FOOD = 11 //制作某种食物
        val HAVE_CHARACTER = 12 //拥有总员工
        val EQUIP_CHARACTER = 13 //装备员工
        val BUILD_DECORATION = 14 //建造装饰物
        val MINE = 15 //挖矿
        val PLAYER_LEVEL = 16 //玩家等级
        val GET_COIN = 17 //获得金币
        val MAKE_ANY_FOOD = 18 //制作任意食物
        val SHOP_ITEM = 19 //商店购买物品N次
        val DAILY_MISSION = 20 //完成日常任务
        val GET_MATERIAL = 21 //获取某种原料，读取仓库
        val COMPLETE_NORMAL_ORDER_WITH_CERTAIN_FOOD = 22 //完成特定食物订单
        val EXPLORE_NOTE = 23 //查看出差笔记
        val CLEAN_RUBBISH = 24 //清扫垃圾
        val CHECK_NEWS = 25 //查看新闻
        val UNLOCK_NEW_FLOOR = 26 //解锁楼梯
        val COMPLETE_LV_MISSION = 27 //解锁天赋
        val SIGN_IN = 28 //签到
        val KICK_OUT_GANGSTER = 29 //赶走流氓
        val UPGRADE_SLOT_LEVEL = 30 //拓展制作队列
        val SET_EMPLOYEE_IN_FACILITY = 31 //员工入驻建筑
        val MAKE_FOOD_NO_ACC = 32 //制作某种食物（不累计）
        val GET_MATERIAL_ACC = 33 //获取某种物品，累计
        val UPGRADE_DECORATION = 34 //升级y个装饰物到z级
        val COST_MATERIAL_ACC = 35 //消耗某种物品，累计
        val BUILD_DORMITORY = 36 //建造宿舍，type===4
        val NEW_YEAR_SIGN_IN = 37 //春节签到
        val YEAR_BEAST_COUNT = 38 //咸鱼之王次数
        val RECRUIT_EMPLOYEE_COUNT = 39 //招募员工次数
        val CHALLENGE_PASS_LV = 41 //特定关卡通关
        val ENEMY_COUNT = 42 //外敌入侵击退次数
        val ACC_CONQUER_FLOOR = 43 //通过特定次数楼层守卫
        val OPEN_CHEST_WITH_TARGET_TYPE = 44 //开启特定类型宝箱
        val UPGRADE_LIFE_TECH = 45 //升级生命
        val UPGRADE_ATTACK_TECH = 46 //升级攻击
        val ARENA_CHALLENGE = 47 //竞技场挑战
        val MINE_MAX_FLOOR = 48 //挖矿最高层数
        val RECRUIT_EMPLOYEE_TOTAL_COUNT = 49 //招募员工总次数
        val RADAR = 50 //雷达
        val MAX_FACILITY_LV = 51 //最高建筑等级
        val BANQUET_SIGN_IN = 52 //宴会签到
        val TOTAL_PAY = 98 // 总的累计充值
        val PAY = 99 // 充值
    }
    // 从全局状态推断进度的任务类型
    val FixMissionMap: Map[Int, (PlayerDataManager, BaseMissionTbl) => Int] = Map(
        MissionType.UPGRADE_FACILITY -> ((ctx, tbl) => 0),
        MissionType.GET_FACILITY -> ((ctx, tbl) => 0),
        MissionType.GET_CHARACTER -> ((ctx, tbl) => 0),
        MissionType.UPGRADE_CHARACTER -> ((ctx, tbl) => 0),
        MissionType.UPGRADE_FOOD -> ((ctx, tbl) => 0),
        MissionType.UNLOCK_FOOD -> ((ctx, tbl) => 0),
        MissionType.HAVE_CHARACTER -> ((ctx, tbl) => 0),
        MissionType.EQUIP_CHARACTER -> ((ctx, tbl) => 0),
        MissionType.BUILD_DECORATION -> ((ctx, tbl) => 0),
        MissionType.PLAYER_LEVEL -> ((ctx, tbl) => 0),
        MissionType.UNLOCK_NEW_FLOOR -> ((ctx, tbl) => 0),
        MissionType.COMPLETE_LV_MISSION -> ((ctx, tbl) => 0),
        MissionType.SIGN_IN -> ((ctx, tbl) => 0),
        MissionType.UPGRADE_SLOT_LEVEL -> ((ctx, tbl) => 0),
        MissionType.SET_EMPLOYEE_IN_FACILITY -> ((ctx, tbl) => 0),
        MissionType.MAKE_FOOD -> ((ctx, tbl) => 0),
        MissionType.GET_MATERIAL_ACC -> ((ctx, tbl) => 0),
        MissionType.UPGRADE_DECORATION -> ((ctx, tbl) => 0),
        MissionType.COST_MATERIAL_ACC -> ((ctx, tbl) => 0),
        MissionType.BUILD_DORMITORY -> ((ctx, tbl) => 0),
        MissionType.CHALLENGE_PASS_LV -> ((ctx, tbl) => 0),
        MissionType.UPGRADE_LIFE_TECH -> ((ctx, tbl) => 0),
        MissionType.UPGRADE_ATTACK_TECH -> ((ctx, tbl) => 0),
        MissionType.ACC_CONQUER_FLOOR -> ((ctx, tbl) => 0),
        MissionType.TOTAL_PAY -> ((ctx, tbl) => 0),
        MissionType.MINE_MAX_FLOOR -> ((ctx, tbl) => 0),
        MissionType.RECRUIT_EMPLOYEE_TOTAL_COUNT -> ((ctx, tbl) => 0),
        MissionType.MAX_FACILITY_LV -> ((ctx, tbl) => 0),
    )
    // 需要设置特定目标id的类型
    val TargetMissionSet: Set[Long] = Set(
        MissionType.MAKE_FOOD_NO_ACC,
        MissionType.COMPLETE_NORMAL_ORDER_WITH_CERTAIN_FOOD,
        MissionType.GET_MATERIAL,
    )
}



