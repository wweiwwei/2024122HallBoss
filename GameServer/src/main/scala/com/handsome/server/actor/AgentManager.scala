package com.handsome.server.actor

import akka.actor.typed.{ActorRef, Behavior, PostStop, Signal, SupervisorStrategy, Terminated}
import akka.actor.typed.scaladsl.{AbstractBehavior, ActorContext, Behaviors}
import com.google.common.collect.{BiMap, HashBiMap}
import com.handsome.common.GameErrorInfo
import com.handsome.common.MessageProtocol.RequestFromClient.RequestFromClient
import com.handsome.common.MessageProtocol.MessageFromClient.{NotifyMessage, ResponseMessage, ServerToClientMessage}

import scala.collection.mutable

object AgentManager {

    sealed trait Command

    final case class PlayerLogin(playerId: Int) extends Command

    final case class PlayerConnected(playerId: Int, receiver: ActorRef[ServerToClientMessage]) extends Command

    final case class PlayerLogout(playerId: Int) extends Command

    final case class ClientRequest(message: RequestFromClient, playerId: Int) extends Command

    final case class ClientResponse(message: ResponseMessage, playerId: Int) extends Command

    final case class ServerNotify(message: NotifyMessage, playerId: Int) extends Command

    final case class AdminCommand(command: String) extends Command

    final case class ConnectError(playerId: Int, ex: Throwable) extends Command

    def apply(): Behavior[Command] =
        Behaviors.setup(context => new AgentManager(context))
}

class AgentManager(context: ActorContext[AgentManager.Command]) extends AbstractBehavior[AgentManager.Command](context) {

    import AgentManager._

    private val agentActorMap: BiMap[Int, ActorRef[Agent.Command]] = HashBiMap.create()
    private val playerConnection: mutable.HashMap[Int, ActorRef[ServerToClientMessage]] = mutable.HashMap.empty

    context.log.info("Actor AgentManager started")

    override def onMessage(msg: Command): Behavior[Command] = msg match {
        case x: PlayerLogin => onPlayerLogin(x)
        case x: PlayerConnected => onPlayerConnect(x)
        case x: PlayerLogout => onPlayerLogout(x)
        case x: ClientRequest => onClientRequest(x)
        case x: ClientResponse => onClientResponse(x)
        case x: AdminCommand => onAdminCommand(x)
        case x: ConnectError => onConnectError(x)
        case x: ServerNotify => onServerNotify(x)
    }

    override def onSignal: PartialFunction[Signal, Behavior[AgentManager.Command]] = {
        case PostStop =>
            context.log.info("Actor AgentManager stopped")
            Behaviors.same
        case Terminated(ref) =>
            val mirrorMap = agentActorMap.inverse()
            if (mirrorMap.containsKey(ref)) {
                val playerId = mirrorMap.get(ref)
                context.log.info(s"Actor AgentManager receive agent terminated message playerId:$playerId")
                agentActorMap.remove(playerId)
            }
            Behaviors.same
    }

    private def onConnectError(error: AgentManager.ConnectError): Behavior[Command] = {
        error.ex.printStackTrace()
        if (playerConnection.contains(error.playerId)) {
            val ref = playerConnection(error.playerId)
            ref ! ResponseMessage(-1L, GameErrorInfo.Common.ServerError, Map.empty)
        }
        Behaviors.same
    }

    private def onPlayerLogin(loginData: PlayerLogin): Behavior[Command] = {
        val playerId = loginData.playerId
        val agent = context.spawn(
            Behaviors.supervise(Agent(playerId)).onFailure(SupervisorStrategy.resume),
            playerId.toString)
        agentActorMap.put(playerId, agent)
        context.watch(agent)
        Behaviors.same
    }

    private def onPlayerConnect(connect: PlayerConnected): Behavior[Command] = {
        playerConnection.put(connect.playerId, connect.receiver)
        Behaviors.same
    }

    private def onPlayerLogout(logout: PlayerLogout): Behavior[Command] = {
        val playerId = logout.playerId
        playerConnection.remove(playerId)
        if (agentActorMap.containsKey(playerId)) {
            val ref = agentActorMap.get(playerId)
            ref ! Agent.Logout
        }
        Behaviors.same
    }

    private def onClientRequest(req: ClientRequest): Behavior[Command] = {
        val playerId = req.playerId
        context.log.info(s"Actor player client request playerId:$playerId message:${req.message}")
        if (agentActorMap.containsKey(playerId)) {
            val ref = agentActorMap.get(playerId)
            ref ! Agent.ClientMessage(req.message, context.self)
        }
        Behaviors.same
    }

    private def onClientResponse(rep: ClientResponse): Behavior[Command] = {
        context.log.info(s"Actor player client response playerId:${rep.playerId} message:${rep.message}")
        if (playerConnection.contains(rep.playerId)) {
            val ref = playerConnection(rep.playerId)
            ref ! rep.message
        }
        Behaviors.same
    }

    private def onServerNotify(notify: ServerNotify): Behavior[Command] = {
        context.log.info(s"Actor player notify playerId:${notify.playerId} message:${notify.message}")
        if (playerConnection.contains(notify.playerId)) {
            val ref = playerConnection(notify.playerId)
            ref ! notify.message
        }
        Behaviors.same
    }

    private def onAdminCommand(adminCommon: AdminCommand): Behavior[Command] = {
        Behaviors.same
    }

}