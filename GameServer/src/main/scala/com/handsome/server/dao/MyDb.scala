package com.handsome.server.dao
import scala.concurrent.ExecutionContext.Implicits.global
import slick.jdbc.MySQLProfile.api._

object MyDb {
    val db = Database.forConfig("mysql")
}
