package com.handsome.game.table.index

import com.google.common.collect.Table
import com.handsome.game.table.{BaseIndex, GTable, FormulaAttrTbl}

private[table] object FormulaIndex extends BaseIndex {
    val formulaAttrTblByFormulaIdAndLevel: Table[Int, Int, FormulaAttrTbl] = makeIndexTable(GTable.formulaAttrTblList, t => (t.formulaID, t.level))
}
