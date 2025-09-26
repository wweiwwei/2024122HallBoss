import com.handsome.common.GameAssert
import com.handsome.common.annotation.{Handle, PartialUpdate, Update}
import com.handsome.game.player._
import com.handsome.game.table.GTable
import org.scalatest.wordspec.AnyWordSpecLike

import java.io.{File, PrintWriter}
import java.lang.reflect.ParameterizedType
import java.net.JarURLConnection
import scala.collection.mutable.ArrayBuffer

class CodeGen extends AnyWordSpecLike {

    "代码生成" must {

        "生成请求路由" in {
            val template =
                """
                  |
                  |//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
                  |package com.handsome.game.player.generated
                  |
                  |import com.handsome.common.{GameAssert, GameErrorInfo}
                  |import com.handsome.game.player.PlayerDataManager
                  |import com.handsome.game.util.JsonUtil
                  |
                  |object RequestHandler {
                  |
                  |    def handle(ctx: PlayerDataManager, path: String, param: Map[String, Any]): Any = {
                  |        path match {
                  |【caseMatch】
                  |            case _ => GameAssert.raise(GameErrorInfo.Common.PathNotFound)
                  |        }
                  |    }
                  |
                  |}
                  |
                  |""".stripMargin
            val paramTemplate = """                val 【paramVar】 = JsonUtil.convertValue(param("【paramName】"), classOf[【type】])"""
            val caseTemplate =
                """            case "【path】" =>
                  |【paramParse】
                  |                ctx.【managerFieldName】.【methodName】(【paramVar】)""".stripMargin
            val mgrFiled = classOf[PlayerDataManager].getDeclaredFields
                .filter(f => f.getType.getSuperclass == classOf[BaseManager[_]])
            val annotation = classOf[Handle]
            val temp = mgrFiled.map(_.getType).zip(mgrFiled).flatMap(e => {
                val (c, field) = e
                c.getMethods.filter(m => m.getAnnotation(annotation) != null).map(m => {
                    val p = m.getParameters
                    val paramParse = p.map(_.getName).zip(p.map(_.getType.getName)
                        .map {
                            case "[I" => "Array[Int]"
                            case "[Ljava.lang.String;" => "Array[String]"
                            case "int" => "Int"
                            case "long" => "Long"
                            case "boolean" => "Boolean"
                            case "java.lang.String" => "String"
                            case x => x
                        })
                        .map(x => {
                            paramTemplate.replace("【paramVar】", "p_" + x._1)
                                .replace("【paramName】", x._1)
                                .replace("【type】", x._2)
                        })
                        .mkString("\n")
                    val path = m.getAnnotation(annotation).path()
                    caseTemplate.replace("【paramParse】", paramParse)
                        .replace("【path】", path)
                        .replace("【managerFieldName】", field.getName)
                        .replace("【methodName】", m.getName)
                        .replace("【paramVar】", p.map("p_" + _.getName).mkString(","))
                })
            }).mkString("\n")
            val res = template.replace("【caseMatch】", temp)
            println(res)
            writeFile("src/main/scala/com/handsome/game/player/generated/RequestHandler.scala", res)
        }

        "生成缓存路由" in {
            // 检查
            val mgrFiled = classOf[PlayerDataManager].getDeclaredFields
                .filter(f => f.getType.getSuperclass == classOf[BaseManager[_]])
            val allUpdateKey = classOf[CachePath.type].getDeclaredFields
                .filter(f => f.getType == classOf[UpdateKey])
                .tapEach(f => f.setAccessible(true))
                .map(f => f.get(CachePath).asInstanceOf[UpdateKey].path).toSet
            val allPartialUpdateKey = classOf[CachePath.type].getDeclaredFields
                .filter(f => f.getType == classOf[PartialUpdateKey])
                .tapEach(f => f.setAccessible(true))
                .map(f => f.get(CachePath).asInstanceOf[PartialUpdateKey].path).toSet
            val cacheAnnotation = classOf[Update]
            val partialCacheAnnotation = classOf[PartialUpdate]
            val allRegisteredPartialCache = mgrFiled.map(_.getType).flatMap(c => c.getMethods.filter(m => m.getAnnotation(partialCacheAnnotation) != null))
                .map(m => m.getAnnotation(partialCacheAnnotation).path()).toSet
            val allRegisteredCache = mgrFiled.map(_.getType).flatMap(c => c.getMethods.filter(m => m.getAnnotation(cacheAnnotation) != null))
                .map(m => m.getAnnotation(cacheAnnotation).path()).toSet
            val diff1 = allUpdateKey.diff(allRegisteredCache)
            val diff2 = allRegisteredCache.diff(allUpdateKey)
            val diff3 = allPartialUpdateKey.diff(allRegisteredPartialCache)
            val diff4 = allRegisteredPartialCache.diff(allPartialUpdateKey)
            GameAssert.must(diff1.isEmpty && diff2.isEmpty && diff3.isEmpty && diff4.isEmpty,
                s"未注册路由:$diff1,注册路由但未声明枚举:$diff2,部分更新未注册路由:$diff3,部分更新注册路由但未声明枚举:$diff4")
            val template =
                """
                  |
                  |//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
                  |package com.handsome.game.player.generated
                  |
                  |import com.handsome.common.GameErrorInfo
                  |import com.handsome.common.MessageProtocol.MessageFromClient.{NotifyCacheMessage, NotifyErrorMessage, NotifyMessage, NotifyPartialCacheMessage}
                  |import com.handsome.game.player.PlayerDataManager
                  |
                  |class CacheHandler(val ctx: PlayerDataManager) {
                  |
                  |【partialCacheLastRes】
                  |
                  |    def handle(path: String, partial: Boolean, keySet: Set[Any]): NotifyMessage = {
                  |        path match {
                  |【partialCache】
                  |【cache】
                  |            case _ => NotifyErrorMessage(GameErrorInfo.Common.PathNotFound)
                  |        }
                  |
                  |    }
                  |}
                  |
                  |""".stripMargin
            val partialCacheLastResTemplate = """    private var lastKeySet_【path】 = Set.empty[Any]"""
            val partialCacheTemplate =
                """            case "【path】" =>
                  |                val v = ctx.【managerField】.【method】
                  |                if (partial) {
                  |                    val patch = v.filter(e => keySet.contains(e._1))
                  |                    val curKeySet = v.keySet.asInstanceOf[Set[Any]]
                  |                    val delKey = lastKeySet_【path】.diff(curKeySet).toSeq
                  |                    lastKeySet_【path】 = curKeySet
                  |                    NotifyPartialCacheMessage(path, patch, delKey, partial)
                  |                } else {
                  |                    lastKeySet_【path】 = v.keySet.asInstanceOf[Set[Any]]
                  |                    NotifyPartialCacheMessage(path, v, Seq.empty, partial)
                  |                }""".stripMargin
            val cacheTemplate =
                """            case "【path】" =>
                  |                NotifyCacheMessage(path, ctx.【managerField】.【method】)""".stripMargin
            val partialTuple = mgrFiled.map(_.getType).zip(mgrFiled).flatMap(e => {
                val (c, field) = e
                val methods = c.getMethods.filter(m => m.getAnnotation(partialCacheAnnotation) != null)
                val paths = methods.map(_.getAnnotation(partialCacheAnnotation).path())
                methods.zip(paths).map(ee => {
                    val (m, p) = ee
                    val lastRes = partialCacheLastResTemplate.replace("【path】", p)
                    val caseCode = partialCacheTemplate.replaceAll("【path】", p)
                        .replace("【managerField】", field.getName)
                        .replace("【method】", m.getName)
                    (lastRes, caseCode)
                })
            })
            val cacheCode = mgrFiled.map(_.getType).zip(mgrFiled).flatMap(e => {
                val (c, field) = e
                val methods = c.getMethods.filter(m => m.getAnnotation(cacheAnnotation) != null)
                val paths = methods.map(_.getAnnotation(cacheAnnotation).path())
                methods.zip(paths).map(ee => {
                    val (m, p) = ee
                    cacheTemplate.replace("【path】", p)
                        .replace("【managerField】", field.getName)
                        .replace("【method】", m.getName)
                })
            }).mkString("\n")
            val res = template.replace("【cache】", cacheCode)
                .replace("【partialCacheLastRes】", partialTuple.map(e => e._1).mkString("\n"))
                .replace("【partialCache】", partialTuple.map(e => e._2).mkString("\n"))
            println(res)
            writeFile("src/main/scala/com/handsome/game/player/generated/CacheHandler.scala", res)
        }

        "初始化mgrList" in {
            val template =
                """
                  |
                  |//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
                  |package com.handsome.game.player.generated
                  |
                  |import com.handsome.game.player.{BaseGameData, BaseManager, PlayerDataManager}
                  |
                  |object MgrListInit {
                  |    def getMgrList(ctx: PlayerDataManager): Array[BaseManager[BaseGameData]] =
                  |        Array(
                  |【fields】
                  |        )
                  |}
                  |
                  |""".stripMargin
            val fieldTemplate = """            ctx.【filed】,"""
            val mgrFiled = classOf[PlayerDataManager].getDeclaredFields
                .filter(f => f.getType.getSuperclass == classOf[BaseManager[_]])
            val fields = mgrFiled.map(f => fieldTemplate.replace("【filed】", f.getName)).mkString("\n")
            val res = template.replace("【fields】", fields)
            println(res)
            writeFile("src/main/scala/com/handsome/game/player/generated/MgrListInit.scala", res)
        }

        "初始化manager数据" in {
            val template =
                """
                  |
                  |//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
                  |package com.handsome.game.player.generated
                  |
                  |import com.fasterxml.jackson.databind.JsonNode
                  |import com.handsome.common.GameAssert
                  |import com.handsome.game.player.{BaseGameData, BaseManager}
                  |
                  |object MgrDataInit {
                  |
                  |    def getKey(mgr: BaseManager[_]): String = mgr match {
                  |【key】
                  |        case _ => GameAssert.crash(s"manager key init fail $mgr")
                  |    }
                  |
                  |    def getData(mgr: BaseManager[_], saveDataJson: JsonNode): BaseGameData = mgr match {
                  |【data】
                  |        case _ => GameAssert.crash(s"manager data init fail $mgr")
                  |    }
                  |
                  |}
                  |""".stripMargin
            val keyTemplate = """        case _: 【mgrClass】 => "【mgrKey】""""
            val dataTemplate = """        case _: 【mgrClass】 => BaseGameData.parseGameData("【mgrKey】", saveDataJson, classOf[【dataClass】])"""
            val mgrClass = classOf[PlayerDataManager].getDeclaredFields
                .filter(f => f.getType.getSuperclass == classOf[BaseManager[_]])
                .map(_.getType)
            val key = mgrClass.map(c => {
                val k = c.getName.split("\\.").last.replace("Manager", "").toLowerCase
                keyTemplate.replace("【mgrClass】", c.getName)
                    .replace("【mgrKey】", k)
            }).mkString("\n")
            val data = mgrClass.map(c => {
                val k = c.getName.split("\\.").last.replace("Manager", "").toLowerCase
                val dataClass = c.getGenericSuperclass.asInstanceOf[ParameterizedType].getActualTypeArguments()(0).getTypeName
                dataTemplate.replace("【mgrClass】", c.getName)
                    .replace("【mgrKey】", k)
                    .replace("【dataClass】", dataClass)
            }).mkString("\n")
            val res = template.replace("【key】", key).replace("【data】", data)
            // 命名检查
            mgrClass.foreach(c => {
                val dataClass = c.getGenericSuperclass.asInstanceOf[ParameterizedType].getActualTypeArguments()(0).getTypeName
                val k = c.getName.split("\\.").last.replace("Manager", "").toLowerCase
                val dataKey = dataClass.split("\\.").last.replace("Data", "").toLowerCase
                if (k != dataKey) GameAssert.crash(s"${c.getName}的data与manager不一致 ")
            })
            println(res)
            writeFile("src/main/scala/com/handsome/game/player/generated/MgrDataInit.scala", res)
        }

        "配置生成" in {
            val template =
                """
                  |
                  |//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
                  |package com.handsome.game.table
                  |
                  |import com.handsome.common.GameAssert
                  |import com.handsome.game.entity.Item
                  |
                  |object GConfig {
                  |
                  |【config】
                  |
                  |    private def get(path: String) = GTable.gameConfigTblList.find(_.configPath == path) match {
                  |        case Some(t) => t.config
                  |        case None => GameAssert.crash(s"game config $path not found")
                  |    }
                  |
                  |    private implicit def aInt(origin: Seq[String]): Int = origin.map(_.toInt)(0)
                  |    private implicit def aIntArr(origin: Seq[String]): Seq[Int] = origin.map(_.toInt)
                  |    private implicit def aLong(origin: Seq[String]): Long = origin.map(_.toLong)(0)
                  |    private implicit def aLongArr(origin: Seq[String]): Seq[Long] = origin.map(_.toLong)
                  |    private implicit def aDouble(origin: Seq[String]): Double = origin.map(_.toDouble)(0)
                  |    private implicit def aDoubleArr(origin: Seq[String]): Seq[Double] = origin.map(_.toDouble)
                  |    private implicit def aString(origin: Seq[String]): String = origin(0)
                  |    private implicit def aStringArr(origin: Seq[String]): Seq[String] = origin
                  |    private implicit def aItem(origin: Seq[String]): Item = Item.fromItemArray(origin.map(_.toLong))(0)
                  |    private implicit def aItemArr(origin: Seq[String]): Seq[Item] = Item.fromItemArray(origin.map(_.toLong))
                  |
                  |}
                  |
                  |""".stripMargin
            val t1 =
                """    object 【p1】 {
                  |【fieldList】
                  |    }""".stripMargin
            val t2 =
                """        /** 【note】 */
                  |        val 【p2】: 【type】 = get("【path】")""".stripMargin
            val typeMap = Map(
                "aInt" -> "Int",
                "aIntArr" -> "Seq[Int]",
                "aLong" -> "Long",
                "aLongArr" -> "Seq[Long]",
                "aDouble" -> "Double",
                "aDoubleArr" -> "Seq[Double]",
                "aString" -> "String",
                "aStringArr" -> "Seq[String]",
                "aItem" -> "Item",
                "aItemArr" -> "Seq[Item]",
            )
            val config = GTable.gameConfigTblList
                .groupBy(_.configPath.split("/")(0))
                .map(list => {
                    val (p1, tbl) = list
                    val filedList = tbl.map(t => {
                        t2.replace("【note】", t.tip)
                            .replace("【p2】", t.configPath.split("/")(1))
                            .replace("【path】", t.configPath)
                            .replace("【type】", typeMap(t.adaptor))
                    }).mkString("\n")
                    t1.replace("【fieldList】", filedList)
                        .replace("【p1】", p1)
                }).mkString("\n")
            val res = template.replace("【config】", config)
            println(res)
            writeFile("src/main/scala/com/handsome/game/table/GConfig.scala", res)
        }

    }

