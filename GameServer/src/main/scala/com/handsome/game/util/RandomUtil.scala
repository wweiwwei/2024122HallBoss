package com.handsome.game.util

import scala.util.Random

object RandomUtil {

    /** 传入权重序列，返回发生的index，为了结果准确，权重值不应为负数，默认返回为0 */
    def getHappenedIndex(weight: Seq[Int]): Int = {
        val rd = Random.nextInt(weight.sum)
        var s = 0
        for (i <- 1 until weight.length) {
            s += weight(i)
            if (s > rd) return i
        }
        0
    }

    /** 传入权重序列，返回发生的index，为了结果准确，权重值不应为负数，默认返回为0 */
    def getHappenedIndexDouble(weight: Seq[Double]): Int = {
        val rd = Random.between(0.0, weight.sum)
        var s = 0.0
        for (i <- 1 until weight.length) {
            s += weight(i)
            if (s > rd) return i
        }
        0
    }

    /** 返回最小值和最大值之间的整数，包含最小值和最大值，当最大值比最小值小时会抛出异常 */
    def randomInt(minInclusive: Int, maxInclusive: Int): Int = Random.between(minInclusive, maxInclusive + 1)

    /** 随机获取序列中的一个元素，当序列为空时会抛出异常 */
    def randomElement[T](c: Seq[T]): T = c(Random.nextInt(c.length))

    /** 随机获取序列中的一个元素，当序列为空时会抛出异常 */
    def randomElement[T](c: Array[T]): T = c(Random.nextInt(c.length))

    /** 传入概率，范围0.0-1.0，输出事件是否发生 */
    def isHappened(p: Double): Boolean = p > Random.nextDouble()

    /** 传入概率和模拟次数，输出事件发生的次数 */
    def happenedCount(p: Double, count: Int): Int = {
        if (count < 100) {
            var res = 0
            for (_ <- 1 to count) if (p > Random.nextDouble()) res += 1
            res
        } else {
            Math.floor(count * p).toInt
        }
    }

}

