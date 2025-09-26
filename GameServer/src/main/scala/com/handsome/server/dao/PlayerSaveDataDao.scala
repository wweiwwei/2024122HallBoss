package com.handsome.server.dao

import scala.concurrent.ExecutionContext.Implicits.global
import slick.jdbc.MySQLProfile.api._
import scala.concurrent.{Future, Await}
import scala.concurrent.duration.Duration

object PlayerSaveDataDao{

    case class PlayerSaveData(id:Int, data:String)

    class PlayerSaveDataTable(tag: Tag) extends Table[(Int,String)](tag,"player_save_data"){
        def id = column[Int]("id",O.PrimaryKey)
        def data = column[String]("data")
        def * = (id,data)
    }

    private lazy val query = TableQuery[PlayerSaveDataTable]

    def selectDataById(id:Int): Future[Option[PlayerSaveData]] ={
        val q = query.filter(_.id===id).result
        MyDb.db.run(q).map(res=>{
            if(res.nonEmpty){
                Some(res.map(d=>PlayerSaveData(d._1,d._2)).head)
            }else{
                None
            }
        })
    }

    def updateDataById(id:Int,data:String): Future[Int] = {
        val q = query.filter(_.id===id)
            .map(d => d.data)
            .update(data)
        MyDb.db.run(q)
    }
}
