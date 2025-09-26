package com.handsome.game.player.data

import com.fasterxml.jackson.databind.annotation.JsonDeserialize
import com.handsome.game.player.BaseGameData
import com.handsome.game.player.data.CollectionData.CollectionExp
import com.handsome.game.table.GTable

class CollectionData extends BaseGameData {
    @JsonDeserialize(keyAs = classOf[Int], contentAs = classOf[CollectionData.CollectionExp])
    var collection: Map[Int, CollectionExp] = Map.empty
}

object CollectionData {
    class CollectionExp(val id: Int, var lv: Int, var exp: Int) {
        require(GTable.collectionTblMap.contains(id), s"not legal collection id $id")
    }
}






