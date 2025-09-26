import { CodeResult, TableData } from "../Types"

const configPoolText = `
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ConfigPool {

	private datas:any = {};
	private dataLists:any = {};

	public loadTblByData(data: any) {
		const schemas: { name: string, fields: string[], types: string[] }[] = data.tableSchema;
		const temp1: any = {}
		const temp2: any = {}
		schemas.forEach(schema => {
			const tempObj: any = {};
			const tempList: any[] = [];
			const tableStr: string[] = data[schema.name].split("\\n");
			tableStr.forEach(col => {
				const cells = col.split("\\t");
				const tbl: any = {};
				cells.forEach((c, i) => {
					switch (schema.types[i]) {
						case "int":
						case "long":
						case "double":
							tbl[schema.fields[i]] = c === "?" ? -1 : Number(c);
							break;
						case "string":
							tbl[schema.fields[i]] = c === "?" ? "" : c;
							break;
						case "int[]":
						case "long[]":
						case "double[]":
							tbl[schema.fields[i]] = (() => {
								if (c === "?") return [];
								return c.split("|").map(x => Number(x));
							})();
							break;
						case "string[]":
							tbl[schema.fields[i]] = (() => {
								if (c === "?") return [];
								return c.split("|");
							})();
							break;
					}
				})
				tempObj[tbl.id] = tbl;
				tempList.push(tbl);
			})
			temp1[schema.name] = tempObj
			temp2[schema.name] = tempList
		})
		this.datas = temp1
		this.dataLists = temp2
	}

【methods】

}
【types】
`



const methods = `	get【name】ById(id:number):【name】{return this.datas["【name】"][id]}
	get【name】List():【name】[]{return this.dataLists["【name】"]}
	getAll【name】():{[id:number]:【name】}{return this.datas["【name】"]}`

const types = `
export type 【name】 = {
【fields】
}`

const declare = `	/**【n】*/ readonly 【f】: 【t】;`

const tMap = {
	"int": "number",
	"string": "string",
	"int[]": "number[]",
	"string[]": "string[]"
}

const generateCode = (datas: TableData[]): CodeResult => {
	datas = datas.map(data => {
		data.fields = data.fields.map(f => f == "type" ? "kind" : f).map(f => f == "package" ? "packageId" : f)
		return data;
	})
	const methodsPart = datas.map(data => methods.replace(/【name】/g, data.name + "Tbl")).join("\n");
	const typesPart = datas.map(data => {
		const declares = data.fields.map((f, i) => {
			return declare.replace(/【n】/g, data.notes[i])
				.replace(/【f】/g, f)
				.replace(/【t】/g, tMap[data.types[i]])
		}).join("\n");
		return types.replace(/【name】/g, data.name + "Tbl")
			.replace(/【fields】/g, declares);
	}).join("");
	const code = configPoolText
		.replace("【methods】", methodsPart)
		.replace("【types】", typesPart);

	return { name: "ConfigPool.ts", code }
}

export default { generateCode }