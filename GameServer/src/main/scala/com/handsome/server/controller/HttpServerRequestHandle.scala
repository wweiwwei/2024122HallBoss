package com.handsome.server.controller

import akka.actor.typed.ActorRef
import akka.http.scaladsl.model.HttpEntity
import akka.http.scaladsl.server.Directives.{as, complete, entity, path, post}
import akka.http.scaladsl.server.Route
import com.google.common.collect.BiMap
import com.handsome.common.GameErrorInfo
import com.handsome.common.MessageProtocol.GameServerResponse.DefaultResponse
import com.handsome.common.MessageProtocol.HttpServerRequest.LoginRequest
import com.handsome.game.util.JsonUtil
import com.handsome.server.actor.AgentManager

object HttpServerRequestHandle {

    private val token = "tpiRYru1hTOscGVA"

    def handle(p: String, agentManager: ActorRef[AgentManager.Command], sessionIdToPlayerId: BiMap[String, Int]): Route = {
        p match {
            case "server/login" => {
                path("login") {
                    post {
                        entity(as[String]) { body =>
                            val info = JsonUtil.parse(body, classOf[LoginRequest])
                            if (info.token == token) {
                                sessionIdToPlayerId.put(info.sessionId, info.playerId)
                                agentManager ! AgentManager.PlayerLogin(info.playerId)
                                val res = DefaultResponse(GameErrorInfo.Common.Ok).jsonString
                                complete(HttpEntity(res))
                            } else {
                                val res = DefaultResponse(GameErrorInfo.Server.PermissionDenied).jsonString
                                complete(HttpEntity(res))
                            }
                        }
                    }
                }
            }
            case "server/shutDown" => {
                path("server/shutDown") {
                    post {
                        entity(as[String]) { body =>
                            val info = JsonUtil.parse(body, classOf[LoginRequest])
                            if (info.token == token) {
                                val res = DefaultResponse(GameErrorInfo.Common.Ok).jsonString
                                complete(HttpEntity(res))
                            } else {
                                val res = DefaultResponse(GameErrorInfo.Server.PermissionDenied).jsonString
                                complete(HttpEntity(res))
                            }
                        }
                    }
                }
            }
        }

    }
}
