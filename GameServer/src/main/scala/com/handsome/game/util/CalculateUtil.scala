package com.handsome.game.util

import com.handsome.common.GameAssert

import scala.collection.mutable
import scala.collection.mutable.ArrayBuffer

object CalculateUtil {

    def eval(str: String): Long = {
        val opStack = mutable.Stack.empty[String]
        val numStack = mutable.Stack.empty[Long]
        val temp: StringBuilder = new StringBuilder()
        for (i <- str.indices) {
            val c = str(i)
            if ("0123456789".indexOf(c) > -1) {
                temp.addOne(c)
            } else if ("+-*/".indexOf(c) > -1) {
                numStack.push(temp.toString.toLong)
                temp.clear()
                val op = c.toString
                while (opStack.nonEmpty && opPriorityMap(opStack.top) >= opPriorityMap(op)) {
                    nextStep(numStack, opStack)
                }
                opStack.push(op)
            } else {
                GameAssert.crash(s"formula error $str")
            }
        }
        numStack.push(temp.toString.toLong)
        while (opStack.nonEmpty) {
            nextStep(numStack, opStack)
        }
        numStack(0)
    }

    private def nextStep(numStack: mutable.Stack[Long], opStack: mutable.Stack[String]): Unit = {
        val p = opStack.pop()
        val n2 = numStack.pop()
        val n1 = numStack.pop()
        p match {
            case "+" => numStack.push(n1 + n2)
            case "-" => numStack.push(n1 - n2)
            case "*" => numStack.push(n1 * n2)
            case "/" => numStack.push(n1 / n2)
        }
    }

    private val opPriorityMap = Map("+" -> 0, "-" -> 0, "*" -> 1, "/" -> 1)

    def parseFormulaAst[T](str: String, symbolList: Array[String]): FormulaAst[T] = {
        val hasTrim = str.split(" ").mkString("")
        if (hasTrim.isEmpty) GameAssert.crash("公式解析失败，公式为空")
        Parser.generate(hasTrim, symbolList)
    }

    def bindIntFunc[T](ast: FormulaAst[T], func: (String, T) => Int): Unit = {
        ast.forEach {
            case x: SymbolValue[T] => x.bindSymbolEvalInt(func)
            case _ =>
        }
    }

    def bindDoubleFunc[T](ast: FormulaAst[T], func: (String, T) => Double): Unit = {
        ast.forEach {
            case x: SymbolValue[T] => x.bindSymbolEvalDouble(func)
            case _ =>
        }
    }

    def containKey[T](ast: FormulaAst[T], k: String): Boolean = {
        var res = false
        ast.forEach {
            case x: SymbolValue[T] => if (x.containKey(k)) res = true
            case _ =>
        }
        res
    }


    private val functionNameList = Array("Max", "Min")
    private trait Token
    private case class Token_Int(value: Int) extends Token
    private case class Token_Double(value: Double) extends Token
    private case class Token_Symbol(key: String) extends Token
    private case class Token_FunctionCall(name: String) extends Token
    private case object Token_Op_Add extends Token
    private case object Token_Op_Sub extends Token
    private case object Token_Op_Mul extends Token
    private case object Token_Op_Div extends Token
    private case object Token_Parentheses_Left extends Token
    private case object Token_Parentheses_Right extends Token
    private case object Token_Comma extends Token
    private case class Token_To_Parse(list: Array[Token]) extends Token

    private class Lexer(val str: String, val symbolList: Array[String]) {
        private var curIndex = 0
        private var res = ArrayBuffer.empty[Token]

        def generate(): Array[Token] = {
            curIndex = 0
            res = ArrayBuffer.empty
            while (!hasFinish) {
                nextStep()
            }
            res.toArray
        }

        private def nextStep(): Unit = {
            val c = str(curIndex)
            if ("0123456789".indexOf(c) > -1) {
                parseNumber()
            } else {
                c match {
                    case '+' => res.addOne(Token_Op_Add); eat(1);
                    case '-' => res.addOne(Token_Op_Sub); eat(1);
                    case '*' => res.addOne(Token_Op_Mul); eat(1);
                    case '/' => res.addOne(Token_Op_Div); eat(1);
                    case '(' => res.addOne(Token_Parentheses_Left); eat(1);
                    case ')' => res.addOne(Token_Parentheses_Right); eat(1);
                    case ',' => res.addOne(Token_Comma); eat(1);
                    case _ => parseSymbol()
                }
            }
        }

