package com.handsome.game.player.manager

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.common.GameErrorInfo.CardPool.{CanNotGetReward, HasObtainReward, NoActivity, OverDailyLimit}
import com.handsome.common.annotation.{Handle, Update}
import com.handsome.game.entity.Item
import com.handsome.game.player.data.CardPoolData
import com.handsome.game.player.data.CardPoolData.CardInfo
import com.handsome.game.player.{BaseManager, CachePath, PlayerDataManager}
import com.handsome.game.table.GTable
import com.handsome.game.util.{DateUtil, RandomUtil}

import scala.util.Random

class CardPoolManager(private val ctx: PlayerDataManager, saveDataJson: JsonNode)
    extends BaseManager[CardPoolData](saveDataJson) {

    override def initData(): Unit = {}
    override def dailyRefresh(): Unit = {
        data.free = 0
        data.half = 0
        data.dailyDrawCardCount = 0
        ctx.emit(CachePath.cardPoolInfo)
    }

    /** 每日免费次数 */
    private def dailyFreeCount = 1 // todo 免广告特权

    /** 每日半价次数 */
    private def dailyHalfCount = 1

    /** 当前抽卡消耗 */
    private def drawCardCost(count: Int): Item = {
        if (count == 1) {
            if (data.free < dailyFreeCount) {
                Item(0, 0)
            } else if (data.half < dailyHalfCount) {
                Item(1, 60)
            } else if (ctx.knapsackManager.checkStorage(Item(30019, 1))) {
                Item(30019, 1)
            } else {
                Item(1, 120)
            }
        } else if (count == 5) {
            if (ctx.knapsackManager.checkStorage(Item(30019, 5))) {
                Item(30019, 5)
            } else {
                Item(1, 550)
            }
        } else {
            crash(s"draw card count error $count")
        }
    }

    /** 该次抽卡是否ss碎片，该方法有副作用 */
    private def isSSFrag(): Boolean = {
        if (data.nextSSFrag == data.drawCardTotal) {
            true
        } else {
            if (data.nextSSFrag < data.drawCardTotal) {
                data.nextSSFrag = (data.drawCardTotal / 20 + 1) * 20 + Random.nextInt(20)
            }
            false
        }
    }

    /** 根据id来添加一次卡片，该方法有副作用 */
    private def addCardById(id: Int): CardInfo = {
        val isNew = ctx.employeeManager.isNew(id)
        val res = ctx.employeeManager.addEmployeeById(id)
        res match {
            case Right(_) => CardInfo(id, isNew, isFrag = false, 0)
            case Left(i) => CardInfo(id, isNew = false, isFrag = true, i.count)
        }
    }

    /** 抽下一张卡，该方法有副作用 */
    private def nextCard(): CardInfo = {
        data.dailyDrawCardCount += 1
        data.drawCardTotal += 1
        addRecruitActivityScore()
        val lv = ctx.missionManager.level
        val isSS = lv >= 4 && isSSFrag()
        val isGuarantee = data.guaranteeTotal >= 24 || data.drawCardTotal % 60 == 0 || data.mustGold.indexOf(data.drawCardTotal) > -1
        if (isGuarantee) {
            data.guaranteeTotal = 0
            val goldCard = GTable.employeeTblList.filter(_.quality == 3)
            val weight = goldCard.map(_.apearWeight)
            val index = RandomUtil.getHappenedIndex(weight)
            addCardById(goldCard(index).id)
        } else if (isSS) {
            val fragCount = Random.between(4, 10)
            if (isNowNewPlayerActivity && data.guaranteeTotal < 400) {
                val tbl = GTable.employeeTblMap(14022)
                ctx.knapsackManager.addItem(Item(tbl.frag(0), fragCount))
                CardInfo(14022, isNew = false, isFrag = true, fragCount)
            } else {
                val ssCard = GTable.employeeTblList.filter(t => t.quality == 4 && t.fragWeight > 0)
                val weight = ssCard.map(_.fragWeight)
                val index = RandomUtil.getHappenedIndex(weight)
                val tbl = ssCard(index)
                ctx.knapsackManager.addItem(Item(tbl.frag(0), fragCount))
                CardInfo(tbl.id, isNew = false, isFrag = true, fragCount)
            }
        } else {
            // todo 抽卡buff
            val weight = GTable.employeeTblList.map(t => if (t.quality == 3) t.apearWeight else t.apearWeight)
            val index = RandomUtil.getHappenedIndex(weight)
            val tbl = GTable.employeeTblList(index)
            if (tbl.quality == 3) {
                data.guaranteeTotal = 0
            } else {
                data.guaranteeTotal += 1
            }
            addCardById(tbl.id)
        }
    }

    /** 抽卡 */
    @Handle(path = "drawCard")
    def drawCard(count: Int): Array[CardInfo] = {
        must(count == 1 || count == 5, s"draw card count error $count")
        expect(count + data.dailyDrawCardCount <= 500, OverDailyLimit)
        ctx.knapsackManager.subItem(drawCardCost(count))
        ctx.emit(CachePath.cardPoolInfo)
        if (count == 1) {
            if (data.free < dailyFreeCount) data.free += 1
            else if (data.half < dailyHalfCount) data.half += 1
        }
        if (count == 1) Array(nextCard())
        else (1 to 5).map(_ => nextCard()).toArray
    }

    /** 增加招募活动分数 */
    private def addRecruitActivityScore(): Unit = {
        val code = recruitActivityCode
        val activityData = data.recruitActivityData
        code match {
            case Some(c) => {
                if (activityData.recruit.contains(c)) activityData.recruit(c) += 1
                else activityData.recruit(c) = 1
            }
            case None =>
        }

    }

    /** 当前是否在新人抽卡活动期间 */
    private def isNowNewPlayerActivity: Boolean = recruitActivityCode.contains(801)

    /** 获取当前活动code */
    def recruitActivityCode: Option[Int] = {
        val now = ctx.now
        val activityData = data.recruitActivityData
        if (activityData.recruitNewPlayerStamp == -1 || now < activityData.recruitNewPlayerStamp + DateUtil.OneWeek) {
            // 新手活动阶段
            val lv = ctx.missionManager.level
            if (lv < 4) None
            else {
                if (activityData.recruitNewPlayerStamp == -1L) {
                    activityData.recruitNewPlayerStamp = now
                }
                GTable.recruitActivityConfigTblList.find(t => {
                    t.kind == 1 && DateUtil.isBetween(t.time(0), t.time(1), now)
                }).map(_.activityCode)
            }
        } else {
            // 已经过了新手活动阶段
            val currentTbl = GTable.recruitActivityConfigTblList.find(t => {
                DateUtil.isBetween(t.time(0), t.time(1), now)
            })
            currentTbl.map(_.activityCode)
        }
    }

    /** 获取奖励 */
    @Handle(path = "obtainRecruitActivityReward")
    def obtainRecruitActivityReward(id: Int): Array[Item] = {
        recruitActivityCode match {
            case Some(code) => {
                val activityData = data.recruitActivityData
                expect(!activityData.hasGet.contains(id), HasObtainReward)
                val tbl = GTable.recruitActivityRewardTblMap(id)
                val count = activityData.recruit.getOrElse(code, 0)
                expect(count >= tbl.count, CanNotGetReward)
                ctx.emit(CachePath.cardPoolInfo)
                Item.fromItemArray(tbl.reward.map(_.toLong))
            }
            case None => raise(NoActivity)
        }
    }

    /** 当前单抽类型 */
    def singleType: Int = {
        if (data.free < dailyFreeCount) 0
        else if (data.half < dailyHalfCount) 1
        else 2
    }

    def recruitActivityHasGet: Array[Int] = data.recruitActivityData.hasGet

    def guarantee: Int = data.guaranteeTotal

    def dailyTotal: Int = data.dailyDrawCardCount

    @Update(path = "cardPoolInfo")
    def clientCardPoolInfo: Map[String, Any] = {
        Map(
            "singleType" -> singleType,
            "guarantee" -> guarantee,
            "dailyTotal" -> dailyTotal,
            "activityCode" -> (recruitActivityCode match {
                case Some(c) => c
                case None => -1
            }),
            "hasGet" -> recruitActivityHasGet
        )
    }
}
