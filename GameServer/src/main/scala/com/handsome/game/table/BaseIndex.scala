package com.handsome.game.table

import com.google.common.collect.{HashBasedTable, Table}

private[table] trait BaseIndex {
    /** 生成一对一索引 */
    protected def makeIndexMap[K,V](tables:Seq[V], keyFunc:V=>K):Map[K,V] = tables.map(t=>(keyFunc(t),t)).toMap
    /** 生成二对一索引 */
    protected def makeIndexTable[R,C,V](tables:Seq[V], keyFunc:V=>(R, C)):Table[R,C,V] = {
        val res:Table[R,C,V] = HashBasedTable.create()
        tables.foreach(t=>{
            val (row,col) = keyFunc(t)
            res.put(row,col,t)
        })
        res
    }
}
