package com.handsome.game.player.data

import com.fasterxml.jackson.databind.annotation.JsonDeserialize
import com.handsome.game.player.BaseGameData

class SkinData extends BaseGameData {
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[Int])
    var skinInUse: Map[Int, Int] = Map.empty
    var globalSkinInUse: Int = 30076
}




