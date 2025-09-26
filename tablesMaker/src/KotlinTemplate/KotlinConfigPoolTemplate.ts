import _ from "lodash"
import { TableExtend } from "../TableExtend"
import { CodeResult, TableData } from "../Types"

const configPoolText = `
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
package com.handsome.game.table

import com.fasterxml.jackson.databind.JsonNode
import com.handsomegames.GameServer.CommonUtil.JsonUtil
import com.handsomegames.GameServer.Service.GameTableService

internal object TblTool {
    fun toInt(str: String): Int {
        return if (str == "?") -1 else str.trim().toInt()
    }

    fun toLong(str: String): Long {
        return if (str == "?") -1 else str.trim().toLong()
    }

    fun toIntList(str: String): List<Int> {
        return if (str == "?") ArrayList() else str.split("|").map { it.trim().toInt() }
    }

    fun toLongList(str: String): List<Long> {
        return if (str == "?") ArrayList() else str.split("|").map { it.trim().toLong() }
    }

    fun toString(str: String): String {
        return if (str == "?") "" else str
    }

    fun toStringList(str: String): List<String> {
        return if (str == "?") ArrayList() else str.split("|").map { it }
    }
}

object GTable {
    private var data: TableData = TableData(load()!!)
    private fun load(): JsonNode? {
        val str = GameTableService.getGameTable()
        return if (str == null) {
            null
        } else {
            JsonUtil.parseJsonNode(str)
        }
    }

    fun reload(newData: String): Boolean {
        data = TableData(JsonUtil.parseJsonNode(newData))
        GIndex.reload()
        return true
    }


【getMethods】
}
internal data class TableSchema(val name: String, val fields: ArrayList<String>, val types: ArrayList<String>)
internal data class SchemaData(val tableSchema: ArrayList<TableSchema>)

internal class TableData(val json: JsonNode){
    val schema: SchemaData = JsonUtil.convertValue(json, SchemaData::class.java)
    fun getField(name: String): ArrayList<String> {
        return schema.tableSchema.find { it.name == name }!!.fields
    }
【methods】
}

【tblClass】
 `

const methods = `    val 【lowerName】List: List<【name】> = json.get("【name】").asText().split("\\n").map { row -> 【name】.from(row, getField("【name】")) }
    val 【lowerName】Map: Map<Int,【name】> = json.get("【name】").asText().split("\\n").associate { row -> val t = 【name】.from(row, getField("【name】"));Pair(t.id, t) }  `

const getMethodsTemplate = `    val 【lowerName】List: List<【name】>
    get() = data.【lowerName】List
    val 【lowerName】Map: Map<Int,【name】>
    get() = data.【lowerName】Map`

const classTemplate = `
data class 【name】(【declare】) {
    companion object {
        fun from(tblRow: String, schema_field:List<String>): 【name】 {
            val col = tblRow.split("\t")
【initFunc】
            return 【name】(【fields】)
        }
    }
}
`

const initFuncMap = {
    "int": `		    val 【field】= TblTool.toInt(col[schema_field.indexOf("【field】")])`,
    "long": `		    val 【field】= TblTool.toLong(col[schema_field.indexOf("【field】")])`,
    "string": `		    val 【field】= TblTool.toString(col[schema_field.indexOf("【field】")])`,
    "int[]": `		    val 【field】= TblTool.toIntList(col[schema_field.indexOf("【field】")])`,
    "long[]": `		    val 【field】= TblTool.toLongList(col[schema_field.indexOf("【field】")])`,
    "string[]": `		    val 【field】= TblTool.toStringList(col[schema_field.indexOf("【field】")])`,
};

const declareMap = {
    "int": "val 【field】:Int",
    "long": "val 【field】:Long",
    "string": "val 【field】:String",
    "int[]": "val 【field】:List<Int>",
    "long[]": "val 【field】:List<Long>",
    "string[]": "val 【field】:List<String>"
}

const generateCode = (datas: TableData[]): CodeResult => {
    const methodsPart = datas.map(data => methods.replace(/【lowerName】/g, data.name[0].toLowerCase() + data.name.slice(1) + "Tbl").replace(/【name】/g, data.name + "Tbl")).join("\n");
    const getMethodsPart = datas.map(data => getMethodsTemplate.replace(/【lowerName】/g, data.name[0].toLowerCase() + data.name.slice(1) + "Tbl").replace(/【name】/g, data.name + "Tbl")).join("\n");
    const classPart = datas.map(data => {
        const res = classTemplate
            .replace(/【initFunc】/g, _.zip(data.fields, data.types)
                .map((zipData, index) => {
                    const type = zipData[1];
                    const field = zipData[0];
                    const baseText = initFuncMap[type];
                    return baseText.replace(/【field】/g, field).replace(/【index】/g, index);
                }).join("\n"))
            .replace(/【fields】/g, data.fields.join(","))
            .replace(/【name】/g, data.name + "Tbl")
            .replace(/【declare】/g, _.zip(data.fields, data.types)
                .map(zipData => {
                    const type = zipData[1];
                    const field = zipData[0];
                    const baseText = declareMap[type];
                    return baseText.replace(/【field】/g, field);
                }).join(","))
        return res;
    }).join("\n")
    const code = configPoolText
        .replace("【getMethods】", getMethodsPart)
        .replace("【methods】", methodsPart)
        .replace("【tblClass】", classPart)
    return { name: "GTable.kt", code }
}

export default { generateCode }