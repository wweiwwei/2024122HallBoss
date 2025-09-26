import { CodeResult, TableData } from "../Types"

const TblText =
	`package com.TablePool;

import java.util.ArrayList;
import java.util.List;
    
public class 【name】 {

【fields】
    
    public 【name】(String tblRow){
        String[] tableInfo = tblRow.split("\\t");
【inits】
    }

}
`
const fieldTemplate = `    /** 【note】 */
	public final 【type】 【field】;`

const initTemplate = `        【field】 = TblTool.【initMethod】(tableInfo[【index】]);`

const typeMap = {
	"int": "Long",
	"string": "String",
	"int[]": "List<Long>",
	"string[]": "List<String>"
}

const initMethodMap = {
	"int": "getLong",
	"string": "getString",
	"int[]": "getLongList",
	"string[]": "getStringList",
}

const generateCode = (datas: TableData[]): CodeResult[] => {
	const res = datas.map(data => {
		const fieldPart = data.fields.map((f, i) => {
			return fieldTemplate.replace(/【note】/g, data.notes[i])
				.replace(/【type】/g, typeMap[data.types[i]])
				.replace(/【field】/g, f)
		}).join("\n");
		const initPart = data.fields.map((f, i) => {
			return initTemplate.replace(/【field】/g, f)
				.replace(/【index】/g, i.toString())
				.replace(/【initMethod】/g, initMethodMap[data.types[i]])
		}).join("\n")
		const code = TblText.replace(/【name】/g, data.name + "Tbl")
			.replace(/【fields】/g, fieldPart)
			.replace(/【inits】/g, initPart)
		const name = data.name + "Tbl.java"
		return { code, name };
	})
	return res;
}

export default { generateCode }