package com.handsome.common

import com.handsome.common.GameException.{OrdinaryException, UnknownException}

trait GameAssert {

    /** 断言条件成立，否则抛出常规业务错误信息，该错误信息不会打印调用栈 */
    protected def expect(cond: Boolean, info: GameErrorInfo): Unit = if (!cond) throw OrdinaryException(info)

    /** 抛出常规业务错误信息，该错误信息不会打印调用栈 */
    protected def raise(info: GameErrorInfo): Nothing = throw OrdinaryException(info)

    /** 抛出异常错误信息，该错误会打印调用栈 */
    protected def crash(msg: String): Nothing = throw UnknownException(msg)

    /** 断言条件成立，否则抛出异常错误信息，该错误会打印调用栈 */
    protected def must(cond: Boolean, msg: String): Unit = if (!cond) throw UnknownException(msg)

}

object GameAssert {

    /** 断言条件成立，否则抛出常规业务错误信息，该错误信息不会打印调用栈 */
    def expect(cond: Boolean, info: GameErrorInfo): Unit = if (!cond) throw OrdinaryException(info)

    /** 抛出常规业务错误信息，该错误信息不会打印调用栈 */
    def raise(info: GameErrorInfo): Nothing = throw OrdinaryException(info)

    /** 抛出异常错误信息，该错误会打印调用栈 */
    def crash(msg: String): Nothing = throw UnknownException(msg)

    /** 断言条件成立，否则抛出异常错误信息，该错误会打印调用栈 */
    def must(cond: Boolean, msg: String): Unit = if (!cond) throw UnknownException(msg)
}