    private def writeFile(path: String, content: String): Unit = {
        val r = new PrintWriter(new File(path))
        r.write(content)
        r.close()
    }

    // 包扫描，未用到
    private def scanPackage(packPath: String): Array[Class[_]] = {
        val pack = packPath.replaceAll("\\.", "/")
        val dirs = Thread.currentThread().getContextClassLoader.getResources(pack)
        val result = ArrayBuffer.empty[Class[_]]
        while (dirs.hasMoreElements) {
            val url = dirs.nextElement()
            if (url.getProtocol == "file") {
                val res = new File(url.getFile).listFiles()
                    .map(_.getAbsolutePath.replaceAll("\\\\", "/"))
                    .map(p => p.substring(p.lastIndexOf(pack)).replace(".class", "").replaceAll("/", "."))
                    .map(Class.forName)
                result.addAll(res)
            } else if (url.getProtocol == "jar") {
                // jar包扫描未测试
                val urlConnection = url.openConnection().asInstanceOf[JarURLConnection]
                val entries = urlConnection.getJarFile.entries
                while (entries.hasMoreElements) {
                    val entry = entries.nextElement
                    if (entry.getName.endsWith(".class")) {
                        val fPath = entry.getName.replaceAll("\\\\", "/")
                        val className = fPath.substring(fPath.lastIndexOf(pack)).replace(".class", "").replaceAll("/", ".")
                        result.addOne(Class.forName(className))
                    }
                }
            }
        }
        result.toArray
    }

}
