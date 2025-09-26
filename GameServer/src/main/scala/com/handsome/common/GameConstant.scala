package com.handsome.common

import scala.concurrent.duration.{Duration, FiniteDuration, SECONDS}

object GameConstant {
    val partialUpdateParam = Map("partial" -> true)
    val tickInterval: FiniteDuration = Duration(20, SECONDS)

    val coinId = 0
    val diamondId = 1
    val trophyId = 2
    val expStoneId = 30010
    val booKId = 30013
    val SFragId = 30017
    val SSFragId = 30018
    val SkillLockTickId = 30020

    object Employee {
        val powerRecoverInterval: Long = 300L * 1000L
        val resetSkillRequire = 50
        val resetPropertyRequire = 50
    }

    object Facility {
        val stockFreshInterval: Long = 60L * 1000L
        val coinFacilityCapacityLimit: Long = 360L //金币建筑容量上限（分钟）
    }

}
