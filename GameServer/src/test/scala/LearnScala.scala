
import org.scalatest.wordspec.AnyWordSpecLike


class LearnScala extends AnyWordSpecLike {

    // scala是一门特性非常多，支持多种编程方式的语言
    // 部分高级特性一般只会在框架编写时使用，有兴趣了解一下即可，在业务中应该避免使用，以免造成不必要的混乱

    "声明变量" must {

        "val和var" in {
            val a = 1 // val 声明一个不可变变量，相当于js的const
            // a += 1 // 这句会报错
            var b = 2 // var 声明一个可变的变量，相当于js的let
            b += 1
            println(b) // console.log
            // 一般建议用val就足够的情况下不要用var
        }

        "常用类型" in {
            val a: Int = 1
            val b: Long = 6516633151321321232L
            val c: String = "hello"
            val d: Double = 5.54
            val e: Int => Int = x => x + 1
            val f: (Int, Int) => Int = (x, y) => x + y // 函数类型
            val g: Array[Int] = Array(1, 2, 3, 4) // 数组，相当于ts的Array<number>， 注意scala的泛型参数符号是[]不是<>
            val h: (Int, String) = (1, "hello") // 元组
            val i: Any = 42 // Any类型是所有类型的父类
            // 一般类型可以自动推断，不过当类型比较模糊或者存在会出现隐式转换的时候应该标明类型
        }

        "类型转换" in {
            val a = "151535".toLong
            val b = 1231.toString
            val c = 12.toDouble
            val d: Long = 1 // 自动隐式转换
            // "6516633151321321232".toInt // 这一句运行会报错
            // "1.3".toInt // 这一句运行会报错
            // 大多数基础常见类型的转换使用.toXXX即可
        }

        "Unit类型" in {
            val a: Unit = println(1)
            println(a)
            // 这里a是Unit，也就是一般其他语言中的void
            // 在scala,kotlin和rust中，没有返回值的情况会用Unit代替，这样所有语句都是表达式，有一个返回值
        }

        "语句块" in {
            val a = {
                val b = 1 + 2
                b + 2 // 在scala中语句块是有值的，其值是最后一个表达式
            }
            println(a)
            val b: Unit = {
                val c = 1
            }
            println(b) // 此时b是一个Unit
        }

        "元组解构赋值" in {
            val a = (123, "hello")
            val (b, c) = a
            println(b)
            println(c)
        }

    }

    "条件判断" must {

        "if else" in {
            val a = 3
            val b = if (a == 1) {
                "hello"
            } else if (a > 1) {
                "foo"
            } else {
                "bar"
            }
            println(b)
            // 在scala中，if else是一个表达式，有返回值
            // 因为这个特性，scala中没有类似?:这样的三元表达式，如果需要三元表达式可以用下面的写法
            val c = if (a == 2) 5 else 6
        }

    }

    "循环" must {

        "while" in {
            var i = 0
            while (i < 5) {
                println(i)
                i += 1
            }
            // scala的while和其他语言差不多，但注意scala中没有continue和break
        }

        "for to" in {
            // for循环的基础格式是for(变量 <- 集合){语句}，不能用continue和break
            for (i <- 1 to 5) {
                println(i) // 包含5
            }
            // 这里的1 to 5看起来像是语言关键词，其实是Range.inclusive(1,5)的语法糖，会构造出一个Range类型的集合
            for (i <- Range.inclusive(1, 5)) {
                println(i)
            }
        }

        "for until" in {
            // 这里的1 until 5 其实是Range(1,5)的语法糖，会构造出一个Range类型的集合
            for (i <- 1 until 5) {
                println(i) // 不包含5
            }
            // range的构造方法可以有第三个参数，也就是步长step，默认的Range方法是不包含end的
            for (i <- Range(1, 10, 2)) {
                println(i)
            }
        }

        "for 遍历数组" in {
            for (i <- Array(1, 2, 3)) {
                println(i) // 1,2,3
            }
            // 其实这个写法跟以下是等价的，一般常用的也是以下形式
            Array(1, 2, 3).foreach(x => println(x))
        }

        "for 嵌套" in {
            for (a <- 1 to 3; b <- 1 to 3) {
                println((a, b)) // 构造一个元组
            }
        }

        "for if" in {
            for (a <- 1 to 10 if a % 3 == 0) {
                println(a)
            }
            // 想用多个if可以用;隔开增加，当然一般用&& ||等逻辑运算符即可
            for (a <- 1 to 10 if a % 3 == 0; if a < 8) {
                println(a)
            }
        }

        "for yield" in {
            // 用yield可以生成一个集合
            val a = for (i <- 1 to 3) yield i * 2
            println(a)
            // 需要更复杂的表达式也可以用语句块
            val b = for (i <- 1 to 10) yield {
                val j = i + 1
                j * 2
            }
            println(b)
            // 多重循环
            val c = for (i <- 1 to 5; j <- 1 to 5) yield (i, j)
            println(c)
            // 生成的类型是IndexedSeq[T]，实现一般是Vector
        }

    }

