

//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
package com.handsome.game.player.generated

import com.handsome.game.player.{BaseGameData, BaseManager, PlayerDataManager}

object MgrListInit {
    def getMgrList(ctx: PlayerDataManager): Array[BaseManager[BaseGameData]] =
        Array(
            ctx.timeManager,
            ctx.gmManager,
            ctx.chargeManager,
            ctx.cumulativeRechargeManager,
            ctx.knapsackManager,
            ctx.missionManager,
            ctx.skinManager,
            ctx.facilityManager,
            ctx.formulaManager,
            ctx.employeeManager,
            ctx.dailyManager,
            ctx.cardPoolManager,
            ctx.collectionManager,
            ctx.treasureChestManager,
        )
}

