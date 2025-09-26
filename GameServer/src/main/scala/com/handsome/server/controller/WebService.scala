package com.handsome.server.controller

import akka.actor.typed.scaladsl.adapter.TypedActorRefOps
import akka.actor.typed.{ActorRef, ActorSystem, SpawnProtocol}
import akka.http.scaladsl.model.ws.{Message, TextMessage}
import akka.http.scaladsl.server.{Directives, Route}
import akka.stream.OverflowStrategy
import akka.stream.scaladsl.{BroadcastHub, Flow, Keep, Sink, Source}
import akka.stream.typed.scaladsl.ActorSource
import com.google.common.collect.{BiMap, HashBiMap}
import com.handsome.common.MessageProtocol.RequestFromClient._
import com.handsome.common.MessageProtocol.MessageFromClient._
import com.handsome.game.util.JsonUtil
import com.handsome.server.actor.AgentManager

import scala.concurrent.ExecutionContextExecutor
import scala.util.Failure

class WebService(system: ActorSystem[SpawnProtocol.Command], agentManager: ActorRef[AgentManager.Command]) extends Directives {
    implicit val sys: ActorSystem[SpawnProtocol.Command] = system
    implicit val ec: ExecutionContextExecutor = system.executionContext
    private val sessionIdToPlayerId: BiMap[String, Int] = HashBiMap.create()

    val route: Route = {
        concat(
            HttpServerRequestHandle.handle("server/login", agentManager, sessionIdToPlayerId),
            HttpServerRequestHandle.handle("server/shutDown", agentManager, sessionIdToPlayerId),
            path("game") {
                parameter("sessionId") { sessionId =>
                    val playerId = sessionIdToPlayerId.get(sessionId)
                    sessionIdToPlayerId.remove(sessionId)
                    sys.log.info(s"sessionId:$sessionId playerId:$playerId connected")
                    handleWebSocketMessages(socketFlow(playerId))
                }
            }
        )
    }

    private def socketFlow(playerId: Int): Flow[Message, Message, Any] =
        Flow[Message]
            .collect { case TextMessage.Strict(msg) => msg }
            .via(gameFlow(playerId))
            .map { msg => TextMessage.Strict(msg) }
            .via(reportErrorsFlow)


    private def gameFlow(playerId: Int): Flow[String, String, Any] = {
        val actorSource: Source[ServerToClientMessage, ActorRef[ServerToClientMessage]] =
            ActorSource.actorRef[ServerToClientMessage](
                completionMatcher = {
                    case _: ForceLogout =>
                },
                failureMatcher = {
                    case ServerError(ex) => ex
                },
                bufferSize = 256,
                overflowStrategy = OverflowStrategy.fail)
        val (ref, broadCastSource) = actorSource.toMat(BroadcastHub.sink(256))(Keep.both).run()
        agentManager ! AgentManager.PlayerConnected(playerId, ref)
        val ServerToClientGameEventFlow = Flow[ServerToClientMessage].map(m => JsonUtil.stringify(m))
        val agentManagerSink = Flow[String]
            .map(m => {
                val req = JsonUtil.parse(m, classOf[RequestFromClient])
                AgentManager.ClientRequest(req, playerId)
            })
            .to(Sink.actorRef(agentManager.toClassic,
                AgentManager.PlayerLogout(playerId),
                ex => AgentManager.ConnectError(playerId, ex),
            ))

        Flow.fromSinkAndSource(agentManagerSink,
            broadCastSource.via(ServerToClientGameEventFlow))
    }

    def reportErrorsFlow[T]: Flow[T, T, Any] =
        Flow[T]
            .watchTermination()((_, f) => f.onComplete {
                case Failure(cause) =>
                    system.log.warn(s"WS stream failed with $cause")
                case _ =>
            })

}
