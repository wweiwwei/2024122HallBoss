package com.handsome.game.player

import com.fasterxml.jackson.databind.JsonNode
import com.handsome.game.util.JsonUtil

trait BaseGameData {
    def toJsonNode: JsonNode = JsonUtil.parseJsonNode(this)
}

object BaseGameData {
    def parseGameData[T <: BaseGameData](key: String, json: JsonNode, GameDataType: Class[T]): T = {
        val jsonValue = json.get(key)
        if (jsonValue == null) {
            GameDataType.newInstance()
        } else {
            JsonUtil.convertValue(jsonValue, GameDataType)
        }
    }

}