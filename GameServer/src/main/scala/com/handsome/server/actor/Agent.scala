package com.handsome.server.actor

import akka.actor.Cancellable
import akka.actor.typed.{ActorRef, Behavior, PostStop, Signal}
import akka.actor.typed.scaladsl.{AbstractBehavior, ActorContext, Behaviors}
import com.handsome.common.GameException.OrdinaryException
import com.handsome.common.MessageProtocol.RequestFromClient.RequestFromClient
import com.handsome.common.MessageProtocol.MessageFromClient.{NotifyCacheMessage, NotifyErrorMessage, NotifyMessage, ResponseMessage}
import com.handsome.common.{GameConstant, GameErrorInfo, MessageProtocol}
import com.handsome.game.player.{CachePath, PlayerDataManager}
import com.handsome.game.util.JsonUtil
import com.handsome.server.dao.PlayerSaveDataDao.PlayerSaveData
import com.handsome.server.dao.{MyDb, PlayerSaveDataDao}

import java.lang.reflect.InvocationTargetException
import scala.collection.mutable
import scala.concurrent.Await
import scala.concurrent.duration.{Duration, SECONDS}
import scala.util.Success

object Agent {

    sealed trait Command

    final case class ClientMessage(message: RequestFromClient, replyTo: ActorRef[AgentManager.Command]) extends Command

    final case class FutureRes(data: Any) extends Command

    final case object Tick extends Command

    final case object Logout extends Command

    def apply(playerId: Int): Behavior[Command] =
        Behaviors.setup(context => new Agent(context, playerId))

    case class CacheData(path: String, data: Any)

}

class Agent(context: ActorContext[Agent.Command], val playerId: Int)
    extends AbstractBehavior[Agent.Command](context) {

    context.log.info(s"Actor Agent playerId:$playerId started")

    import Agent._

    private var playerDataManager: PlayerDataManager = null

    private val clientRequestQueue = mutable.Queue.empty[ClientMessage]
    private var waitingFuture = true
    private var futureCb: Any => Unit = null

    private var timer: Cancellable = null

    futureCb = {
        case Success(Some(x: PlayerSaveData)) => {
            playerDataManager = new PlayerDataManager(playerId, JsonUtil.parseJsonNode(x.data))
            context.log.info(s"playerId $playerId manager init")
            timer = context.scheduleOnce(GameConstant.tickInterval, context.self, Tick)
        }
        case _@x => {
            context.log.error(s"playerId $playerId init player manager not match $x")
        }
    }
    PlayerSaveDataDao.selectDataById(playerId).onComplete(res => {
        context.self ! FutureRes(res)
    })(context.executionContext)

    override def onMessage(msg: Command): Behavior[Command] = msg match {
        case Logout => onLogout()
        case FutureRes(res) => {
            if (futureCb != null) futureCb(res)
            waitingFuture = false
            futureCb = null
            nextStep()
        }
        case x: ClientMessage => {
            clientRequestQueue.enqueue(x)
            nextStep()
        }
        case Tick => {
            if (!waitingFuture) {
                playerDataManager.onTick()
            }
            timer = context.scheduleOnce(GameConstant.tickInterval, context.self, Tick)
            Behaviors.same
        }
    }

    private def nextStep() = {
        var res: Behavior[Command] = Behaviors.same
        while (!waitingFuture && clientRequestQueue.nonEmpty) {
            val x = clientRequestQueue.dequeue()
            res = onClientRequest(x)
        }
        res
    }

    override def onSignal: PartialFunction[Signal, Behavior[Agent.Command]] = {
        case PostStop =>
            context.log.info(s"Actor Agent playerId:$playerId stopped")
            Behaviors.same
    }

    private def onClientRequest(req: ClientMessage): Behavior[Command] = {
        req.message match {
            case RequestFromClient(_, "initCache", param) => initCache(req.replyTo, param)
            case _ =>
                // 处理请求
                val message = try {
                    val res = playerDataManager.onClientRequest(req.message.path, req.message.param)
                    ResponseMessage(req.message.requestId, GameErrorInfo.Common.Ok, res)
                } catch {
                    case OrdinaryException(info) => ResponseMessage(req.message.requestId, info, Map.empty)
                    case e: InvocationTargetException => e.getCause match {
                        case OrdinaryException(info) => ResponseMessage(req.message.requestId, info, Map.empty)
                        case e: Throwable =>
                            e.printStackTrace()
                            ResponseMessage(req.message.requestId, GameErrorInfo.Common.ServerError, Map.empty)
                    }
                    case e: Throwable =>
                        e.printStackTrace()
                        ResponseMessage(req.message.requestId, GameErrorInfo.Common.ServerError, Map.empty)
                }
                val response = AgentManager.ClientResponse(message, playerId)
                // 刷新缓存
                refreshCache(req.replyTo)
                // 刷新完缓存再给客户端回复结果
                req.replyTo ! response
        }
        Behaviors.same
    }

    private def refreshCache(replyTo: ActorRef[AgentManager.Command]): Unit = {
        // 缓存刷新
        playerDataManager.onPartialRefresh().foreach(res => {
            replyTo ! AgentManager.ServerNotify(res, playerId)
        })
    }

    private def initCache(replyTo: ActorRef[AgentManager.Command], param: Map[String, Any]): Unit = {
        // 缓存初始化
        val keys = JsonUtil.convertValue(param("key"), classOf[Array[String]])
        playerDataManager.onCompleteRefresh(keys).foreach(res => {
            replyTo ! AgentManager.ServerNotify(res, playerId)
        })
    }

    private def onLogout(): Behavior[Command] = {
        val data = playerDataManager.onGetSaveDataJsonString
        // todo
        Await.result(PlayerSaveDataDao.updateDataById(playerId, data), Duration.Inf)
        Behaviors.stopped
    }

}