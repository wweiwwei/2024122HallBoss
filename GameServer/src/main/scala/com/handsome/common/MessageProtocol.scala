package com.handsome.common

import com.handsome.game.util.JsonUtil

object MessageProtocol {

    /** 所有游戏服务通信协议父类 */
    sealed trait GameMessage {
        def jsonString: String = JsonUtil.stringify(this)
    }

    /** 服务器间通讯信息父类 */
    sealed trait ServerToServerMessage extends GameMessage

    object HttpServerRequest {

        /** http服务器向游戏服务器发起的请求 */
        sealed trait BaseHttpServerRequest extends ServerToServerMessage {
            val token: String
        }

        final case class BaseRequest(token: String) extends BaseHttpServerRequest

        final case class LoginRequest(playerId: Int, sessionId: String, token: String) extends BaseHttpServerRequest

    }

    object GameServerResponse {

        /** 游戏服务器给http服务器的回复 */
        sealed trait BaseGameServerResponse extends ServerToServerMessage {
            val errInfo: GameErrorInfo
        }

        final case class DefaultResponse(errInfo: GameErrorInfo) extends BaseGameServerResponse

    }

    object GameServerRequest {

        /** 游戏服务器向http服务器发起的请求 */
        sealed trait BaseGameServerRequest extends ServerToServerMessage {
            val token: String
        }

    }

    object HttpServerResponse {

        /** http服务器给游戏服务器的回复 */
        sealed trait BaseHttpServerResponse extends ServerToServerMessage {
            val errInfo: GameErrorInfo
        }

    }

    object RequestFromClient {

        case class RequestFromClient(requestId: Long, path: String, param: Map[String, Any])

    }

    object MessageFromClient {

        /** 服务器往客户端发送的信息父类 */
        sealed trait ServerToClientMessage extends GameMessage

        /** 客户端请求的回复 */
        final case class ResponseMessage(requestId: Long, errInfo: GameErrorInfo, data: Any) extends ServerToClientMessage

        /** 服务端主动推送的信息 */
        sealed class NotifyMessage(val kind: String) extends ServerToClientMessage

        /** 缓存刷新信息 */
        final case class NotifyCacheMessage(path: String, data: Any) extends NotifyMessage("cache")

        /** 缓存部分刷新信息 */
        final case class NotifyPartialCacheMessage(path: String, data: Any, delKey: Any, partial: Boolean) extends NotifyMessage("cache")

        /** 发送服务器通知时出现报错 */
        final case class NotifyErrorMessage(data: Any) extends NotifyMessage("error")

        /** 服务错误 */
        final case class ServerError(ex: Exception) extends ServerToClientMessage

        /** 强制登出命令 */
        final case class ForceLogout(data: String) extends ServerToClientMessage

    }


}
