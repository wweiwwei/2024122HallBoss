package com.handsome.game.player

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.common.GameAssert
import com.handsome.game.player.generated.MgrDataInit

import java.lang.reflect.ParameterizedType

abstract class BaseManager[+T <: BaseGameData](saveDataJson: JsonNode) extends GameAssert {

    /** 当前manager数据存储的key */
    protected val key: String = MgrDataInit.getKey(this)
    /** 当前manager的运行时数据 */
    protected val data: T = MgrDataInit.getData(this, saveDataJson).asInstanceOf[T]

    /** 完成数据加载后会执行的方法 */
    def initData(): Unit
    /** 完成initData之后执行的方法 */
    def postInit(): Unit = {}

    /** 该方法会在时间进入下一天是调用，有需要的manager可以重写该方法 */
    def dailyRefresh(): Unit

    /** 相当于update */
    def tick(): Unit = {}

    /** 获取当前manager数据的jsonNode */
    def getJson: (String, JsonNode) = key -> data.toJsonNode

}
