package com.handsome.game.util

object DateUtil {
    val OneSecond: Long = 1000L
    val OneMinute: Long = 60000L
    val OneHour: Long = 3600000L
    val OneDay: Long = 86400000L
    val OneWeek: Long = 86400000L * 7
    // 当前时区相对于格林威治时间的偏差，用于计算是否超过0点；当前为北京时间，东八区
    val TimeArea: Long = 28800000L
    // 游戏刷新时间，目前设置为凌晨0点
    val GameRefreshTime: Long = 0L

    /** 是否是新的一天，已封装时区和游戏刷新时间 */
    def isNextDay(newTime: Long, oldTime: Long): Boolean = {
        val currentTime = TimeArea + newTime - GameRefreshTime
        val lastTime = TimeArea + oldTime - GameRefreshTime
        val currentPassDay = Math.floor(currentTime / OneDay)
        val lastPassDay = Math.floor(lastTime / OneDay)
        currentPassDay > lastPassDay
    }

    /** 获取当日已经度过的毫秒数，封装了时区计算 */
    def getDayTime(now: Long): Long = (now + TimeArea) % OneDay

    /** 获取今日结束剩余的毫秒数，封装了时区计算 */
    def getTodayRemainTime(now: Long): Long = OneDay - getDayTime(now)

    /** 获取当天零点的时间戳 */
    def getTodayStartTime(now: Long): Long = now - getDayTime(now)

    /** 是否在这段时间之间 */
    def isBetween(startTime: Long, endTime: Long, nowTime: Long): Boolean = nowTime >= startTime && nowTime <= endTime

}