    "字符串" must {

        "模板字符串" in {
            val a = 1
            val b = ("id", 1)
            println("a:" + a + " b:" + b)
            println(s"a:$a b:$b") // 模板字符串，字符串前面加一个s
            println(s"b._1:${b._1} b._2:${b._2}") // 如果需要使用更复杂的表达式，需要使用${}
        }

    }

    "模式匹配" must {

        "match" in {
            // match相当于其他语言的switch，但远远比switch强大，match也是一个表达式，有返回值
            // 匹配由上到下顺序进行
            val a = 2
            val b = a match {
                case 1 => "foo" // 不需要break，不会落入其他分支
                case 2 =>
                    val c = 100
                    c + a // 对于复杂的情况，可以使用多个语句，如果觉得这样乱，可以用{}包起来
                case 3 | 4 | 5 => "hello" // 同时匹配多种情况可以用|分隔开
                case _ => "default" // 下划线用来匹配默认情况
            }
            println(b)
        }

        "匹配类型" in {
            val a: Any = 1L
            a match {
                case x: Int => println(x + 2) // 一旦匹配成功，x会自动转换为Int类型，当然a还是Any
                case x: String => println(s"a is String $x")
                case x: Long if x > 100L => println("a is Long and large than 100") // 匹配时可以加if进行判断
                case x => println("default") // 如果使用变量匹配，但不标注任何类型，其效果相当于下划线
            }
        }

        "类型擦除" in {
            val a: Seq[Int] = Seq.empty
            a match {
                case x: Seq[String] => println("a is a string seq")
                case x: Seq[Int] => println("a is a int seq")
            }
            // 以上代码运行会发现匹配到了第一个分支，编辑器也有相应的警告
            // 这是由于JVM对泛型的实现是通过类型擦除完成的，也就是说无论Seq[String]还是Seq[Int]，运行时本质都是Seq或者说Seq[Any]
        }

        // 该部分不常用到，可跳过
        "*参数提取" in {
            // match还可以支持更加丰富的模式，但并不是任何类都可以，需要实现unapply方法，另外后面会介绍到的case class就是针对模式匹配提供了特别支持的类
            val a = Array(1, "hello", 2, "world")
            a match {
                case Array(1, _) => println("数组刚好有两个元素，并且第一个元素是1") // _ 表示这个位置可以是任何元素
                case Array(1, _, _) => println("数组刚好有三个元素，并且第一个元素是1")
                case Array(1, x: String, _*) => println(s"数组有多少个元素都可以，第一个元素是1，第二个元素是字符串") // _* 表示后面可以是任何长度，任何元素
                case Array(_, x: String, _, y: String) => println(s"$x $y")
                case _ => println("什么也没匹配到")
            }
        }

        // 该部分不常用到，可跳过
        "*嵌套 以及 @符号绑定变量" in {
            val a = Array(1, Array(121, 21), 21, "world")
            a match {
                case Array(_, Array(x: Int, _), _) => println("模式匹配支持嵌套")
                case Array(_, a@Array(x: Int, _), _*) => println(s"可以用 变量@模式 来提取变量 ${a.mkString("Array(", ", ", ")")}")
            }
        }

        // 有兴趣可以看
        "*拓展：用scala模式匹配理解ts类型系统中的infer关键字" in {
            """
              |// 用ts实现一个获取函数第一个参数的方法
              |type FirstArg<F> = F extends (a: infer A) => any ? A : never
              |type A = (x: string) => void
              |type B = FirstArg<A> // B的类型是string，也就是类型A的第一个参数
              |
              |// a: infer A中infer代表A是一个待推断的类型
              |// 写成scala伪代码大概是这样
              |def FirstArg(F:Any) = {
              |     F match {
              |           case (a:A)=>any => A
              |           case _ => never
              |     }
              |}
              |
              |""".stripMargin
        }

    }

