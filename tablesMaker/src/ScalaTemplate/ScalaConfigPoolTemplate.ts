import _ from "lodash"
import { TableExtend } from "../TableExtend"
import { CodeResult, TableData } from "../Types"

const configPoolText = `
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
package com.handsome.game.table
import com.handsome.game.util.JsonUtil

import scala.io.Source

object GTable {

    private val json = {
        val fileSource = Source.fromFile("src/main/resources/table/table.json")
        val str = fileSource.mkString
        fileSource.close()
		JsonUtil.parseJsonNode(str)
    }
    
【methods】
}

object TblTool{
	def toInt(str:String): Int ={
		if(str=="?") -1 else str.trim.toInt
		// try{
		// 	if(str=="?") -1 else str.trim.toInt
		// }catch {
		// 	case e: Throwable => {
		// 		-1
		// 	}
		// }
	}

	def toLong(str:String): Long ={
		if(str=="?") -1 else str.trim.toLong
		// try{
		// 	if(str=="?") -1 else str.trim.toLong
		// }catch {
		// 	case e: Throwable => {
		// 		-1L
		// 	}
		// }
	}

	def toIntList(str:String): Seq[Int] ={
		val res:Array[Int] = try{
			if(str=="?") Array() else str.split("\\\\|").map(_.trim.toInt)
		}catch {
			case e: Throwable => {
				Array()
			}
		}
		res
	}

	def toLongList(str:String): Seq[Long] ={
		val res:Array[Long] = try{
			if(str=="?") Array() else str.split("\\\\|").map(_.trim.toLong)
		}catch {
			case e: Throwable => {
				Array()
			}
		}
		res
	}

	def toString(str:String): String ={
		try{
			if(str=="?") "" else str.trim
		}catch {
			case e: Throwable => {
				""
			}
		}
	}

	def toStringList(str:String): Seq[String] ={
		val res:Array[String] = try{
			if(str=="?") Array() else str.split("\\\\|").map(_.trim)
		}catch {
			case e: Throwable => {
				Array()
			}
		}
		res
	}
}

【baseClass】

【tblClass】

【tblObject】

`

const methods = `	val 【lowerName】List:Seq[【name】] = json.get("【name】").asText().split("\\n").map(row=>【name】(row))
	val 【lowerName】Map:Map[Int,【name】] = json.get("【name】").asText().split("\\n").map(row=>{val tbl = 【name】(row);(tbl.id,tbl)}).toMap`

const classTemplate = `final case class 【name】 private (【declare】)`

const objectTemplate = `object 【name】{
	def apply(tblRow:String): 【name】 = {
		val col = tblRow.split("\\t")
【initFunc】
		【name】(【fields】)
    }
}`

const initFuncMap = {
	"int": `		val 【field】= TblTool.toInt(col(【index】))`,
	"long": `		val 【field】= TblTool.toLong(col(【index】))`,
	"string": `		val 【field】= TblTool.toString(col(【index】))`,
	"int[]": `		val 【field】= TblTool.toIntList(col(【index】))`,
	"long[]": `		val 【field】= TblTool.toLongList(col(【index】))`,
	"string[]": `		val 【field】= TblTool.toStringList(col(【index】))`,
};

const declareMap = {
	"int": "【field】:Int",
	"long": "【field】:Long",
	"string": "【field】:String",
	"int[]": "【field】:Seq[Int]",
	"long[]": "【field】:Seq[Long]",
	"string[]": "【field】:Seq[String]"
}

const BaseClassTemplate = `sealed trait 【name】{
【fields】
}`

const generateCode = (datas: TableData[]): CodeResult => {
	datas = datas.map(data => {
		data.fields = data.fields.map(f => f == "type" ? "kind" : f).map(f => f == "package" ? "packageId" : f)
		return data;
	})
	const baseClassPart = TableExtend.map(data => BaseClassTemplate.replace(/【name】/g, data.name + "Tbl")
		.replace(/【fields】/g, _.map(data.fields, (type, f) => {
			const baseText = declareMap[type];
			return "	val " + baseText.replace(/【field】/g, f);
		}).join("\n"))).join("\n")
	const methodsPart = datas.map(data => methods.replace(/【lowerName】/g, data.name[0].toLowerCase() + data.name.slice(1) + "Tbl").replace(/【name】/g, data.name + "Tbl")).join("\n");
	const classPart = datas.map(data => {
		const res = classTemplate
			.replace(/【name】/g, data.name + "Tbl")
			.replace(/【declare】/g, _.zip(data.fields, data.types)
				.map(zipData => {
					const type = zipData[1];
					const field = zipData[0];
					const baseText = declareMap[type];
					return baseText.replace(/【field】/g, field);
				}).join(","))
		const extendList = TableExtend.filter(d => d.childClass.includes(data.name))
		const extend = extendList.length > 0 ? " extends " + extendList[0].name + "Tbl" : ""
		return res + extend;
	}).join("\n")
	const objPart = datas.map(data => objectTemplate
		.replace(/【name】/g, data.name + "Tbl")
		.replace(/【fields】/g, data.fields.join(","))
		.replace(/【initFunc】/g, _.zip(data.fields, data.types)
			.map((zipData, index) => {
				const type = zipData[1];
				const field = zipData[0];
				const baseText = initFuncMap[type];
				return baseText.replace(/【field】/g, field).replace(/【index】/g, index);
			}).join("\n")))
		.join("\n")
	const code = configPoolText
		.replace("【baseClass】", baseClassPart)
		.replace("【methods】", methodsPart)
		.replace("【tblClass】", classPart)
		.replace("【tblObject】", objPart)
	return { name: "GTable.scala", code }
}

export default { generateCode }