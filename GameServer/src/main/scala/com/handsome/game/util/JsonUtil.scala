package com.handsome.game.util

import com.fasterxml.jackson.databind.JsonNode
import com.fasterxml.jackson.databind.json.JsonMapper
import com.fasterxml.jackson.module.scala.DefaultScalaModule

object JsonUtil {

    private class MapperPool {
        private val pool: Array[JsonMapper] = Array.ofDim[JsonMapper](100)
            .map(i => JsonMapper.builder()
                .addModule(DefaultScalaModule)
                .build())

        def getMapper: JsonMapper = {
            pool(Thread.currentThread().getId.toInt % 100)
        }
    }

    // mapper池，减少竞争状态导致的性能问题，不过实测性能与单例差距不大，也许jackson已经做了相应的优化
    private val pool: MapperPool = new MapperPool()

    /** 将字符串转换为特定类型的scala对象 */
    def parse[T](content: String, valueType: Class[T]): T = {
        val mapper = pool.getMapper
        mapper.readValue(content, valueType)
    }

    /** 将对象转换为json字符串 */
    def stringify(value: Any): String = {
        val mapper = pool.getMapper
        mapper.writeValueAsString(value)
    }

    /** 将字符串或者scala对象转换为JsonNode */
    def parseJsonNode(content: Any): JsonNode = {
        val mapper = pool.getMapper
        content match {
            case s: String => mapper.readTree(s)
            case _ => mapper.valueToTree(content)
        }
    }

    /** 将Map或者JsonNode转换为scala对象 */
    def convertValue[T](content: Any, valueType: Class[T]): T = {
        val mapper = pool.getMapper
        mapper.convertValue(content, valueType)
    }
}

