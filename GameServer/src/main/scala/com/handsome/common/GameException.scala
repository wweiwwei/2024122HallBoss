package com.handsome.common

object GameException {

    /** 未知情况 */
    final case class UnknownException(private val message: String) extends Exception(message)

    /** 已知业务错误 */
    final case class OrdinaryException(errorInfo: GameErrorInfo) extends Exception(errorInfo.msg)

}
