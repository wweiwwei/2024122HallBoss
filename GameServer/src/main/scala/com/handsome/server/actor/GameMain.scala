package com.handsome.server.actor

import akka.actor.typed.scaladsl.{AbstractBehavior, ActorContext, Behaviors}
import akka.actor.typed._

object GameMain{
    def apply(): Behavior[SpawnProtocol.Command] =
        Behaviors.setup{ context =>
            // Start initial tasks
            // context.spawn(...)

            SpawnProtocol()
        }
}