        private def parseSymbol(): Unit = {
            val i = symbolList.indexWhere(test)
            if (i > -1) {
                val s = symbolList(i)
                res.addOne(Token_Symbol(s))
                eat(s.length)
            } else {
                parseFunctionName()
            }
        }

        private def parseFunctionName(): Unit = {
            val i = functionNameList.indexWhere(test)
            if (i > -1) {
                val s = functionNameList(i)
                res.addOne(Token_Symbol(s))
                eat(s.length)
            } else {
                GameAssert.crash(s"解析失败 $str")
            }
        }

        private def parseNumber(): Unit = {
            var offset = curIndex
            var n = ""
            while (offset < str.length && "0123456789.".indexOf(str(offset)) > -1) {
                n += str(offset)
                offset += 1
            }
            if (n.indexOf('.') > -1) {
                res.addOne(Token_Double(n.toDouble))
            } else {
                res.addOne(Token_Int(n.toInt))
            }
        }

        private def hasFinish = curIndex >= str.length
        private def eat(count: Int): Unit = curIndex += count
        private def test(s: String): Boolean = str.substring(curIndex, curIndex + s.length) == s


    }

    sealed trait FormulaAst[T] {
        def evalInt(p: T): Int
        def evalDouble(p: T): Double
        def forEach(func: FormulaAst[T] => Unit): Unit
    }
    private case class IntValue[T](value: Int) extends FormulaAst[T] {
        override def evalInt(p: T): Int = value
        override def evalDouble(p: T): Double = value.toDouble
        override def forEach(func: FormulaAst[T] => Unit): Unit = func(this)
    }
    private case class DoubleValue[T](value: Double) extends FormulaAst[T] {
        override def evalInt(p: T): Int = value.toInt
        override def evalDouble(p: T): Double = value
        override def forEach(func: FormulaAst[T] => Unit): Unit = func(this)
    }
    private case class SymbolValue[T](key: String) extends FormulaAst[T] {
        private var intFunc: (String, T) => Int = null
        private var doubleFunc: (String, T) => Double = null
        override def evalInt(p: T): Int = intFunc(key, p)
        override def evalDouble(p: T): Double = doubleFunc(key, p)
        override def forEach(func: FormulaAst[T] => Unit): Unit = func(this)
        def containKey(k: String): Boolean = k == key
        def bindSymbolEvalInt(func: (String, T) => Int): Unit = intFunc = func
        def bindSymbolEvalDouble(func: (String, T) => Double): Unit = doubleFunc = func
    }
    private case class BinaryOperation[T](e1: FormulaAst[T], op: Token, e2: FormulaAst[T]) extends FormulaAst[T] {
        override def evalInt(p: T): Int = op match {
            case Token_Op_Add => e1.evalInt(p) + e2.evalInt(p)
            case Token_Op_Sub => e1.evalInt(p) - e2.evalInt(p)
            case Token_Op_Mul => e1.evalInt(p) * e2.evalInt(p)
            case Token_Op_Div => e1.evalInt(p) / e2.evalInt(p)
            case _ => GameAssert.crash(s"error op $op")
        }
        override def evalDouble(p: T): Double = op match {
            case Token_Op_Add => e1.evalDouble(p) + e2.evalDouble(p)
            case Token_Op_Sub => e1.evalDouble(p) - e2.evalDouble(p)
            case Token_Op_Mul => e1.evalDouble(p) * e2.evalDouble(p)
            case Token_Op_Div => e1.evalDouble(p) / e2.evalDouble(p)
            case _ => GameAssert.crash(s"error op $op")
        }
        override def forEach(func: FormulaAst[T] => Unit): Unit = {
            e1.forEach(func)
            e2.forEach(func)
        }
    }
    private case class FunctionCall[T](name: String, paramList: Array[FormulaAst[T]]) extends FormulaAst[T] {
        override def evalInt(p: T): Int = name match {
            case "Max" => paramList.map(_.evalInt(p)).max
            case "Min" => paramList.map(_.evalInt(p)).max
            case _ => GameAssert.crash(s"error function $name")
        }
        override def evalDouble(p: T): Double = name match {
            case "Max" => paramList.map(_.evalDouble(p)).max
            case "Min" => paramList.map(_.evalDouble(p)).max
            case _ => GameAssert.crash(s"error function $name")
        }
        override def forEach(func: FormulaAst[T] => Unit): Unit = {
            paramList.foreach(e => e.forEach(func))
        }
    }