    "函数和方法" must {
        "声明方法" in {
            // 函数声明语法为 def 方法名(参数类型):返回值 = 函数体，注意=号是比较容易忽略的
            def log(s: String): Unit = {
                println(s)
            }
            log("hello world")
            // 返回值可以自动推断，函数体的{}也可以省略，但一般建议面向外部的函数应该手动标注返回值类型
            def foo() = "hello"
            println(foo())
            // 如果不需要任何参数，可以省略调用的括号，类似一个字段
            // 一般建议如果调用会引起某些状态的改变不应该省略括号
            // 例如有个抽卡方法，省略了括号让人觉得是在获取一个字段，忽略方法的副作用，这容易造成问题
            // 如果只是提取一个值，不会引起状态改变可以省略括号
            def bar = "world"
            println(bar)
        }

        "lambda表达式" in {
            val a = Array(1, 2, 3)
            // scala的lambda表达式语法很接近js的箭头函数
            a.foreach(x => println(x))
        }

        "下划线" in {
            val a = Array(1, 2, 3)
            // 下面的_ + 1相当于 x => x + 1，参数数量要跟下划线一一对应，如果公式是x => x * (x + 1)那就无法使用下划线简写了
            a.map(_ + 1).foreach(println)
            // 如果是两个参数，下面的表达式相当于(a,b) => a + b，下划线和参数一一对应
            println(a.reduce(_ + _))
        }

        "默认值和指定参数传值" in {
            def add(x: Int = 1, y: Int = 2, z: Int = 3): Int = x + y + z
            println(add()) // 全部使用默认参数
            println(add(y = 10)) // 只把y改成10，其他全部使用默认参数
        }

        // 该部分不常用到，可跳过，主要是作为语法糖
        "*柯里化" in {
            def add(x: Int, y: Int): Int = x + y
            println(add(1, 3))
            def addCurrying(x: Int)(y: Int): Int = x + y
            // 这里有两次函数调用，第一次返回一个Int=>Int，第二次调用才是返回Int
            println(addCurrying(1)(3))
        }

        // 该部分不常用到，可跳过，主要是作为语法糖使用
        // 使用该特性应该格外注意，每次求值都会重新计算，不注意可能会有更高性能开销
        "*传名调用" in {
            def printTimeByValue(t: Long): Unit = {
                println("by value")
                println(t)
                println(t)
                // 一般函数参数是值传递，我们会看到两次打印出来的纳秒数相同
            }
            printTimeByValue(System.nanoTime())

            // 注意这个 => Long
            def printTimeByName(t: => Long): Unit = {
                println("by name")
                println(t)
                println(t)
                // 传名是将表达式传入，每次使用这个值都会重新求值，所以两次打印出的纳秒数不同
            }
            printTimeByName(System.nanoTime())
            // 可以看作把函数内的t直接替换成了system.nanoTime()，也就是把表达式原样传进去了
            // 每次使用t都进行了一次求值
            // 当表达式每次求值不一致或者求值有副作用时，该语法可能反而会导致逻辑错误，谨慎使用
        }

    }

