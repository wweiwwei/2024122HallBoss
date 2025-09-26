package com.handsome.server

import akka.actor.typed.scaladsl.AskPattern._
import akka.actor.typed.{ActorRef, ActorSystem, Props, SpawnProtocol}
import akka.http.scaladsl.Http
import akka.util.Timeout
import com.handsome.game.table.{GConfig, GIndex, GTable}
import com.handsome.server.actor.{AgentManager, GameMain}
import com.handsome.server.controller.WebService
import com.handsome.server.dao.MyDb
import com.typesafe.config.{Config, ConfigFactory}

import scala.concurrent.duration.DurationInt
import scala.concurrent.{ExecutionContextExecutor, Future}
import scala.util.{Failure, Success}

object GameApp {

    object Config {
        val config: Config = ConfigFactory.defaultApplication()
        val port: Int = config.getInt("server.port")
        val host: String = config.getString("server.host")
    }

    def main(args: Array[String]): Unit = {
        implicit val system: ActorSystem[SpawnProtocol.Command] = ActorSystem(GameMain(), "game")
        implicit val ec: ExecutionContextExecutor = system.executionContext
        implicit val timeout: Timeout = Timeout(3.seconds)
        // 初始化单例
        GTable
        GConfig
        GIndex
        MyDb
        // 创建主要actor
        val agentManagerFuture: Future[ActorRef[AgentManager.Command]] = system.ask(SpawnProtocol.Spawn(AgentManager(), "agentManager", Props.empty, _))
        for (agentManager <- agentManagerFuture) {
            val service = new WebService(system, agentManager)
            val binding = Http().newServerAt(Config.host, Config.port).bind(service.route)
            binding.onComplete {
                case Success(binding) =>
                    system.log.info(s"Server is listening on ${Config.host}:${Config.port}")
                case Failure(e) =>
                    system.log.error(s"Binding failed with ${e.getMessage}")
                    system.terminate()
            }
        }
    }

}