    private val opPri: Map[Token, Int] = Map(
        Token_Op_Add -> 1,
        Token_Op_Sub -> 1,
        Token_Op_Mul -> 2,
        Token_Op_Div -> 2,
    )

    private object Parser {
        def generate[T](str: String, symbolList: Array[String]): FormulaAst[T] = {
            parse[T](new Lexer(str, symbolList).generate())
        }

        private def parse[T](s: Array[Token]): FormulaAst[T] = {
            val f = s(0)
            if (s.length == 1) {
                f match {
                    case x: Token_Int => IntValue(x.value)
                    case x: Token_Double => DoubleValue(x.value)
                    case x: Token_Symbol => SymbolValue(x.key)
                    case x: Token_To_Parse => parse(x.list)
                    case _ => GameAssert.crash(s"解析失败 ${s.mkString("Array(", ", ", ")")}")
                }
            } else if (s.exists(_.isInstanceOf[Token_FunctionCall])) {
                val fCallIndex = s.indexWhere(_.isInstanceOf[Token_FunctionCall])
                val rIndex = findParentheses(s, fCallIndex + 1)
                if (fCallIndex == 0 && rIndex == s.length - 1) {
                    val fun = s(0).asInstanceOf[Token_FunctionCall]
                    val param = s.slice(2, s.length - 1)
                    val pList = ArrayBuffer.empty[ArrayBuffer[Token]]
                    var i = 0
                    param.foreach(t => {
                        if (pList.length == i) pList.addOne(ArrayBuffer.empty)
                        if (t == Token_Comma) {
                            i += 1
                        } else {
                            pList(i).addOne(t)
                        }
                    })
                    FunctionCall(fun.name, pList.map(list => parse[T](list.toArray)).toArray)
                } else {
                    var res: Array[Token] = Array(Token_To_Parse(s.slice(fCallIndex, rIndex + 1)))
                    if (fCallIndex > 0) {
                        res = s.slice(0, fCallIndex).concat(res)
                    }
                    if (rIndex < s.length - 1) {
                        res = res.concat(s.slice(rIndex + 1, s.length))
                    }
                    parse(res)
                }
            } else if (s.indexOf(Token_Parentheses_Left) > -1) {
                val lIndex = s.indexOf(Token_Parentheses_Left)
                val rIndex = findParentheses(s, lIndex)
                val toParse = Token_To_Parse(s.slice(lIndex + 1, rIndex))
                var res: Array[Token] = Array(toParse)
                if (lIndex > 0) {
                    res = s.slice(0, lIndex).concat(res)
                } else {
                    res = res.concat(s.slice(rIndex + 1, s.length))
                }
                parse(res)
            } else if (s.length == 3) {
                BinaryOperation(parse(Array(s(0))), s(1), parse(Array(s(2))))
            } else {
                val maxPri = s.map(t => opPri.getOrElse(t, -1)).max
                val i = s.indexWhere(t => opPri.getOrElse(t, -1) == maxPri)
                val toParse = Token_To_Parse(s.slice(i - 1, i + 2))
                var res: Array[Token] = Array(toParse)
                if (i > 1) {
                    res = s.slice(0, i - 1).concat(res)
                }
                if (i < s.length - 2) {
                    res = res.concat(s.slice(i + 2, s.length))
                }
                parse(res)
            }
        }

        private def findParentheses(s: Array[Token], lIndex: Int): Int = {
            var h = 1
            var e = 0
            var i = lIndex
            while (h != e) {
                i += 1
                if (s(i) == Token_Parentheses_Left) h += 1
                else if (s(i) == Token_Parentheses_Right) e += 1
            }
            i
        }
    }


}