    "面向对象" must {

        "class" in {
            class A {
                val a = 1 // 不可变字段，默认可见度public
                var b = 2 // 可变字段
                protected def add(i: Int): Unit = b += i // protected子类可见
                private def sub(i: Int): Unit = b -= i // private仅本类内部可见
            }
            val a = new A()
            println(a.a)
        }

        "object" in {
            // scala中没有static，取而代之的是单例对象object
            // object只有在被调用后才初始化，并非真的static，但在多数情况下可以代替static
            object A {
                val pi = 3.14
                def add(a: Int, b: Int): Int = a + b
            }
            println(A.pi)
            println(A.add(1, 3))
            // 调用A的字段和方法和调用静态属性方法没区别，但object事实上是个单例
        }

        "伴生对象" in {
            // 当声明同名的class和object时，object被称为伴生对象，彼此都可以访问对方的私有属性和方法
            class A {
                private def addX(i: Int): Unit = A.x += i // 访问了object的私有属性
            }
            object A {
                private var x = 1
                private def add(i: Int): Unit = {
                    val a = new A()
                    a.addX(i) // 访问了class A的私有方法
                }
            }
        }

        "构造方法" in {
            // 如果需要构造方法，可以直接在类名后加上参数
            class A(a: Int, b: String) {
                // 类内部除了方法和字段外写的任何语句都是构造方法的一部分
                println(s"构造方法参数是${a}和${b}")

                val c: Int = a + 1
                val d: String = "hello " + b
            }
            new A(1, "world") // 运行之后会看到控制台打印出参数


            // 不过一般不推荐把初始化逻辑写的过于分散，推荐可以这么写
            class B(a: Int, b: String) {
                private def init(): Unit = {
                    // 初始化逻辑
                }
                init() // 调用初始化方法
            }

            // 如果在构造方法参数前面加上val或者var，则参数会自动称为一个字段，另外有需要的情况下可以使用可见性修饰符
            class C(val a: Int, private var b: String)
            val c = new C(1, "world")
            c.a // 可以看到a已经是一个字段了
        }

        "apply" in {
            object Hello {
                def apply(): Unit = {
                    println("hello world")
                }
            }
            Hello()
            // object存在apply方法时，可以直接调用object，算是一个语法糖，一般用来作为工厂方法
        }

        "方法重载" in {
            object Hello {
                def apply(): Unit = {
                    println("hello world")
                }

                def apply(s: String): Unit = {
                    println(s"hello $s")
                }
            }
            Hello()
            Hello("scala")
            // 当存在多个同名方法的时候，scala会根据传入的参数选择合适的方法
            // 一般来说编程语言在方法重载和默认参数这两种方式中只支持一种，ts是默认参数，java是方法重载，scala支持两种，但一般建议一个方法名只选其中一种方式
            // 拓展：cocos用js调用java方法的时候需要传入方法签名，因为对java来说方法名并不能唯一确定是哪个方法，同名不同签名也是不同方法
        }

        "方法重载与类型擦除" in {
            object Hello {
                def apply(a: Seq[String]): Unit = {}
                // def apply(a: Seq[Int]): Unit = {}
            }
            // 如果反注释上面的代码，会发现编辑器报错了，因为类型擦除，运行时Seq[String]和Seq[Int]是同一种类型
        }

        "case class" in {
            case class A(id: Int, name: String, phone: Int) // 所有参数自动成为不可变字段
            val a = A(1, "world", 110) // 自动重写apply方法，实例化时不需要new
            println(a) // 自动重写了toString方法
            val b = A(1, "world", 110)
            println(a == b) // 自动重写了equals方法
            // 由于case class是不可变的，想要修改某个属性的方式是创建一个新的对象
            val c = a.copy(name = "hello")
            println(c)
            c match {
                // 自动重写unapply方法，支持参数提取
                case A(_, x, 110) => println(x)
                case _ =>
            }
        }

        "继承" in {

        }

        "trait" in {
            trait A {

            }
        }

        "自身类型" in {

        }

        "用运算符的方式调用方法" in {
            case class Vec2(x: Int, y: Int) {
                // 方法名可以使用+来实现
                def +(other: Vec2): Vec2 = Vec2(x + other.x, y + other.y)
            }
            val v1 = Vec2(0, 1)
            val v2 = Vec2(1, 0)
            println(v1.+(v2))
            println(v1 + v2) // 方法可以用运算符的方式调用，这是很多语法糖实现的方式

            // 在for那一部分接触到的1 to 10这种写法，其本质就是1.to(10)
            println(1.to(10))
            // 该特性还是建议谨慎使用，以免造成不必要的混乱
        }

    }

    "集合" must {

        "可变与不可变" in {

        }

        "Seq" in {

        }

        "Set" in {

        }

        "Map" in {

        }

        "Iterable" in {

        }

    }

    "集合操作" must {

        "遍历" in {
            // foreach,tapEach
        }

        "变换" in {
            // map,flatMap,collect

        }

        "尺寸相关" in {
            // size,isEmpty,nonEmpty
        }

        "条件" in {
            // exists,forall
        }

        "折叠" in {
            // foldLeft,foldRight,reduceLeft,reduceRight
        }

        "搜索" in {
            // find
        }

        "截取" in {
            // take,head,tail,last
        }

        "字符串化" in {
            // mkString
        }

        "转换类型" in {
            // toSet,toMap,toSeq,toArray
        }

    }

    "特殊类型" must {

        "Option" must {

        }

        "Either" must {

        }

    }

    "Guava" must {

        "Table" must {

        }
    }

    "枚举" must {
        "实现方式1" in {
            // 继承Enumeration，其中枚举的类型是XXX.Value，这算是比较轻量级的实现，类型安全也有保证
            object Color extends Enumeration {
                val Red, Green, Blue = Value
            }
            val s: Color.Value = Color.Red
        }

        "实现方式2" in {
            // 单纯使用object声明变量没有类型安全方面的保障，但由于很多数据来自表格，这可能是最方便的做法
            object Color {
                val red = 1
                val green = 2
                val blue = 3
            }
        }

        "实现方式3" in {
            // 看GameErrorInfo，这算是个比较重的实现方式
        }

        "实现方式4" in {
            // 看CachePath，其实差不多，只是没有用case object
        }

    }

}